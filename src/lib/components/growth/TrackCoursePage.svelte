<script lang="ts">
	import type { CourseModule } from '$lib/types/learning';

	interface TrackSummaryMeta {
		name: string;
		shortLabel: string;
		badgeClass: string;
	}

	interface Props {
		pageTitle: string;
		heroBadge: string;
		heroTitle: string;
		heroDescription: string;
		storagePrefix: string;
		username?: string | null;
		lessons: CourseModule[];
		tracks: TrackSummaryMeta[];
		flowTitle: string;
		flowSubtitle: string;
		flowLines: string[];
		dodTitle: string;
		dodQuote: string;
		dodHighlight: string;
		accent?: 'emerald' | 'rose';
	}

	let {
		pageTitle,
		heroBadge,
		heroTitle,
		heroDescription,
		storagePrefix,
		username,
		lessons,
		tracks,
		flowTitle,
		flowSubtitle,
		flowLines,
		dodTitle,
		dodQuote,
		dodHighlight,
		accent = 'emerald'
	}: Props = $props();

	let storageKey = $derived(storagePrefix + ':' + (username ?? 'guest'));
	let completed = $state<string[]>([]);
	let saveError = $state(false);

	let selectedTrack = $state<string>('Semua Track');
	let selectedCategory = $state<string>('Semua');
	let searchQuery = $state<string>('');
	let selectedId = $state<string>('');
	let copiedKey = $state<string | null>(null);

	$effect(() => {
		if (!lessons.some((item) => item.id === selectedId) && lessons.length > 0) {
			selectedId = lessons[0].id;
		}
	});

	let trackNames = $derived(['Semua Track', ...tracks.map((t) => t.name)]);

	let availableCategories = $derived.by(() => {
		const scoped =
			selectedTrack === 'Semua Track'
				? lessons
				: lessons.filter((item) => item.track === selectedTrack);
		return ['Semua', ...new Set(scoped.map((item) => item.category))];
	});

	$effect(() => {
		if (!availableCategories.includes(selectedCategory)) {
			selectedCategory = 'Semua';
		}
	});

	$effect(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
			completed = lessons
				.map((item) => item.id)
				.filter((id) => Array.isArray(saved) && saved.includes(id));
			saveError = false;
		} catch {
			completed = [];
			saveError = true;
		}
	});

	function persist(next: string[]) {
		completed = next;
		try {
			localStorage.setItem(storageKey, JSON.stringify(next));
			saveError = false;
		} catch {
			saveError = true;
		}
	}

	function toggleCompleted(id: string) {
		const next = completed.includes(id)
			? completed.filter((value) => value !== id)
			: [...completed, id];
		persist(next);
	}

	function markDoneAndNext(currentId: string, nextLesson?: CourseModule) {
		if (!completed.includes(currentId)) {
			persist([...completed, currentId]);
		}
		if (nextLesson) {
			selectedId = nextLesson.id;
			scrollToTopOfDetail();
		}
	}

	function scrollToTopOfDetail() {
		if (typeof document !== 'undefined') {
			document.getElementById('module-detail-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}
	}

	function scrollToSection(sectionDomId: string) {
		if (typeof document !== 'undefined') {
			document.getElementById(sectionDomId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}
	}

	async function copyText(text: string, key: string) {
		try {
			await navigator.clipboard.writeText(text);
			copiedKey = key;
			setTimeout(() => {
				if (copiedKey === key) copiedKey = null;
			}, 2000);
		} catch {
			// Abaikan jika clipboard API tidak tersedia
		}
	}

	let filteredLessons = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		return lessons.filter((item) => {
			const matchTrack = selectedTrack === 'Semua Track' || item.track === selectedTrack;
			const matchCat = selectedCategory === 'Semua' || item.category === selectedCategory;
			if (!matchTrack || !matchCat) return false;
			if (!q) return true;
			const haystack = [
				item.title,
				item.goal,
				item.track,
				item.category,
				...item.objectives,
				...item.sections.flatMap((s) => [s.title, ...s.paragraphs, s.code ?? ''])
			]
				.join(' ')
				.toLowerCase();
			return haystack.includes(q);
		});
	});

	let groupedFiltered = $derived.by(() =>
		tracks
			.map((tr) => ({
				track: tr.name,
				items: filteredLessons.filter((item) => item.track === tr.name)
			}))
			.filter((group) => group.items.length > 0)
	);

	let trackProgress = $derived(
		tracks.map((tr) => {
			const inTrack = lessons.filter((l) => l.track === tr.name);
			const doneInTrack = inTrack.filter((l) => completed.includes(l.id)).length;
			return {
				shortLabel: tr.shortLabel,
				done: doneInTrack,
				total: inTrack.length
			};
		})
	);

	let activeIndex = $derived.by(() => {
		const idx = lessons.findIndex((item) => item.id === selectedId);
		return idx >= 0 ? idx : 0;
	});

	let lesson = $derived(lessons[activeIndex]);
	let prevLesson = $derived(activeIndex > 0 ? lessons[activeIndex - 1] : undefined);
	let nextLesson = $derived(activeIndex < lessons.length - 1 ? lessons[activeIndex + 1] : undefined);
	let done = $derived(completed.includes(lesson.id));
	let percent = $derived(Math.round((completed.length * 100) / lessons.length));

	let isRose = $derived(accent === 'rose');
	let multiTrack = $derived(tracks.length > 1);
</script>

<svelte:head>
	<title>{pageTitle}</title>
</svelte:head>

<main class="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
	<!-- Hero Header -->
	<header
		class="relative mb-8 overflow-hidden rounded-3xl border p-6 shadow-sm sm:p-10 {isRose
			? 'border-rose-100 bg-gradient-to-r from-rose-50 via-amber-50/40 to-white'
			: 'border-emerald-100 bg-gradient-to-r from-emerald-50 via-teal-50/40 to-white'}"
	>
		<div
			class="pointer-events-none absolute -right-10 -bottom-10 h-64 w-64 rounded-full blur-3xl {isRose
				? 'bg-rose-200/30'
				: 'bg-emerald-200/30'}"
		></div>
		<div class="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
			<div class="max-w-2xl">
				<span
					class="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold {isRose
						? 'border-rose-200 bg-rose-100/80 text-rose-800'
						: 'border-emerald-200 bg-emerald-100/80 text-emerald-800'}"
				>
					<span class="size-2 rounded-full animate-pulse {isRose ? 'bg-rose-600' : 'bg-emerald-600'}"></span>
					{heroBadge} • {lessons.length} Modul Lengkap
				</span>
				<h1 class="my-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
					{heroTitle}
				</h1>
				<p class="text-sm leading-relaxed text-slate-600 sm:text-base">
					{heroDescription}
				</p>
				<div class="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
					{#each tracks as tr, idx}
						<span class="rounded-lg border px-2.5 py-1 {tr.badgeClass}">
							{#if multiTrack}
								Track {idx + 1}: {tr.name} ({lessons.filter((l) => l.track === tr.name).length} Modul)
							{:else}
								{tr.name} ({lessons.filter((l) => l.track === tr.name).length} Modul)
							{/if}
						</span>
					{/each}
					<span class="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-sky-700">
						Bilingual ID + EN
					</span>
				</div>
			</div>

			<div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:w-80 lg:shrink-0">
				<div class="flex items-center justify-between text-xs font-bold">
					<span class="uppercase tracking-wider text-slate-700">Progres Belajar</span>
					<span class={isRose ? 'text-rose-700' : 'text-emerald-700'}>{percent}%</span>
				</div>
				<div class="my-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
					<div
						class="h-full rounded-full transition-all duration-300 {isRose
							? 'bg-gradient-to-r from-rose-500 to-amber-500'
							: 'bg-gradient-to-r from-emerald-500 to-teal-600'}"
						style:width={percent + '%'}
					></div>
				</div>
				<p aria-live="polite" class="text-xs text-slate-600">
					<strong class="text-slate-900">{completed.length}</strong> dari {lessons.length} modul selesai
				</p>
				{#if multiTrack}
					<div class="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-[11px]">
						{#each trackProgress as tp}
							<div class="rounded-lg bg-slate-50 px-2.5 py-1.5">
								<span class="block truncate text-slate-500">{tp.shortLabel}</span>
								<span class="font-bold text-slate-900">{tp.done} / {tp.total}</span>
							</div>
						{/each}
					</div>
				{/if}
				{#if saveError}
					<p role="alert" class="mt-2 text-xs text-amber-800">
						Progres tidak dapat disimpan di browser ini.
					</p>
				{/if}
			</div>
		</div>
	</header>

	<!-- Track, Category Filter & Search Bar -->
	<div class="mb-8 space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
		<div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
			{#if multiTrack}
				<div class="flex flex-wrap items-center gap-2">
					{#each trackNames as tr}
						<button
							type="button"
							onclick={() => (selectedTrack = tr)}
							class="cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition {selectedTrack === tr
								? isRose
									? 'bg-rose-600 text-white shadow-xs'
									: 'bg-emerald-600 text-white shadow-xs'
								: 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'}"
						>
							{tr}
						</button>
					{/each}
				</div>
			{:else}
				<div class="flex flex-wrap items-center gap-1.5">
					<span class="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">Topik:</span>
					{#each availableCategories as cat}
						<button
							type="button"
							onclick={() => (selectedCategory = cat)}
							class="cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition {selectedCategory === cat
								? 'bg-slate-900 text-white'
								: 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}"
						>
							{cat}
						</button>
					{/each}
				</div>
			{/if}

			<div class="relative w-full lg:w-72">
				<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
					<svg class="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
					</svg>
				</div>
				<input
					type="text"
					bind:value={searchQuery}
					placeholder="Cari materi, perintah, atau konsep..."
					class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-900 placeholder-slate-400 transition focus:border-slate-500 focus:bg-white focus:ring-2 focus:ring-slate-500/10 focus:outline-none"
				/>
			</div>
		</div>

		{#if multiTrack}
			<div class="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
				<span class="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">Topik:</span>
				{#each availableCategories as cat}
					<button
						type="button"
						onclick={() => (selectedCategory = cat)}
						class="cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition {selectedCategory === cat
							? 'bg-slate-900 text-white'
							: 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}"
					>
						{cat}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<!-- Split Workspace -->
	<div class="mb-10 grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
		<!-- Left: Module List -->
		<nav aria-label="Daftar modul" class="min-w-0 lg:col-span-4">
			<div class="mb-3 flex items-center justify-between px-1">
				<h2 class="text-xs font-bold uppercase tracking-wider text-slate-500">
					Daftar Modul ({filteredLessons.length}/{lessons.length})
				</h2>
				<span class="text-[11px] text-slate-400">Pilih untuk belajar</span>
			</div>

			<select
				aria-label="Pilih modul"
				bind:value={selectedId}
				class="mb-4 w-full truncate rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold shadow-xs lg:hidden"
			>
				{#if multiTrack}
					{#each tracks as tr}
						<optgroup label={tr.name}>
							{#each lessons.filter((l) => l.track === tr.name) as item}
								<option value={item.id}>
									{completed.includes(item.id) ? '✓ ' : ''}{item.num} · {item.title}
								</option>
							{/each}
						</optgroup>
					{/each}
				{:else}
					{#each lessons as item}
						<option value={item.id}>
							{completed.includes(item.id) ? '✓ ' : ''}{item.num} · {item.title}
						</option>
					{/each}
				{/if}
			</select>

			<div class="hidden space-y-6 lg:block">
				{#if groupedFiltered.length === 0}
					<div class="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
						Tidak ada modul yang cocok dengan filter "{searchQuery}".
					</div>
				{:else}
					{#each groupedFiltered as group}
						<div class="space-y-2.5">
							{#if multiTrack}
								<div class="flex items-center justify-between px-1">
									<span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
										{group.track}
									</span>
									<span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
										{group.items.length} modul
									</span>
								</div>
							{/if}

							{#each group.items as item}
								{@const isItemDone = completed.includes(item.id)}
								{@const isSelected = lesson.id === item.id}
								<button
									type="button"
									onclick={() => {
										selectedId = item.id;
										scrollToTopOfDetail();
									}}
									aria-current={isSelected ? 'step' : undefined}
									class="flex w-full cursor-pointer flex-col gap-2 rounded-2xl border bg-white p-4 text-left transition {isSelected
										? isRose
											? 'border-rose-500 shadow-md ring-2 ring-rose-500/10'
											: 'border-emerald-500 shadow-md ring-2 ring-emerald-500/10'
										: 'border-slate-200 hover:border-slate-300 hover:shadow-xs'}"
								>
									<div class="flex items-center justify-between gap-2">
										<div class="flex items-center gap-2">
											<span
												class="flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold text-white {isItemDone
													? 'bg-emerald-600'
													: 'bg-slate-900'}"
											>
												{#if isItemDone}
													✓<span class="sr-only">Selesai</span>
												{:else}
													{item.num}
												{/if}
											</span>
											<span class="rounded-md border px-2 py-0.5 text-[10px] font-bold {item.categoryColor}">
												{item.category}
											</span>
										</div>
										<span class="text-[11px] font-medium text-slate-400">{item.duration}</span>
									</div>

									<div>
										<span class="block text-sm font-bold text-slate-900">{item.title}</span>
										<span class="mt-1 line-clamp-2 block text-xs leading-relaxed text-slate-500">
											{item.goal}
										</span>
									</div>
								</button>
							{/each}
						</div>
					{/each}
				{/if}
			</div>
		</nav>

		<!-- Right: Full Lesson Content -->
		<article id="module-detail-top" class="min-w-0 scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:col-span-8">
			<header class="border-b border-slate-100 bg-slate-50/70 p-5 sm:p-7">
				<div class="mb-3 flex flex-wrap items-center justify-between gap-3">
					<div class="flex flex-wrap items-center gap-2">
						<span class="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-black text-white">
							MODUL {lesson.num}
						</span>
						<span class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700">
							{lesson.track}
						</span>
						<span class="rounded-lg border px-2.5 py-1 text-xs font-bold {lesson.categoryColor}">
							{lesson.category}
						</span>
						<span class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600">
							⏱ {lesson.duration}
						</span>
					</div>

					<label
						class="flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition {done
							? 'border-emerald-300 bg-emerald-600 text-white shadow-xs'
							: 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}"
					>
						<input
							type="checkbox"
							class="size-4 cursor-pointer accent-emerald-600"
							checked={done}
							onchange={() => toggleCompleted(lesson.id)}
						/>
						{done ? 'Modul Selesai' : 'Tandai Selesai'}
					</label>
				</div>

				<h2 aria-live="polite" class="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
					{lesson.title}
				</h2>
				<p class="mt-2 text-sm leading-relaxed text-slate-600">
					{lesson.goal}
				</p>

				<div class="mt-4 flex flex-wrap gap-1.5">
					<button
						type="button"
						onclick={() => scrollToSection(`sec-objectives-${lesson.id}`)}
						class="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-slate-400 hover:text-slate-900"
					>
						Tujuan
					</button>
					{#each lesson.sections as sec}
						<button
							type="button"
							onclick={() => scrollToSection(`sec-${lesson.id}-${sec.id}`)}
							class="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-slate-400 hover:text-slate-900"
						>
							{sec.title}
						</button>
					{/each}
					<button
						type="button"
						onclick={() => scrollToSection(`sec-lab-${lesson.id}`)}
						class="cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
					>
						Lab Praktik
					</button>
					<button
						type="button"
						onclick={() => scrollToSection(`sec-quiz-${lesson.id}`)}
						class="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-slate-400 hover:text-slate-900"
					>
						Cek Pemahaman ({lesson.quizzes.length})
					</button>
				</div>
			</header>

			{#key lesson.id}
				<div class="space-y-8 p-5 text-sm leading-relaxed text-slate-700 sm:p-7">
					<!-- Objectives -->
					<section
						id={`sec-objectives-${lesson.id}`}
						class="scroll-mt-24 rounded-2xl border p-4 sm:p-5 {isRose
							? 'border-rose-100 bg-rose-50/40'
							: 'border-emerald-100 bg-emerald-50/50'}"
					>
						<h3
							class="mb-3 text-xs font-bold uppercase tracking-wider {isRose
								? 'text-rose-800'
								: 'text-emerald-800'}"
						>
							Tujuan Pembelajaran
						</h3>
						<ul class="space-y-2">
							{#each lesson.objectives as obj}
								<li class="flex items-start gap-2.5 text-slate-800">
									<span
										class="mt-1.5 size-1.5 shrink-0 rounded-full {isRose
											? 'bg-rose-600'
											: 'bg-emerald-600'}"
									></span>
									<span>{obj}</span>
								</li>
							{/each}
						</ul>
					</section>

					<!-- Detailed Sections -->
					{#each lesson.sections as sec, sIdx}
						<section id={`sec-${lesson.id}-${sec.id}`} class="scroll-mt-24 space-y-4 border-t border-slate-100 pt-6 first:border-t-0 first:pt-0">
							<h3 class="text-lg font-extrabold tracking-tight text-slate-900">
								{sec.title}
							</h3>

							{#each sec.paragraphs as para, pIdx}
								{@const isEnglish = pIdx % 2 === 1}
								<p class="leading-7 {isEnglish ? 'rounded-xl border border-sky-100 bg-sky-50/40 px-3.5 py-2.5 text-slate-700' : 'text-slate-700'}">
									<span
										class="mr-2 inline-block rounded px-1.5 py-0.5 align-middle font-mono text-[10px] font-bold uppercase {isEnglish
											? 'bg-sky-100 text-sky-800'
											: 'bg-slate-100 text-slate-600'}"
									>
										{isEnglish ? 'EN' : 'ID'}
									</span>{para}
								</p>
							{/each}

							{#if sec.bullets}
								<ul class="space-y-1.5 rounded-xl bg-slate-50 p-4">
									{#each sec.bullets as bullet}
										<li class="flex items-start gap-2 text-slate-700">
											<span class="mt-2 size-1.5 shrink-0 rounded-full bg-slate-500"></span>
											<span>{bullet}</span>
										</li>
									{/each}
								</ul>
							{/if}

							{#if sec.diagram}
								<div>
									{#if sec.diagramTitle}
										<p class="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
											{sec.diagramTitle}
										</p>
									{/if}
									<pre class="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-sky-300 sm:text-[13px]"><code>{sec.diagram}</code></pre>
								</div>
							{/if}

							{#if sec.table}
								<div class="overflow-hidden rounded-2xl border border-slate-200">
									{#if sec.table.caption}
										<div class="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700">
											{sec.table.caption}
										</div>
									{/if}
									<div class="overflow-x-auto">
										<table class="w-full border-collapse text-left text-xs sm:text-sm">
											<thead class="bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
												<tr>
													{#each sec.table.headers as head}
														<th class="border-b border-slate-200 px-4 py-2.5 whitespace-nowrap">{head}</th>
													{/each}
												</tr>
											</thead>
											<tbody class="divide-y divide-slate-100 bg-white">
												{#each sec.table.rows as row}
													<tr class="hover:bg-slate-50/70">
														{#each row as cell, cIdx}
															<td class="px-4 py-2.5 align-top whitespace-pre-line {cIdx === 0 ? 'font-mono font-semibold text-slate-900' : 'text-slate-700'}">
																{cell}
															</td>
														{/each}
													</tr>
												{/each}
											</tbody>
										</table>
									</div>
								</div>
							{/if}

							{#if sec.code}
								<div>
									<div class="mb-2 flex items-center justify-between gap-2">
										<span class="text-xs font-bold uppercase tracking-wider text-slate-500">
											{sec.codeTitle ?? 'Perintah & Contoh'}
										</span>
										<button
											type="button"
											onclick={() => copyText(sec.code!, `${lesson.id}-${sec.id}-${sIdx}`)}
											class="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
										>
											{copiedKey === `${lesson.id}-${sec.id}-${sIdx}` ? '✓ Tersalin' : 'Salin'}
										</button>
									</div>
									<pre class="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 p-4 font-mono text-xs leading-6 text-emerald-100 sm:text-[13px]"><code>{sec.code}</code></pre>
								</div>
							{/if}

							{#if sec.callout}
								<div
									class="rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm {sec.callout.tone === 'warning'
										? 'border-amber-200 bg-amber-50 text-amber-900'
										: sec.callout.tone === 'tip'
											? 'border-emerald-200 bg-emerald-50 text-emerald-900'
											: 'border-sky-200 bg-sky-50 text-sky-900'}"
								>
									<p class="font-bold">{sec.callout.title}</p>
									<p class="mt-1">{sec.callout.text}</p>
								</div>
							{/if}
						</section>
					{/each}

					<!-- Hands-on Lab -->
					<section id={`sec-lab-${lesson.id}`} class="scroll-mt-24 space-y-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5">
						<div class="flex items-center justify-between gap-2">
							<h3 class="text-base font-extrabold text-slate-900">{lesson.lab.title}</h3>
							<span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
								Hands-On Lab
							</span>
						</div>

						<p class="text-slate-700">{lesson.lab.scenario}</p>

						<div>
							<p class="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Langkah Kerja</p>
							<ol class="space-y-1.5">
								{#each lesson.lab.steps as step, idx}
									<li class="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-white px-3 py-2 text-xs text-slate-700 sm:text-sm">
										<span class="flex size-5 shrink-0 items-center justify-center rounded-md bg-emerald-600 font-mono text-[11px] font-bold text-white">
											{idx + 1}
										</span>
										<span>{step}</span>
									</li>
								{/each}
							</ol>
						</div>

						<div>
							<div class="mb-2 flex items-center justify-between gap-2">
								<span class="text-xs font-bold uppercase tracking-wider text-slate-600">
									{lesson.lab.codeTitle}
								</span>
								<button
									type="button"
									onclick={() => copyText(lesson.lab.code, `${lesson.id}-lab`)}
									class="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
								>
									{copiedKey === `${lesson.id}-lab` ? '✓ Tersalin' : 'Salin Lab'}
								</button>
							</div>
							<pre class="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 p-4 font-mono text-xs leading-6 text-emerald-100 sm:text-[13px]"><code>{lesson.lab.code}</code></pre>
						</div>

						{#if lesson.lab.expectedOutput}
							<div>
								<p class="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
									Contoh Output yang Diharapkan
								</p>
								<pre class="overflow-x-auto rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-700"><code>{lesson.lab.expectedOutput}</code></pre>
							</div>
						{/if}
					</section>

					<!-- Quiz / Cek Pemahaman -->
					<section id={`sec-quiz-${lesson.id}`} class="scroll-mt-24 space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
						<div class="flex items-center justify-between">
							<h3 class="text-base font-extrabold text-slate-900">Cek Pemahaman</h3>
							<span class="text-xs font-semibold text-slate-500">{lesson.quizzes.length} Skenario</span>
						</div>

						<div class="space-y-3">
							{#each lesson.quizzes as q, qIdx}
								<div class="rounded-xl border border-slate-200 bg-white p-4">
									<p class="font-semibold text-slate-900">
										<span class="mr-1.5 font-mono text-emerald-700">Q{qIdx + 1}.</span>
										{q.question}
									</p>
									<details class="mt-2.5">
										<summary class="cursor-pointer text-xs font-bold text-emerald-700 hover:text-emerald-800">
											Lihat Pembahasan
										</summary>
										<p class="mt-2 rounded-lg bg-emerald-50/70 p-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
											{q.answer}
										</p>
									</details>
								</div>
							{/each}
						</div>
					</section>

					<!-- References -->
					{#if lesson.references && lesson.references.length > 0}
						<section class="rounded-2xl border border-slate-200 bg-white p-4">
							<p class="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Referensi Resmi</p>
							<ul class="flex flex-wrap gap-3">
								{#each lesson.references as ref}
									<li>
										<a
											href={ref.url}
											target="_blank"
											rel="noreferrer"
											class="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 underline hover:text-emerald-800"
										>
											{ref.label}
										</a>
									</li>
								{/each}
							</ul>
						</section>
					{/if}

					<!-- Prev / Next Module Footer -->
					<footer class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
						<div>
							{#if prevLesson}
								<button
									type="button"
									onclick={() => {
										selectedId = prevLesson.id;
										scrollToTopOfDetail();
									}}
									class="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
								>
									← {prevLesson.num} · {prevLesson.title}
								</button>
							{/if}
						</div>

						<div class="flex flex-wrap items-center gap-2">
							{#if nextLesson}
								<button
									type="button"
									onclick={() => markDoneAndNext(lesson.id, nextLesson)}
									class="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
								>
									{done ? 'Lanjut ke Modul Berikutnya →' : 'Tandai Selesai & Lanjut →'}
								</button>
							{:else}
								<button
									type="button"
									onclick={() => toggleCompleted(lesson.id)}
									class="cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition {done
										? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
										: 'bg-emerald-600 text-white hover:bg-emerald-700'}"
								>
									{done ? '✓ Semua Modul Selesai' : 'Tandai Modul Terakhir Selesai'}
								</button>
							{/if}
						</div>
					</footer>
				</div>
			{/key}
		</article>
	</div>

	<!-- Bottom Summary Cards -->
	<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
		<div class="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
			<h3 class="mb-2 text-lg font-bold text-slate-900">{flowTitle}</h3>
			<p class="mb-4 text-xs leading-relaxed text-slate-500">{flowSubtitle}</p>
			<div class="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
				{#each flowLines as line}
					<p>{line}</p>
				{/each}
			</div>
		</div>

		<div class="flex flex-col justify-between rounded-3xl bg-slate-900 p-6 text-white shadow-xl sm:p-8">
			<div>
				<h3 class="mb-2 text-lg font-bold text-white">{dodTitle}</h3>
				<blockquote class="mb-4 rounded-2xl border border-slate-700 bg-slate-800/80 p-4 text-xs leading-relaxed text-slate-200 italic">
					{dodQuote}
				</blockquote>
				<p class="text-xs font-semibold {isRose ? 'text-rose-400' : 'text-emerald-400'}">
					{dodHighlight}
				</p>
			</div>

			<div class="flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
				<span>Progres: {completed.length} / {lessons.length} Modul Selesai</span>
				<span class="font-bold {isRose ? 'text-rose-400' : 'text-emerald-400'}">{percent}%</span>
			</div>
		</div>
	</div>
</main>
