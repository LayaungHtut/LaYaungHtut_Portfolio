<script lang="ts">
	import '../layout.css';
	import { page } from '$app/state';
	import AdminSidebar from '$lib/components/admin/AdminSidebar.svelte';
	import AdminHeader from '$lib/components/admin/AdminHeader.svelte';

	let { data, children } = $props();
	const isLoginPage = $derived(page.url.pathname === '/admin/login');
</script>

<svelte:head>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

{#if isLoginPage}
	<div class="bg-surface-dim text-gray-900">
		{@render children()}
	</div>
{:else}
	<div class="flex min-h-screen bg-surface-dim text-gray-900">
		<AdminSidebar role={data.user?.role ?? ''} />
		<div class="flex flex-1 flex-col">
			<AdminHeader userName={data.user?.name ?? ''} userRole={data.user?.role ?? ''} />
			<main class="flex-1 overflow-y-auto p-8">
				{@render children()}
			</main>
		</div>
	</div>
{/if}
