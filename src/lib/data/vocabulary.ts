export interface VocabularyExample {
	en: string;
	id: string;
}

export interface VocabularyItem {
	id: string;
	num: string;
	word: string;
	partOfSpeech: string;
	readAs: string;
	ipa: string;
	meaning: string;
	category: string;
	categoryColor: string;
	examples: VocabularyExample[];
	tip?: string;
}

export interface VocabularyPart {
	id: string;
	num: string;
	title: string;
	subtitle: string;
	badgeColor: string;
	description: string;
	items: VocabularyItem[];
}

export const vocabularyCategories = [
	'All',
	'Kategori 1 — Rutinitas Harian',
	'Kategori 2 — Percakapan & Ekspresi',
	'Kategori 3 — Perasaan & Kondisi',
	'Kategori 4 — Aktivitas & Aksi',
	'Kategori 5 — Makanan, Belanja & Uang',
	'Kategori 6 — Waktu, Rencana & Keputusan',
	'Kategori 7 — Phrasal Verbs Harian'
];

export const dailyVocabularies: VocabularyItem[] = [
	// KATEGORI 1 — RUTINITAS HARIAN (01 - 07)
	{
		id: 'voc-01',
		num: '01',
		word: 'Commute',
		partOfSpeech: 'Verb / Noun',
		readAs: 'ke-myut',
		ipa: '/kəˈmjuːt/',
		meaning: 'Perjalanan rutin pulang-pergi (ke kantor/kampus)',
		category: 'Kategori 1 — Rutinitas Harian',
		categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
		examples: [
			{
				en: 'My daily commute to the office takes about 40 minutes by train.',
				id: 'Perjalanan harianku ke kantor memakan waktu sekitar 40 menit naik kereta.'
			},
			{
				en: 'I usually listen to podcasts while commuting.',
				id: 'Aku biasanya mendengarkan podcast saat perjalanan pulang-pergi.'
			}
		],
		tip: 'Lebih natural daripada mengatakan "go to work and go home every day".'
	},
	{
		id: 'voc-02',
		num: '02',
		word: 'Schedule',
		partOfSpeech: 'Noun / Verb',
		readAs: 'ske-jul (US) / sye-jul (UK)',
		ipa: '/ˈskedʒ.uːl/',
		meaning: 'Jadwal / menjadwalkan',
		category: 'Kategori 1 — Rutinitas Harian',
		categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
		examples: [
			{
				en: 'I have a pretty tight schedule today, so let us talk tomorrow.',
				id: 'Jadwalku lumayan padat hari ini, jadi kita ngobrol besok saja ya.'
			},
			{
				en: 'Let me check my schedule before confirming the time.',
				id: 'Biar aku cek jadwalku dulu sebelum mengonfirmasi waktunya.'
			}
		],
		tip: 'Frasa populer: "tight schedule" (jadwal padat), "behind schedule" (terlambat dari jadwal).'
	},
	{
		id: 'voc-03',
		num: '03',
		word: 'Chore',
		partOfSpeech: 'Noun',
		readAs: 'cor',
		ipa: '/tʃɔːr/',
		meaning: 'Pekerjaan rumah tangga rutin (cuci piring, menyapu, dll.)',
		category: 'Kategori 1 — Rutinitas Harian',
		categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
		examples: [
			{
				en: 'I spent Sunday morning doing household chores like laundry and vacuuming.',
				id: 'Aku menghabiskan Minggu pagi mengerjakan pekerjaan rumah seperti mencuci baju dan menyedot debu.'
			},
			{
				en: 'Washing the dishes is my least favorite chore.',
				id: 'Mencuci piring adalah pekerjaan rumah yang paling tidak aku suka.'
			}
		],
		tip: 'Biasanya dipakai dalam bentuk jamak: "do chores" atau "household chores".'
	},
	{
		id: 'voc-04',
		num: '04',
		word: 'Errand',
		partOfSpeech: 'Noun',
		readAs: 'e-rend',
		ipa: '/ˈer.ənd/',
		meaning: 'Urusan singkat di luar rumah (ke bank, ambil paket, beli kebutuhan)',
		category: 'Kategori 1 — Rutinitas Harian',
		categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
		examples: [
			{
				en: 'I need to run a few errands after lunch, like going to the bank.',
				id: 'Aku perlu mengurus beberapa keperluan setelah makan siang, seperti pergi ke bank.'
			},
			{
				en: 'Once I finish my errands, I will head straight home.',
				id: 'Begitu selesai mengurus keperluanku, aku langsung pulang ke rumah.'
			}
		],
		tip: 'Selalu dipasangkan dengan kata kerja "run": "run errands".'
	},
	{
		id: 'voc-05',
		num: '05',
		word: 'Habit',
		partOfSpeech: 'Noun',
		readAs: 'he-bit',
		ipa: '/ˈhæb.ɪt/',
		meaning: 'Kebiasaan',
		category: 'Kategori 1 — Rutinitas Harian',
		categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
		examples: [
			{
				en: 'Drinking a glass of water right after waking up is a good habit.',
				id: 'Minum segelas air tepat setelah bangun tidur adalah kebiasaan yang baik.'
			},
			{
				en: 'I am trying to break the habit of checking my phone before bed.',
				id: 'Aku sedang berusaha menghilangkan kebiasaan mengecek HP sebelum tidur.'
			}
		],
		tip: 'Collocation: "build a habit" (membangun kebiasaan), "break a habit" (menghentikan kebiasaan buruk).'
	},
	{
		id: 'voc-06',
		num: '06',
		word: 'Oversleep',
		partOfSpeech: 'Verb',
		readAs: 'o-ver-slip',
		ipa: '/ˌoʊ.vɚˈsliːp/',
		meaning: 'Ketiduran / bangun kesiangan',
		category: 'Kategori 1 — Rutinitas Harian',
		categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
		examples: [
			{
				en: 'Sorry I am late, I accidentally overslept this morning.',
				id: 'Maaf aku terlambat, aku tidak sengaja bangun kesiangan pagi ini.'
			},
			{
				en: 'Set two alarms so you do not oversleep tomorrow.',
				id: 'Pasang dua alarm supaya kamu tidak kesiangan besok.'
			}
		],
		tip: 'Bentuk lampau (Verb 2/3) dari oversleep adalah "overslept" (o-ver-slept).'
	},
	{
		id: 'voc-07',
		num: '07',
		word: 'Unwind',
		partOfSpeech: 'Verb',
		readAs: 'an-waind',
		ipa: '/ʌnˈwaɪnd/',
		meaning: 'Bersantai / melepas penat setelah seharian beraktivitas',
		category: 'Kategori 1 — Rutinitas Harian',
		categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
		examples: [
			{
				en: 'After a long day at work, I like to unwind by playing games or watching YouTube.',
				id: 'Setelah hari yang panjang di kantor, aku suka melepas penat dengan main game atau nonton YouTube.'
			},
			{
				en: 'A warm shower helps me unwind before going to sleep.',
				id: 'Mandi air hangat membantuku rileks sebelum tidur.'
			}
		],
		tip: 'Alternatif yang sangat natural selain kata "relax".'
	},

	// KATEGORI 2 — PERCAKAPAN & EKSPRESI (08 - 14)
	{
		id: 'voc-08',
		num: '08',
		word: 'Actually',
		partOfSpeech: 'Adverb',
		readAs: 'ek-cu-e-li',
		ipa: '/ˈæk.tʃu.ə.li/',
		meaning: 'Sebenarnya / sesungguhnya',
		category: 'Kategori 2 — Percakapan & Ekspresi',
		categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		examples: [
			{
				en: 'Actually, I have never been to Bali before.',
				id: 'Sebenarnya, aku belum pernah ke Bali sebelumnya.'
			},
			{
				en: 'That movie was actually much better than I expected.',
				id: 'Film itu ternyata jauh lebih bagus daripada yang aku duga.'
			}
		],
		tip: 'Sangat sering dipakai untuk meluruskan info dengan sopan atau menyatakan hal yang tak terduga.'
	},
	{
		id: 'voc-09',
		num: '09',
		word: 'Definitely',
		partOfSpeech: 'Adverb',
		readAs: 'de-fi-net-li',
		ipa: '/ˈdef.ə.nət.li/',
		meaning: 'Pastinya / tentu saja / banget',
		category: 'Kategori 2 — Percakapan & Ekspresi',
		categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		examples: [
			{
				en: 'You should definitely try the iced coffee at that café.',
				id: 'Kamu wajib banget coba es kopi di kafe itu.'
			},
			{
				en: 'Are you coming tonight? — Yes, definitely!',
				id: 'Kamu datang malam ini? — Iya, pasti dong!'
			}
		],
		tip: 'Perhatikan ejaannya: d-e-f-i-n-i-t-e-l-y (pakai "i", bukan "a").'
	},
	{
		id: 'voc-10',
		num: '10',
		word: 'Appreciate',
		partOfSpeech: 'Verb',
		readAs: 'e-pri-syi-eit',
		ipa: '/əˈpriː.ʃi.eɪt/',
		meaning: 'Menghargai / sangat berterima kasih',
		category: 'Kategori 2 — Percakapan & Ekspresi',
		categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		examples: [
			{
				en: 'I really appreciate your help with fixing my laptop.',
				id: 'Aku sangat menghargai bantuanmu memperbaiki laptopku.'
			},
			{
				en: 'Thanks for letting me know early, I appreciate it.',
				id: 'Terima kasih sudah memberi tahu lebih awal, aku menghargainya.'
			}
		],
		tip: 'Lebih hangat dan sopan daripada sekadar bilang "Thank you".'
	},
	{
		id: 'voc-11',
		num: '11',
		word: 'Clarify',
		partOfSpeech: 'Verb',
		readAs: 'kle-ri-fai',
		ipa: '/ˈkler.ə.faɪ/',
		meaning: 'Memperjelas / mengklarifikasi',
		category: 'Kategori 2 — Percakapan & Ekspresi',
		categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		examples: [
			{
				en: 'Could you clarify what time we are supposed to meet?',
				id: 'Bisa tolong perjelas jam berapa kita seharusnya bertemu?'
			},
			{
				en: 'Let me clarify my point so there is no misunderstanding.',
				id: 'Biar aku perjelas maksudku supaya tidak ada salah paham.'
			}
		]
	},
	{
		id: 'voc-12',
		num: '12',
		word: 'Mention',
		partOfSpeech: 'Verb',
		readAs: 'men-syen',
		ipa: '/ˈmen.ʃən/',
		meaning: 'Menyebutkan / menyinggung (dalam obrolan)',
		category: 'Kategori 2 — Percakapan & Ekspresi',
		categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		examples: [
			{
				en: 'Did she mention when she is coming back from Jakarta?',
				id: 'Apakah dia menyebutkan kapan dia akan pulang dari Jakarta?'
			},
			{
				en: 'Not to mention, the price is also very affordable.',
				id: 'Belum lagi, harganya juga sangat terjangkau.'
			}
		],
		tip: 'Jangan lupa: "Don\'t mention it" berarti "Sama-sama / tidak masalah".'
	},
	{
		id: 'voc-13',
		num: '13',
		word: 'Recommend',
		partOfSpeech: 'Verb',
		readAs: 're-ke-mend',
		ipa: '/ˌrek.əˈmend/',
		meaning: 'Merekomendasikan / menyarankan',
		category: 'Kategori 2 — Percakapan & Ekspresi',
		categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		examples: [
			{
				en: 'What dish would you recommend for someone visiting here for the first time?',
				id: 'Menu apa yang kamu rekomendasikan untuk orang yang baru pertama kali ke sini?'
			},
			{
				en: 'I highly recommend watching that series on the weekend.',
				id: 'Aku sangat merekomendasikan menonton serial itu di akhir pekan.'
			}
		]
	},
	{
		id: 'voc-14',
		num: '14',
		word: 'Honestly',
		partOfSpeech: 'Adverb',
		readAs: 'o-nest-li',
		ipa: '/ˈɑː.nɪst.li/',
		meaning: 'Jujur saja / sejujurnya',
		category: 'Kategori 2 — Percakapan & Ekspresi',
		categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		examples: [
			{
				en: 'Honestly, I have no idea how that happened.',
				id: 'Jujur saja, aku sama sekali tidak tahu bagaimana itu bisa terjadi.'
			},
			{
				en: 'To be honest, I prefer staying at home on rainy nights.',
				id: 'Sejujurnya, aku lebih suka di rumah saja saat malam hujan.'
			}
		],
		tip: 'Huruf "h" di depan tidak dibaca (silent H): dibaca "o-nest-li", bukan "ho-nest-li".'
	},

	// KATEGORI 3 — PERASAAN & KONDISI (15 - 21)
	{
		id: 'voc-15',
		num: '15',
		word: 'Exhausted',
		partOfSpeech: 'Adjective',
		readAs: 'ig-zos-tid',
		ipa: '/ɪɡˈzɑː.stɪd/',
		meaning: 'Sangat lelah / kelelahan banget',
		category: 'Kategori 3 — Perasaan & Kondisi',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		examples: [
			{
				en: 'I am completely exhausted after walking around the mall all day.',
				id: 'Aku benar-benar kelelahan setelah jalan keliling mall seharian.'
			},
			{
				en: 'You look exhausted—why don\'t you take a short nap?',
				id: 'Kamu kelihatan capek banget—kenapa tidak tidur siang sebentar?'
			}
		],
		tip: 'Versi lebih ekspresif dari "very tired". Huruf "h" juga silent!'
	},
	{
		id: 'voc-16',
		num: '16',
		word: 'Overwhelmed',
		partOfSpeech: 'Adjective',
		readAs: 'o-ver-welmd',
		ipa: '/ˌoʊ.vɚˈwelmd/',
		meaning: 'Kewalahan / merasa terlalu banyak beban pikiran atau kerjaan',
		category: 'Kategori 3 — Perasaan & Kondisi',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		examples: [
			{
				en: 'I felt a bit overwhelmed with all the tasks piling up this week.',
				id: 'Aku merasa agak kewalahan dengan semua tugas yang menumpuk minggu ini.'
			},
			{
				en: 'Take a deep breath whenever you feel overwhelmed.',
				id: 'Tarik napas dalam-dalam setiap kali kamu merasa kewalahan.'
			}
		]
	},
	{
		id: 'voc-17',
		num: '17',
		word: 'Relieved',
		partOfSpeech: 'Adjective',
		readAs: 'ri-livd',
		ipa: '/rɪˈliːvd/',
		meaning: 'Lega',
		category: 'Kategori 3 — Perasaan & Kondisi',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		examples: [
			{
				en: 'I was so relieved when I finally found my lost wallet.',
				id: 'Aku lega banget saat akhirnya menemukan dompetku yang hilang.'
			},
			{
				en: 'Everyone felt relieved after the presentation went smoothly.',
				id: 'Semua orang merasa lega setelah presentasinya berjalan lancar.'
			}
		]
	},
	{
		id: 'voc-18',
		num: '18',
		word: 'Awkward',
		partOfSpeech: 'Adjective',
		readAs: 'ok-werd',
		ipa: '/ˈɑːk.wɚd/',
		meaning: 'Canggung / kikuk / aneh situasinya',
		category: 'Kategori 3 — Perasaan & Kondisi',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		examples: [
			{
				en: 'There was an awkward silence in the elevator when nobody spoke.',
				id: 'Ada keheningan yang canggung di dalam lift saat tidak ada yang bicara.'
			},
			{
				en: 'It felt a little awkward running into my old classmate and forgetting his name.',
				id: 'Rasanya agak canggung saat berpapasan dengan teman sekolah lama dan lupa namanya.'
			}
		]
	},
	{
		id: 'voc-19',
		num: '19',
		word: 'Curious',
		partOfSpeech: 'Adjective',
		readAs: 'kyu-ri-es',
		ipa: '/ˈkjʊr.i.əs/',
		meaning: 'Penasaran / ingin tahu',
		category: 'Kategori 3 — Perasaan & Kondisi',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		examples: [
			{
				en: 'Just curious, how did you learn to speak English so fluently?',
				id: 'Cuma penasaran nih, gimana caramu belajar bicara bahasa Inggris selancar itu?'
			},
			{
				en: 'I am curious to see how this new restaurant tastes.',
				id: 'Aku penasaran ingin tahu seperti apa rasa restoran baru ini.'
			}
		],
		tip: 'Awali pertanyaan santai dengan "Just curious, ..." agar terdengar ramah dan tidak menginterogasi.'
	},
	{
		id: 'voc-20',
		num: '20',
		word: 'Frustrated',
		partOfSpeech: 'Adjective',
		readAs: 'fras-trei-tid',
		ipa: '/ˈfrʌs.treɪ.tɪd/',
		meaning: 'Kesal / frustrasi (karena sesuatu tidak berjalan sesuai harapan)',
		category: 'Kategori 3 — Perasaan & Kondisi',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		examples: [
			{
				en: 'I get frustrated when the internet connection keeps dropping during a call.',
				id: 'Aku jadi kesal kalau koneksi internet terus putus saat sedang menelepon.'
			},
			{
				en: 'He looked frustrated after waiting in traffic for two hours.',
				id: 'Dia terlihat frustrasi setelah terjebak macet selama dua jam.'
			}
		]
	},
	{
		id: 'voc-21',
		num: '21',
		word: 'Grateful',
		partOfSpeech: 'Adjective',
		readAs: 'greit-ful',
		ipa: '/ˈɡreɪt.fəl/',
		meaning: 'Bersyukur / berterima kasih',
		category: 'Kategori 3 — Perasaan & Kondisi',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		examples: [
			{
				en: 'I am really grateful to have supportive friends around me.',
				id: 'Aku sangat bersyukur punya teman-teman yang suportif di sekitarku.'
			},
			{
				en: 'We should be grateful for the small wins every single day.',
				id: 'Kita patut bersyukur atas pencapaian-pencapaian kecil setiap hari.'
			}
		]
	},

	// KATEGORI 4 — AKTIVITAS & AKSI (22 - 29)
	{
		id: 'voc-22',
		num: '22',
		word: 'Grab',
		partOfSpeech: 'Verb',
		readAs: 'greb',
		ipa: '/ɡræb/',
		meaning: 'Mengambil cepat / mampir beli / yuk makan-minum santai',
		category: 'Kategori 4 — Aktivitas & Aksi',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		examples: [
			{
				en: 'Do you want to grab some coffee after work?',
				id: 'Mau mampir beli kopi bareng setelah pulang kerja?'
			},
			{
				en: 'Wait a second, let me grab my jacket and keys.',
				id: 'Tunggu sebentar, aku ambil jaket dan kunciku dulu.'
			}
		],
		tip: 'Sangat sering dipakai native speaker: "grab lunch", "grab a coffee", "grab a seat".'
	},
	{
		id: 'voc-23',
		num: '23',
		word: 'Remind',
		partOfSpeech: 'Verb',
		readAs: 'ri-maind',
		ipa: '/rɪˈmaɪnd/',
		meaning: 'Mengingatkan',
		category: 'Kategori 4 — Aktivitas & Aksi',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		examples: [
			{
				en: 'Could you remind me to pay the electricity bill tonight?',
				id: 'Bisa tolong ingatkan aku untuk bayar tagihan listrik malam ini?'
			},
			{
				en: 'This song reminds me of my college days.',
				id: 'Lagu ini mengingatkanku pada masa kuliah dulu.'
			}
		],
		tip: 'Bedakan: "remember" (ingat sendiri) vs "remind" (mengingatkan orang lain).'
	},
	{
		id: 'voc-24',
		num: '24',
		word: 'Borrow',
		partOfSpeech: 'Verb',
		readAs: 'bo-row',
		ipa: '/ˈbɑːr.oʊ/',
		meaning: 'Meminjam (dari orang lain)',
		category: 'Kategori 4 — Aktivitas & Aksi',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		examples: [
			{
				en: 'Can I borrow your phone charger for a few minutes?',
				id: 'Boleh aku pinjam charger HP kamu sebentar?'
			},
			{
				en: 'I borrowed this book from my coworker last week.',
				id: 'Aku meminjam buku ini dari rekan kerjaku minggu lalu.'
			}
		],
		tip: 'Ingat bedanya: "borrow" = meminjam (menerima), "lend" = meminjamkan (memberi).'
	},
	{
		id: 'voc-25',
		num: '25',
		word: 'Handle',
		partOfSpeech: 'Verb',
		readAs: 'hen-del',
		ipa: '/ˈhæn.dəl/',
		meaning: 'Menangani / mengurus / menghadapi',
		category: 'Kategori 4 — Aktivitas & Aksi',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		examples: [
			{
				en: 'Don\'t worry about the booking, I will handle it.',
				id: 'Jangan khawatir soal pemesanannya, biar aku yang urus.'
			},
			{
				en: 'I can\'t handle super spicy food without drinking lots of water.',
				id: 'Aku tidak kuat makan makanan super pedas tanpa minum banyak air.'
			}
		]
	},
	{
		id: 'voc-26',
		num: '26',
		word: 'Notice',
		partOfSpeech: 'Verb',
		readAs: 'no-tis',
		ipa: '/ˈnoʊ.tɪs/',
		meaning: 'Menyadari / memperhatikan (melihat detail)',
		category: 'Kategori 4 — Aktivitas & Aksi',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		examples: [
			{
				en: 'Did you notice that they renovated the coffee shop across the street?',
				id: 'Kamu sadar tidak kalau mereka merenovasi kedai kopi di seberang jalan?'
			},
			{
				en: 'Sorry, I didn\'t notice your message until just now.',
				id: 'Maaf, aku baru sadar ada pesanmu barusan.'
			}
		]
	},
	{
		id: 'voc-27',
		num: '27',
		word: 'Skip',
		partOfSpeech: 'Verb',
		readAs: 'skip',
		ipa: '/skɪp/',
		meaning: 'Melewatkan / bolos / tidak ikut dulu',
		category: 'Kategori 4 — Aktivitas & Aksi',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		examples: [
			{
				en: 'I was in a rush this morning, so I had to skip breakfast.',
				id: 'Aku buru-buru pagi ini, jadi terpaksa melewatkan sarapan.'
			},
			{
				en: 'Let\'s skip the intro and jump straight into the main topic.',
				id: 'Kita lewati saja pembukaannya dan langsung masuk ke topik utama.'
			}
		]
	},
	{
		id: 'voc-28',
		num: '28',
		word: 'Avoid',
		partOfSpeech: 'Verb',
		readAs: 'e-void',
		ipa: '/əˈvɔɪd/',
		meaning: 'Menghindari',
		category: 'Kategori 4 — Aktivitas & Aksi',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		examples: [
			{
				en: 'I left early to avoid the morning traffic jam.',
				id: 'Aku berangkat lebih awal untuk menghindari macet pagi.'
			},
			{
				en: 'Try to avoid drinking caffeine late at night.',
				id: 'Coba hindari minum kafein larut malam.'
			}
		],
		tip: 'Setelah "avoid", kata kerja berikutnya selalu berbentuk -ing (avoid eating, avoid going).'
	},
	{
		id: 'voc-29',
		num: '29',
		word: 'Organize',
		partOfSpeech: 'Verb',
		readAs: 'or-ge-naiz',
		ipa: '/ˈɔːr.ɡə.naɪz/',
		meaning: 'Merapikan / menata / mengorganisir acara',
		category: 'Kategori 4 — Aktivitas & Aksi',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		examples: [
			{
				en: 'I need to organize my desk because it is getting really messy.',
				id: 'Aku perlu merapikan mejaku karena sudah mulai berantakan banget.'
			},
			{
				en: 'She helped organize our team dinner last Friday.',
				id: 'Dia membantu mengatur acara makan malam tim kami Jumat lalu.'
			}
		]
	},

	// KATEGORI 5 — MAKANAN, BELANJA & UANG (30 - 36)
	{
		id: 'voc-30',
		num: '30',
		word: 'Groceries',
		partOfSpeech: 'Noun (Plural)',
		readAs: 'gro-se-riz',
		ipa: '/ˈɡroʊ.sɚ.iz/',
		meaning: 'Belanjaan kebutuhan pokok / bahan makanan sehari-hari',
		category: 'Kategori 5 — Makanan, Belanja & Uang',
		categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
		examples: [
			{
				en: 'We need to buy some groceries because the fridge is almost empty.',
				id: 'Kita perlu belanja bahan makanan karena kulkasnya sudah hampir kosong.'
			},
			{
				en: 'Could you help me carry the groceries from the car?',
				id: 'Bisa bantu aku angkat belanjaan dari mobil?'
			}
		]
	},
	{
		id: 'voc-31',
		num: '31',
		word: 'Craving',
		partOfSpeech: 'Noun / Verb',
		readAs: 'krei-ving',
		ipa: '/ˈkreɪ.vɪŋ/',
		meaning: 'Ngidam / pengin banget (makanan atau minuman tertentu)',
		category: 'Kategori 5 — Makanan, Belanja & Uang',
		categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
		examples: [
			{
				en: 'I am really craving spicy ramen right now.',
				id: 'Aku lagi pengin banget makan ramen pedas sekarang.'
			},
			{
				en: 'I always get sweet cravings late at night.',
				id: 'Aku selalu ngidam makanan manis kalau sudah larut malam.'
			}
		]
	},
	{
		id: 'voc-32',
		num: '32',
		word: 'Leftovers',
		partOfSpeech: 'Noun (Plural)',
		readAs: 'left-o-verz',
		ipa: '/ˈleftˌoʊ.vɚz/',
		meaning: 'Makanan sisa (yang masih layak dimakan lagi)',
		category: 'Kategori 5 — Makanan, Belanja & Uang',
		categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
		examples: [
			{
				en: 'I am just going to heat up the leftovers from last night\'s dinner.',
				id: 'Aku mau menghangatkan makanan sisa makan malam semalam saja.'
			},
			{
				en: 'There are plenty of leftovers in the fridge if you are hungry.',
				id: 'Masih ada banyak makanan sisa di kulkas kalau kamu lapar.'
			}
		]
	},
	{
		id: 'voc-33',
		num: '33',
		word: 'Afford',
		partOfSpeech: 'Verb',
		readAs: 'e-ford',
		ipa: '/əˈfɔːrd/',
		meaning: 'Mampu membeli / sanggup membayar (uang atau waktu)',
		category: 'Kategori 5 — Makanan, Belanja & Uang',
		categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
		examples: [
			{
				en: 'That laptop is awesome, but I can\'t afford it right now.',
				id: 'Laptop itu keren, tapi aku belum sanggup membelinya sekarang.'
			},
			{
				en: 'We can\'t afford to waste any more time.',
				id: 'Kita tidak bisa lagi menyia-nyiakan waktu.'
			}
		],
		tip: 'Hampir selalu dipakai bersama "can / can\'t / could": "can\'t afford".'
	},
	{
		id: 'voc-34',
		num: '34',
		word: 'Receipt',
		partOfSpeech: 'Noun',
		readAs: 'ri-sit',
		ipa: '/rɪˈsiːt/',
		meaning: 'Struk belanja / tanda terima pembayaran',
		category: 'Kategori 5 — Makanan, Belanja & Uang',
		categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
		examples: [
			{
				en: 'Keep the receipt in case you need to exchange the shoes.',
				id: 'Simpan struknya untuk jaga-jaga kalau kamu perlu menukar sepatunya.'
			},
			{
				en: 'Would you like your receipt printed or sent by email?',
				id: 'Apakah struknya mau dicetak atau dikirim lewat email?'
			}
		],
		tip: 'Awas salah baca! Huruf "p" tidak dibaca (silent P): dibaca "ri-sit", bukan "ri-sip".'
	},
	{
		id: 'voc-35',
		num: '35',
		word: 'Convenient',
		partOfSpeech: 'Adjective',
		readAs: 'ken-vi-nyent',
		ipa: '/kənˈviːn.jənt/',
		meaning: 'Praktis / strategis / memudahkan',
		category: 'Kategori 5 — Makanan, Belanja & Uang',
		categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
		examples: [
			{
				en: 'Paying with QRIS is so convenient—I barely carry cash anymore.',
				id: 'Bayar pakai QRIS itu praktis banget—aku hampir tidak pernah bawa uang tunai lagi.'
			},
			{
				en: 'This apartment is in a very convenient location near the station.',
				id: 'Apartemen ini lokasinya sangat strategis dekat dengan stasiun.'
			}
		],
		tip: 'Beda dengan "comfortable" (nyaman di badan/perasaan); "convenient" berarti praktis/mudah diakses.'
	},
	{
		id: 'voc-36',
		num: '36',
		word: 'Worth it',
		partOfSpeech: 'Phrase / Adjective',
		readAs: 'werth it',
		ipa: '/wɝːθ ɪt/',
		meaning: 'Sepadan / layak (dengan harga atau usahanya)',
		category: 'Kategori 5 — Makanan, Belanja & Uang',
		categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
		examples: [
			{
				en: 'The coffee is a bit pricey, but the taste is totally worth it.',
				id: 'Kopinya agak mahal, tapi rasanya benar-benar sepadan.'
			},
			{
				en: 'Learning English every day takes effort, yet it is 100% worth it.',
				id: 'Belajar bahasa Inggris setiap hari butuh usaha, tapi 100% sepadan.'
			}
		]
	},

	// KATEGORI 6 — WAKTU, RENCANA & KEPUTUSAN (37 - 43)
	{
		id: 'voc-37',
		num: '37',
		word: 'Postpone',
		partOfSpeech: 'Verb',
		readAs: 'pous-poun',
		ipa: '/poʊstˈpoʊn/',
		meaning: 'Menunda (ke waktu yang lebih lambat)',
		category: 'Kategori 6 — Waktu, Rencana & Keputusan',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		examples: [
			{
				en: 'We had to postpone the outdoor picnic because of heavy rain.',
				id: 'Kami terpaksa menunda piknik di luar ruangan karena hujan deras.'
			},
			{
				en: 'Can we postpone our meeting to Thursday afternoon?',
				id: 'Bisakah kita menunda rapat kita ke Kamis sore?'
			}
		],
		tip: 'Sinonim kasualnya adalah phrasal verb "put off".'
	},
	{
		id: 'voc-38',
		num: '38',
		word: 'Available',
		partOfSpeech: 'Adjective',
		readAs: 'e-vei-le-bel',
		ipa: '/əˈveɪ.lə.bəl/',
		meaning: 'Tersedia / ada waktu luang (bisa dihubungi atau ditemui)',
		category: 'Kategori 6 — Waktu, Rencana & Keputusan',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		examples: [
			{
				en: 'Are you available for a quick call around 3 PM?',
				id: 'Apakah kamu ada waktu luang untuk telepon sebentar sekitar jam 3 sore?'
			},
			{
				en: 'Is this jacket available in a larger size?',
				id: 'Apakah jaket ini tersedia dalam ukuran yang lebih besar?'
			}
		]
	},
	{
		id: 'voc-39',
		num: '39',
		word: 'Hesitate',
		partOfSpeech: 'Verb',
		readAs: 'he-zi-teit',
		ipa: '/ˈhez.ə.teɪt/',
		meaning: 'Ragu-ragu / sungkan',
		category: 'Kategori 6 — Waktu, Rencana & Keputusan',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		examples: [
			{
				en: 'Don\'t hesitate to ask me if you need any help.',
				id: 'Jangan ragu untuk bertanya kepadaku kalau kamu butuh bantuan.'
			},
			{
				en: 'I hesitated for a moment before clicking the submit button.',
				id: 'Aku sempat ragu sejenak sebelum mengklik tombol kirim.'
			}
		]
	},
	{
		id: 'voc-40',
		num: '40',
		word: 'Decide',
		partOfSpeech: 'Verb',
		readAs: 'di-said',
		ipa: '/dɪˈsaɪd/',
		meaning: 'Memutuskan',
		category: 'Kategori 6 — Waktu, Rencana & Keputusan',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		examples: [
			{
				en: 'I still can\'t decide what to eat for dinner tonight.',
				id: 'Aku masih belum bisa memutuskan mau makan apa malam ini.'
			},
			{
				en: 'We decided to stay at home and order pizza instead.',
				id: 'Kami memutuskan untuk di rumah saja dan pesan pizza.'
			}
		]
	},
	{
		id: 'voc-41',
		num: '41',
		word: 'Priority',
		partOfSpeech: 'Noun',
		readAs: 'prai-o-ri-ti',
		ipa: '/praɪˈɔːr.ə.t̬i/',
		meaning: 'Prioritas / hal yang paling diutamakan',
		category: 'Kategori 6 — Waktu, Rencana & Keputusan',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		examples: [
			{
				en: 'Getting enough sleep is my top priority this month.',
				id: 'Tidur yang cukup adalah prioritas utamaku bulan ini.'
			},
			{
				en: 'Let\'s finish the high-priority tasks first.',
				id: 'Ayo selesaikan tugas-tugas berprioritas tinggi dulu.'
			}
		]
	},
	{
		id: 'voc-42',
		num: '42',
		word: 'Eventually',
		partOfSpeech: 'Adverb',
		readAs: 'i-ven-cu-e-li',
		ipa: '/ɪˈven.tʃu.ə.li/',
		meaning: 'Pada akhirnya / lambat laun',
		category: 'Kategori 6 — Waktu, Rencana & Keputusan',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		examples: [
			{
				en: 'Speaking English feels hard at first, but it gets easier eventually.',
				id: 'Bicara bahasa Inggris awalnya terasa sulit, tapi pada akhirnya akan jadi lebih mudah.'
			},
			{
				en: 'After waiting for an hour, the rain eventually stopped.',
				id: 'Setelah menunggu selama satu jam, hujannya akhirnya berhenti.'
			}
		]
	},
	{
		id: 'voc-43',
		num: '43',
		word: 'Meanwhile',
		partOfSpeech: 'Adverb',
		readAs: 'min-wail',
		ipa: '/ˈmiːn.waɪl/',
		meaning: 'Sementara itu / sembari menunggu',
		category: 'Kategori 6 — Waktu, Rencana & Keputusan',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		examples: [
			{
				en: 'The food will be ready in ten minutes. Meanwhile, let\'s grab a seat.',
				id: 'Makanannya akan siap dalam sepuluh menit. Sementara itu, yuk cari tempat duduk.'
			},
			{
				en: 'I was stuck in traffic; meanwhile, my friends were already at the café.',
				id: 'Aku terjebak macet; sementara itu, teman-temanku sudah sampai di kafe.'
			}
		]
	},

	// KATEGORI 7 — PHRASAL VERBS HARIAN (44 - 50)
	{
		id: 'voc-44',
		num: '44',
		word: 'Figure out',
		partOfSpeech: 'Phrasal Verb',
		readAs: 'fi-gyer aut',
		ipa: '/ˈfɪɡ.jɚ aʊt/',
		meaning: 'Mencari tahu solusi / akhirnya paham cara kerjanya',
		category: 'Kategori 7 — Phrasal Verbs Harian',
		categoryColor: 'bg-violet-50 text-violet-700 border-violet-200',
		examples: [
			{
				en: 'I finally figured out why the Wi-Fi wasn\'t working.',
				id: 'Aku akhirnya menemukan alasan kenapa Wi-Fi-nya tidak jalan.'
			},
			{
				en: 'Don\'t stress too much—we will figure it out together.',
				id: 'Jangan terlalu stres—kita akan cari jalan keluarnya bareng-bareng.'
			}
		],
		tip: 'Salah satu phrasal verb paling sering dipakai dalam bahasa Inggris sehari-hari dan kerja!'
	},
	{
		id: 'voc-45',
		num: '45',
		word: 'Run out of',
		partOfSpeech: 'Phrasal Verb',
		readAs: 'ran aut ov',
		ipa: '/rʌn aʊt əv/',
		meaning: 'Kehabisan (barang, waktu, baterai, stok)',
		category: 'Kategori 7 — Phrasal Verbs Harian',
		categoryColor: 'bg-violet-50 text-violet-700 border-violet-200',
		examples: [
			{
				en: 'We ran out of coffee beans, so I need to buy more today.',
				id: 'Kita kehabisan biji kopi, jadi aku harus beli lagi hari ini.'
			},
			{
				en: 'Hurry up! My phone is about to run out of battery.',
				id: 'Cepat! Baterai HP-ku hampir habis.'
			}
		]
	},
	{
		id: 'voc-46',
		num: '46',
		word: 'Hang out',
		partOfSpeech: 'Phrasal Verb',
		readAs: 'heng aut',
		ipa: '/hæŋ aʊt/',
		meaning: 'Nongkrong / main bareng santai',
		category: 'Kategori 7 — Phrasal Verbs Harian',
		categoryColor: 'bg-violet-50 text-violet-700 border-violet-200',
		examples: [
			{
				en: 'Are you free to hang out this Saturday evening?',
				id: 'Kamu kosong untuk nongkrong Sabtu malam ini?'
			},
			{
				en: 'I usually hang out with my friends at a coffee shop near home.',
				id: 'Aku biasanya nongkrong bareng teman-teman di kedai kopi dekat rumah.'
			}
		]
	},
	{
		id: 'voc-47',
		num: '47',
		word: 'Catch up',
		partOfSpeech: 'Phrasal Verb',
		readAs: 'kec ap',
		ipa: '/kætʃ ʌp/',
		meaning: 'Ngobrol update kabar lama / mengejar ketertinggalan',
		category: 'Kategori 7 — Phrasal Verbs Harian',
		categoryColor: 'bg-violet-50 text-violet-700 border-violet-200',
		examples: [
			{
				en: 'It has been so long! Let\'s meet up and catch up soon.',
				id: 'Sudah lama banget nih! Yuk ketemuan dan ngobrol update kabar segera.'
			},
			{
				en: 'I stayed up late to catch up on my favorite series.',
				id: 'Aku begadang untuk mengejar episode serial favoritku.'
			}
		]
	},
	{
		id: 'voc-48',
		num: '48',
		word: 'Pick up',
		partOfSpeech: 'Phrasal Verb',
		readAs: 'pik ap',
		ipa: '/pɪk ʌp/',
		meaning: 'Menjemput / mengambil barang / mengangkat telepon',
		category: 'Kategori 7 — Phrasal Verbs Harian',
		categoryColor: 'bg-violet-50 text-violet-700 border-violet-200',
		examples: [
			{
				en: 'I will pick you up at the station around 6 PM.',
				id: 'Aku akan menjemputmu di stasiun sekitar jam 6 sore.'
			},
			{
				en: 'Could you pick up some milk on your way home?',
				id: 'Bisa tolong sekalian beli susu di jalan pulang?'
			}
		]
	},
	{
		id: 'voc-49',
		num: '49',
		word: 'Look forward to',
		partOfSpeech: 'Phrasal Verb',
		readAs: 'luk for-werd tu',
		ipa: '/lʊk ˈfɔːr.wɚd tuː/',
		meaning: 'Menantikan dengan antusias / tidak sabar menunggu',
		category: 'Kategori 7 — Phrasal Verbs Harian',
		categoryColor: 'bg-violet-50 text-violet-700 border-violet-200',
		examples: [
			{
				en: 'I am really looking forward to the long weekend!',
				id: 'Aku benar-benar menantikan libur panjang akhir pekan ini!'
			},
			{
				en: 'I look forward to seeing you again next week.',
				id: 'Aku tidak sabar bertemu denganmu lagi minggu depan.'
			}
		],
		tip: 'Setelah "look forward to", kata kerja selalu pakai -ing ("looking forward to meeting you").'
	},
	{
		id: 'voc-50',
		num: '50',
		word: 'Work out',
		partOfSpeech: 'Phrasal Verb',
		readAs: 'werk aut',
		ipa: '/wɝːk aʊt/',
		meaning: 'Berolahraga / berjalan lancar & berhasil',
		category: 'Kategori 7 — Phrasal Verbs Harian',
		categoryColor: 'bg-violet-50 text-violet-700 border-violet-200',
		examples: [
			{
				en: 'I try to work out at least three times a week to stay healthy.',
				id: 'Aku berusaha olahraga minimal tiga kali seminggu supaya tetap sehat.'
			},
			{
				en: 'Don\'t worry, everything will work out in the end.',
				id: 'Jangan khawatir, semuanya akan berjalan baik pada akhirnya.'
			}
		],
		tip: 'Punya 2 arti populer di keseharian: olahraga (gym/lari) dan "berjalan dengan baik".'
	}
];

export const vocabularyParts: VocabularyPart[] = [
	{
		id: 'part-01',
		num: '01',
		title: 'Bagian 1 — Kosakata Sehari-hari',
		subtitle: 'Daily Essential Vocabulary',
		badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		description:
			'50 kosakata bahasa Inggris paling sering dipakai sehari-hari: rutinitas, percakapan, perasaan, aktivitas, makanan, belanja, waktu & phrasal verbs.',
		items: dailyVocabularies
	}
];

