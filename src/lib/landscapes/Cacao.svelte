<svelte:options namespace="svg" />

<!-- Terraced fields behind a fruiting cacao branch. -->
<path fill="var(--color-landscape-mist)" d="M234 78q14-14 32-9 20-32 53-5 21-4 35 14Zm135-30q17-18 32-9 16-9 34 9Z" />
<path fill="var(--color-landscape-far)" d="M0 220Q182 177 269 127T441 124Q505 136 573 101T720 92V220Z" />
<path fill="var(--color-landscape-middle)" d="M90 220Q297 100 447 145T720 133V220Z" />
<g fill="var(--color-landscape-ridge)">
  <path d="M145 220Q262 155 410 174C538 188 538 111 720 120V220Z" />
  {#each [0, 1, 2, 3, 4] as i}
    <path transform={`translate(${306 + i * 38} ${157 + i * 2})`} d="M-3 18V0C-25 2-24-21-10-21Q0-40 12-21C29-18 18 5 3 0V18Z" />
  {/each}
</g>
<path fill="var(--color-landscape-forest)" d="M240 220C365 180 524 213 616 152Q652 130 720 132V220Z" />
<path fill="var(--color-landscape-middle)" d="M401 220Q547 195 631 155Q579 195 475 220Zm136 0Q621 184 658 156Q640 185 584 220Z" />
<g fill="var(--color-landscape-foreground)">
  <path d="M720 5Q670 48 586 54Q644 64 716 29L720 30ZM720 220V166Q667 215 546 220Z" />
  <path d="M678 40Q654-14 599 7Q623 42 678 40M606 54Q569 25 527 49Q571 74 606 54M607 57Q554 54 544 107Q589 104 607 57M686 43Q692 90 741 93Q734 49 686 43M635 50Q602 11 556 15Q577 47 635 50" />
  <path d="M649 49Q642 71 636 80M672 40L677 66" fill="none" stroke="var(--color-landscape-foreground)" stroke-width="6" />
  <path d="M697 206Q646 199 631 175Q670 169 697 206M687 197Q677 159 724 141V200Z" />
</g>
<g transform="translate(635 71) rotate(18)">
  <path fill="var(--color-landscape-foreground)" d="M0 0C-34 6-31 64 0 91C31 64 34 6 0 0Z" />
  <path fill="var(--color-landscape-sun)" d="M0 5C-27 12-23 61 0 83C23 61 27 12 0 5Z" />
  <path fill="var(--color-landscape-ridge)" d="M0 5Q-16 39 0 83Q-7 42 0 5M0 5Q22 42 0 83Q11 41 0 5" />
</g>
<g transform="translate(676 62) rotate(-11)">
  <path fill="var(--color-landscape-forest)" d="M0 0C-27 5-25 49 0 74C25 49 27 5 0 0Z" />
  <path fill="var(--color-landscape-middle)" d="M0 3Q-16 31 0 69Q-6 35 0 3M0 3Q20 38 0 69Q10 37 0 3" />
</g>
