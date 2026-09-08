<script lang="ts">
	/**
	 * A form-action button that requires a native confirm() before submitting.
	 * Kept dependency-free and fully keyboard/screen-reader accessible by
	 * relying on the browser's own confirm dialog rather than a custom modal.
	 */
	let {
		confirmText,
		label,
		variant = 'danger'
	}: { confirmText: string; label: string; variant?: 'danger' | 'default' } = $props();

	function onclick(e: MouseEvent) {
		if (!confirm(confirmText)) e.preventDefault();
	}

	const classes = $derived(
		variant === 'danger' ? 'text-red-600 hover:text-red-800' : 'text-gray-600 hover:text-gray-900'
	);
</script>

<button type="submit" {onclick} class={`text-sm font-medium ${classes}`}>
	{label}
</button>
