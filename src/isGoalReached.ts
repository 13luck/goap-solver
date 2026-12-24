import type { GoalFacts } from './planner.js'


export const isGoalReached = (
  goal: GoalFacts,
  state: GoalFacts,
) => {
  for (const key in goal) {
    if (!Object.hasOwn(goal, key)) continue

    const value = goal[key]
    const reached = typeof value === 'number'
      ? state[key] as number >= value
      : state[key] === value

    if (!reached) return false
  }

  return true
}
