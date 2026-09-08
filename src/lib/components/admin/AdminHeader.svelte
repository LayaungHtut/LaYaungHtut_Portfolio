<script lang="ts">
	let { userName, userRole }: { userName: string; userRole: string } = $props();
</script>

<header class="flex items-center justify-between border-b border-border bg-surface px-6 py-4">
	<div>
		<p class="text-sm text-gray-500">Signed in as</p>
		<p class="text-sm font-medium text-gray-900">
			{userName} · <span class="uppercase">{userRole}</span>
		</p>
	</div>
	<div class="flex items-center gap-3">
		<a href="/" class="text-sm text-gray-500 hover:text-gray-900" target="_blank" rel="noopener"
			>View site ↗</a
		>
		<form method="POST" action="/admin/logout">
			<button
				type="submit"
				class="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-surface-dim"
			>
				Log out
			</button>
		</form>
	</div>
</header>
