import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, hydrate, mount, unmount } from 'svelte';
import { compile } from 'svelte/compiler';
import { render as renderServer } from 'svelte/server';
// @ts-expect-error -- Svelte internal server runtime has no public type declarations; used here to evaluate server-compiled component output in hydration tests.
import * as serverInternal from 'svelte/internal/server';
import M3Input from './M3Input.svelte';
import M3Select, { type SelectOption } from './M3Select.svelte';
import M3Textarea from './M3Textarea.svelte';

const componentsDir = path.dirname(fileURLToPath(import.meta.url));

const mounted: Array<{ instance: Record<string, unknown>; target: HTMLElement }> = [];

function mountInto<Props extends Record<string, unknown>>(
  target: HTMLElement,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Component: any,
  props: Props
) {
  const instance = mount(Component, { target, props });
  flushSync();
  mounted.push({ instance, target });
  return instance;
}

function hydrateInto<Props extends Record<string, unknown>>(
  target: HTMLElement,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Component: any,
  props: Props
) {
  const instance = hydrate(Component, { target, props });
  flushSync();
  mounted.push({ instance, target });
  return instance;
}

function createHost() {
  const target = document.createElement('div');
  document.body.append(target);
  return target;
}

function compileServerComponent(filename: string) {
  const source = fs.readFileSync(path.join(componentsDir, filename), 'utf8');
  const { js } = compile(source, { generate: 'server', filename });
  const code = js.code
    .replace(/^\s*import\s+\*\s+as\s+\$\s+from\s+['"]svelte\/internal\/server['"];?\s*/m, '')
    .replace(/^\s*export\s+default\s+/m, 'return ');
  return new Function('$', code)(serverInternal);
}

afterEach(() => {
  while (mounted.length > 0) {
    const entry = mounted.pop()!;
    unmount(entry.instance);
    entry.target.remove();
  }
});

const sampleOptions: SelectOption[] = [
  { value: 'a', label: 'Option A' },
  { value: 'b', label: 'Option B' }
];

describe('M3 form field IDs and label association', () => {
  const cases = [
    {
      name: 'M3Input',
      filename: 'M3Input.svelte',
      Component: M3Input,
      selector: 'input',
      baseProps: () => ({})
    },
    {
      name: 'M3Select',
      filename: 'M3Select.svelte',
      Component: M3Select,
      selector: 'select',
      baseProps: () => ({ options: sampleOptions, value: 'a' })
    },
    {
      name: 'M3Textarea',
      filename: 'M3Textarea.svelte',
      Component: M3Textarea,
      selector: 'textarea',
      baseProps: () => ({})
    }
  ] as const;

  for (const { name, filename, Component, selector, baseProps } of cases) {
    describe(name, () => {
      it('generates distinct IDs for repeated identical labels and binds each label to its own control', () => {
        const target = createHost();
        mountInto(target, Component, { ...baseProps(), label: 'Name' });
        mountInto(target, Component, { ...baseProps(), label: 'Name' });

        const labels = [...target.querySelectorAll<HTMLLabelElement>('label')];
        const controls = [
          ...target.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
            selector
          )
        ];

        expect(labels).toHaveLength(2);
        expect(controls).toHaveLength(2);
        expect(controls[0].id).toBeTruthy();
        expect(controls[1].id).toBeTruthy();
        expect(controls[0].id).not.toBe(controls[1].id);

        expect(labels[0].htmlFor).toBe(controls[0].id);
        expect(labels[1].htmlFor).toBe(controls[1].id);
        expect(labels[0].control).toBe(controls[0]);
        expect(labels[1].control).toBe(controls[1]);
        expect(document.getElementById(labels[0].htmlFor)).toBe(controls[0]);
        expect(document.getElementById(labels[1].htmlFor)).toBe(controls[1]);
        expect([...(controls[0].labels ?? [])]).toEqual([labels[0]]);
        expect([...(controls[1].labels ?? [])]).toEqual([labels[1]]);
      });

      it('generates distinct IDs for labels that normalize to the same slug', () => {
        const target = createHost();
        mountInto(target, Component, { ...baseProps(), label: 'Team Name' });
        mountInto(target, Component, { ...baseProps(), label: 'team-name' });
        mountInto(target, Component, { ...baseProps(), label: 'Team/Name' });

        const labels = [...target.querySelectorAll<HTMLLabelElement>('label')];
        const controls = [...target.querySelectorAll<HTMLElement>(selector)];
        const ids = controls.map((el) => el.id);

        expect(new Set(ids).size).toBe(3);
        labels.forEach((label, index) => {
          expect(label.htmlFor).toBe(controls[index].id);
          expect(label.control).toBe(controls[index]);
        });
      });

      it('generates a stable per-instance ID even when both id and label are omitted', () => {
        const target = createHost();
        mountInto(target, Component, { ...baseProps() });
        mountInto(target, Component, { ...baseProps() });

        const controls = [...target.querySelectorAll<HTMLElement>(selector)];
        expect(controls).toHaveLength(2);
        expect(controls[0].id).toBeTruthy();
        expect(controls[1].id).toBeTruthy();
        expect(controls[0].id).not.toBe(controls[1].id);
      });

      it('preserves an explicitly supplied id and falls back when id is empty', () => {
        const target = createHost();
        mountInto(target, Component, { ...baseProps(), label: 'Name', id: 'custom-field-id' });
        mountInto(target, Component, { ...baseProps(), label: 'Name', id: '' });

        const labels = [...target.querySelectorAll<HTMLLabelElement>('label')];
        const controls = [...target.querySelectorAll<HTMLElement>(selector)];

        expect(controls[0].id).toBe('custom-field-id');
        expect(labels[0].htmlFor).toBe('custom-field-id');
        expect(labels[0].control).toBe(controls[0]);

        expect(controls[1].id).toBeTruthy();
        expect(controls[1].id).not.toBe('custom-field-id');
        expect(labels[1].htmlFor).toBe(controls[1].id);
        expect(labels[1].control).toBe(controls[1]);
      });

      it('generates distinct IDs for repeated labels within a single SSR pass', () => {
        const ServerComponent = compileServerComponent(filename);
        const TwoFieldsSSR = ($$renderer: unknown) => {
          ServerComponent($$renderer, { ...baseProps(), label: 'Name' });
          ServerComponent($$renderer, { ...baseProps(), label: 'Name' });
        };

        const host = createHost();
        host.innerHTML = renderServer(TwoFieldsSSR as never, { props: {} }).body;
        try {
          const labels = [...host.querySelectorAll<HTMLLabelElement>('label')];
          const controls = [...host.querySelectorAll<HTMLElement>(selector)];

          expect(labels).toHaveLength(2);
          expect(controls).toHaveLength(2);
          expect(controls[0].id).toBeTruthy();
          expect(controls[1].id).toBeTruthy();
          expect(controls[0].id).not.toBe(controls[1].id);
          expect(labels[0].htmlFor).toBe(controls[0].id);
          expect(labels[1].htmlFor).toBe(controls[1].id);
        } finally {
          host.remove();
        }
      });

      it('keeps generated and explicit IDs stable across SSR and hydration', () => {
        const ServerComponent = compileServerComponent(filename);
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

        try {
          // 1. Omitted ID: server-rendered ID must match hydrated DOM without mismatch.
          const autoHost = createHost();
          const autoProps = { ...baseProps(), label: 'Name' };
          const autoSsr = renderServer(ServerComponent, { props: autoProps, idPrefix: 'ssr-auto' });
          autoHost.innerHTML = autoSsr.body;

          const ssrAutoLabel = autoHost.querySelector<HTMLLabelElement>('label')!;
          const ssrAutoControl = autoHost.querySelector<HTMLElement>(selector)!;
          const ssrAutoId = ssrAutoControl.id;

          expect(ssrAutoId).toBeTruthy();
          expect(ssrAutoLabel.htmlFor).toBe(ssrAutoId);

          hydrateInto(autoHost, Component, autoProps);

          expect(autoHost.querySelector<HTMLElement>(selector)).toBe(ssrAutoControl);
          expect(ssrAutoControl.id).toBe(ssrAutoId);
          expect(ssrAutoLabel.htmlFor).toBe(ssrAutoId);
          expect(ssrAutoLabel.control).toBe(ssrAutoControl);

          // 2. Explicit ID: survives SSR and hydration intact.
          const explicitHost = createHost();
          const explicitProps = { ...baseProps(), label: 'Name', id: 'explicit-hydrated-id' };
          const explicitSsr = renderServer(ServerComponent, {
            props: explicitProps,
            idPrefix: 'ssr-explicit'
          });
          explicitHost.innerHTML = explicitSsr.body;

          const ssrExplicitLabel = explicitHost.querySelector<HTMLLabelElement>('label')!;
          const ssrExplicitControl = explicitHost.querySelector<HTMLElement>(selector)!;

          expect(ssrExplicitControl.id).toBe('explicit-hydrated-id');
          expect(ssrExplicitLabel.htmlFor).toBe('explicit-hydrated-id');

          hydrateInto(explicitHost, Component, explicitProps);

          expect(explicitHost.querySelector<HTMLElement>(selector)).toBe(ssrExplicitControl);
          expect(ssrExplicitControl.id).toBe('explicit-hydrated-id');
          expect(ssrExplicitLabel.htmlFor).toBe('explicit-hydrated-id');
          expect(ssrExplicitLabel.control).toBe(ssrExplicitControl);

          expect(warnSpy).not.toHaveBeenCalled();
        } finally {
          warnSpy.mockRestore();
        }
      });
    });
  }
});
