<script lang="ts">
	import { Menu, X } from "@lucide/svelte";
	import favicon from "../assets/favicon.png";
	import { getLocalUrl } from "../i18n/utils";

	interface Props {
		lang: string;
		currentPath: string;
		translations: {
			name: string;
			magic: string;
			neoroute: string;
			main: string;
			github: string;
		};
	}

	let { lang, currentPath, translations }: Props = $props();

	let isMenuOpen = $state(false);

	function isSelected(link: string) {
		const project = link.match(/\/(magic|neoroute)(?:\/|$)/)?.[1];
		return project !== undefined && currentPath.includes(`/${project}/`);
	}

	const links = [
		{
			name: translations.neoroute,
			link: getLocalUrl(lang, "/neoroute/getting-started/introduction"),
		},
		{
			name: translations.magic,
			link: getLocalUrl(lang, "/magic/getting-started/introduction"),
		},
		{
			name: translations.main,
			link: "https://liphium.com",
		},
		{
			name: translations.github,
			link: "https://github.com/Liphium",
		},
	];

	function toggleMenu() {
		isMenuOpen = !isMenuOpen;
		if (isMenuOpen) {
			document.body.style.overflow = "hidden";
		} else {
			document.body.style.overflow = "";
		}
	}

	function closeMenu() {
		isMenuOpen = false;
		document.body.style.overflow = "";
	}
</script>

<!-- Desktop nav -->
<div
	class="hidden md:flex justify-center sticky top-1 left-0 z-10 px-4 py-2 pointer-events-none"
>
	<div
		class="flex items-center gap-6 pointer-events-auto rounded-full border-2 border-bg-500 px-4 py-[9px] font-mono text-bg-100 backdrop-blur-2xl"
	>
		<!-- Logo and brand -->
		<div class="flex items-center gap-2">
			<img src={favicon.src} alt="Logo" class="w-5 h-5 rounded-sm" />
			<a
				class="nav-pill-link font-bold"
				href="/">{translations.name}</a
			>
		</div>

		<!-- Desktop navigation links -->
		{#each links as link}
			<a
				class="nav-pill-link"
				class:text-p-blue-100={isSelected(link.link)}
				class:current={isSelected(link.link)}
				href={link.link}
			>
				{link.name}
			</a>
		{/each}
	</div>
</div>

<!-- Mobile nav -->
<div class="md:hidden sticky top-2 left-0 z-50 px-4 py-2">
	<div
		class="flex w-full items-center justify-between rounded-full border-2 border-bg-500 px-4 py-[9px] font-mono text-bg-100 backdrop-blur-2xl"
	>
		<!-- Logo and brand -->
		<div class="flex items-center gap-2">
			<img src={favicon.src} alt="Logo" class="w-5 h-5 rounded-sm" />
			<a
				class="nav-pill-link font-bold"
				href="/">{translations.name}</a
			>
		</div>

		<!-- Mobile menu button -->
		<button
			onclick={toggleMenu}
			class="relative flex justify-center items-center w-8 h-8 cursor-pointer"
			aria-label="Toggle menu"
		>
			<Menu
				class="w-6 h-6 text-bg-100 transition-opacity duration-300 {isMenuOpen
					? 'opacity-0'
					: 'opacity-100'}"
			/>
			<X
				class="w-6 h-6 text-bg-100 absolute transition-opacity duration-300 {isMenuOpen
					? 'opacity-100'
					: 'opacity-0'}"
			/>
		</button>
	</div>
</div>

<!-- Mobile menu overlay -->
<div
	role="button"
	tabindex="0"
	onclick={(e) => {
		if (e.target === e.currentTarget) {
			closeMenu();
		}
	}}
	onkeydown={(e) => {
		if (e.key === "Escape") {
			closeMenu();
		}
	}}
	class="fixed inset-0 bg-bg-800/80 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
	class:invisible={!isMenuOpen}
	class:opacity-0={!isMenuOpen}
	class:opacity-100={isMenuOpen}
	class:pointer-events-none={!isMenuOpen}
>
	<div
		class="flex flex-col items-center justify-center h-full gap-8 font-mono text-bg-100"
	>
		{#each links as link}
			<a
				onclick={closeMenu}
				class={`text-2xl border-b-2 transition-colors ${isSelected(link.link) ? "border-p-blue-200 text-p-blue-200" : "border-transparent"} hover:border-bg-100`}
				href={link.link}
			>
				{link.name}
			</a>
		{/each}
	</div>
</div>

<style>
	.nav-pill-link {
		position: relative;
	}

	.nav-pill-link::after {
		position: absolute;
		inset: auto 0 -2px;
		height: 2px;
		background: currentColor;
		opacity: 0;
		content: "";
		transition: opacity 150ms;
	}

	.nav-pill-link:is(:hover, :focus-visible, .current)::after {
		opacity: 1;
	}
</style>
