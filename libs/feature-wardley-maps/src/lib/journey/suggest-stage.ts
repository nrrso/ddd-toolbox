export interface StageTie {
  /** Earlier (left) stage index of the tie */
  a: number
  /** Later (right) stage index of the tie */
  b: number
  /** Adjacent ties usually mean the component is mid-transition */
  adjacent: boolean
}

export interface StageSuggestion {
  /** Winning stage index (0..3), or null when there is no clear majority */
  suggestion: number | null
  /** Vote count per stage */
  votes: [number, number, number, number]
  /** Set when exactly two stages tie for the top count */
  tie: StageTie | null
  /** Number of answered questions the suggestion is based on */
  answered: number
}

/**
 * Majority vote over the evolution cheat-sheet answers. Each answer is a stage
 * index (0 = Genesis … 3 = Commodity) or -1 for unanswered/skipped questions.
 * An adjacent two-way tie is surfaced as such — it usually means the component
 * is evolving and deserves boundary placement plus a movement arrow.
 */
export function suggestStage(answers: readonly number[]): StageSuggestion {
  const votes: [number, number, number, number] = [0, 0, 0, 0]
  let answered = 0

  for (const answer of answers) {
    if (answer >= 0 && answer <= 3) {
      votes[answer] += 1
      answered += 1
    }
  }

  if (answered === 0) {
    return { suggestion: null, votes, tie: null, answered }
  }

  const max = Math.max(...votes)
  const top = votes.flatMap((count, index) => (count === max ? [index] : []))

  if (top.length === 1) {
    return { suggestion: top[0], votes, tie: null, answered }
  }

  if (top.length === 2) {
    const [a, b] = top
    return { suggestion: null, votes, tie: { a, b, adjacent: b - a === 1 }, answered }
  }

  return { suggestion: null, votes, tie: null, answered }
}
