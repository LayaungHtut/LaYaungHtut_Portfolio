<script lang="ts">
	import { page } from '$app/state';

	const links = [
		{ href: '/work', label: 'Work' },
		{ href: '/about', label: 'About' },
		{ href: '/lab', label: 'Lab' },
		{ href: '/journey', label: 'Journey' },
		{ href: '/now', label: 'Now' },
		{ href: '/contact', label: 'Contact' }
	];

	let open = $state(false);
</script>

<header class="sticky top-0 z-40 border-b border-white/10 bg-ink/80 backdrop-blur">
	<nav class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4" aria-label="Primary">
		<a
			href="/"
			class="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-paper transition hover:text-accent sm:gap-3"
			aria-label="La Yaung Htut — Home"
		>
			<img
				src="/lyh_symbol_reversed.svg"
				alt=""
				aria-hidden="true"
				class="h-7 w-7 shrink-0 sm:h-8 sm:w-8"
				width="32"
				height="32"
			/>
			<span>La Yaung Htut</span>
		</a>

		<button
			type="button"
			class="text-paper md:hidden"
			aria-expanded={open}
			aria-controls="mobile-nav"
			onclick={() => (open = !open)}
		>
			<span class="sr-only">Toggle menu</span>
			{open ? '✕' : '☰'}
		</button>

		<ul class="hidden items-center gap-8 md:flex">
			{#each links as link (link.href)}
				<li>
					<a
						href={link.href}
						class="text-sm text-paper/70 transition hover:text-paper"
						aria-current={page.url.pathname === link.href ? 'page' : undefined}
					>
						{link.label}
					</a>
				</li>
			{/each}
			<li>
				<a
					href="/La_Yaung_Htut_CV.pdf"
					download
					class="rounded-full border border-accent/40 px-3 py-1.5 text-sm text-accent transition hover:bg-accent/10"
					>CV ↓</a
				>
			</li>
		</ul>
	</nav>

	{#if open}
		<ul id="mobile-nav" class="flex flex-col gap-1 border-t border-white/10 px-6 py-4 md:hidden">
			{#each links as link (link.href)}
				<li>
					<a
						href={link.href}
						class="block py-2 text-sm text-paper/80"
						onclick={() => (open = false)}
					>
						{link.label}
					</a>
				</li>
			{/each}
			<li>
				<a href="/La_Yaung_Htut_CV.pdf" download class="block py-2 text-sm text-accent"
					>Download CV</a
				>
			</li>
		</ul>
	{/if}
</header>
