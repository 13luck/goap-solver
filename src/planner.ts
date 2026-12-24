import { fastHash } from './fastHash.js'
import { isGoalReached } from './isGoalReached.js'
import { perform } from './perform.js'
import { type ItemQueue, sortPlanQueue } from './sortPlanQueue.js'


export type GoalFacts = Record<string, (boolean | number)>

export type Action = {
  name: string
  preconditions: GoalFacts // Conditions under which the action can be performed
  effects: GoalFacts // Changes that the action makes to the state of the world
  reward?: number
  priority?: number // This should be done very desirably/urgently, even if it gives few or no points
}

export function planner(
  currentState: GoalFacts,
  goal: GoalFacts,
  actions: Action[],
): Action[] | null {
  if (isGoalReached(goal, currentState)) return []

  let level: ItemQueue[] = [{
    state: currentState,
    plan: [],
    totalUtility: 0,
  }]

  const visited = new Set<string>()

  while (level.length > 0) {
    // Descendants are always one step longer, so they cannot precede plans of the current level
    if (level.length > 1) level.sort(sortPlanQueue)

    const nextLevel: ItemQueue[] = []

    for (const { state, plan, totalUtility } of level) {
      const stateKey = fastHash(state)

      if (visited.has(stateKey)) continue
      visited.add(stateKey)

      if (isGoalReached(goal, state)) return plan

      for (const action of actions) {
        if (!isGoalReached(action.preconditions, state)) continue

        const actionUtility = (action.reward ?? 0) + (action.priority ?? 0)

        nextLevel.push({
          state: perform(state, action.effects),
          plan: [...plan, action],
          totalUtility: totalUtility + actionUtility,
        })
      }
    }

    level = nextLevel
  }

  return null // Plan not found
}
