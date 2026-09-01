import { describe, expect, it, vi } from 'vitest';
import { trackPill } from './pill';

function build() {
  const seg = document.createElement('div');
  const ind = document.createElement('div');
  const item = document.createElement('button');
  item.className = 'segmented-item is-active';
  seg.append(ind, item);
  document.body.append(seg);
  return { seg, ind, item };
}

describe('trackPill', () => {
  it('stays hidden when the control has no geometry', () => {
    // jsdom gives everything offsetWidth 0, which is also what a display:none
    // control gives in a real browser -- the phone layout, where BottomNav
    // takes over from the header strip.
    const { seg, ind } = build();
    const setReady = vi.fn();
    trackPill(seg, ind, setReady);
    expect(setReady).toHaveBeenCalledWith(false);
    expect(ind.style.getPropertyValue('--ind-w')).toBe('');
  });

  it('stays hidden when nothing is active', () => {
    const { seg, ind, item } = build();
    item.className = 'segmented-item';
    const setReady = vi.fn();
    trackPill(seg, ind, setReady);
    expect(setReady).toHaveBeenCalledWith(false);
  });

  it('writes the geometry it measures and then reports ready', async () => {
    const { seg, ind, item } = build();
    Object.defineProperty(item, 'offsetWidth', { value: 120, configurable: true });
    Object.defineProperty(item, 'offsetLeft', { value: 40, configurable: true });
    const setReady = vi.fn();
    trackPill(seg, ind, setReady);
    expect(ind.style.getPropertyValue('--ind-x')).toBe('40px');
    expect(ind.style.getPropertyValue('--ind-w')).toBe('120px');
    // `.is-ready` carries the transition, so it is granted a frame after the
    // offsets land -- otherwise the pill slides in from the left on first paint.
    expect(setReady).not.toHaveBeenCalledWith(true);
    await new Promise(requestAnimationFrame);
    expect(setReady).toHaveBeenCalledWith(true);
  });

  it('stops observing when cleaned up', () => {
    const { seg, ind } = build();
    const disconnect = vi.fn();
    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      disconnect = disconnect;
    });
    const stop = trackPill(seg, ind, () => {});
    stop();
    expect(disconnect).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
