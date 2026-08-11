import { suggestStage } from './suggest-stage'

describe('suggestStage', () => {
  it('suggests the majority stage when one stage clearly wins', () => {
    const result = suggestStage([2, 2, 2, 3, 2])
    expect(result.suggestion).toBe(2)
    expect(result.votes).toEqual([0, 0, 4, 1])
    expect(result.tie).toBeNull()
    expect(result.answered).toBe(5)
  })

  it('suggests from partial answers', () => {
    const result = suggestStage([1, -1, 1, -1, -1])
    expect(result.suggestion).toBe(1)
    expect(result.answered).toBe(2)
  })

  it('returns no suggestion when nothing is answered', () => {
    const result = suggestStage([-1, -1, -1, -1, -1])
    expect(result.suggestion).toBeNull()
    expect(result.tie).toBeNull()
    expect(result.answered).toBe(0)
  })

  it('surfaces an adjacent tie as mid-transition', () => {
    const result = suggestStage([2, 3, 2, 3, -1])
    expect(result.suggestion).toBeNull()
    expect(result.tie).toEqual({ a: 2, b: 3, adjacent: true })
  })

  it('surfaces a non-adjacent tie without the movement prompt', () => {
    const result = suggestStage([0, 3, 0, 3, -1])
    expect(result.suggestion).toBeNull()
    expect(result.tie).toEqual({ a: 0, b: 3, adjacent: false })
  })

  it('returns no tie info when more than two stages tie', () => {
    const result = suggestStage([0, 1, 2, -1, -1])
    expect(result.suggestion).toBeNull()
    expect(result.tie).toBeNull()
    expect(result.answered).toBe(3)
  })

  it('ignores out-of-range answers', () => {
    const result = suggestStage([7, -5, 1, 1, -1])
    expect(result.suggestion).toBe(1)
    expect(result.answered).toBe(2)
  })
})
