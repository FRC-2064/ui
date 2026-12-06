import { describe, it, expect, beforeEach } from 'vitest';
import { focusTrap } from './focusTrap';

describe('focusTrap', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('moves focus inside on mount, cycles Tab/Shift+Tab, and restores on destroy', () => {
    const app = document.createElement('div');
    const trigger = document.createElement('button');
    trigger.textContent = 'Open';
    app.appendChild(trigger);
    document.body.appendChild(app);

    // jsdom treats offsetParent as null unless stubbed on focusables.
    const dialog = document.createElement('div');
    const first = document.createElement('button');
    first.textContent = 'First';
    const second = document.createElement('button');
    second.textContent = 'Second';
    dialog.append(first, second);
    document.body.appendChild(dialog);

    for (const el of [trigger, first, second]) {
      Object.defineProperty(el, 'offsetParent', { value: document.body, configurable: true });
    }

    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    const action = focusTrap(dialog);
    expect(document.activeElement).toBe(first);
    expect(app.inert).toBe(true);

    // Tab from last wraps to first
    second.focus();
    const tabEvt = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    dialog.dispatchEvent(tabEvt);
    expect(tabEvt.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(first);

    // Shift+Tab from first wraps to last
    const shiftTabEvt = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      bubbles: true,
      cancelable: true
    });
    dialog.dispatchEvent(shiftTabEvt);
    expect(shiftTabEvt.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(second);

    action.destroy();
    expect(app.inert).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
});
