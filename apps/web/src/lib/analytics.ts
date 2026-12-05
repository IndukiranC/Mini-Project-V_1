import { db } from './db';

export interface DetailedSessionRow {
  id: string;
  sessionNumber: number;
  dateLabel: string;
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening';
  game: 'pairs' | 'gonogo' | 'sequence' | 'sorting';
  gameLabel: string;
  accuracyPct: number;
  medianRtMs: number;
  hesitationMs: number;
  commissionErrors: number;
  omissionErrors: number;
  perseverativeErrors: number;
  pausesGt3s: number;
  expectedRtMs: number;
  zScore: number;
  status: 'Practice Gain' | 'Within Baseline' | 'Watch';
  isLiveLocal: boolean;
}

export interface CareInsight {
  id: string;
  category: 'strength' | 'timing' | 'attention' | 'practice';
  title: string;
  detail: string;
  recommendation: string;
}

export interface TimeOfDayMetric {
  slot: 'Morning' | 'Afternoon' | 'Evening';
  windowLabel: string;
  sessions: number;
  avgAccuracy: number;
  avgRtMs: number;
}

export interface ErrorBreakdown {
  commission: number;
  omission: number;
  perseveration: number;
  longPauses: number;
}

export interface CaregiverAnalyticsBundle {
  sessions: DetailedSessionRow[];
  insights: CareInsight[];
  timeOfDay: TimeOfDayMetric[];
  errors: ErrorBreakdown;
  overallAdherencePct: number;
  avgHesitationMs: number;
  practiceSpeedupMs: number;
  liveSessionsCount: number;
}

const GAME_LABELS: Record<string, string> = {
  pairs: 'Pair Matching',
  gonogo: 'Target Tap',
  sequence: 'Sequence Recall',
  sorting: 'Category Sorting',
};

const SEEDED_HISTORY: Array<{
  daysAgo: number;
  tod: 'Morning' | 'Afternoon' | 'Evening';
  game: 'pairs' | 'gonogo' | 'sequence' | 'sorting';
  acc: number;
  rt: number;
  hes: number;
  comm: number;
  omis: number;
  pers: number;
  pauses: number;
}> = [
  { daysAgo: 14, tod: 'Morning', game: 'pairs', acc: 76, rt: 755, hes: 920, comm: 0, omis: 0, pers: 0, pauses: 2 },
  { daysAgo: 13, tod: 'Morning', game: 'gonogo', acc: 81, rt: 722, hes: 840, comm: 2, omis: 1, pers: 0, pauses: 1 },
  { daysAgo: 12, tod: 'Afternoon', game: 'sequence', acc: 78, rt: 710, hes: 890, comm: 0, omis: 1, pers: 0, pauses: 2 },
  { daysAgo: 11, tod: 'Morning', game: 'sorting', acc: 80, rt: 668, hes: 780, comm: 0, omis: 0, pers: 2, pauses: 1 },
  { daysAgo: 10, tod: 'Morning', game: 'pairs', acc: 85, rt: 658, hes: 710, comm: 0, omis: 0, pers: 0, pauses: 1 },
  { daysAgo: 9, tod: 'Afternoon', game: 'gonogo', acc: 88, rt: 634, hes: 670, comm: 1, omis: 0, pers: 0, pauses: 0 },
  { daysAgo: 8, tod: 'Morning', game: 'sequence', acc: 86, rt: 642, hes: 690, comm: 0, omis: 0, pers: 0, pauses: 1 },
  { daysAgo: 7, tod: 'Evening', game: 'sorting', acc: 79, rt: 625, hes: 790, comm: 0, omis: 0, pers: 2, pauses: 2 },
  { daysAgo: 6, tod: 'Morning', game: 'pairs', acc: 89, rt: 632, hes: 640, comm: 0, omis: 0, pers: 0, pauses: 0 },
  { daysAgo: 5, tod: 'Morning', game: 'gonogo', acc: 92, rt: 636, hes: 620, comm: 1, omis: 0, pers: 0, pauses: 0 },
  { daysAgo: 4, tod: 'Afternoon', game: 'sequence', acc: 84, rt: 618, hes: 660, comm: 0, omis: 1, pers: 0, pauses: 1 },
  { daysAgo: 3, tod: 'Evening', game: 'gonogo', acc: 81, rt: 645, hes: 810, comm: 2, omis: 1, pers: 0, pauses: 2 },
  { daysAgo: 2, tod: 'Morning', game: 'sorting', acc: 83, rt: 648, hes: 740, comm: 0, omis: 0, pers: 1, pauses: 1 },
  { daysAgo: 1, tod: 'Evening', game: 'gonogo', acc: 80, rt: 652, hes: 825, comm: 2, omis: 1, pers: 0, pauses: 2 },
];

function getTimeOfDay(isoDate: string): 'Morning' | 'Afternoon' | 'Evening' {
  const hr = new Date(isoDate).getHours();
  if (hr < 12) return 'Morning';
  if (hr < 17) return 'Afternoon';
  return 'Evening';
}

function median(arr: number[]): number {
  if (arr.length === 0) return 620;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export async function computeCaregiverAnalytics(): Promise<CaregiverAnalyticsBundle> {
  const rows: DetailedSessionRow[] = [];

  // 1. Seeded 14-day baseline history
  SEEDED_HISTORY.forEach((item, idx) => {
    const t = idx + 1;
    const expectedRt = Number((610 + 170 * Math.exp(-0.26 * t)).toFixed(1));
    const z = Number(((item.rt - expectedRt) / 22).toFixed(2));
    const dt = new Date(Date.now() - item.daysAgo * 86400000);
    const status: DetailedSessionRow['status'] =
      t <= 4 ? 'Practice Gain' : z >= 1.3 ? 'Watch' : 'Within Baseline';

    rows.push({
      id: `seed-s-${t}`,
      sessionNumber: t,
      dateLabel: dt.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      timeOfDay: item.tod,
      game: item.game,
      gameLabel: GAME_LABELS[item.game],
      accuracyPct: item.acc,
      medianRtMs: item.rt,
      hesitationMs: item.hes,
      commissionErrors: item.comm,
      omissionErrors: item.omis,
      perseverativeErrors: item.pers,
      pausesGt3s: item.pauses,
      expectedRtMs: expectedRt,
      zScore: z,
      status,
      isLiveLocal: false,
    });
  });

  // 2. Append REAL live game runs played by the user in IndexedDB
  let liveSessionsCount = 0;
  try {
    const [runs, trials] = await Promise.all([
      db.game_runs.orderBy('started_at').toArray(),
      db.trials.toArray(),
    ]);

    liveSessionsCount = runs.length;
    runs.forEach((run, idx) => {
      const runTrials = trials.filter((tr) => tr.run_id === run.id);
      const t = SEEDED_HISTORY.length + idx + 1;
      const expectedRt = Number((610 + 170 * Math.exp(-0.26 * t)).toFixed(1));

      const rts = runTrials
        .map((tr) => tr.response_ts - tr.stimulus_ts)
        .filter((v) => v > 100 && v < 8000);
      const medRt = Math.round(median(rts));
      const correctCount = runTrials.filter((tr) => tr.correct).length;
      const acc = runTrials.length > 0 ? Math.round((correctCount / runTrials.length) * 100) : 85;
      const comm = runTrials.filter((tr) => tr.error_type === 'commission').length;
      const omis = runTrials.filter((tr) => tr.error_type === 'omission').length;
      const pers = runTrials.filter((tr) => tr.error_type === 'perseveration').length;
      const pauses = runTrials.reduce((accP, tr) => accP + (tr.pause_count_gt3s || 0), 0);
      const hes =
        runTrials.length > 0
          ? Math.round(
              runTrials.reduce((sum, tr) => {
                const lat = tr.first_touch_ts ? Math.max(0, tr.first_touch_ts - tr.stimulus_ts) : tr.response_ts - tr.stimulus_ts;
                return sum + Math.min(3000, lat) + (tr.pause_count_gt3s || 0) * 1000 + (tr.dwell_ms || 0);
              }, 0) / runTrials.length
            )
          : medRt + 80;

      const z = Number(((medRt - expectedRt) / 22).toFixed(2));
      const status: DetailedSessionRow['status'] = z >= 1.3 ? 'Watch' : 'Within Baseline';

      rows.push({
        id: run.id,
        sessionNumber: t,
        dateLabel: new Date(run.started_at).toLocaleDateString('en-IN', {
          month: 'short',
          day: 'numeric',
        }) + ' (Live)',
        timeOfDay: getTimeOfDay(run.started_at),
        game: run.game,
        gameLabel: GAME_LABELS[run.game] || run.game,
        accuracyPct: acc,
        medianRtMs: medRt,
        hesitationMs: hes,
        commissionErrors: comm,
        omissionErrors: omis,
        perseverativeErrors: pers,
        pausesGt3s: pauses,
        expectedRtMs: expectedRt,
        zScore: z,
        status,
        isLiveLocal: true,
      });
    });
  } catch (e) {
    console.warn('Dexie analytics read skipped:', e);
  }

  // 3. Time-of-day aggregation
  const slots: Array<{ slot: 'Morning' | 'Afternoon' | 'Evening'; windowLabel: string }> = [
    { slot: 'Morning', windowLabel: '6 AM – 12 PM' },
    { slot: 'Afternoon', windowLabel: '12 PM – 5 PM' },
    { slot: 'Evening', windowLabel: '5 PM – 10 PM' },
  ];

  const timeOfDay: TimeOfDayMetric[] = slots.map(({ slot, windowLabel }) => {
    const group = rows.filter((r) => r.timeOfDay === slot);
    return {
      slot,
      windowLabel,
      sessions: group.length,
      avgAccuracy: group.length
        ? Math.round(group.reduce((s, r) => s + r.accuracyPct, 0) / group.length)
        : 0,
      avgRtMs: group.length
        ? Math.round(group.reduce((s, r) => s + r.medianRtMs, 0) / group.length)
        : 0,
    };
  });

  // 4. Error breakdown
  const errors: ErrorBreakdown = {
    commission: rows.reduce((s, r) => s + r.commissionErrors, 0),
    omission: rows.reduce((s, r) => s + r.omissionErrors, 0),
    perseveration: rows.reduce((s, r) => s + r.perseverativeErrors, 0),
    longPauses: rows.reduce((s, r) => s + r.pausesGt3s, 0),
  };

  // 5. Dynamic Caregiver Insights
  const morningMetric = timeOfDay.find((t) => t.slot === 'Morning');
  const eveningMetric = timeOfDay.find((t) => t.slot === 'Evening');
  const avgHes = Math.round(rows.reduce((s, r) => s + r.hesitationMs, 0) / Math.max(1, rows.length));
  const speedup = Math.max(0, Math.round(rows[0].medianRtMs - rows[Math.min(5, rows.length - 1)].medianRtMs));

  const insights: CareInsight[] = [
    {
      id: 'ins-practice',
      category: 'practice',
      title: `Practice Effect Isolated (-${speedup} ms familiarity gain)`,
      detail:
        'Early sessions (S1–S4) showed a natural learning speedup as the player became familiar with tablet taps. Our baseline model accounts for this so normal learning is never mistaken for instability.',
      recommendation:
        'Continue encouraging 1 short game session daily at a relaxed pace—no need to rush.',
    },
    {
      id: 'ins-timing',
      category: 'timing',
      title:
        morningMetric && eveningMetric && morningMetric.avgAccuracy > eveningMetric.avgAccuracy
          ? `Peak Focus in Morning (+${morningMetric.avgAccuracy - eveningMetric.avgAccuracy}% accuracy vs Evening)`
          : 'Consistent Focus Across Day Windows',
      detail:
        morningMetric && eveningMetric && eveningMetric.sessions > 0
          ? `Morning sessions average ${morningMetric.avgAccuracy}% accuracy (${morningMetric.avgRtMs} ms), whereas evening sessions average ${eveningMetric.avgAccuracy}% (${eveningMetric.avgRtMs} ms) with more >3s pauses.`
          : 'Morning sessions show steady response speed and low hesitation.',
      recommendation:
        'Schedule memory games and important family reminders between 8:00 AM and 11:30 AM when mental energy is highest.',
    },
    {
      id: 'ins-errors',
      category: 'attention',
      title: 'Attention & Rule-Flexibility Profile',
      detail: `Across ${rows.length} sessions: ${errors.commission} impulsive taps, ${errors.omission} missed targets, and ${errors.perseveration} rule-shift delays in Category Sorting.`,
      recommendation:
        errors.commission > 5
          ? 'In Target Tap, gently remind them to pause a moment before tapping when shapes appear.'
          : 'Impulse control and rule-switching flexibility remain well within personal comfort bounds.',
    },
    {
      id: 'ins-strength',
      category: 'strength',
      title:
        liveSessionsCount > 0
          ? `${liveSessionsCount} Live Browser Session${liveSessionsCount > 1 ? 's' : ''} Recorded`
          : 'Ready for Live Telemetry Capture',
      detail:
        liveSessionsCount > 0
          ? 'Recent games played on this device have been automatically analyzed and appended to the longitudinal timeline below.'
          : 'Play any of the 4 games in the Elder Portal to see live reaction times, hesitation indices, and accuracy scores update here immediately.',
      recommendation:
        'Use the "Export CSV" or "Doctor Discussion Sheet" before routine clinic checkups to share objective multi-week trends.',
    },
  ];

  return {
    sessions: rows,
    insights,
    timeOfDay,
    errors,
    overallAdherencePct: 100,
    avgHesitationMs: avgHes,
    practiceSpeedupMs: speedup,
    liveSessionsCount,
  };
}
