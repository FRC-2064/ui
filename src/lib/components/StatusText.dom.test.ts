import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { Clock } from 'lucide-svelte';
import StatusText from './StatusText.svelte';

const mounted: Array<{ instance: Record<string, unknown>; target: HTMLElement }> = [];

function render<Props extends Record<string, unknown>>(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Component: any,
  props: Props
) {
  const target = document.createElement('div');
  document.body.append(target);
  const instance = mount(Component, { target, props });
  flushSync();
  mounted.push({ instance, target });
  return { target, instance };
}

afterEach(() => {
  while (mounted.length > 0) {
    const entry = mounted.pop()!;
    unmount(entry.instance);
    entry.target.remove();
  }
});

describe('StatusText', () => {
  it('shows fallback context for routine tones in focus mode while preserving sr-only label', () => {
    const { target } = render(StatusText, {
      label: 'Cleared',
      tone: 'success',
      fallback: 'Nov 24'
    });

    const el = target.querySelector('.status-text')!;
    expect(el.getAttribute('data-state')).toBe('fallback');
    expect(el.classList.contains('is-attention')).toBe(false);
    expect(el.querySelector('svg')).toBeNull();
    expect(el.textContent).toContain('Nov 24');
    expect(el.querySelector('.sr-only')?.textContent?.trim()).toBe('Cleared');
  });

  it('always displays warning and error labels with a semantic icon even when fallback is provided', () => {
    const { target: warnTarget } = render(StatusText, {
      label: 'Missing receipt',
      tone: 'warning',
      fallback: 'Nov 22'
    });

    const warnEl = warnTarget.querySelector('.status-text')!;
    expect(warnEl.getAttribute('data-state')).toBe('attention');
    expect(warnEl.classList.contains('is-attention')).toBe(true);
    expect(warnEl.textContent).toContain('Missing receipt');
    expect(warnEl.textContent).not.toContain('Nov 22');
    const warnSvg = warnEl.querySelector('svg');
    expect(warnSvg).not.toBeNull();
    expect(warnSvg?.getAttribute('style')).toContain('--color-warning');

    const { target: errTarget } = render(StatusText, {
      label: 'Sync failed',
      tone: 'error',
      fallback: '2 min ago'
    });

    const errEl = errTarget.querySelector('.status-text')!;
    expect(errEl.getAttribute('data-state')).toBe('attention');
    expect(errEl.classList.contains('is-attention')).toBe(true);
    expect(errEl.textContent).toContain('Sync failed');
    const errSvg = errEl.querySelector('svg');
    expect(errSvg).not.toBeNull();
    expect(errSvg?.getAttribute('style')).toContain('--color-error');
  });

  it('renders routine status calmly without an icon when fallback is omitted (monitoring views)', () => {
    const { target } = render(StatusText, {
      label: 'Online',
      tone: 'success'
    });

    const el = target.querySelector('.status-text')!;
    expect(el.getAttribute('data-state')).toBe('status');
    expect(el.classList.contains('is-attention')).toBe(false);
    expect(el.querySelector('svg')).toBeNull();
    expect(el.textContent?.trim()).toBe('Online');
  });

  it('shows semantic icon and label in inline mode even when fallback is provided', () => {
    const { target } = render(StatusText, {
      label: 'Cleared',
      tone: 'success',
      fallback: 'Nov 24',
      mode: 'inline'
    });

    const el = target.querySelector('.status-text')!;
    expect(el.getAttribute('data-state')).toBe('status');
    expect(el.textContent?.trim()).toBe('Cleared');
    const svg = el.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('style')).toContain('--color-success');
  });

  it('supports a custom icon override and children snippet', () => {
    const { target } = render(StatusText, {
      tone: 'warning',
      icon: Clock,
      children: createRawSnippet(() => ({
        render: () => '<span>Pending review</span>'
      }))
    });

    const el = target.querySelector('.status-text')!;
    expect(el.classList.contains('is-attention')).toBe(true);
    expect(el.textContent).toContain('Pending review');
    expect(el.querySelector('svg')).not.toBeNull();
  });

  it('falls back cleanly when label is omitted', () => {
    const { target } = render(StatusText, {
      tone: 'neutral',
      fallback: 'Checked Q12'
    });

    const el = target.querySelector('.status-text')!;
    expect(el.getAttribute('data-state')).toBe('fallback');
    expect(el.textContent?.trim()).toBe('Checked Q12');
    expect(el.querySelector('.sr-only')).toBeNull();
  });
});
