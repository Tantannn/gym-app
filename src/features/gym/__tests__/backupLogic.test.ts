import { describe, expect, it } from 'vitest'
import { countItems, missingFrom, parseBackup, serializeBackup, type ExistingIds, type GymData } from '../profile/backup/backupLogic'
import { exerciseNoteDocId, workoutSchema } from '../types'

const now = new Date('2026-12-28T10:00:00Z')
const workout = (id: string) =>
  workoutSchema.parse({
    id,
    name: 'Push',
    startedAt: '2026-12-01T10:00:00Z',
    finishedAt: '2026-12-01T11:00:00Z',
    durationSec: 3600,
    exercises: [
      { id: 'e', name: 'Bench', restSec: 90, sets: [{ id: 's', weightKg: 62.5, reps: 5, kind: 'warmup', rir: 2, isDone: true }] },
    ],
  })
const data = (over: Partial<GymData> = {}): GymData => ({
  workouts: [workout('w1'), workout('w2')],
  routines: [{ id: 'r1', name: 'PPL', days: [{ id: 'd', name: 'Đẩy', exercises: [] }], createdAt: now.toISOString(), sortOrder: 1 }],
  customExercises: [],
  exerciseNotes: [{ id: exerciseNoteDocId('a/b'), exerciseId: 'a/b', note: 'Seat 4' }],
  bodyWeights: [],
  ...over,
})
const ids = (over: Partial<ExistingIds> = {}): ExistingIds => ({
  workouts: new Set(),
  routines: new Set(),
  customExercises: new Set(),
  exerciseNotes: new Set(),
  bodyWeights: new Set(),
  ...over,
})

describe('parseBackup', () => {
  it('gives back what was exported', () => {
    expect(parseBackup(serializeBackup(data(), now))).toEqual(data())
  })

  it('reads a backup made before body weights existed', () => {
    const text = serializeBackup(data(), now).replace(',"bodyWeights":[]', '')
    expect(text).not.toContain('bodyWeights')
    expect(parseBackup(text)).toEqual(data())
  })

  it('leaves no undefined values, which Firestore rejects', () => {
    const parsed = parseBackup(serializeBackup(data(), now))
    expect(parsed?.workouts[0]).not.toHaveProperty('note')
    expect(parsed?.routines[0]?.days[0]).not.toHaveProperty('note')
  })

  it('rejects other files, damaged files and unknown versions', () => {
    const text = serializeBackup(data(), now)
    expect(parseBackup('hello')).toBeNull()
    expect(parseBackup('{}')).toBeNull()
    expect(parseBackup(text.slice(0, -20))).toBeNull()
    expect(parseBackup(text.replace('"version":1', '"version":2'))).toBeNull()
  })

  it.each(['a/b/c', '', '.', '..', '__x__'])('rejects "%s" as a doc id', (id) => {
    expect(parseBackup(serializeBackup(data({ workouts: [{ ...workout('w'), id }] }), now))).toBeNull()
  })
})

describe('missingFrom', () => {
  it('keeps only what the account lacks', () => {
    const missing = missingFrom(data(), ids({ workouts: new Set(['w1']), routines: new Set(['r1']) }))
    expect(missing.workouts.map((w) => w.id)).toEqual(['w2'])
    expect(missing.routines).toEqual([])
    expect(countItems(missing)).toBe(2)
  })

  it('finds nothing when the same file is imported twice', () => {
    const all = ids({ workouts: new Set(['w1', 'w2']), routines: new Set(['r1']), exerciseNotes: new Set([exerciseNoteDocId('a/b')]) })
    expect(countItems(missingFrom(data(), all))).toBe(0)
  })

  it('counts a repeated id once and skips empty notes', () => {
    const d = data({ workouts: [workout('w1'), workout('w1')], exerciseNotes: [{ id: 'x', exerciseId: 'x', note: ' ' }] })
    const missing = missingFrom(d, ids())
    expect(missing.workouts).toHaveLength(1)
    expect(missing.exerciseNotes).toEqual([])
  })
})
