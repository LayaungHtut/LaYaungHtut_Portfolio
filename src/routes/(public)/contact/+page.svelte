<script lang="ts">
	import { enhance } from '$app/forms';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Contact — La Yaung Htut</title>
	<meta name="description" content="Get in touch with La Yaung Htut." />
</svelte:head>

<section class="mx-auto max-w-2xl px-6 py-20">
	<h1 class="font-display text-4xl font-semibold">Let's connect</h1>

	{#if form?.success}
		<p class="mt-8 rounded-xl border border-accent/30 bg-accent/10 p-4 text-accent" role="status">
			Thanks — your message has been sent.
		</p>
	{:else}
		<form method="POST" use:enhance class="mt-10 space-y-5">
			{#if form?.message}
				<p class="rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-red-300" role="alert">
					{form.message}
				</p>
			{/if}

			<div>
				<label for="name" class="block text-sm text-paper/70">Name</label>
				<input
					id="name"
					name="name"
					type="text"
					required
					value={form?.values?.name ?? ''}
					class="mt-1 w-full rounded-lg border border-white/10 bg-ink-soft px-4 py-3 text-paper"
				/>
				{#if form?.errors?.name}<p class="mt-1 text-sm text-red-300">{form.errors.name[0]}</p>{/if}
			</div>

			<div>
				<label for="email" class="block text-sm text-paper/70">Email</label>
				<input
					id="email"
					name="email"
					type="email"
					required
					value={form?.values?.email ?? ''}
					class="mt-1 w-full rounded-lg border border-white/10 bg-ink-soft px-4 py-3 text-paper"
				/>
				{#if form?.errors?.email}<p class="mt-1 text-sm text-red-300">
						{form.errors.email[0]}
					</p>{/if}
			</div>

			<div>
				<label for="message" class="block text-sm text-paper/70">Message</label>
				<textarea
					id="message"
					name="message"
					rows="5"
					required
					class="mt-1 w-full rounded-lg border border-white/10 bg-ink-soft px-4 py-3 text-paper"
					>{form?.values?.message ?? ''}</textarea
				>
				{#if form?.errors?.message}<p class="mt-1 text-sm text-red-300">
						{form.errors.message[0]}
					</p>{/if}
			</div>

			<button type="submit" class="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink">
				Send message
			</button>
		</form>
	{/if}

	{#if data.socialLinks.length > 0}
		<div class="mt-16">
			<h2 class="font-mono text-xs tracking-[0.2em] text-paper/50 uppercase">Elsewhere</h2>
			<ul class="mt-3 flex flex-wrap gap-4">
				{#each data.socialLinks as link (link.id)}
					<li>
						<a href={link.url} class="text-sm text-paper/70 hover:text-accent" rel="me noopener"
							>{link.label}</a
						>
					</li>
				{/each}
				<li>
					<a href="/La_Yaung_Htut_CV.pdf" download class="text-sm text-paper/70 hover:text-accent"
						>Download CV</a
					>
				</li>
			</ul>
		</div>
	{/if}
</section>
