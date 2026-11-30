import Dexie, { type Table } from 'dexie';

export interface LocalSession {
  id: string; // client UUID
  user_id: string;
  started_at: string;
  ended_at?: string;
  device_info?: Record<string, any>;
  app_version: string;
  is_simulated: boolean;
  synced: boolean;
}

export interface LocalGameRun {
  id: string; // client UUID
  session_id: string;
  game: 'pairs' | 'gonogo' | 'sequence' | 'sorting';
  difficulty_level: number;
  started_at: string;
  ended_at?: string;
  synced: boolean;
}

export interface LocalTrial {
  id: string; // client UUID
  run_id: string;
  trial_index: number;
  stimulus_ts: number;
  first_touch_ts?: number;
  response_ts: number;
  correct: boolean;
  error_type?: string;
  retries: number;
  pause_count_gt3s: number;
  dwell_ms: number;
  difficulty_level: number;
}

export interface SyncQueueItem {
  id: string;
  payload_type: 'session' | 'consent' | 'memory';
  payload: any;
  created_at: string;
  status: 'pending' | 'in_progress' | 'failed' | 'completed';
  retry_count: number;
}

export class NeuroPlayDatabase extends Dexie {
  sessions!: Table<LocalSession, string>;
  game_runs!: Table<LocalGameRun, string>;
  trials!: Table<LocalTrial, string>;
  sync_queue!: Table<SyncQueueItem, string>;

  constructor() {
    super('NeuroPlayDB');
    this.version(1).stores({
      sessions: 'id, user_id, started_at, synced',
      game_runs: 'id, session_id, game, synced',
      trials: 'id, run_id, trial_index, correct',
      sync_queue: 'id, payload_type, status, created_at'
    });
  }
}

export const db = new NeuroPlayDatabase();
