import { describe, expect, it } from 'vitest'
import { formatNestErrorMessage } from './translate'

describe('formatNestErrorMessage', () => {
  it('returns fallback when body is not an object', () => {
    expect(formatNestErrorMessage(null, 'fb')).toBe('fb')
    expect(formatNestErrorMessage(undefined, 'fb')).toBe('fb')
    expect(formatNestErrorMessage('x', 'fb')).toBe('fb')
  })

  it('trims string message from Nest body', () => {
    expect(
      formatNestErrorMessage({ message: '  erreur  ', statusCode: 400 }, 'fb'),
    ).toBe('erreur')
  })

  it('joins string array messages', () => {
    expect(
      formatNestErrorMessage(
        { message: ['a', 'b'], statusCode: 400 },
        'fb',
      ),
    ).toBe('a b')
  })

  it('returns fallback when message is empty', () => {
    expect(formatNestErrorMessage({ message: '   ' }, 'fb')).toBe('fb')
    expect(formatNestErrorMessage({ message: [] }, 'fb')).toBe('fb')
  })
})
