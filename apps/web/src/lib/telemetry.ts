import { db, LocalSession, LocalGameRun, LocalTrial, SyncQueueItem } from './db';

const CONFIGURED_API_URL = process.env.NEXT_PUBLIC_API_URL;
const API_BASE = CONFIGURED_API_URL || 'http://localhost:8000';

function shouldAttemptRemoteSync(): boolean {
  if (CONFIGURED_API_URL) return true;
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export class TelemetryRecorder {
  private sessionId: string;
  private runId: string;
  private userId: string;
  private game: 'pairs' | 'gonogo' | 'sequence' | 'sorting';
  private difficultyLevel: number;
  private trials: LocalTrial[] = [];
  private sessionStartTime: string;
  private runStartTime: string;

  constructor(
    userId: string = 'elder-borun-gogoi-001',
    game: 'pairs' | 'gonogo' | 'sequence' | 'sorting',
    difficultyLevel: number = 1
  ) {
    this.userId = userId;
    this.game = game;
    this.difficultyLevel = difficultyLevel;
    this.sessionId = generateUUID();
    this.runId = generateUUID();
    const now = new Date().toISOString();
    this.sessionStartTime = now;
    this.runStartTime = now;
  }

  public getSessionId(): string {
    return this.sessionId;
  }

  public getRunId(): string {
    return this.runId;
  }

  /**
   * Record a single trial with millisecond precision
   */
  public async recordTrial(params: {
    trialIndex: number;
    stimulusTs: number;
    firstTouchTs?: number;
    responseTs: number;
    correct: boolean;
    errorType?: string;
    retries?: number;
    pauseCountGt3s?: number;
    dwellMs?: number;
    difficultyLevel?: number;
  }): Promise<LocalTrial> {
    const trial: LocalTrial = {
      id: generateUUID(),
      run_id: this.runId,
      trial_index: params.trialIndex,
      stimulus_ts: params.stimulusTs,
      first_touch_ts: params.firstTouchTs,
      response_ts: params.responseTs,
      correct: params.correct,
      error_type: params.errorType,
      retries: params.retries || 0,
      pause_count_gt3s: params.pauseCountGt3s || 0,
      dwell_ms: params.dwellMs || 0,
      difficulty_level: params.difficultyLevel || this.difficultyLevel,
    };

    this.trials.push(trial);

    // Write to Dexie immediately - non-blocking
    try {
      await db.trials.add(trial);
    } catch (e) {
      console.warn('Error persisting trial to Dexie:', e);
    }

    return trial;
  }

  /**
   * Conclude game run and persist complete session to Dexie & sync queue
   */
  public async finishRun(completed: boolean = true): Promise<void> {
    const endedAt = new Date().toISOString();

    const localRun: LocalGameRun = {
      id: this.runId,
      session_id: this.sessionId,
      game: this.game,
      difficulty_level: this.difficultyLevel,
      started_at: this.runStartTime,
      ended_at: endedAt,
      synced: false,
    };

    const localSession: LocalSession = {
      id: this.sessionId,
      user_id: this.userId,
      started_at: this.sessionStartTime,
      ended_at: endedAt,
      device_info: {
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
        viewport: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '1024x768',
        completed,
      },
      app_version: '1.0.0',
      is_simulated: false,
      synced: false,
    };

    try {
      await db.game_runs.add(localRun);
      await db.sessions.add(localSession);

      // Enqueue in sync queue
      const queueItem: SyncQueueItem = {
        id: generateUUID(),
        payload_type: 'session',
        payload: {
          id: this.sessionId,
          user_id: this.userId,
          started_at: this.sessionStartTime,
          ended_at: endedAt,
          device_info: localSession.device_info,
          app_version: '1.0.0',
          is_simulated: false,
          game_runs: [
            {
              id: this.runId,
              game: this.game,
              difficulty_level: this.difficultyLevel,
              started_at: this.runStartTime,
              ended_at: endedAt,
              trials: this.trials,
            },
          ],
        },
        created_at: endedAt,
        status: 'pending',
        retry_count: 0,
      };

      await db.sync_queue.add(queueItem);

      // Trigger background sync attempt
      this.attemptSync();
    } catch (e) {
      console.warn('Error saving session or sync queue:', e);
    }
  }

  /**
   * Attempt idempotent sync to server
   */
  public async attemptSync(): Promise<void> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return; // Offline; queue remains safe
    }
    if (!shouldAttemptRemoteSync()) {
      return; // Standalone static / Netlify mode: data safely persisted in IndexedDB
    }

    try {
      const pendingItems = await db.sync_queue
        .where('status')
        .equals('pending')
        .toArray();

      if (pendingItems.length === 0) return;

      const sessionsPayload = pendingItems
        .filter((item) => item.payload_type === 'session')
        .map((item) => item.payload);

      if (sessionsPayload.length === 0) return;

      const res = await fetch(`${API_BASE}/sync/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessionsPayload),
      });

      if (res.ok) {
        for (const item of pendingItems) {
          await db.sync_queue.update(item.id, { status: 'completed' });
        }
        await db.sessions.where('id').equals(this.sessionId).modify({ synced: true });
        await db.game_runs.where('id').equals(this.runId).modify({ synced: true });
      }
    } catch (err) {
      console.log('Background sync deferred (offline or server unreachable).');
    }
  }
}

/**
 * Compute hesitation index:
 * (stimulus to first touch) + (pauses > 3s * 1000ms) + dwell time
 */
export function computeHesitationIndex(
  stimulusTs: number,
  firstTouchTs: number | undefined,
  pauseCountGt3s: number,
  dwellMs: number
): number {
  const latency = firstTouchTs ? Math.max(0, firstTouchTs - stimulusTs) : 0;
  return Math.round(latency + pauseCountGt3s * 1000 + dwellMs);
}
