<script lang="ts">
	import { page } from '$app/state';
	import { canAccessAdminPath } from '$lib/adminAccess';

	let { role = '' }: { role?: string } = $props();

	const sections = [
		{
			label: 'Overview',
			items: [{ href: '/admin', label: 'Overview' }]
		},
		{
			label: 'Content',
			items: [
				{ href: '/admin/projects', label: 'Projects' },
				{ href: '/admin/github', label: 'GitHub' },
				{ href: '/admin/content', label: 'About / Content' },
				{ href: '/admin/technologies', label: 'Skills' },
				{ href: '/admin/journey', label: 'Journey' },
				{ href: '/admin/lab', label: 'Lab' },
				{ href: '/admin/now', label: 'Now' }
			]
		},
		{
			label: 'AI',
			items: [
				{ href: '/admin/ai/knowledge', label: 'AI Knowledge' },
				{ href: '/admin/ai/faqs', label: 'FAQs' }
			]
		},
		{
			label: 'Media',
			items: [{ href: '/admin/media', label: 'Media Library' }]
		},
		{
			label: 'Settings',
			items: [{ href: '/admin/settings', label: 'Settings' }]
		}
	];

	const visibleSections = $derived(
		sections
			.map((s) => ({ ...s, items: s.items.filter((i) => canAccessAdminPath(role, i.href)) }))
			.filter((s) => s.items.length > 0)
	);

	function isActive(href: string) {
		return href === '/admin' ? page.url.pathname === '/admin' : page.url.pathname.startsWith(href);
	}
</script>

<nav
	class="flex h-full w-60 flex-shrink-0 flex-col gap-6 border-r border-border bg-surface px-4 py-6"
	aria-label="Admin"
>
	<a href="/admin" class="flex items-center gap-2.5 px-2 text-sm font-semibold text-gray-900">
		<img
			src="/lyh_symbol_primary.svg"
			alt=""
			aria-hidden="true"
			class="h-5 w-5 shrink-0"
			width="20"
			height="20"
		/>
		<span>Portfolio CMS</span>
	</a>

	{#each visibleSections as section (section.label)}
		<div>
			<p class="px-2 text-xs font-semibold tracking-wide text-gray-400 uppercase">
				{section.label}
			</p>
			<ul class="mt-2 space-y-1">
				{#each section.items as item (item.href)}
					<li>
						<a
							href={item.href}
							class={`block rounded-md px-2 py-1.5 text-sm ${
								isActive(item.href)
									? 'bg-gray-900 text-white'
									: 'text-gray-600 hover:bg-surface-dim'
							}`}
							aria-current={isActive(item.href) ? 'page' : undefined}
						>
							{item.label}
						</a>
					</li>
				{/each}
			</ul>
		</div>
	{/each}
</nav>
