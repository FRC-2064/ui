<script lang="ts">
  import { M3Input, M3Select, M3Textarea } from '$lib/index';

  let email = $state('');
  let role = $state('student');
  let prompt = $state('Follow WPILib Command-Based patterns and avoid modifying CAN IDs without asking.');

  const invalid = $derived(email.length > 0 && !email.includes('@'));
</script>

<div class="space-y-4">
  <div class="grid gap-4 sm:grid-cols-2">
    <M3Input
      label="Email"
      type="email"
      placeholder="student@2064.team"
      bind:value={email}
      required
      helper="Filled tonal field — focus reveals a crisp primary ring."
      error={invalid ? 'That is not an email address.' : undefined}
    />

    <M3Select
      label="Role"
      bind:value={role}
      options={[
        { value: 'viewer', label: 'Viewer' },
        { value: 'student', label: 'Student' },
        { value: 'mentor', label: 'Mentor' }
      ]}
      helper="Controls write access and approval gates."
    />
  </div>

  <M3Textarea
    label="Repository system instructions"
    bind:value={prompt}
    rows={2}
    helper="Optional prompt injected for every Discord forum thread on this repo."
  />
</div>
