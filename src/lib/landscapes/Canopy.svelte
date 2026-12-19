<svelte:options namespace="svg" />

<script lang="ts">
  const id = $props.id();
</script>

<defs>
  <path
    id={`${id}-pine`}
    d="M0 0 -10 27 -5 25 -16 46 -9 44 -22 68 -13 64 -28 91 -3 86 -3 108 3 108 3 86 28 91 13 64 22 68 9 44 16 46 5 25 10 27Z"
  />
  <g id={`${id}-grove`}>
    <use href={`#${id}-pine`} transform="translate(0 26) scale(.7)" />
    <use href={`#${id}-pine`} transform="translate(24 6) scale(.92)" />
    <use href={`#${id}-pine`} transform="translate(45 33) scale(.65)" />
    <use href={`#${id}-pine`} transform="translate(62 24) scale(.76)" />
    <use href={`#${id}-pine`} transform="translate(83 0)" />
  </g>
</defs>
<g fill="var(--color-landscape-mist)">
  <path d="M205 90q6-13 29-10 15-30 39-6 17-4 27 9 22-1 27 7Z" />
  <path d="M536 53q9-9 28-8 16-18 33 0 19-1 28 8Z" />
</g>
<g fill="none" stroke="var(--color-landscape-ridge)" stroke-width="2.6" stroke-linecap="round">
  <path d="M362 52q9-1 13 6 2-7 11-9m7 23q7 0 10 5 1-6 8-8m-78 2q6 0 8 4 1-4 7-6" />
</g>
<path
  fill="var(--color-landscape-far)"
  d="M63 220 225 144 263 150 369 82 418 124 443 110 520 151 617 76 720 127V220Z"
/>
<path fill="var(--color-landscape-mist)" d="m316 116 53-34 49 42-33-18-2 8-16-13-20 15 3-9Z" />
<path fill="var(--color-landscape-middle)" d="M0 220Q105 213 181 169T325 158L402 180Q459 162 526 120T720 93V220Z" />
<g fill="var(--color-landscape-ridge)">
  <use href={`#${id}-grove`} transform="translate(215 151) scale(.42)" />
  <use href={`#${id}-grove`} transform="translate(257 135) scale(.51)" />
  <use href={`#${id}-grove`} transform="translate(304 157) scale(.39)" />
  <use href={`#${id}-grove`} transform="translate(504 124) scale(.58)" />
  <use href={`#${id}-grove`} transform="translate(568 93) scale(.76)" />
  <path d="M96 220Q222 149 303 177T480 167Q563 119 720 103V220Z" />
</g>
<g fill="var(--color-landscape-forest)">
  <use href={`#${id}-grove`} transform="translate(368 172) scale(.53)" />
  <use href={`#${id}-grove`} transform="translate(427 163) scale(.64)" />
  <use href={`#${id}-grove`} transform="translate(502 141) scale(.8)" />
  <use href={`#${id}-grove`} transform="translate(591 82) scale(1.2)" />
  <path d="M294 220Q389 202 460 200T720 126V220Z" />
</g>
<g fill="var(--color-landscape-foreground)">
  <use href={`#${id}-pine`} transform="translate(576 76) scale(1.5)" />
  <use href={`#${id}-pine`} transform="translate(638 28) scale(1.95)" />
  <use href={`#${id}-pine`} transform="translate(702 55) scale(1.74)" />
  <path d="M444 220Q602 182 720 184V220Z" />
</g>
