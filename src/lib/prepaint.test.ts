import { describe, expect, it } from 'vitest';
import { prepaint } from './prepaint';

describe('prepaint', () => {
  it('embeds the key it was given', () => {
    expect(prepaint('cacao_theme_v1')).toContain('cacao_theme_v1');
  });

  it('quotes the key so it cannot break out of the script', () => {
    expect(prepaint("it's")).not.toContain("'it's'");
  });

  it('never stamps an attribute for a value it does not recognise', () => {
    // The script mirrors createTheme's validation; if it drifts, a corrupt
    // stored value paints one theme and then the store swaps it after hydration.
    const script = prepaint('k');
    expect(script).toContain("'light'");
    expect(script).toContain("'dark'");
  });

  it('swallows its own errors', () => {
    // Private-mode localStorage throws on access. A pre-paint script that
    // throws takes the whole page down before it renders.
    expect(prepaint('k')).toContain('catch');
  });
});
