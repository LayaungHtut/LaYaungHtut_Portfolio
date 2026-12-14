<script lang="ts">
	import Nav from '$lib/components/Nav.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import AskLaYaung from '$lib/components/AskLaYaung.svelte';
	import CustomCursor from '$lib/components/CustomCursor.svelte';
	import LoadingScreen from '$lib/components/LoadingScreen.svelte';

	let { data, children } = $props();
</script>

<svelte:head>
	<meta property="og:site_name" content="La Yaung Htut" />
</svelte:head>

<LoadingScreen />

<div class="flex min-h-screen flex-col bg-ink text-paper">
	<a
		href="#main"
		class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded focus:bg-accent focus:px-4 focus:py-2 focus:text-ink"
	>
		Skip to content
	</a>
	<Nav />
	<main id="main" class="flex-1">
		{@render children()}
	</main>
	<Footer socialLinks={data.socialLinks} />
	<AskLaYaung />
	<CustomCursor />
</div>
