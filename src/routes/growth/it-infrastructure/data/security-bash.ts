import type { LessonModule } from '../types';

export const securityBashModules: LessonModule[] = [
	{
		id: 'access',
		num: '06',
		track: 'Infrastructure Fundamentals',
		category: 'Security & Access',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		duration: '50 menit',
		title: 'SSH, Firewall dan VPN',
		goal: 'Mengamankan akses remote server menggunakan SSH key-based authentication, menyusun aturan stateful firewall (UFW), serta merancang arsitektur akses privat dengan VPN.',
		objectives: [
			'Membuat dan memasang SSH key Ed25519, mengelola ~/.ssh/config, serta memahami fungsi ~/.ssh/known_hosts.',
			'Menerapkan hardening sshd_config (matikan login root & password auth secara aman) dan menggunakan SSH tunneling (-L).',
			'Memahami konsep stateful firewall, default deny incoming policy, dan menyusun aturan UFW tanpa mengunci diri sendiri.',
			'Membedakan VPN remote access / mesh (WireGuard, Tailscale) dengan site-to-site VPN serta mengombinasikannya dengan firewall.'
		],
		sections: [
			{
				id: 'ssh-auth-hardening',
				title: '1. SSH Public Key Authentication, Config & Hardening',
				paragraphs: [
					'SSH (Secure Shell, default TCP port 22) mengenkripsi seluruh sesi terminal dan transfer file (`scp`/`sftp`). Pada koneksi pertama, SSH menyimpan fingerprint server di `~/.ssh/known_hosts` agar serangan *Man-in-the-Middle (MITM)* langsung terdeteksi jika identitas server tiba-tiba berubah.',
					'Password-based SSH logins are vulnerable to brute-force attacks. The production standard is public-key authentication using Ed25519 keys: your private key stays on your workstation (`chmod 600`), while the `.pub` public key is placed inside `~/.ssh/authorized_keys` on the server.',
					'Sebelum menonaktifkan `PasswordAuthentication` di `/etc/ssh/sshd_config`, selalu uji login SSH key dari jendela terminal baru sambil membiarkan sesi SSH lama tetap terbuka agar tidak terkunci di luar server!'
				],
				codeTitle: 'Setup SSH Key Ed25519, ~/.ssh/config & Hardening Server',
				code: `# 1. Di laptop lokal: buat key Ed25519 dan kirim public key ke server
ssh-keygen -t ed25519 -C "agung-workstation" -f ~/.ssh/id_ed25519
ssh-copy-id -i ~/.ssh/id_ed25519.pub deploy@203.0.113.10

# 2. Buat alias rapi di ~/.ssh/config (lokal)
cat <<'EOF' >> ~/.ssh/config
Host prod-app
  HostName 10.20.0.5
  User deploy
  Port 22
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config

# 3. SSH Tunneling: akses database internal server lewat port lokal 15432
ssh -N -L 15432:127.0.0.1:5432 prod-app

# 4. Di server (/etc/ssh/sshd_config) — validasi dengan: sudo sshd -t
# PermitRootLogin no
# PasswordAuthentication no
# PubkeyAuthentication yes`
			},
			{
				id: 'firewall-ufw',
				title: '2. Stateful Firewall & Pengaturan UFW yang Aman',
				paragraphs: [
					'Firewall menyaring paket jaringan berdasarkan alamat sumber, tujuan, protokol, dan port. Firewall modern (UFW, nftables, iptables conntrack, Cloud Security Group) bersifat *stateful*: saat kamu mengizinkan koneksi masuk ke port 443, firewall otomatis mengizinkan paket balasan untuk koneksi tersebut (state `ESTABLISHED, RELATED`) tanpa perlu membuka semua port keluar secara manual.',
					'The core firewall principle for servers is Default Deny Incoming: block all inbound connections by default, then explicitly allow only required ports (such as 80, 443, and SSH restricted to your office IP or VPN subnet).'
				],
				codeTitle: 'Konfigurasi UFW Anti-Lockout di Ubuntu Server',
				code: `# Selalu izinkan SSH DULU sebelum mengaktifkan UFW!
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Contoh best-practice: izinkan SSH hanya dari subnet VPN 10.8.0.0/24
sudo ufw allow from 10.8.0.0/24 to any port 22 proto tcp comment "SSH via VPN only"

# Izinkan traffic web publik
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Aktifkan firewall dan periksa nomor aturan
sudo ufw enable
sudo ufw status numbered`,
				callout: {
					tone: 'warning',
					title: 'Aturan Emas Sebelum Mengaktifkan Firewall',
					text: 'Jangan pernah menjalankan ufw enable sebelum menambahkan aturan allow untuk port SSH aktifmu! Selain itu, saat membatasi SSH hanya ke subnet VPN, pastikan koneksi VPN ke server sudah terbukti berjalan normal lebih dulu.'
				}
			},
			{
				id: 'vpn-architecture',
				title: '3. VPN (WireGuard / OpenVPN / Tailscale) & Zero-Trust Access',
				paragraphs: [
					'Mengekspos port manajemen seperti SSH (22), database (5432), atau dashboard admin langsung ke internet publik membuat server terus-menerus dipindai bot. VPN (Virtual Private Network) membangun terowongan (*tunnel*) terenkripsi sehingga perangkat remote seolah-olah berada di jaringan privat yang sama dengan server.',
					'Modern protocols like WireGuard (running over UDP with lightweight, fast cryptography) and mesh VPN solutions such as Tailscale let engineers access private resources without exposing SSH to the public internet. Also pay attention to Split Tunnel (only private server subnets route through VPN) versus Full Tunnel (all internet traffic routes through VPN).'
				],
				diagramTitle: 'Arsitektur Pertahanan Berlapis: VPN + Firewall + SSH Key',
				diagram: `[Laptop Admin] ──(1. WireGuard/Tailscale Tunnel 10.8.0.12)──► [Server Lab 10.20.0.5]
                                                                 │
  Internet Publik ──► [UFW Firewall]                             │
   • Port 443 (HTTPS) ──► ALLOW                                  │
   • Port 22  (SSH)   ──► DENY (Publik) / ALLOW dari 10.8.0.0/24 ◄┘
   • Port 5432 (DB)   ──► DENY (Bind 127.0.0.1 / Private only)`
			}
		],
		lab: {
			title: 'Lab Praktik: Audit Akses SSH & Simulasi Aturan Firewall',
			scenario:
				'Laptop admin terhubung ke VPN dengan IP 10.8.0.12 dan ingin mengakses server lab 10.20.0.5 via SSH. Firewall memblokir port 22 dari internet publik.',
			steps: [
				'Pastikan status key SSH lokal dan permission folder ~/.ssh sudah aman (700/600).',
				'Periksa konfigurasi sshd aktif di server menggunakan sshd -T (opsi efektif tanpa komentar).',
				'Verifikasi status firewall UFW atau aturan nftables/iptables tanpa memutus koneksi yang berjalan.'
			],
			codeTitle: 'Audit SSH & Firewall di Linux',
			code: `# Cek permission SSH lokal
ls -ld ~/.ssh && ls -l ~/.ssh

# Di server: cek konfigurasi SSH efektif yang berjalan
sudo sshd -T | grep -E "port|permitrootlogin|passwordauthentication|pubkeyauthentication"

# Cek status UFW beserta komentar & aturan
sudo ufw status verbose`,
			expectedOutput: `drwx------ ... ~/.ssh
port 22
permitrootlogin no
passwordauthentication no
pubkeyauthentication yes`
		},
		quizzes: [
			{
				question:
					'Laptop sudah tersambung ke VPN (IP `10.8.0.12`). Apakah itu otomatis menjamin kamu bisa SSH ke server `10.20.0.5`?',
				answer:
					'Belum. Setidaknya ada 4 syarat yang harus terpenuhi: (1) routing ke `10.20.0.5` dan rute balik ke `10.8.0.12` ada, (2) firewall mengizinkan TCP 22 dari `10.8.0.0/24`, (3) service `sshd` aktif di port 22, dan (4) autentikasi SSH key/akun valid.'
			},
			{
				question:
					'Why is SSH Port Forwarding (`ssh -L 15432:127.0.0.1:5432 prod-app`) much safer than opening PostgreSQL port 5432 to the public internet?',
				answer:
					'Because the database remains bound exclusively to `127.0.0.1` (localhost) and is never exposed to the public internet. Database traffic travels inside an encrypted, key-authenticated SSH tunnel.'
			},
			{
				question:
					'Kamu tidak sengaja memberi izin `chmod 644 ~/.ssh/authorized_keys` atau salah menghapus IP sendiri dari UFW. Mana yang langsung mengunci sesi SSH baru?',
				answer:
					'Mengaktifkan UFW tanpa aturan `allow` untuk SSH atau memblokir IP sendiri langsung memutus kemampuan membuka sesi SSH baru (dan bisa memutus sesi berjalan jika aturan lama tidak mengizinkan state ESTABLISHED). Sedangkan `644` pada `authorized_keys` juga bisa ditolak oleh `sshd` jika `StrictModes yes` aktif (gunakan `600`).'
			}
		],
		references: [
			{
				label: 'Ubuntu Server Docs — OpenSSH Server',
				url: 'https://ubuntu.com/server/docs/how-to/security/openssh-server/'
			},
			{
				label: 'Ubuntu Server Docs — UFW Firewall',
				url: 'https://ubuntu.com/server/docs/how-to/security/firewalls/'
			}
		]
	},
	{
		id: 'bash',
		num: '07',
		track: 'Infrastructure Fundamentals',
		category: 'Automation',
		categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		duration: '55 menit',
		title: 'Bash Scripting',
		goal: 'Menulis skrip otomasi Bash yang aman dan tangguh menggunakan strict mode, parameter expansion, kondisional, loop, pipeline teks, serta penjadwalan cron.',
		objectives: [
			'Menyusun header skrip standar (shebang #!/usr/bin/env bash dan set -euo pipefail) serta menjalankan skrip dengan izin eksekusi.',
			'Menggunakan variabel, quoting yang aman ("$var"), argumen CLI ($1, $@, $#), dan nilai default (${1:-fallback}).',
			'Menerapkan pengujian file & nilai dengan [[ ... ]], pengulangan for/while, serta fungsi dengan variabel lokal.',
			'Mengolah output teks dengan grep, awk, sed, serta menjadwalkan skrip secara berkala memakai cron.'
		],
		sections: [
			{
				id: 'fondasi-strict-mode',
				title: '1. Fondasi Script, Strict Mode & Exit Code',
				paragraphs: [
					'Bash scripting mengubah rangkaian perintah manual yang berulang menjadi program yang konsisten dan dapat diotomatiskan. Baris pertama (*shebang*) `#!/usr/bin/env bash` memberi tahu kernel untuk menjalankan file menggunakan interpreter Bash yang ditemukan di `PATH`.',
					'By default, Bash continues executing even when a command fails or a variable is undefined. To prevent disasters like `rm -rf "$DIR/"` running with an empty `$DIR`, always enable strict mode (`set -euo pipefail`): `-e` exits on error, `-u` treats unset variables as errors, and `-o pipefail` catches failures inside pipelines.',
					'Setiap perintah mengembalikan Exit Status (`$?`): angka `0` menandakan sukses, sedangkan `1–255` menandakan kegagalan atau kondisi tertentu. Redirection seperti `> file` (timpa stdout), `>> file` (tambah stdout), `2>&1` (gabungkan stderr ke stdout), dan `>&2` (kirim pesan error ke stderr) penting agar skrip rapi.'
				],
				codeTitle: 'Template Dasar Skrip Bash Aman',
				code: `#!/usr/bin/env bash
set -euo pipefail

# Argumen pertama dengan nilai default '/etc' jika tidak diisi
target_dir="\${1:-/etc}"

if [[ -d "$target_dir" ]]; then
  echo "Direktori valid: $target_dir"
else
  echo "Error: Bukan direktori -> $target_dir" >&2
  exit 1
fi`
			},
			{
				id: 'quoting-conditionals-loops',
				title: '2. Quoting, Test Expressions [[ ... ]] & Loops',
				paragraphs: [
					'Aturan terpenting di Bash adalah selalu mengapit ekspansi variabel dengan tanda kutip ganda (`"$var"`). Tanpa kutip ganda, nilai yang mengandung spasi (misal `"My Folder"`) akan pecah menjadi dua argumen terpisah (*word splitting*). Gunakan kutip tunggal (`\'...\'`) hanya jika kamu ingin teks dibaca secara literal tanpa ekspansi `$` sama sekali.',
					'For conditionals in Bash, prefer `[[ ... ]]` over single brackets `[ ... ]`. Double brackets handle empty variables safely without crashing, support `&&` and `||` directly inside the expression, and support pattern and regex matching (`=~`).'
				],
				table: {
					caption: 'Operator Pengujian Bash yang Sering Dipakai',
					headers: ['Ekspresi', 'Kategori', 'Arti Pengujian'],
					rows: [
						['[[ -e "$p" ]] / [[ -f "$p" ]]', 'File', 'Ada (exists) / merupakan file biasa (regular file)'],
						['[[ -d "$p" ]] / [[ -x "$p" ]]', 'File', 'Merupakan direktori / memiliki izin eksekusi'],
						['[[ -z "$s" ]] / [[ -n "$s" ]]', 'String', 'String kosong (zero length) / tidak kosong'],
						['[[ "$a" == "$b" ]]', 'String', 'Kedua string identik'],
						['[[ "$n" -gt 80 ]]', 'Angka', 'Lebih besar dari (-eq, -ne, -lt, -le, -gt, -ge)']
					]
				},
				codeTitle: 'Contoh Fungsi, Loop & Pengecekan Multi-Service',
				code: `#!/usr/bin/env bash
set -euo pipefail

services=("ssh" "nginx" "docker")

check_service() {
  local svc="$1"
  if systemctl is-active --quiet "$svc"; then
    printf "[OK]   Service %-10s aktif\\n" "$svc"
  else
    printf "[WARN] Service %-10s tidak aktif\\n" "$svc" >&2
  fi
}

for s in "\${services[@]}"; do
  check_service "$s"
done`
			},
			{
				id: 'text-processing-cron',
				title: '3. Text Processing (grep, awk, sed) & Penjadwalan Cron',
				paragraphs: [
					'Skrip infrastruktur sering memparsing keluaran perintah atau file log. Kombinasi `grep` (menyaring baris), `awk` (mengambil kolom atau menghitung), `sed` (mengganti teks), dan `sort | uniq -c` jauh lebih cepat dibanding menulis program penuh untuk inspeksi cepat.',
					'To automate recurring checks—such as checking disk space every 15 minutes or running nightly backups at 02:00—schedule your script with `crontab -e`. Always use absolute paths inside cron jobs and redirect both stdout and stderr to a log file for auditing.'
				],
				diagramTitle: 'Format 5 Kolom Jadwal Cron',
				diagram: `┌───────────── Menit (0 - 59)
│ ┌─────────── Jam (0 - 23)
│ │ ┌───────── Tanggal (1 - 31)
│ │ │ ┌─────── Bulan (1 - 12)
│ │ │ │ ┌───── Hari (0 - 6, Minggu=0 atau 7)
│ │ │ │ │
* * * * *  /usr/local/bin/healthcheck.sh >> /var/log/healthcheck.log 2>&1

Contoh:
*/15 * * * *  -> setiap 15 menit
0 2 * * *     -> setiap hari pukul 02:00`,
				codeTitle: 'One-Liner Pengolahan Teks & Log untuk Sysadmin',
				code: `# Ambil IP terbanyak yang gagal login SSH di auth.log
sudo grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr | head -n 5

# Ambil persentase pemakaian disk partisi root (hapus tanda '%')
df -P / | awk 'NR==2 {gsub("%", "", $5); print $5}'

# Ganti nilai konfigurasi secara aman (preview dulu sebelum pakai sed -i)
sed 's/^#Port 22/Port 2222/' /etc/ssh/sshd_config | head -n 20`
			}
		],
		lab: {
			title: 'Lab Praktik: Membuat Skrip Server Health Check',
			scenario:
				'Buat skrip `cek-server.sh` yang menerima batas ambang pemakaian disk (default 80%) dan path direktori target (default `/`), lalu melaporkan status direktori, pemakaian disk, dan status keluarnya.',
			steps: [
				'Simpan skrip di bawah ini sebagai `cek-server.sh` dan beri izin eksekusi (`chmod +x cek-server.sh`).',
				'Jalankan tanpa argumen (`./cek-server.sh`) dan cek status keluarnya dengan `echo $?`.',
				'Uji kasus gagal dengan memberi path file biasa seperti `/etc/hosts` (`./cek-server.sh /etc/hosts`) lalu cek kembali `echo $?`.'
			],
			codeTitle: 'cek-server.sh — Skrip Health Check Siap Pakai',
			code: `#!/usr/bin/env bash
set -euo pipefail

target="\${1:-/}"
threshold="\${2:-80}"

if [[ ! -d "$target" ]]; then
  echo "Bukan direktori: $target" >&2
  exit 1
fi

usage=$(df -P "$target" | awk 'NR==2 {gsub("%", "", $5); print $5}')
echo "Target     : $target"
echo "Disk Usage : \${usage}% (Batas: \${threshold}%)"

if [[ "$usage" -ge "$threshold" ]]; then
  echo "STATUS: CRITICAL — Disk melewati batas aman!" >&2
  exit 2
fi

echo "STATUS: OK"`,
			expectedOutput: `Target     : /
Disk Usage : 34% (Batas: 80%)
STATUS: OK`
		},
		quizzes: [
			{
				question:
					'Pada skrip di lab, mengapa menjalankan `./cek-server.sh /etc/hosts` mengembalikan exit code `1` padahal `/etc/hosts` benar-benar ada di disk?',
				answer:
					'Karena pengujian `[[ ! -d "$target" ]]` memeriksa apakah target adalah sebuah direktori. `/etc/hosts` adalah file biasa (`-f`), bukan direktori (`-d`), sehingga kondisional gagal, pesan ditulis ke stderr (`>&2`), dan skrip keluar dengan status `1`.'
			},
			{
				question:
					'What does the parameter expansion `target="${1:-/}"` do inside a Bash script?',
				answer:
					'It provides a default fallback value: if the first positional argument (`$1`) is unset or empty, `target` is automatically assigned `/`.'
			},
			{
				question:
					'Mengapa `set -euo pipefail` sangat penting ditambahkan di awal skrip otomasi produksi?',
				answer:
					'`-e` menghentikan skrip otomatis jika ada perintah gagal, `-u` mencegah penggunaan variabel kosong/typo tanpa sengaja, dan `-o pipefail` memastikan kegagalan di tengah pipeline (`cmd1 | cmd2`) tidak tertutupi oleh status sukses perintah paling kanan.'
			}
		]
	}
];
