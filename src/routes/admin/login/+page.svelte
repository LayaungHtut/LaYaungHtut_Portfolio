<script lang="ts">
	import { enhance } from '$app/forms';
	let { form } = $props();
</script>

<svelte:head>
	<title>Admin login</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="flex min-h-screen items-center justify-center bg-surface-dim px-6">
	<div class="w-full max-w-sm rounded-2xl border border-border bg-surface p-8 shadow-sm">
		<h1 class="text-lg font-semibold text-gray-900">Admin sign in</h1>
		<p class="mt-1 text-sm text-gray-500">La Yaung Htut — Portfolio CMS</p>

		<form method="POST" use:enhance class="mt-6 space-y-4">
			{#if form?.message}
				<p class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
					{form.message}
				</p>
			{/if}

			<div>
				<label for="email" class="block text-sm font-medium text-gray-700">Email</label>
				<input
					id="email"
					name="email"
					type="email"
					autocomplete="username"
					required
					value={form?.email ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>

			<div>
				<label for="password" class="block text-sm font-medium text-gray-700">Password</label>
				<input
					id="password"
					name="password"
					type="password"
					autocomplete="current-password"
					required
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>

			<div>
				<label for="code" class="block text-sm font-medium text-gray-700">
					Authenticator code
					<span class="font-normal text-gray-400">(if 2FA is enabled)</span>
				</label>
				<input
					id="code"
					name="code"
					type="text"
					inputmode="numeric"
					autocomplete="one-time-code"
					maxlength="6"
					placeholder="123456"
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm tracking-widest"
				/>
			</div>

			<label class="flex items-center gap-2 text-sm text-gray-600">
				<input type="checkbox" name="remember" class="rounded border-gray-300" />
				Remember me
			</label>

			<button
				type="submit"
				class="w-full rounded-md bg-gray-900 py-2 text-sm font-medium text-white hover:bg-gray-800"
			>
				Log in
			</button>
		</form>

		<p class="mt-6 text-xs text-gray-400">
			No public registration. Accounts are created via <code>npm run admin:create</code>.
		</p>
	</div>
</div>
