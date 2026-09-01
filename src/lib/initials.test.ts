import { describe, expect, it } from 'vitest';
import { initialsOf } from './initials';

describe('initialsOf', () => {
  it('takes the first and last initial', () => {
    expect(initialsOf('Ada L')).toBe('AL');
  });

  it('takes one letter from a single name', () => {
    expect(initialsOf('Ada')).toBe('A');
  });

  it('skips the middle of a longer name', () => {
    expect(initialsOf('Ada Byron Lovelace')).toBe('AL');
  });

  it('handles the server placeholders, which are what most people get', () => {
    expect(initialsOf('Unnamed member')).toBe('UM');
  });

  it('never renders empty', () => {
    expect(initialsOf('')).toBe('?');
    expect(initialsOf('   ')).toBe('?');
  });
});
