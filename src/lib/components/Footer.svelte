<script lang="ts">
	import type { SocialLink } from '$lib/server/db/schema';

	let { socialLinks = [] }: { socialLinks: SocialLink[] } = $props();
</script>

<footer class="border-t border-white/10 py-12">
	<div
		class="mx-auto flex max-w-6xl flex-col gap-6 px-6 sm:flex-row sm:items-center sm:justify-between"
	>
		<div class="space-y-3">
			<a
				href="/"
				aria-label="La Yaung Htut — Home"
				class="inline-block transition hover:opacity-80"
			>
				<img
					src="/lyh_symbol_reversed.svg"
					alt=""
					aria-hidden="true"
					class="h-6 w-6 text-paper opacity-80"
					width="24"
					height="24"
				/>
			</a>
			<div>
				<p class="font-display text-paper">La Yaung Htut</p>
				<p class="text-sm text-paper/50">Building digital things that matter.</p>
			</div>
		</div>

		{#if socialLinks.length > 0}
			<ul class="flex gap-4">
				{#each socialLinks as link (link.id)}
					<li>
						<a href={link.url} class="text-sm text-paper/60 hover:text-accent" rel="me noopener">
							{link.label}
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</footer>
