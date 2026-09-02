<script lang="ts">
  import { M3Input, M3Select } from '$lib/index';

  let email = $state('');
  let role = $state('member');

  const invalid = $derived(email.length > 0 && !email.includes('@'));
</script>

<div class="grid gap-4 sm:grid-cols-2">
  <M3Input
    label="Email"
    type="email"
    bind:value={email}
    required
    helper="We only use this to sign you in."
    error={invalid ? 'That is not an email address.' : undefined}
  />

  <M3Select
    label="Role"
    bind:value={role}
    options={[
      { value: 'member', label: 'Member' },
      { value: 'lead', label: 'Lead' },
      { value: 'mentor', label: 'Mentor' }
    ]}
    helper="Controls what they can edit."
  />
</div>

<!--
  M3Input `type` is text | number | email | url | date | password, plus
  placeholder, disabled, id and class. For a value that does not live in a
  plain $state, use the oninput / onchange handlers instead of bind:.
-->
