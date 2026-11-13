<script lang="ts">
	import Laravel12Guide from '$lib/components/cicd/Laravel12Guide.svelte';

	type CicdTabId = 'Laravel 12' | '.NET' | 'NestJS';

	interface CicdTabConfig {
		id: CicdTabId;
		label: string;
		isSoon?: boolean;
		summary: string;
	}

	const tabs: CicdTabConfig[] = [
		{
			id: 'Laravel 12',
			label: 'Laravel 12',
			summary: '7 Bagian • Panduan Lengkap Deploy ke VPS'
		},
		{
			id: '.NET',
			label: '.NET',
			isSoon: true,
			summary: 'Panduan CI/CD GitHub Actions untuk .NET segera hadir'
		},
		{
			id: 'NestJS',
			label: 'NestJS',
			isSoon: true,
			summary: 'Panduan CI/CD GitHub Actions untuk NestJS segera hadir'
		}
	];

	let selectedTab = $state<CicdTabId>('Laravel 12');

	let activeTabConfig = $derived(tabs.find((t) => t.id === selectedTab) ?? tabs[0]);
</script>

<svelte:head>
	<title>CI/CD GitHub Actions (Laravel 12, .NET, NestJS) - Portal Sistem</title>
</svelte:head>

<main class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
	<!-- Hero Banner -->
	<div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-50 via-blue-50/40 to-white border border-indigo-100/80 p-8 sm:p-10 mb-8 shadow-sm">
		<div class="absolute -right-10 -bottom-10 w-72 h-72 bg-indigo-200/30 rounded-full blur-3xl pointer-events-none"></div>

		<div class="relative z-10 max-w-3xl">
			<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100/80 border border-indigo-200 text-indigo-800 text-xs font-semibold mb-3">
				<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
				Infrastructure &amp; DevOps • Automation
			</div>
			<h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
				CI/CD GitHub Actions
			</h1>
			<p class="text-slate-600 text-sm sm:text-base leading-relaxed mb-4">
				Dokumentasi teknis &amp; alur kerja <strong>GitHub Actions</strong> yang disesuaikan per stack (<strong>Laravel 12</strong>, <strong>.NET</strong>, dan <strong>NestJS</strong>) karena arsitektur build, runtime, serta proses deployment masing-masing berbeda.
			</p>

			<div class="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-700">
				<span class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold">Laravel 12 • Active</span>
				<span class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 font-semibold">.NET • Soon</span>
				<span class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 font-semibold">NestJS • Soon</span>
			</div>
		</div>
	</div>

	<!-- Stack Tabs Toolbar -->
	<div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
		<div class="flex flex-wrap items-center gap-2">
			{#each tabs as tab}
				<button
					type="button"
					onclick={() => (selectedTab = tab.id)}
					class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer {selectedTab === tab.id ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'}"
				>
					<span>{tab.label}</span>
					{#if tab.isSoon}
						<span class="px-1.5 py-0.5 text-[9px] font-semibold rounded-md {selectedTab === tab.id ? 'bg-white/20 text-white border border-white/30' : 'bg-amber-50 text-amber-700 border border-amber-200'}">
							Soon
						</span>
					{/if}
				</button>
			{/each}
		</div>

		<span class="text-xs font-semibold text-slate-500">
			{activeTabConfig.summary}
		</span>
	</div>

	<!-- Tab Content -->
	{#if selectedTab === 'Laravel 12'}
		<Laravel12Guide />
	{:else}
		<div class="bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-12 shadow-xs text-center max-w-2xl mx-auto">
			<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold mb-4">
				Coming Soon
			</div>
			<h2 class="text-2xl font-extrabold text-slate-900 mb-2">
				Panduan CI/CD GitHub Actions — {selectedTab}
			</h2>
			<p class="text-sm text-slate-600 leading-relaxed mb-6">
				Dokumentasi teknis alur CI/CD, konfigurasi secrets, dan workflow deployment untuk stack <strong>{selectedTab}</strong> sedang disiapkan dan akan segera tersedia di sini.
			</p>
			<button
				type="button"
				onclick={() => (selectedTab = 'Laravel 12')}
				class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
			>
				Kembali ke Panduan Laravel 12
			</button>
		</div>
	{/if}
</main>
