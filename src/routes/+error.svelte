<script lang="ts">
	import { page } from '$app/state';

	const notFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{notFound ? 'Not found' : 'Error'} — La Yaung Htut</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main
	class="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center text-paper"
>
	<p class="font-mono text-xs tracking-[0.2em] text-accent uppercase">Error {page.status}</p>
	<h1 class="mt-4 font-display text-4xl font-semibold sm:text-5xl">
		{notFound ? 'This page wandered off.' : 'Something broke on my end.'}
	</h1>
	<p class="mt-4 max-w-md text-paper/70">
		{notFound
			? "The link may be old or mistyped. Let's get you back on track."
			: (page.error?.message ?? 'Please try again in a moment.')}
	</p>
	<nav class="mt-10 flex flex-wrap justify-center gap-4 text-sm" aria-label="Recovery links">
		<a href="/" class="rounded-full bg-accent px-5 py-2 font-medium text-ink hover:bg-accent-strong"
			>Back home</a
		>
		<a href="/work" class="rounded-full border border-paper/20 px-5 py-2 hover:border-accent"
			>See my work</a
		>
		<a href="/contact" class="rounded-full border border-paper/20 px-5 py-2 hover:border-accent"
			>Contact me</a
		>
	</nav>
</main>
