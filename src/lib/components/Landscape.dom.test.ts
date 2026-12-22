import { createRawSnippet, mount, unmount } from 'svelte';
import { describe, expect, it } from 'vitest';
import LandscapeBand from './LandscapeBand.svelte';
import LandscapeMark from './LandscapeMark.svelte';
import LandscapeScene from './LandscapeScene.svelte';

const variants = ['canopy', 'cacao', 'bromeliad', 'liana', 'banyan', 'kapok', 'rhizome', 'monstera', 'heliconia'] as const;

describe('dashboard landscapes', () => {
  it('keeps each gradient and tree reference inside its own band', async () => {
    const target = document.createElement('div');
    const children = createRawSnippet(() => ({ render: () => '<button>Sync</button>' }));
    const bands = [
      mount(LandscapeBand, { target, props: { title: 'Overview', description: '3 runs', children } }),
      mount(LandscapeBand, { target, props: { title: 'Dashboard', variant: 'canopy' } })
    ];

    expect(target.querySelectorAll('h1')).toHaveLength(2);
    expect(target.querySelectorAll('p')).toHaveLength(1);
    expect(target.querySelector('.type-num')?.textContent).toBe('3 runs');
    expect(target.querySelector('button')?.textContent).toBe('Sync');
    const scenes = [...target.querySelectorAll('svg[aria-hidden="true"]')];
    expect(scenes.map(scene => scene.getAttribute('data-landscape'))).toEqual(['canopy', 'canopy']);
    for (const scene of scenes) {
      const ids = [...scene.querySelectorAll('[id]')].map(node => node.id);
      expect(ids).toHaveLength(3);
      for (const id of ids) expect(target.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
      for (const tree of scene.querySelectorAll('use')) {
        expect(ids).toContain(tree.getAttribute('href')?.slice(1));
      }
      expect(scene.querySelector('path[fill^="url"]')?.getAttribute('fill'))
        .toBe(`url(#${scene.querySelector('linearGradient')?.id})`);
    }
    for (const band of bands) await unmount(band);
  });

  it('draws a different silhouette for every plant, even without color', async () => {
    const target = document.createElement('div');
    const scenes = variants.map(variant => mount(LandscapeScene, { target, props: { variant } }));
    const drawings = [...target.querySelectorAll('svg')].map(svg =>
      [...svg.querySelectorAll('path')].map(path => path.getAttribute('d')).join(' ')
    );
    expect(new Set(drawings).size).toBe(variants.length);
    for (const scene of scenes) await unmount(scene);
  });

  it('uses distinct icons and defaults to a decorative Canopy mark', async () => {
    const target = document.createElement('div');
    const marks = [
      mount(LandscapeMark, { target }),
      ...variants.slice(1).map(variant =>
        mount(LandscapeMark, { target, props: { variant, size: 48, alt: variant } })
      )
    ];
    const icons = [...target.querySelectorAll('img')];
    expect(new Set(icons.map(icon => icon.src)).size).toBe(variants.length);
    expect(icons.map(icon => icon.alt)).toEqual(['', ...variants.slice(1)]);
    expect(icons.map(icon => [icon.width, icon.height])).toEqual([[32, 32], ...variants.slice(1).map(() => [48, 48])]);
    for (const mark of marks) await unmount(mark);
  });
});
