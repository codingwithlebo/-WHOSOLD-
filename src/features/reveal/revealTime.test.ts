import { describe, expect, it } from 'vitest'
import { formatTimeUntil } from './revealTime'

describe('formatTimeUntil', () => {
  it.each([
    [0, '0m 00s'],
    [-5_000, '0m 00s'],
    [65_000, '1m 05s'],
    [3_600_000 + 61_000, '1h 01m 01s'],
    [2 * 86_400_000 + 4 * 3_600_000 + 5 * 60_000, '2d 4h 05m'],
  ])('formats %i ms as %s', (ms, expected) => {
    expect(formatTimeUntil(ms)).toBe(expected)
  })
})
