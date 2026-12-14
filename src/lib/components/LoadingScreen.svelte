<script lang="ts">
	import { onMount } from 'svelte';

	const ANIMATION_MS = 2800;
	const EXIT_MS = 500;
	const MAX_WAIT_MS = 4500;

	let visible = $state(true);
	let exiting = $state(false);

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			visible = false;
			return;
		}

		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		let animationDone = false;
		let pageLoaded = document.readyState === 'complete';
		let dismissed = false;
		let animTimer: ReturnType<typeof setTimeout> | undefined;
		let exitTimer: ReturnType<typeof setTimeout> | undefined;
		let maxTimer: ReturnType<typeof setTimeout> | undefined;

		function restoreScroll() {
			document.body.style.overflow = prevOverflow;
		}

		function dismiss() {
			if (dismissed) return;
			dismissed = true;
			clearTimeout(animTimer);
			clearTimeout(maxTimer);
			window.removeEventListener('load', onLoad);
			window.removeEventListener('keydown', onKeydown);

			exiting = true;
			restoreScroll();

			exitTimer = setTimeout(() => {
				visible = false;
			}, EXIT_MS);
		}

		function maybeDismiss() {
			if (animationDone && pageLoaded) {
				dismiss();
			}
		}

		function onLoad() {
			pageLoaded = true;
			maybeDismiss();
		}

		function onKeydown(e: KeyboardEvent) {
			if (e.key === 'Escape') {
				dismiss();
			}
		}

		if (!pageLoaded) {
			window.addEventListener('load', onLoad, { once: true });
		}
		window.addEventListener('keydown', onKeydown);

		animTimer = setTimeout(() => {
			animationDone = true;
			maybeDismiss();
		}, ANIMATION_MS);

		maxTimer = setTimeout(() => {
			dismiss();
		}, MAX_WAIT_MS);

		return () => {
			clearTimeout(animTimer);
			clearTimeout(exitTimer);
			clearTimeout(maxTimer);
			window.removeEventListener('load', onLoad);
			window.removeEventListener('keydown', onKeydown);
			restoreScroll();
		};
	});
</script>

<svelte:head>
	<noscript>
		<style>
			.lyh-loader {
				display: none !important;
			}
		</style>
	</noscript>
</svelte:head>

{#if visible}
	<div
		class="lyh-loader"
		class:exiting
		role="status"
		aria-live="polite"
		aria-label="Loading La Yaung Htut portfolio"
		aria-hidden={exiting ? 'true' : undefined}
	>
		<div class="lyh-stage">
			<div class="lyh-center">
				<div class="lyh-ring"></div>
				<div class="lyh-ring two"></div>
				<div class="lyh-cross"></div>

				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 120 120"
					width="156"
					height="156"
					role="img"
					aria-labelledby="lyh-loader-title"
				>
					<title id="lyh-loader-title">Animated L Y H monogram</title>
					<defs>
						<path
							id="lyh-loader-mark"
							pathLength="1000"
							d="M18,18 H32 V60 L88,32 V18 H102 V74 H88 V46 L32,74 V88 H102 V102 H18 Z"
						/>
						<clipPath id="lyh-loader-shape">
							<use href="#lyh-loader-mark" />
						</clipPath>
						<linearGradient id="lyh-loader-shine" x1="0" x2="1" y1="0" y2="0">
							<stop stop-color="#38bdf8" stop-opacity="0" />
							<stop offset=".5" stop-color="#a5f3fc" stop-opacity=".9" />
							<stop offset="1" stop-color="#38bdf8" stop-opacity="0" />
						</linearGradient>
						<mask
							id="lyh-loader-reveal"
							maskUnits="userSpaceOnUse"
							x="0"
							y="0"
							width="120"
							height="120"
						>
							<rect class="lyh-wipe" x="-12" y="-12" width="144" height="144" fill="white" />
						</mask>
					</defs>
					<g class="lyh-assembly">
						<use href="#lyh-loader-mark" class="lyh-outline" />
						<use href="#lyh-loader-mark" class="lyh-solid" />
						<g clip-path="url(#lyh-loader-shape)">
							<rect
								class="lyh-glint"
								x="-30"
								y="-25"
								width="35"
								height="170"
								fill="url(#lyh-loader-shine)"
								transform="skewX(-18)"
							/>
						</g>
					</g>
				</svg>
			</div>

			<div class="lyh-identity">LA YAUNG HTUT</div>
		</div>
	</div>
{/if}

<style>
	.lyh-loader {
		--logo-ink: #f1f5f9;
		--logo-accent: #67e8f9;
		position: fixed;
		inset: 0;
		z-index: 90;
		isolation: isolate;
		overflow: hidden;
		display: grid;
		place-items: center;
		background: radial-gradient(ellipse at 50% 49%, #15253b 0%, #0c1423 42%, #0a0a0c 80%);
		opacity: 1;
		transform: scale(1);
		transition:
			opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1),
			transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
	}

	.lyh-loader.exiting {
		opacity: 0;
		transform: scale(1.03);
		pointer-events: none;
	}

	.lyh-loader::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background-image:
			linear-gradient(#7799bd0b 1px, transparent 1px),
			linear-gradient(90deg, #7799bd0b 1px, transparent 1px);
		background-size: 36px 36px;
		mask-image: radial-gradient(ellipse, #000, transparent 72%);
	}

	.lyh-stage {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 28px;
	}

	.lyh-center {
		position: relative;
		display: grid;
		place-items: center;
		width: 230px;
		height: 230px;
	}

	.lyh-center svg {
		width: 156px;
		height: 156px;
		overflow: visible;
	}

	.lyh-ring {
		position: absolute;
		inset: 0;
		border: 1px solid #7dd3fc42;
		border-radius: 50%;
		animation: lyh-ring 2.8s ease-out both;
		pointer-events: none;
	}

	.lyh-ring.two {
		inset: 20px;
		animation-delay: 0.16s;
	}

	.lyh-cross {
		position: absolute;
		width: 8px;
		height: 8px;
		background: #67e8f9;
		border-radius: 50%;
		box-shadow: 0 0 15px #67e8f9;
		left: 50%;
		top: 50%;
		animation: lyh-flash 2.8s ease-out both;
		pointer-events: none;
	}

	.lyh-identity {
		text-align: center;
		letter-spacing: 0.26em;
		font-size: 10px;
		font-family: var(--font-mono, ui-monospace, monospace);
		color: #8298b3;
		animation: lyh-caption 2.8s both;
	}

	.lyh-assembly {
		transform-origin: 60px 60px;
		animation: lyh-assemble 2.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}

	.lyh-outline {
		fill: none;
		stroke: var(--logo-accent, #38bdf8);
		stroke-width: 0.75;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1000;
		animation: lyh-trace 2.8s ease-in-out both;
	}

	.lyh-solid {
		fill: var(--logo-ink, #f1f5f9);
		mask: url(#lyh-loader-reveal);
	}

	.lyh-wipe {
		animation: lyh-wipe 2.8s cubic-bezier(0.65, 0, 0.2, 1) both;
	}

	.lyh-glint {
		animation: lyh-glint 2.8s ease-in-out both;
	}

	@keyframes lyh-ring {
		0% {
			opacity: 0;
			transform: scale(0.65);
		}
		25% {
			opacity: 0.8;
		}
		100% {
			opacity: 0;
			transform: scale(1.4);
		}
	}

	@keyframes lyh-flash {
		0%,
		43% {
			opacity: 0;
			transform: translate(-50%, -50%) scale(0);
		}
		50% {
			opacity: 0.5;
			transform: translate(-50%, -50%) scale(1);
		}
		80%,
		100% {
			opacity: 0;
			transform: translate(-50%, -50%) scale(5);
		}
	}

	@keyframes lyh-caption {
		0%,
		63% {
			opacity: 0;
			transform: translateY(5px);
		}
		100% {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes lyh-assemble {
		0% {
			opacity: 0;
			transform: scale(0.84) rotate(-5deg);
		}
		12% {
			opacity: 1;
		}
		75% {
			transform: scale(1.035) rotate(0deg);
		}
		100% {
			transform: scale(1);
			opacity: 1;
		}
	}

	@keyframes lyh-trace {
		0% {
			stroke-dashoffset: 1000;
			opacity: 0;
		}
		10% {
			opacity: 1;
		}
		52% {
			stroke-dashoffset: 0;
			opacity: 1;
		}
		75% {
			opacity: 0.8;
		}
		100% {
			stroke-dashoffset: 0;
			opacity: 0;
		}
	}

	@keyframes lyh-wipe {
		0%,
		36% {
			transform: translateX(-150px);
		}
		72%,
		100% {
			transform: translateX(0);
		}
	}

	@keyframes lyh-glint {
		0%,
		65% {
			transform: translateX(-100px);
			opacity: 0;
		}
		70% {
			opacity: 1;
		}
		93% {
			transform: translateX(155px);
			opacity: 1;
		}
		100% {
			transform: translateX(155px);
			opacity: 0;
		}
	}

	@media (max-width: 500px) {
		.lyh-center {
			width: 185px;
			height: 185px;
		}
		.lyh-center svg {
			width: 130px;
			height: 130px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.lyh-ring,
		.lyh-cross,
		.lyh-identity,
		.lyh-assembly,
		.lyh-outline,
		.lyh-wipe,
		.lyh-glint {
			animation: none;
		}
		.lyh-ring,
		.lyh-cross,
		.lyh-outline,
		.lyh-glint {
			opacity: 0;
		}
	}
</style>
