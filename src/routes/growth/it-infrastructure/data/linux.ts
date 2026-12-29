import type { LessonModule } from '../types';

export const linuxModules: LessonModule[] = [
	{
		id: 'linux',
		num: '01',
		track: 'Infrastructure Fundamentals',
		category: 'Linux Core',
		categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
		duration: '45 menit',
		title: 'Linux Administration',
		goal: 'Memahami anatomi sistem Linux, memantau CPU/RAM/Disk, mengelola proses dan layanan systemd, membaca log, serta manajemen user & paket.',
		objectives: [
			'Mengidentifikasi versi OS, kernel, CPU, memori, kapasitas disk, dan inode server secara cepat.',
			'Membedakan nilai free vs available memory serta membaca load average 1, 5, dan 15 menit.',
			'Mengelola layanan background menggunakan systemd (start, stop, reload, enable) dan membaca log dengan journalctl.',
			'Mengelola proses (ps, top/htop, kill -15 vs kill -9), paket apt, serta user & hak sudo dengan aman.'
		],
		sections: [
			{
				id: 'identitas-resource',
				title: '1. Inspeksi Identitas Mesin & Kapasitas Resource',
				paragraphs: [
					'Langkah pertama ketika masuk ke server Linux (baik bare-metal, VM, maupun VPS cloud) adalah memastikan identitas sistem dan kondisi resource dasar. Sebelum melakukan deployment atau troubleshooting, pastikan kamu berada di mesin dan akun yang tepat.',
					'When checking RAM with `free -h`, do not panic if the `free` column looks very small. The Linux kernel intentionally uses unused memory for disk page caching to speed up I/O, and it automatically releases that cache when applications need memory. The `available` column is the most accurate indicator of how much RAM is actually ready for workloads.',
					'Pada kapasitas penyimpanan, disk penuh tidak selalu disebabkan oleh ukuran file yang besar; terkadang partisi masih punya ruang GB yang tersisa, tetapi kehabisan inode (jumlah maksimal entri file/direktori) akibat jutaan file kecil seperti session atau log.'
				],
				table: {
					caption: 'Perintah Inspeksi Awal Server Linux',
					headers: ['Perintah', 'Fungsi Utama', 'Hal Kritis yang Dicek'],
					rows: [
						['id / whoami', 'Menampilkan UID, GID, dan daftar grup user aktif', 'Apakah tergabung di grup sudo / docker'],
						['hostnamectl / uname -a', 'Info hostname, distro OS, arsitektur, dan versi kernel', 'Arsitektur (x86_64/arm64) & versi OS'],
						['uptime', 'Lama server menyala & load average (1m, 5m, 15m)', 'Bandingkan angka load dengan jumlah core CPU (nproc)'],
						['free -h', 'Penggunaan RAM & Swap dalam satuan mudah dibaca', 'Kolom available RAM & penggunaan swap tinggi'],
						['df -h dan df -i', 'Kapasitas ruang disk dan jumlah inode per partisi', 'Kolom Use% >= 85% pada / atau /var'],
						['lsblk', 'Daftar block device (disk, partisi, mount point)', 'Struktur disk & partisi yang belum di-mount']
					]
				},
				codeTitle: 'Contoh Pemeriksaan Awal Server',
				code: `id
hostnamectl
nproc && uptime
free -h
df -h / /var
df -i /`
			},
			{
				id: 'proses-signal',
				title: '2. Manajemen Proses & Unix Signals',
				paragraphs: [
					'Setiap program yang sedang berjalan di Linux disebut proses dan memiliki Process ID (PID) unik. Proses dapat dipantau secara snapshot menggunakan `ps` atau secara real-time menggunakan `top` / `htop`.',
					'When terminating a stuck process, always choose the appropriate Unix signal. The default `SIGTERM` (15) asks the process to shut down gracefully—closing database connections and flushing buffers to disk—whereas `SIGKILL` (9) forces the kernel to terminate it immediately without cleanup, so keep `-9` as a last resort.'
				],
				table: {
					caption: 'Sinyal Proses yang Sering Dipakai Sysadmin',
					headers: ['Signal', 'Nomor', 'Perintah', 'Efek pada Proses'],
					rows: [
						['SIGHUP', '1', 'kill -1 <PID>', 'Memicu reload konfigurasi tanpa mematikan proses (umum di Nginx)'],
						['SIGTERM', '15', 'kill <PID> / kill -15 <PID>', 'Graceful shutdown: proses diberi kesempatan menutup file & koneksi'],
						['SIGKILL', '9', 'kill -9 <PID>', 'Paksa mati seketika oleh kernel; tidak bisa ditangani atau diabaikan proses']
					]
				},
				codeTitle: 'Mencari & Mengelola Proses',
				code: `# Melihat seluruh proses beserta tree atau filter
ps aux --sort=-%mem | head -n 10
ps aux --sort=-%cpu | head -n 10

# Cari PID berdasarkan nama proses
pgrep -a nginx

# Pantau proses secara interaktif (urutkan CPU: P, Memory: M)
top

# Hentikan proses dengan aman, lalu cek apakah sudah berhenti
kill -15 12345`
			},
			{
				id: 'systemd-journalctl',
				title: '3. Layanan systemd & Pembacaan Log (journalctl)',
				paragraphs: [
					'Hampir seluruh distro Linux modern (Ubuntu, Debian, RHEL, Rocky Linux, AlmaLinux) menggunakan `systemd` sebagai init system (PID 1) yang mengatur startup mesin hingga lifecycle service seperti Nginx, PostgreSQL, Docker, atau aplikasi backend.',
					'Make sure you distinguish between `start`/`stop` (runtime state right now) and `enable`/`disable` (whether the service starts automatically at boot). Use `reload` when a daemon supports refreshing configuration without dropping active connections, and use `restart` when binaries or environment variables change.',
					'Untuk melacak error layanan, `journalctl` terintegrasi langsung dengan `systemd` dan menyediakan filter berdasarkan unit service, rentang waktu, maupun tingkat prioritas error.'
				],
				codeTitle: 'Perintah Harian systemd & journalctl',
				code: `# Cek status layanan, jalankan, dan aktifkan saat boot
sudo systemctl status nginx --no-pager
sudo systemctl enable --now nginx
sudo systemctl reload nginx

# Cek semua service yang gagal berjalan
systemctl --failed

# Baca log khusus unit service secara real-time (-f) atau sejak boot (-b)
sudo journalctl -u nginx -n 100 --no-pager
sudo journalctl -u nginx -f
sudo journalctl -p err -b --since "1 hour ago"

# Cek log kernel (misal OOM Killer atau error hardware/disk)
sudo dmesg -T | grep -iE "oom|killed|error"`
			},
			{
				id: 'paket-dan-user',
				title: '4. Manajemen Paket & Administrasi User/Sudo',
				paragraphs: [
					'Di produksi, menginstal software sebaiknya melalui package manager resmi distro (`apt` di Debian/Ubuntu, `dnf` di keluarga RHEL) agar dependency dan update keamanan terjaga.',
					'For access security, avoid logging in or working daily as `root`. Create a dedicated user account, add it to the `sudo` (or `wheel`) group, and always edit `/etc/sudoers` via `visudo` so syntax errors are caught before saving.'
				],
				codeTitle: 'Manajemen Paket (Ubuntu/Debian) & User Management',
				code: `# Update indeks paket & upgrade keamanan
sudo apt update
sudo apt list --upgradable
sudo apt install -y htop curl jq ncdu

# Membuat user baru dengan home directory & shell bash, lalu beri akses sudo
sudo useradd -m -s /bin/bash agung
sudo passwd agung
sudo usermod -aG sudo agung

# Verifikasi grup user & daftar user sistem
id agung
cat /etc/passwd | grep -E "/bin/bash|/bin/sh"`,
				callout: {
					tone: 'warning',
					title: 'Hati-hati Saat Menggunakan usermod -G',
					text: 'Selalu sertakan flag -a (append) bersama -G (usermod -aG sudo user). Tanpa -a, seluruh grup tambahan user sebelumnya (seperti grup docker atau www-data) akan tertimpa dan hilang.'
				}
			}
		],
		lab: {
			title: 'Lab Praktik: Audit Kesehatan Server Linux',
			scenario:
				'Kamu diminta melakukan pengecekan awal pada server Ubuntu yang dilaporkan melambat oleh tim aplikasi.',
			steps: [
				'Cek identitas akun, kernel, dan load average dibandingkan jumlah CPU core.',
				'Periksa sisa RAM (kolom available), penggunaan Swap, kapasitas disk (df -h), dan inode (df -i).',
				'Identifikasi 5 proses dengan konsumsi memori tertinggi dan cek apakah ada systemd unit yang berstatus failed.',
				'Periksa log error sejak boot terakhir dan pastikan tidak ada proses yang di-kill oleh OOM Killer.'
			],
			codeTitle: 'Rangkaian Perintah Audit Server',
			code: `echo "=== IDENTITAS & LOAD ==="
id && hostnamectl
echo "CPU Cores: $(nproc)" && uptime

echo "=== MEMORI & DISK ==="
free -h
df -h -x tmpfs -x devtmpfs
df -i -x tmpfs -x devtmpfs

echo "=== TOP PROSES MEMORI ==="
ps aux --sort=-%mem | head -n 6

echo "=== SYSTEMD FAILED & LOG ERROR ==="
systemctl --failed --no-pager
sudo journalctl -p err -b -n 20 --no-pager`,
			expectedOutput: `CPU Cores: 2
 10:15:02 up 14 days,  3:22,  1 user,  load average: 0.35, 0.42, 0.38
...
0 loaded units listed.`
		},
		quizzes: [
			{
				question:
					'Hasil `free -h` menunjukkan Mem total 8.0Gi, used 3.2Gi, free 450Mi, buff/cache 4.3Gi, available 4.5Gi. Apakah server mengalami kekurangan RAM?',
				answer:
					'Tidak. Kolom free kecil karena Linux memakai 4.3Gi untuk disk cache (buff/cache) demi performa I/O. Kolom available menunjukkan masih ada 4.5Gi RAM yang siap langsung dialokasikan ke aplikasi tanpa memicu swap.'
			},
			{
				question:
					'Output `df -h` shows `/` is only 48% used, yet the application fails to create new log files with "No space left on device". What is the most likely cause?',
				answer:
					'Inode exhaustion (100% IUse%). Run `df -i` to verify. Millions of tiny files (such as session or cache files in `/tmp` or `/var/lib`) can consume every inode even when gigabytes of disk space remain free.'
			},
			{
				question:
					'Mengapa disarankan menjalankan `systemctl reload nginx` dibanding `restart` saat hanya mengubah konfigurasi virtual host, dan perintah apa yang sebaiknya dijalankan sebelumnya?',
				answer:
					'Jalankan `sudo nginx -t` dulu untuk memvalidasi syntax konfigurasi. Setelah valid, `systemctl reload nginx` mengirim SIGHUP ke master process agar memuat konfigurasi baru tanpa memutus koneksi client yang sedang aktif.'
			}
		],
		references: [
			{
				label: 'Ubuntu Server Docs — System Monitoring & systemd',
				url: 'https://ubuntu.com/server/docs'
			}
		]
	},
	{
		id: 'permissions',
		num: '02',
		track: 'Infrastructure Fundamentals',
		category: 'Linux Core',
		categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
		duration: '45 menit',
		title: 'Linux Filesystem dan Permissions',
		goal: 'Menguasai struktur direktori standar Linux (FHS), membaca atribut ls -la, mengatur permission octal/simbolik, ownership, serta special permissions.',
		objectives: [
			'Memahami fungsi direktori utama Linux (/, /etc, /var, /home, /tmp, /opt, /usr, /proc) dan membedakan symlink vs hard link.',
			'Membaca output ls -la secara lengkap: tipe berkas, bit izin rwx untuk owner/group/others, owner, dan group.',
			'Menghitung dan menerapkan mode permission octal (755, 644, 640, 600, 700) serta memahami perbedaan r/w/x pada file vs direktori.',
			'Mengatur kepemilikan dengan chown/chgrp serta memahami fungsi SUID, SGID, Sticky Bit, dan umask.'
		],
		sections: [
			{
				id: 'hierarki-fhs',
				title: '1. Hierarki Filesystem Linux (FHS) & Links',
				paragraphs: [
					'Linux menyusun seluruh sistem berkas dalam satu pohon direktori tunggal yang berakar pada `/` (root directory). Tidak ada huruf drive seperti C: atau D: di Windows; disk tambahan atau partisi lain ditempelkan (*mount*) ke sebuah folder di dalam pohon ini.',
					'Knowing standard directory locations makes server configuration and troubleshooting predictable across distributions. Linux also relies heavily on symbolic links (`ln -s`), which act like pointers to another path—commonly used in Nginx (`/etc/nginx/sites-enabled` -> `sites-available`) and zero-downtime deployment releases.'
				],
				table: {
					caption: 'Direktori Penting dalam Filesystem Hierarchy Standard',
					headers: ['Direktori', 'Isi & Fungsi Utama', 'Contoh Nyata di Server'],
					rows: [
						['/', 'Akar seluruh sistem berkas Linux', 'Mount point utama sistem'],
						['/etc', 'File konfigurasi sistem dan aplikasi (teks)', '/etc/ssh/sshd_config, /etc/nginx/nginx.conf'],
						['/var', 'Data yang berubah-ubah ukurannya (variable data)', '/var/log/syslog, /var/www/html, /var/lib/mysql'],
						['/home & /root', 'Direktori pribadi user biasa (~) & user root', '/home/agung/.ssh, /root'],
						['/tmp', 'File sementara (biasanya dibersihkan berkala)', 'Socket sementara, file upload temp'],
						['/opt & /usr/local', 'Software pihak ketiga atau biner custom admin', '/opt/app, /usr/local/bin/deploy'],
						['/proc & /sys', 'Virtual filesystem kernel (status proses & hardware)', '/proc/cpuinfo, /proc/meminfo'],
						['/dev', 'Representasi perangkat keras sebagai file', '/dev/sda, /dev/null, /dev/urandom']
					]
				},
				codeTitle: 'Navigasi Path, Pencarian File & Symlink',
				code: `# Absolute path (mulai dari /) vs Relative path
cd /var/log && pwd
ls -la ~

# Membuat symbolic link (misal mengaktifkan virtual host Nginx)
sudo ln -s /etc/nginx/sites-available/portal.conf /etc/nginx/sites-enabled/portal.conf
ls -l /etc/nginx/sites-enabled/

# Mencari file log lebih besar dari 50MB atau lebih tua dari 7 hari
sudo find /var/log -type f -size +50M
sudo find /tmp -type f -mtime +7

# Menghitung ukuran folder pada kedalaman 1 level
sudo du -h --max-depth=1 /var | sort -hr`
			},
			{
				id: 'anatomi-ls',
				title: '2. Anatomi Output ls -la & Arti r/w/x pada File vs Direktori',
				paragraphs: [
					'Setiap file dan direktori di Linux memiliki tiga kategori akses: User/Owner (`u`), Group (`g`), dan Others (`o`). Saat menjalankan `ls -l`, 10 karakter pertama menyimpan tipe objek dan 9 bit izin aksesnya.',
					'A common source of confusion is how `r`, `w`, and `x` behave on directories versus regular files. On a directory, `r` only allows listing filenames (`ls`), `w` allows creating or deleting entries inside it, and `x` (execute/search) allows entering (`cd`) and accessing file metadata inside the directory. Without `x`, you cannot `cd` into a folder even if you have read permission!'
				],
				diagramTitle: 'Membedah Baris Output ls -l',
				diagram: `- rwx r-x r--  1  deploy  www-data  4096  Nov 12 09:30  deploy.sh
│ └─┬┘└─┬┘└─┬┘ │    │       │       │        │            └── Nama berkas
│   │   │   │  │    │       │       │        └── Waktu modifikasi terakhir
│   │   │   │  │    │       │       └── Ukuran berkas (bytes)
│   │   │   │  │    │       └── Group pemilik
│   │   │   │  │    └── User pemilik (Owner)
│   │   │   │  └── Jumlah hard link
│   │   │   └── Others (o) : r-- = 4 (Read only)
│   │   └────── Group  (g) : r-x = 4+1 = 5 (Read & Execute)
│   └────────── Owner  (u) : rwx = 4+2+1 = 7 (Read, Write, Execute)
└────────────── Tipe berkas: '-' file biasa, 'd' direktori, 'l' symlink`,
				table: {
					caption: 'Perbedaan Arti r, w, x pada File dan Direktori',
					headers: ['Izin', 'Nilai Octal', 'Arti pada File Biasa', 'Arti pada Direktori'],
					rows: [
						['r (Read)', '4', 'Membaca isi file (cat, less)', 'Melihat daftar nama file di dalam direktori (ls)'],
						['w (Write)', '2', 'Mengubah atau mengosongkan isi file', 'Membuat, rename, atau menghapus file di dalam direktori'],
						['x (Execute)', '1', 'Menjalankan file sebagai program/skrip', 'Masuk ke direktori (cd) dan mengakses inode file di dalamnya']
					]
				}
			},
			{
				id: 'chmod-chown',
				title: '3. Mengatur Mode Octal, Ownership (chown) & Special Bits',
				paragraphs: [
					'Mode octal menjumlahkan nilai `r(4)`, `w(2)`, dan `x(1)` untuk setiap kelompok (Owner, Group, Others). Mode yang paling sering digunakan di server produksi antara lain `755` untuk direktori & skrip publik, `644` untuk file konfigurasi/web umum, `640` untuk file sensitif yang perlu dibaca grup service (misal `.env` atau config DB), serta `600` / `700` untuk kunci SSH.',
					'Never use `chmod 777` in production to "fix" a permission error. Mode `777` grants write and execute access to every local user on the machine, creating a major security vulnerability. Instead, fix ownership cleanly with `chown user:group` and apply the Principle of Least Privilege.',
					'Linux juga memiliki 3 special permissions: **SUID** (`4xxx`) menjalankan biner dengan hak pemilik file (contoh: `/usr/bin/passwd`), **SGID** (`2xxx`) pada direktori membuat file baru di dalamnya otomatis mewarisi grup direktori induk, dan **Sticky Bit** (`1xxx`) pada direktori (seperti `/tmp` dengan mode `1777`) memastikan user hanya bisa menghapus file miliknya sendiri.'
				],
				table: {
					caption: 'Referensi Mode Permission Umum di Server Produksi',
					headers: ['Mode', 'Simbolik', 'Kegunaan Standar'],
					rows: [
						['755', 'rwxr-xr-x', 'Direktori web (/var/www), biner, dan skrip yang boleh dijalankan semua user'],
						['644', 'rw-r--r--', 'File statis web, konfigurasi umum yang aman dibaca semua user'],
						['640', 'rw-r-----', 'File config berisi credential (.env) — owner edit, grup service (mis. www-data) baca'],
						['700', 'rwx------', 'Direktori pribadi sensitif seperti ~/.ssh'],
						['600', 'rw-------', 'Private key SSH (~/.ssh/id_ed25519) dan ~/.ssh/authorized_keys'],
						['1777', 'rwxrwxrwt', 'Direktori bersama seperti /tmp dengan Sticky Bit']
					]
				},
				codeTitle: 'Contoh Penggunaan chmod, chown, dan umask',
				code: `# Ubah permission dengan mode octal atau simbolik
chmod 640 /var/www/app/.env
chmod +x /usr/local/bin/backup.sh
chmod -R u=rwX,g=rX,o= /var/www/app   # huruf besar X hanya memberi +x pada direktori/file yang sudah executable

# Ubah owner dan group secara rekursif
sudo chown -R deploy:www-data /var/www/app

# Cek dan pahami umask default (0022 -> file baru 644, dir baru 755)
umask
stat /var/www/app/.env`
			}
		],
		lab: {
			title: 'Lab Praktik: Menyiapkan Direktori Aplikasi & Permission Aman',
			scenario:
				'Kamu menyiapkan folder aplikasi di /tmp/lab-app agar hanya owner yang bisa menulis, grup bisa membaca konfigurasi rahasia (.env), dan tidak ada izin 777.',
			steps: [
				'Buat struktur folder lab beserta file index.html, run.sh, dan .env.',
				'Atur permission direktori ke 755, file publik ke 644, skrip ke 750, dan .env ke 640.',
				'Uji hak eksekusi skrip dan cek hasil lengkap menggunakan ls -la serta stat.'
			],
			codeTitle: 'Simulasi Setup Permission di Terminal',
			code: `mkdir -p /tmp/lab-app/config
touch /tmp/lab-app/index.html
cat <<'EOF' > /tmp/lab-app/run.sh
#!/usr/bin/env bash
echo "App running safely"
EOF
echo "DB_PASS=rahasia123" > /tmp/lab-app/config/.env

chmod 755 /tmp/lab-app /tmp/lab-app/config
chmod 644 /tmp/lab-app/index.html
chmod 750 /tmp/lab-app/run.sh
chmod 640 /tmp/lab-app/config/.env

ls -la /tmp/lab-app /tmp/lab-app/config
/tmp/lab-app/run.sh
rm -rf /tmp/lab-app`,
			expectedOutput: `-rw-r--r-- ... index.html
-rwxr-x--- ... run.sh
-rw-r----- ... .env
App running safely`
		},
		quizzes: [
			{
				question:
					'Sebuah direktori `/srv/data` memiliki permission `drw-r--r--` (644) milik user `agung`. Mengapa user `agung` tetap gagal saat menjalankan `cd /srv/data`?',
				answer:
					'Karena untuk masuk (`cd`) dan mengakses entri di dalam sebuah direktori, user membutuhkan bit execute (`x`) pada direktori tersebut. Mode direktori normalnya minimal memiliki bit `x` (misal `755` atau `750`).'
			},
			{
				question:
					'OpenSSH rejects public-key login with the message "Permissions 0644 for ~/.ssh/id_ed25519 are too open". How do you fix it?',
				answer:
					'Set `~/.ssh` to mode `700` (`chmod 700 ~/.ssh`) and the private key to mode `600` (`chmod 600 ~/.ssh/id_ed25519`) so other local users on the same machine cannot read your private key.'
			},
			{
				question:
					'Apa fungsi Sticky Bit (`t` / `1777`) pada direktori `/tmp`?',
				answer:
					'Sticky Bit mengizinkan semua user membuat file di dalam `/tmp`, tetapi mencegah user menghapus atau me-rename file milik user lain. Hanya pemilik file atau `root` yang boleh menghapusnya.'
			}
		]
	}
];
