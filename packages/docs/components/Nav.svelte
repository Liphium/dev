<script lang="ts">
	interface Props {
		title: string;
		href: string;
		logo?: string;
		links: { name: string; link: string; current: boolean }[];
	}

	let { title, href, logo, links }: Props = $props();
	let menuOpen = $state(false);

	$effect(() => {
		if (!menuOpen) return;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => { document.body.style.overflow = previousOverflow; };
	});

	function closeMenu() {
		menuOpen = false;
	}
</script>

<svelte:window
	onkeydown={(event) => { if (event.key === "Escape") closeMenu(); }}
	onresize={() => { if (menuOpen && matchMedia("(min-width: 48rem)").matches) closeMenu(); }}
/>

{#snippet brand()}
	<a {href} onclick={closeMenu} class="flex min-w-0 items-center gap-2 font-bold">
		{#if logo}
			<img src={logo} alt="" class="h-5 w-5 shrink-0 rounded-sm" />
		{/if}
		<span class="nav-pill-label min-w-0"><span class="block truncate">{title}</span></span>
	</a>
{/snippet}

<header class="sticky top-1 z-10 hidden justify-center px-4 py-2 md:flex pointer-events-none">
	<nav aria-label="Main navigation" class="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-full border-2 border-bg-500 px-4 py-[9px] font-mono text-bg-100 backdrop-blur-2xl">
		{@render brand()}
		{#each links as link}
			<a href={link.link} aria-current={link.current ? "page" : undefined}>
				<span class="nav-pill-label">{link.name}</span>
			</a>
		{/each}
	</nav>
</header>

<header class="mobile-header sticky top-2 px-4 py-2 md:hidden" class:menu-open={menuOpen}>
	<div class="flex w-full items-center justify-between gap-2 rounded-full border-2 border-bg-500 px-4 py-[9px] font-mono text-bg-100 backdrop-blur-2xl">
		{@render brand()}
		<button
			type="button"
			onclick={() => { menuOpen = !menuOpen; }}
			class="flex h-8 w-8 shrink-0 cursor-pointer touch-manipulation items-center justify-center"
			aria-label="Toggle menu"
			aria-controls="mobile-main-navigation"
			aria-expanded={menuOpen}
		>
			<svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
				{#if menuOpen}
					<path d="m6 6 12 12M18 6 6 18" />
				{:else}
					<path d="M4 6h16M4 12h16M4 18h16" />
				{/if}
			</svg>
		</button>
	</div>
</header>

<div
	class="mobile-overlay fixed inset-0 z-70 bg-bg-800/80 backdrop-blur-sm md:hidden"
	class:menu-open={menuOpen}
	inert={!menuOpen}
>
	<button type="button" tabindex="-1" aria-label="Close menu" onclick={closeMenu} class="absolute inset-0"></button>
	<nav id="mobile-main-navigation" aria-label="Main navigation" class="pointer-events-none relative flex h-full flex-col items-center justify-center-safe gap-8 overflow-y-auto px-4 py-24 text-center font-mono text-2xl text-bg-100">
		{#each links as link}
			<a href={link.link} onclick={closeMenu} aria-current={link.current ? "page" : undefined} class="pointer-events-auto">
				<span class="nav-pill-label">{link.name}</span>
			</a>
		{/each}
	</nav>
</div>

<style>
	.mobile-header {
		z-index: 50;
		transition: z-index 0s 180ms;
	}

	.mobile-header.menu-open {
		z-index: 80;
		transition-delay: 0s;
	}

	.mobile-overlay {
		visibility: hidden;
		opacity: 0;
		pointer-events: none;
		transition: opacity 180ms ease-out, visibility 0s 180ms;
	}

	.mobile-overlay.menu-open {
		visibility: visible;
		opacity: 1;
		pointer-events: auto;
		transition-delay: 0s;
	}

	@media (prefers-reduced-motion: reduce) {
		.mobile-header,
		.mobile-overlay {
			transition: none;
		}
	}

	.nav-pill-label {
		position: relative;
	}

	.nav-pill-label::after {
		position: absolute;
		inset: auto 0 -2px;
		height: 2px;
		background: currentColor;
		opacity: 0;
		content: "";
		transition: opacity 150ms;
	}

	a[aria-current="page"] {
		color: var(--color-p-blue-100);
	}

	a:not([aria-current="page"]):is(:hover, :focus-visible) {
		color: var(--color-bg-100);
	}

	a:is(:hover, :focus-visible, [aria-current="page"]) .nav-pill-label::after {
		opacity: 1;
	}
</style>
