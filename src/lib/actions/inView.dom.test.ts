import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { inView } from './inView';

describe('inView', () => {
  const origIO = globalThis.IntersectionObserver;
  const origRAF = globalThis.requestAnimationFrame;

  beforeEach(() => {
    globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    }) as typeof requestAnimationFrame;
  });

  afterEach(() => {
    globalThis.IntersectionObserver = origIO;
    globalThis.requestAnimationFrame = origRAF;
  });

  it('reveals immediately when disabled', () => {
    const node = document.createElement('div');
    const onEnter = vi.fn();
    const action = inView(node, { enabled: false, onEnter });
    expect(onEnter).toHaveBeenCalledTimes(1);
    action.destroy();
  });

  it('reveals once when IntersectionObserver reports intersection', () => {
    let callback: IntersectionObserverCallback | undefined;
    const disconnect = vi.fn();
    const observe = vi.fn();

    class FakeObserver {
      constructor(cb: IntersectionObserverCallback) {
        callback = cb;
      }
      observe = observe;
      disconnect = disconnect;
      unobserve = vi.fn();
      takeRecords = () => [];
      root = null;
      rootMargin = '';
      thresholds = [];
    }

    globalThis.IntersectionObserver = FakeObserver as unknown as typeof IntersectionObserver;

    const node = document.createElement('div');
    const onEnter = vi.fn();
    const action = inView(node, { onEnter });

    expect(observe).toHaveBeenCalledWith(node);
    expect(onEnter).not.toHaveBeenCalled();

    callback?.(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver
    );
    expect(disconnect).toHaveBeenCalledTimes(1);
    expect(onEnter).toHaveBeenCalledTimes(1);

    // Calling again after firing does not re-fire
    callback?.(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver
    );
    expect(onEnter).toHaveBeenCalledTimes(1);
    action.destroy();
  });
});
