<script lang="ts">
	import {
		vocabularyParts,
		vocabularyCategories,
		type VocabularyPart
	} from '$lib/data/vocabulary';
	import { exportVocabularyPartToPdf } from '$lib/utils/vocabularyPdf';

	// Interactive States
	let activePartId = $state<string>(vocabularyParts[0].id);
	let selectedCategory = $state('All');
	let searchQuery = $state('');
	let completedWords = $state<string[]>([]);
	let speakingText = $state<string | null>(null);

	// Load completion state from localStorage
	$effect(() => {
		if (typeof window !== 'undefined') {
			const saved = localStorage.getItem('portal_english_vocabulary_completed');
			if (saved) {
				try {
					completedWords = JSON.parse(saved);
				} catch {
					completedWords = [];
				}
			}
		}
	});

	function toggleCompleted(id: string) {
		if (completedWords.includes(id)) {
			completedWords = completedWords.filter((item) => item !== id);
		} else {
			completedWords = [...completedWords, id];
		}
		if (typeof window !== 'undefined') {
			localStorage.setItem('portal_english_vocabulary_completed', JSON.stringify(completedWords));
		}
	}

	function selectPart(partId: string) {
		activePartId = partId;
		selectedCategory = 'All';
		searchQuery = '';
	}

	let activePart = $derived<VocabularyPart>(
		vocabularyParts.find((p) => p.id === activePartId) || vocabularyParts[0]
	);

	let totalAllWords = $derived(
		vocabularyParts.reduce((sum, part) => sum + part.items.length, 0)
	);

	let progressPercent = $derived(
		totalAllWords > 0 ? Math.round((completedWords.length / totalAllWords) * 100) : 0
	);

	function getPartCompletedCount(part: VocabularyPart): number {
		return part.items.filter((item) => completedWords.includes(item.id)).length;
	}

	let filteredWords = $derived(
		activePart.items.filter((v) => {
			const matchCategory = selectedCategory === 'All' || v.category === selectedCategory;
			const q = searchQuery.trim().toLowerCase();
			const matchQuery =
				q === '' ||
				v.word.toLowerCase().includes(q) ||
				v.meaning.toLowerCase().includes(q) ||
				v.readAs.toLowerCase().includes(q) ||
				v.partOfSpeech.toLowerCase().includes(q) ||
				v.num.includes(q) ||
				v.examples.some(
					(ex) => ex.en.toLowerCase().includes(q) || ex.id.toLowerCase().includes(q)
				);
			return matchCategory && matchQuery;
		})
	);

	let activePartCompleted = $derived(getPartCompletedCount(activePart));

	function speakEnglish(text: string, rate = 0.92) {
		if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
		window.speechSynthesis.cancel();
		const utterance = new SpeechSynthesisUtterance(text);
		utterance.lang = 'en-US';
		utterance.rate = rate;
		speakingText = text;
		utterance.onend = () => {
			if (speakingText === text) speakingText = null;
		};
		utterance.onerror = () => {
			if (speakingText === text) speakingText = null;
		};
		window.speechSynthesis.speak(utterance);
	}
</script>

<svelte:head>
	<title>Growth English - Daily Vocabulary - Portal Sistem</title>
</svelte:head>

<main class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">

	<!-- Top Hero Banner -->
	<div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-50 via-sky-50/40 to-white border border-indigo-100/80 p-8 sm:p-10 mb-8 shadow-sm">
		<div class="absolute -right-10 -bottom-10 w-72 h-72 bg-indigo-200/30 rounded-full blur-3xl pointer-events-none"></div>

		<div class="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
			<div class="max-w-3xl">
				<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100/80 border border-indigo-200 text-indigo-800 text-xs font-semibold mb-3">
					<span class="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
					Everyday English Vocabulary Builder
				</div>
				<h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
					Growth English — Daily Vocabulary
				</h1>
				<p class="text-slate-600 text-sm sm:text-base leading-relaxed mb-4">
					Kumpulan kosakata bahasa Inggris sehari-hari per bagian — lengkap dengan <strong>Bahasa Inggris</strong>, <strong>Dibacanya</strong>, <strong>Artinya</strong>, <strong>Contoh Kalimat</strong>, dan audio pelafalan.
				</p>

				<!-- Learning Highlights Pills -->
				<div class="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-700">
					<span class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 shadow-2xs">Bahasa Inggris</span>
					<span class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 shadow-2xs">Dibacanya & IPA</span>
					<span class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 shadow-2xs">Artinya</span>
					<span class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 shadow-2xs">Contoh Kalimat</span>
					<span class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 shadow-2xs">Audio Pelafalan</span>
				</div>
			</div>

			<!-- Progress Tracker Card -->
			<div class="bg-white/95 border border-slate-200/90 rounded-2xl p-5 shadow-xs shrink-0 w-full lg:w-72">
				<div class="flex items-center justify-between mb-2">
					<span class="text-xs font-bold text-slate-700 uppercase tracking-wider">Progress Hafalan</span>
					<span class="text-xs font-black text-indigo-600">{progressPercent}% Hafal</span>
				</div>
				<div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-3 border border-slate-200">
					<div
						class="h-full bg-gradient-to-r from-indigo-500 to-sky-500 transition-all duration-300 rounded-full"
						style="width: {progressPercent}%"
					></div>
				</div>
				<div class="flex items-center justify-between text-xs text-slate-500">
					<span>{completedWords.length} dari {totalAllWords} Hafal</span>
					<span class="font-bold text-slate-700">{vocabularyParts.length} Bagian</span>
				</div>
			</div>
		</div>
	</div>

	<!-- Main Split Workspace: Left Parts List + Right 50 Vocab Table -->
	<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12 items-start">

		<!-- Left: Daftar Bagian (3 cols) -->
		<aside class="lg:col-span-3 space-y-3 lg:sticky lg:top-24">
			<div class="flex items-center justify-between px-1">
				<h2 class="text-xs font-bold uppercase tracking-wider text-slate-400">
					Daftar Bagian ({vocabularyParts.length})
				</h2>
				<span class="text-[11px] text-slate-400">Pilih bagian</span>
			</div>

			{#each vocabularyParts as part}
				{@const partDone = getPartCompletedCount(part)}
				{@const isActive = activePart.id === part.id}
				{@const partPercent = Math.round((partDone / part.items.length) * 100)}
				<div
					class="rounded-2xl border transition duration-150 overflow-hidden {isActive ? 'bg-white border-indigo-500 shadow-md ring-2 ring-indigo-500/10' : 'bg-white border-slate-200/80 hover:border-slate-300 hover:shadow-xs'}"
				>
					<button
						type="button"
						onclick={() => selectPart(part.id)}
						class="w-full text-left p-4 pb-3 cursor-pointer flex flex-col justify-between"
					>
						<div class="flex items-center justify-between gap-2 mb-2.5">
							<div class="flex items-center gap-2">
								<span class="w-7 h-7 rounded-lg bg-slate-900 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
									{part.num}
								</span>
								<span class="px-2 py-0.5 text-[10px] font-bold rounded-md border {part.badgeColor}">
									{part.items.length} Kata
								</span>
							</div>

							{#if partDone === part.items.length && part.items.length > 0}
								<span class="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
									Selesai
								</span>
							{/if}
						</div>

						<h3 class="text-sm font-bold text-slate-900 mb-1 leading-snug">
							{part.title}
						</h3>
						<p class="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mb-3">
							{part.description}
						</p>

						<!-- Mini Progress per Bagian -->
						<div class="pt-2.5 border-t border-slate-100">
							<div class="flex items-center justify-between text-[11px] mb-1">
								<span class="text-slate-500 font-medium">Hafal</span>
								<span class="font-bold text-indigo-600">{partDone} / {part.items.length}</span>
							</div>
							<div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
								<div
									class="h-full bg-gradient-to-r from-indigo-500 to-sky-500 transition-all duration-300 rounded-full"
									style="width: {partPercent}%"
								></div>
							</div>
						</div>
					</button>

					<div class="px-4 py-2.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end">
						<button
							type="button"
							onclick={() => exportVocabularyPartToPdf(part)}
							class="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:text-indigo-700 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-lg transition cursor-pointer"
						>
							<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
							</svg>
							<span>Export PDF</span>
						</button>
					</div>
				</div>
			{/each}

			<!-- Study Tip Card -->
			<div class="bg-slate-900 text-white rounded-2xl p-4 shadow-sm">
				<p class="text-[11px] font-bold text-sky-400 uppercase tracking-wider mb-1.5">
					Cara Belajar Cepat
				</p>
				<p class="text-xs text-slate-300 leading-relaxed">
					Target <strong>5–10 kata/hari</strong>. Klik tombol audio untuk dengar cara bacanya, baca contoh kalimatnya dengan suara, lalu centang kalau sudah hafal.
				</p>
			</div>
		</aside>

		<!-- Right: Active Bagian Vocabulary Table (9 cols) -->
		<section class="lg:col-span-9">
			<div class="bg-white border border-slate-200/90 rounded-3xl shadow-sm overflow-hidden">

				<!-- Table Section Header -->
				<div class="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/60">
					<div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
						<div>
							<div class="flex items-center gap-2 mb-1.5 flex-wrap">
								<span class="px-2.5 py-0.5 text-[11px] font-mono font-black rounded-lg bg-slate-900 text-white">
									BAGIAN {activePart.num}
								</span>
								<span class="px-2.5 py-0.5 text-[11px] font-bold rounded-lg border {activePart.badgeColor}">
									{activePart.items.length} Vocabulary
								</span>
								<span class="px-2.5 py-0.5 text-[11px] font-bold rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
									{activePartCompleted}/{activePart.items.length} Hafal
								</span>
							</div>
							<h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
								{activePart.title}
							</h2>
							<p class="text-xs text-slate-500 mt-1">
								{activePart.description}
							</p>
						</div>

						<button
							type="button"
							onclick={() => exportVocabularyPartToPdf(activePart)}
							class="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-indigo-600 rounded-xl shadow-xs transition cursor-pointer shrink-0"
						>
							<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
							</svg>
							<span>Export PDF</span>
						</button>
					</div>

					<!-- Filter Kategori & Search Toolbar inside Table Card -->
					<div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-200/70">
						<!-- Category Filter -->
						<div class="relative w-full sm:w-64">
							<select
								bind:value={selectedCategory}
								class="w-full pl-3 pr-8 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold rounded-xl text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer appearance-none transition"
							>
								{#each vocabularyCategories as cat}
									<option value={cat}>{cat}</option>
								{/each}
							</select>
							<div class="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-slate-400">
								<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
								</svg>
							</div>
						</div>

						<!-- Search Input -->
						<div class="flex items-center gap-3 w-full sm:w-auto">
							<div class="relative flex-1 sm:w-72">
								<div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
									<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
									</svg>
								</div>
								<input
									type="text"
									bind:value={searchQuery}
									placeholder="Cari kata, cara baca, arti..."
									class="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 text-xs text-slate-900 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 placeholder-slate-400 transition"
								/>
							</div>
							<span class="text-[11px] font-semibold text-slate-500 shrink-0 hidden sm:inline">
								{filteredWords.length} kata
							</span>
						</div>
					</div>
				</div>

				<!-- Vocabulary Table -->
				{#if filteredWords.length === 0}
					<div class="p-10 text-center text-slate-500">
						<p class="text-sm font-semibold">Tidak ada vocabulary yang cocok dengan pencarian.</p>
					</div>
				{:else}
					<div class="overflow-x-auto">
						<table class="w-full text-left border-collapse">
							<thead>
								<tr class="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
									<th class="py-3.5 pl-5 pr-2 w-16 text-center">No</th>
									<th class="py-3.5 px-3 min-w-[165px]">Bahasa Inggris</th>
									<th class="py-3.5 px-3 min-w-[140px]">Dibacanya</th>
									<th class="py-3.5 px-3 min-w-[175px]">Artinya</th>
									<th class="py-3.5 pl-3 pr-5 min-w-[300px]">Contoh Kalimat</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-slate-100 text-xs">
								{#each filteredWords as item}
									{@const isDone = completedWords.includes(item.id)}
									<tr class="align-top transition-colors {isDone ? 'bg-emerald-50/35 hover:bg-emerald-50/55' : 'hover:bg-slate-50/80'}">
										<!-- Col 1: No & Check Hafal -->
										<td class="py-4 pl-5 pr-2 text-center">
											<div class="flex flex-col items-center gap-1.5">
												<span class="font-mono text-[11px] font-bold text-slate-400">
													{item.num}
												</span>
												<button
													type="button"
													onclick={() => toggleCompleted(item.id)}
													title={isDone ? 'Sudah hafal (klik untuk batal)' : 'Tandai sudah hafal'}
													class="w-6 h-6 rounded-lg border flex items-center justify-center transition cursor-pointer {isDone ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs' : 'bg-white border-slate-300 text-transparent hover:border-indigo-400'}"
												>
													<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
														<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
													</svg>
												</button>
											</div>
										</td>

										<!-- Col 2: Bahasa Inggris -->
										<td class="py-4 px-3">
											<div class="flex items-start justify-between gap-2">
												<div>
													<div class="text-sm font-extrabold text-slate-900 leading-snug">
														{item.word}
													</div>
													<div class="flex items-center gap-1.5 mt-1 flex-wrap">
														<span class="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-slate-100 text-slate-600 border border-slate-200/80">
															{item.partOfSpeech}
														</span>
													</div>
												</div>
												<button
													type="button"
													onclick={() => speakEnglish(item.word, 0.9)}
													title="Dengarkan pelafalan {item.word}"
													aria-label="Dengarkan pelafalan {item.word}"
													class="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center border transition cursor-pointer {speakingText === item.word ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-indigo-50/80 hover:bg-indigo-100 border-indigo-200/80 text-indigo-700'}"
												>
													<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
														<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
													</svg>
												</button>
											</div>
										</td>

										<!-- Col 3: Dibacanya -->
										<td class="py-4 px-3">
											<span class="inline-block font-mono text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-1 rounded-lg">
												{item.readAs}
											</span>
											<div class="text-[11px] font-mono text-slate-400 mt-1">
												{item.ipa}
											</div>
										</td>

										<!-- Col 4: Artinya -->
										<td class="py-4 px-3">
											<p class="font-semibold text-slate-800 leading-relaxed">
												{item.meaning}
											</p>
											{#if item.tip}
												<p class="text-[11px] text-amber-800 bg-amber-50/90 border border-amber-200/70 rounded-lg px-2 py-1 mt-2 leading-relaxed">
													<span class="font-bold">Catatan:</span> {item.tip}
												</p>
											{/if}
										</td>

										<!-- Col 5: Contoh Kalimat -->
										<td class="py-4 pl-3 pr-5">
											<div class="space-y-2.5">
												{#each item.examples as ex}
													<div class="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
														<div class="flex items-start justify-between gap-2">
															<p class="font-semibold text-slate-800 leading-relaxed">
																"{ex.en}"
															</p>
															<button
																type="button"
																onclick={() => speakEnglish(ex.en, 0.92)}
																title="Dengarkan kalimat"
																aria-label="Dengarkan kalimat"
																class="shrink-0 w-6 h-6 rounded-md flex items-center justify-center border transition cursor-pointer {speakingText === ex.en ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-600'}"
															>
																<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
																	<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
																</svg>
															</button>
														</div>
														<p class="text-[11px] text-slate-500 mt-1 leading-relaxed">
															{ex.id}
														</p>
													</div>
												{/each}
											</div>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}

			</div>
		</section>

	</div>

</main>
