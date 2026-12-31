<script lang="ts">
  import wordmark from '@frc2064/ui/assets/wordmark.png';

  let { alt = '2064 Panther Project' }: { alt?: string } = $props();
</script>

<img src={wordmark} {alt} width="76" height="28" class="brand-mark block shrink-0" />
