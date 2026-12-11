import { CHAPTERS_PART1 } from './part1'
import { CHAPTERS_PART2 } from './part2'
import { CHAPTER_SUMMARIES } from './summaries'

export const ARENA_CHAPTERS = [...CHAPTERS_PART1, ...CHAPTERS_PART2].map(ch => ({
  ...ch,
  summary: CHAPTER_SUMMARIES[ch.id] || null,
}))

// Плоский упорядоченный список всех уровней с привязкой к главе и глобальным номером
export const ALL_ARENA_LEVELS = ARENA_CHAPTERS.flatMap((chapter, chIdx) =>
  chapter.levels.map((level, lvlIdx) => ({
    ...level,
    chapterId: chapter.id,
    chapterIndex: chIdx,
    levelIndex: lvlIdx,
    globalNumber: 0, // заполним ниже
  }))
).map((item, idx) => ({ ...item, globalNumber: idx + 1 }))

export const TOTAL_ARENA_LEVELS = ALL_ARENA_LEVELS.length
export const TOTAL_ARENA_XP = ALL_ARENA_LEVELS.reduce((acc, l) => acc + (l.xp || 100), 0)

export function isCampParticipant(user) {
  return Boolean(user)
}

// Первый ещё не пройденный уровень (строгий последовательный порядок без перескакивания)
export function firstUnlockedPendingIndex(completedMap = {}) {
  const idx = ALL_ARENA_LEVELS.findIndex(lvl => !completedMap[lvl.id])
  return idx === -1 ? ALL_ARENA_LEVELS.length : idx
}

// Разблокирован ли уровень с глобальным индексом idx?
// Разрешены только уже пройденные уровни и ровно следующий за последним пройденным.
export function isLevelUnlocked(globalIdx, completedMap = {}) {
  if (globalIdx <= 0) return true
  const frontier = firstUnlockedPendingIndex(completedMap)
  return globalIdx <= frontier
}

export function earnedXp(completedMap = {}) {
  return ALL_ARENA_LEVELS.reduce((sum, lvl) => (completedMap[lvl.id] ? sum + (lvl.xp || 100) : sum), 0)
}

export function arenaRankForCount(doneCount) {
  const pct = TOTAL_ARENA_LEVELS ? (doneCount / TOTAL_ARENA_LEVELS) * 100 : 0
  if (pct >= 100) return { title: 'Грандмастер Python', tier: 'S', image: '/arena/ranks/rankS.png' }
  if (pct >= 75)  return { title: 'Архитектор Кода', tier: 'A', image: '/arena/ranks/rankA.png' }
  if (pct >= 50)  return { title: 'Инженер Арены', tier: 'B', image: '/arena/ranks/rankB.png' }
  if (pct >= 25)  return { title: 'Адепт Алгоритмов', tier: 'C', image: '/arena/ranks/rankC.png' }
  return { title: 'Новобранец Арены', tier: 'D', image: '/arena/ranks/rankD.png' }
}
