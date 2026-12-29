import type { SecurityModule } from '../types';

export const securityFundamentalsModules: SecurityModule[] = [
	{
		id: 'cia-triad',
		num: '01',
		track: 'Security Fundamentals',
		category: 'Security Core',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		duration: '40 menit',
		title: 'CIA Triad dan Security Fundamentals',
		goal: 'Memahami pilar CIA Triad (Confidentiality, Integrity, Availability), konsep Threat vs Vulnerability vs Risk, serta prinsip desain keamanan berlapis.',
		objectives: [
			'Menjelaskan Confidentiality, Integrity, dan Availability beserta contoh kontrol teknisnya di sistem nyata.',
			'Membedakan Threat, Vulnerability, Likelihood, Impact, dan Risk dalam penilaian keamanan.',
			'Menerapkan prinsip Defense in Depth, Principle of Least Privilege, Fail-Safe Defaults, dan Zero Trust.',
			'Mengerti konsep Non-Repudiation dan Authenticity menggunakan hash kriptografis serta digital signature.'
		],
		sections: [
			{
				id: 'cia-triad-pillars',
				title: '1. Tiga Pilar Utama: Confidentiality, Integrity, Availability',
				paragraphs: [
					'CIA Triad adalah fondasi dari hampir seluruh keputusan keamanan informasi. **Confidentiality** memastikan data sensitif hanya dapat dibaca oleh pihak yang berwenang (melalui enkripsi, kontrol akses, dan masking). **Integrity** memastikan data tidak diubah atau dirusak tanpa izin selama disimpan maupun dikirim (melalui hashing SHA-256, digital signature, dan audit log). **Availability** memastikan sistem tetap dapat diakses saat dibutuhkan (melalui redundansi, backup, rate limiting, dan mitigasi DDoS).',
					'In real engineering trade-offs, these three pillars constantly balance each other. Overly strict Confidentiality controls (like aggressive MFA timeouts or locked-down firewalls) can hurt Availability if misconfigured, while prioritizing Availability without Integrity checks risks serving corrupted or tampered data to users.'
				],
				table: {
					caption: 'Pemetaan CIA Triad ke Kontrol Teknis Harian',
					headers: ['Pilar', 'Ancaman Umum', 'Contoh Kontrol Teknis'],
					rows: [
						['Confidentiality', 'Kebocoran DB, sniffing Wi-Fi, akses unauthorized', 'TLS 1.3, AES-256 at rest, SSH key, RBAC, secrets vault'],
						['Integrity', 'Tampering payload, MITM, modifikasi binary/config', 'HMAC/SHA-256 checksum, signed git commits, immutable backups'],
						['Availability', 'DDoS, ransomware, disk penuh, single point of failure', 'Load balancer, autoscaling, rate limiting, 3-2-1-1-0 backup & DR']
					]
				}
			},
			{
				id: 'threat-vuln-risk',
				title: '2. Threat vs Vulnerability vs Risk & Prinsip Desain Aman',
				paragraphs: [
					'Banyak orang menyamakan *vulnerability* dengan *risk*. **Vulnerability** adalah kelemahan teknis di sistem (misal library lawas atau port DB terbuka). **Threat** adalah aktor atau kejadian yang dapat mengeksploitasi kelemahan itu (attacker, malware, atau human error). **Risk** muncul ketika Threat bertemu Vulnerability dan menimbulkan dampak bisnis (`Risk ≈ Threat × Vulnerability × Impact`).',
					'To reduce risk systematically, apply **Defense in Depth** (layering controls across network, OS, app, and data so a single bypass never compromises the whole system) alongside **Least Privilege** (every user, container, and service gets only the minimum permissions needed) and **Zero Trust** ("never trust, always verify" even inside internal networks).'
				],
				diagramTitle: 'Model Defense in Depth (Pertahanan Berlapis)',
				diagram: `[Internet] ──► [WAF / Rate Limit / CDN]
                    │
                    ▼
             [Firewall / VPN / Segmentasi Network]
                    │
                    ▼
             [OS Hardening + Non-Root Container]
                    │
                    ▼
             [AuthN / AuthZ / Validasi Input App]
                    │
                    ▼
             [Enkripsi Data + Immutable Backup + Audit Log]`
			}
		],
		lab: {
			title: 'Lab Praktik: Verifikasi Integrity File & Klasifikasi Risiko Sederhana',
			scenario:
				'Kamu mengunduh binary atau script instalasi di server Linux dan ingin memastikan integritasnya tidak berubah sebelum dijalankan, sekaligus memeriksa port terbuka sebagai bagian dari surface reduction.',
			steps: [
				'Buat file contoh dan hitung hash SHA-256 menggunakan `sha256sum`.',
				'Simulasikan perubahan 1 karakter pada file lalu bandingkan nilai hash untuk membuktikan sifat *avalanche effect*.',
				'Periksa layanan yang sedang listening di mesin lokal dengan `ss -tulnp` dan evaluasi apakah ada port yang tidak semestinya terbuka.'
			],
			codeTitle: 'Uji Integrity Checksum & Audit Surface Lokal',
			code: `echo "release-v1.0.0" > /tmp/app.bin
sha256sum /tmp/app.bin > /tmp/app.bin.sha256
sha256sum -c /tmp/app.bin.sha256

# Simulasikan tampering 1 byte
echo "release-v1.0.1" > /tmp/app.bin
sha256sum -c /tmp/app.bin.sha256 || echo "INTEGRITY CHECK FAILED!"
rm -f /tmp/app.bin /tmp/app.bin.sha256`,
			expectedOutput: `/tmp/app.bin: OK
/tmp/app.bin: FAILED
INTEGRITY CHECK FAILED!`
		},
		quizzes: [
			{
				question:
					'Sebuah file konfigurasi server tidak terenkripsi tetapi dilindungi hash SHA-256 sehingga setiap perubahan langsung ketahuan. Pilar CIA mana yang dipenuhi dan mana yang belum?',
				answer:
					'Pilar **Integrity** terpenuhi (perubahan terdeteksi lewat checksum), namun pilar **Confidentiality** belum terpenuhi karena siapa pun yang punya akses baca bisa melihat isi konfigurasinya secara plaintext.'
			},
			{
				question:
					'A server has a critical CVE in an internal admin tool, but the tool is only reachable via VPN with MFA and strict IP allowlisting. What changes: the Vulnerability or the overall Risk?',
				answer:
					'The **Vulnerability** inside the software still exists until patched, but the **Risk** (likelihood of exploitation) is significantly reduced by compensating controls (VPN + MFA + IP allowlist) under Defense in Depth.'
			},
			{
				question:
					'Mengapa prinsip *Principle of Least Privilege* sangat efektif membatasi dampak kebocoran kredensial?',
				answer:
					'Jika sebuah akun aplikasi atau API token bocor, penyerang hanya bisa mengakses resource sempit yang diizinkan oleh akun tersebut (misal hanya read pada 1 bucket), bukan menguasai seluruh server atau database.'
			}
		],
		references: [
			{
				label: 'NIST CSRC — Security Fundamentals & Risk Management',
				url: 'https://csrc.nist.gov/glossary'
			}
		]
	},
	{
		id: 'owasp-top-10',
		num: '02',
		track: 'Security Fundamentals',
		category: 'AppSec',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		duration: '55 menit',
		title: 'OWASP Top 10',
		goal: 'Mengenali 10 kategori risiko keamanan aplikasi web paling kritis menurut OWASP beserta pola eksploitasi umum dan cara mitigasinya di kode.',
		objectives: [
			'Memahami peringkat teratas OWASP Top 10: Broken Access Control (IDOR), Cryptographic Failures, dan Injection (SQLi/Command/XSS).',
			'Membedakan Insecure Design vs Security Misconfiguration vs Vulnerable Components.',
			'Mengenali risiko SSRF (Server-Side Request Forgery) di lingkungan cloud/internal dan cara mencegahnya.',
			'Menerapkan perbaikan kode aman seperti parameterized query, ownership check, dan validasi URL allowlist.'
		],
		sections: [
			{
				id: 'top-risks-1-to-5',
				title: '1. OWASP Top 10 (A01–A05): Access Control, Crypto & Injection',
				paragraphs: [
					'Peringkat #1 saat ini adalah **A01: Broken Access Control**—contoh paling sering adalah **IDOR (Insecure Direct Object Reference)**, misalnya user A mengganti parameter `/api/orders/101` menjadi `/api/orders/102` dan berhasil melihat pesanan user B karena backend lupa mengecek kepemilikan resource (`order.userId === currentUser.id`).',
					'**A02: Cryptographic Failures** covers weak algorithms (MD5/SHA1 for passwords), missing HTTPS, or hardcoded keys. **A03: Injection** (SQL Injection, Command Injection, XSS) happens when untrusted user input is concatenated directly into queries, shell commands, or HTML rather than using parameterized queries, safe APIs, or contextual output encoding.'
				],
				table: {
					caption: 'Ringkasan OWASP Top 10 (A01–A10) & Mitigasi Utama',
					headers: ['Kode & Kategori', 'Contoh Celah Nyata', 'Mitigasi Teknis'],
					rows: [
						['A01 Broken Access Control', 'IDOR (/users/2/invoice), bypass role admin di UI saja', 'Enforce authorization & ownership check di server tiap request'],
						['A02 Cryptographic Failures', 'Password di-hash MD5, data dikirim HTTP plaintext', 'TLS 1.2/1.3, Argon2id/bcrypt, AES-GCM at rest'],
						['A03 Injection', 'String concat SQL: "WHERE id=" + req.id', 'Parameterized query / ORM binding, hindari shell exec'],
						['A04 Insecure Design', 'Reset password tanpa rate limit atau pertanyaan rahasia lemah', 'Threat modeling, rate limit, secure architecture pattern'],
						['A05 Security Misconfiguration', 'Debug mode aktif di prod, default password, CORS * + credentials', 'Hardened baseline, nonaktifkan stack trace publik'],
						['A06 Vulnerable Components', 'Memakai package npm/NuGet/Composer ber-CVE kritis', 'Dependabot, Trivy/npm audit, update rutin'],
						['A07 Auth Failures', 'Credential stuffing, session fixation, token tak expire', 'MFA, lockout/rate limit, rotasi session saat login'],
						['A08 Integrity Failures', 'Deserialisasi tak aman, CI/CD tanpa verifikasi checksum', 'Signed artifact/commit, verifikasi integrity pipeline'],
						['A09 Logging Failures', 'Tidak ada log login gagal/akses ditolak atau log penuh secret', 'Centralized audit log tanpa PII/password + alerting'],
						['A10 SSRF', 'Fetch URL user -> tembak metadata cloud 169.254.169.254', 'Allowlist domain/IP, blokir private & link-local subnet']
					]
				}
			},
			{
				id: 'injection-ssrf-examples',
				title: '2. Contoh Kode Rentan vs Kode Aman (SQLi, IDOR & SSRF)',
				paragraphs: [
					'Melihat perbedaan antara kode rentan dan kode aman jauh lebih efektif daripada sekadar menghafal daftar nama kerentanan. Pada SQL Injection, database menganggap potongan string input sebagai perintah SQL baru; dengan *Prepared Statement / Parameterized Query*, driver database memperlakukan input murni sebagai data literal.',
					'Similarly, for **A10: Server-Side Request Forgery (SSRF)**, if your backend fetches a user-supplied URL (e.g., webhook or avatar import), an attacker could point it to `http://169.254.169.254/latest/meta-data/` or `http://127.0.0.1:6379`. Always resolve DNS, block loopback/private/link-local ranges, and restrict outbound schemes to `https` with an explicit domain allowlist.'
				],
				codeTitle: 'Perbandingan Pola Rentan vs Aman (SQLi & IDOR)',
				code: `// ❌ RENTAN SQL Injection (string concatenation)
const query = \`SELECT * FROM users WHERE email = '\${req.body.email}'\`;

// ✅ AMAN: Parameterized Query (input dipisah dari struktur SQL)
const safeQuery = 'SELECT id, email, role FROM users WHERE email = $1';
await db.query(safeQuery, [req.body.email]);

// ❌ RENTAN IDOR (hanya cek id dari URL tanpa cek pemilik)
app.get('/api/invoices/:id', requireAuth, async (req, res) => {
  return db.invoices.findById(req.params.id);
});

// ✅ AMAN: Enforce ownership di query server-side
app.get('/api/invoices/:id', requireAuth, async (req, res) => {
  const invoice = await db.invoices.findOne({ id: req.params.id, userId: req.user.id });
  if (!invoice) return res.status(404).json({ error: 'Not found' });
  return invoice;
});`
			}
		],
		lab: {
			title: 'Lab Praktik: Audit Pola Kode Rentan & Uji Input Aman',
			scenario:
				'Review endpoint dan konfigurasi aplikasi lokal untuk mendeteksi potensi IDOR, SQLi, Security Misconfiguration (CORS/headers), serta SSRF.',
			steps: [
				'Inspeksi response header aplikasi web lokal dengan `curl -I` untuk memeriksa apakah header sensitif (`X-Powered-By`, stack trace) bocor atau security headers (`X-Content-Type-Options`, `CSP`) sudah terpasang.',
				'Periksa kode API di project-mu apakah ada string interpolation langsung di SQL atau shell command (`exec`).',
				'Verifikasi seluruh endpoint detail resource (`/items/:id`) mengecek kepemilikan `userId` dari sesi/JWT yang terverifikasi, bukan dari `req.body.userId`.'
			],
			codeTitle: 'Cek Security Headers & Pola Rentan di Repo',
			code: `# Cek header respons HTTP aplikasi
curl -sI https://example.com | grep -iE "strict-transport|content-security|x-frame|x-content-type|x-powered-by"

# Cari potensi bahaya command/SQL concatenation di codebase (contoh grep)
grep -rnE "eval\\(|exec\\(|dangerouslySetInnerHTML" src/ || echo "Tidak ditemukan pola berisiko"`,
			expectedOutput: `x-content-type-options: nosniff
strict-transport-security: max-age=31536000`
		},
		quizzes: [
			{
				question:
					'Frontend React menyembunyikan tombol "Delete User" untuk user biasa, tetapi endpoint `DELETE /api/users/:id` di backend hanya mengecek apakah user sudah login (tanpa cek role `admin`). Kerentanan OWASP mana ini?',
				answer:
					'**A01: Broken Access Control**. Menyembunyikan tombol di UI bukan kontrol keamanan; attacker bisa langsung menembak API memakai `curl` atau Burp Suite. Validasi role dan kepemilikan wajib dilakukan di server.'
			},
			{
				question:
					'An application feature lets users submit an image URL to generate a preview thumbnail on the server. An attacker submits `http://169.254.169.254/latest/meta-data/iam/security-credentials/`. Which OWASP category is this and how do you mitigate it?',
				answer:
					'This is **A10: Server-Side Request Forgery (SSRF)**. Mitigate it by validating URL schemes (`https` only), resolving hostnames and blocking private/loopback/link-local IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.0.0/16`), disabling HTTP redirects or re-validating targets, and using an explicit domain allowlist when possible.'
			},
			{
				question:
					'Mengapa validasi panjang/karakter input saja (blacklist tanda kutip tunggal) tidak cukup untuk mencegah SQL Injection?',
				answer:
					'Penyerang dapat membypass blacklist dengan encoding, komentar SQL, atau celah pada query numerik tanpa kutip (`WHERE id=1 OR 1=1`). Satu-satunya pertahanan kokoh adalah **Parameterized Queries / Prepared Statements**.'
			}
		],
		references: [
			{
				label: 'OWASP Top 10 Official Project',
				url: 'https://owasp.org/www-project-top-ten/'
			}
		]
	},
	{
		id: 'authn-authz',
		num: '03',
		track: 'Security Fundamentals',
		category: 'Identity & Access',
		categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		duration: '50 menit',
		title: 'Authentication dan Authorization',
		goal: 'Membedakan Authentication vs Authorization, menerapkan penyimpanan password aman (Argon2id/bcrypt), session cookies vs JWT, OAuth 2.0/OIDC, dan model RBAC/ABAC.',
		objectives: [
			'Membedakan Authentication ("siapa kamu") dan Authorization ("apa yang boleh kamu lakukan") secara tegas.',
			'Memilih algoritma password hashing adaptif (Argon2id, bcrypt) dengan salt unik dan memahami mengapa SHA-256 tidak cocok untuk password.',
			'Mengamankan Session Cookie (HttpOnly, Secure, SameSite) serta memahami kelebihan, jebakan (alg:none, tidak bisa langsung revoke), dan rotasi Refresh Token pada JWT.',
			'Mengerti alur OAuth 2.0 / OpenID Connect (Authorization Code + PKCE), MFA/TOTP, serta perbedaan RBAC vs ABAC.'
		],
		sections: [
			{
				id: 'authn-vs-authz-hashing',
				title: '1. AuthN vs AuthZ & Password Hashing yang Benar',
				paragraphs: [
					'**Authentication (AuthN)** adalah proses memverifikasi identitas pengguna (misal password + MFA/TOTP atau Passkey/WebAuthn), menghasilkan HTTP `401 Unauthorized` jika gagal. **Authorization (AuthZ)** menentukan apakah identitas yang sudah terautentikasi berhak melakukan aksi tertentu (misal hanya role `admin` boleh menghapus proyek), menghasilkan HTTP `403 Forbidden` jika ditolak.',
					'Never store passwords in plaintext, reversible encryption, or fast hashes like MD5/SHA-256—GPUs can crack billions of SHA-256 hashes per second. Always use a slow, memory-hard, salted password hashing algorithm such as **Argon2id** (recommended by OWASP) or **bcrypt**.'
				],
				table: {
					caption: 'Perbandingan Mekanisme Autentikasi Web: Session Cookie vs JWT',
					headers: ['Aspek', 'Stateful Session Cookie', 'Stateless JWT (Access + Refresh)'],
					rows: [
						['Penyimpanan State', 'Server (Redis / DB) menyimpan session ID', 'Token self-contained (ditandatangani HMAC/RSA/EdDSA)'],
						['Revocation / Logout', 'Instan (cukup hapus session di Redis/DB)', 'Access token sulit di-revoke sebelum exp; gunakan TTL pendek (5–15m) + Refresh rotation'],
						['Keamanan Browser', 'Pakai flag HttpOnly + Secure + SameSite=Lax/Strict', 'Hindari localStorage (rentan XSS); lebih aman simpan di HttpOnly cookie'],
						['Cocok Untuk', 'Web portal SSR (seperti SvelteKit/Laravel)', 'Microservices / Mobile API / lintas domain dengan OAuth2/OIDC']
					]
				}
			},
			{
				id: 'oauth2-rbac-abac',
				title: '2. OAuth 2.0 / OIDC (PKCE) & Model RBAC vs ABAC',
				paragraphs: [
					'**OAuth 2.0** adalah protokol delegasi otorisasi (izin mengakses API pihak ketiga), sedangkan **OpenID Connect (OIDC)** menambahkan lapisan identitas (`ID Token`) di atas OAuth 2.0 untuk keperluan *Single Sign-On (SSO)*. Untuk aplikasi modern (SPA, mobile, maupun web server), standar aman yang direkomendasikan adalah **Authorization Code Flow with PKCE**, bukan Implicit Flow yang sudah usang.',
					'For access control design, **RBAC (Role-Based Access Control)** assigns permissions to roles (`viewer`, `editor`, `admin`), which is simple and clear for most systems. When access also depends on context—such as resource owner, department, IP location, or time of day—combine it with **ABAC (Attribute-Based Access Control)**.'
				],
				diagramTitle: 'Alur OAuth 2.0 Authorization Code + PKCE',
				diagram: `[Client App] ──1. Redirect + code_challenge──► [Authorization Server (IdP)]
     ▲                                                 │ 2. User Login + MFA
     │                                                 ▼
     └─────────3. Callback dengan auth_code ◄──────────┘
     │
     └──4. Tukar auth_code + code_verifier ──► [Token Endpoint] ──► Access + ID + Refresh Token`
			}
		],
		lab: {
			title: 'Lab Praktik: Inspeksi Cookie Keamanan & Struktur JWT',
			scenario:
				'Periksa apakah cookie sesi pada aplikasi login sudah memasang flag pelindung (`HttpOnly`, `Secure`, `SameSite`) dan pahami cara memverifikasi struktur JWT tanpa mempercayai payload mentah.',
			steps: [
				'Periksa header `Set-Cookie` saat login menggunakan `curl -i` (atau DevTools -> Application -> Cookies) dan pastikan ada `HttpOnly`, `Secure`, serta `SameSite`.',
				'Decode bagian Header dan Payload sebuah contoh JWT (ingat: JWT hanya di-encode Base64URL, BUKAN dienkripsi—siapa pun bisa membacanya jika tanpa JWE!).',
				'Pastikan backend selalu memverifikasi signature dengan whitelist algoritma eksplisit (misal `HS256` atau `RS256`) dan memeriksa klaim `exp`, `iss`, serta `aud`.'
			],
			codeTitle: 'Inspeksi Header Set-Cookie & Decode JWT Payload via CLI',
			code: `# Contoh memeriksa header Set-Cookie dari endpoint login
curl -i -s -X POST http://localhost:5173/api/mock/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"test@example.com","password":"secret"}' | grep -i "set-cookie" || true

# Decode payload JWT (Base64URL) untuk membuktikan JWT tidak terenkripsi
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJyb2xlIjoidXNlciJ9.dummy"
echo "$TOKEN" | cut -d'.' -f2 | base64 -d 2>/dev/null; echo`,
			expectedOutput: `{"sub":"123","role":"user"}`
		},
		quizzes: [
			{
				question:
					'Mengapa menyimpan JWT di `localStorage` pada aplikasi web berisiko jika ada celah XSS di halaman atau dependency pihak ketiga?',
				answer:
					'Karena JavaScript apa pun yang berjalan di origin tersebut dapat membaca `localStorage.getItem(...)` dan mencuri token. Cookie dengan flag `HttpOnly` tidak dapat dibaca melalui `document.cookie` oleh JavaScript.'
			},
			{
				question:
					'Why is SHA-256 with a random salt still considered insecure for storing user passwords compared to Argon2id?',
				answer:
					'SHA-256 is designed to be extremely fast; modern GPUs can brute-force billions of hashes per second even with a salt. Argon2id is intentionally slow and memory-hard, making large-scale GPU/ASIC cracking economically infeasible.'
			},
			{
				question:
					'Mengapa portal dengan login berhasil (HTTP 200) tetap wajib mengembalikan HTTP `403 Forbidden` (bukan `401`) ketika user biasa mencoba mengakses endpoint `/api/admin/audit-logs`?',
				answer:
					'Karena identitas user sudah valid (terautentikasi / bukan `401`), tetapi izin otorisasinya tidak mencukupi untuk resource tersebut (`403 Forbidden`).'
			}
		],
		references: [
			{
				label: 'OWASP Authentication Cheat Sheet',
				url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html'
			}
		]
	},
	{
		id: 'os-hardening',
		num: '04',
		track: 'Security Fundamentals',
		category: 'System Hardening',
		categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
		duration: '50 menit',
		title: 'Linux dan Windows Hardening',
		goal: 'Memperkecil attack surface sistem operasi Linux dan Windows Server melalui patching, kernel/sysctl tuning, MAC (AppArmor/SELinux), auditd, serta kebijakan keamanan Windows.',
		objectives: [
			'Menerapkan prinsip Attack Surface Reduction: hapus paket/service tidak terpakai dan tutup port yang tidak diperlukan.',
			'Mengonfigurasi security update otomatis (unattended-upgrades), kernel sysctl hardening, AppArmor/SELinux, dan Fail2ban/auditd di Linux.',
			'Menerapkan hardening dasar Windows Server: nonaktifkan SMBv1, PowerShell Script Block Logging, Windows Firewall, dan proteksi kredensial.',
			'Melakukan baseline security audit menggunakan checklist CIS Benchmark atau tools seperti Lynis.'
		],
		sections: [
			{
				id: 'linux-hardening',
				title: '1. Linux Hardening: Surface Reduction, sysctl & MAC',
				paragraphs: [
					'Hardening dimulai dengan mengurangi *attack surface*: setiap layanan yang menyala dan port yang terbuka adalah potensi pintu masuk penyerang. Nonaktifkan service yang tidak dipakai (`systemctl disable --now ...`), aktifkan pembaruan keamanan otomatis (`unattended-upgrades` di Ubuntu), serta pisahkan partisi sensitif (opsi mount `noexec,nosuid,nodev` untuk `/tmp` bila memungkinkan).',
					'At the kernel level, tune `/etc/sysctl.d/99-hardening.conf` to enable TCP SYN cookies (mitigating SYN floods), disable ICMP redirects, enable Reverse Path Filtering (`rp_filter`) against IP spoofing, and ensure ASLR (`kernel.randomize_va_space = 2`) is active. Combine this with Mandatory Access Control (**AppArmor** on Ubuntu/Debian or **SELinux** on RHEL) and **auditd** + **Fail2ban** to detect and block brute-force attempts.'
				],
				codeTitle: 'Contoh /etc/sysctl.d/99-hardening.conf & Audit Dasar Linux',
				code: `# /etc/sysctl.d/99-hardening.conf
net.ipv4.tcp_syncookies = 1
net.ipv4.conf.all.rp_filter = 1
net.ipv4.conf.default.rp_filter = 1
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.all.send_redirects = 0
kernel.randomize_va_space = 2
fs.protected_symlinks = 1
fs.protected_hardlinks = 1

# Terapkan tanpa reboot
sudo sysctl --system

# Cek status AppArmor & Fail2ban
sudo aa-status
sudo fail2ban-client status sshd`
			},
			{
				id: 'windows-hardening',
				title: '2. Windows Server Hardening: SMBv1, Firewall & PowerShell Logging',
				paragraphs: [
					'Pada lingkungan Windows Server maupun workstation admin, vektor serangan paling sering berasal dari protokol warisan yang tidak aman (seperti **SMBv1** yang dieksploitasi EternalBlue/WannaCry), akun Administrator lokal dengan password lemah, serta penyalahgunaan PowerShell tanpa logging.',
					'Harden Windows systematically by disabling SMBv1, enforcing **Windows Defender Firewall** with inbound block-by-default rules, turning on **BitLocker** full-disk encryption, separating daily non-admin accounts from privileged admin accounts, and enabling **PowerShell Script Block Logging** (Event ID 4104) so obfuscated malicious commands cannot run invisibly.'
				],
				codeTitle: 'Perintah PowerShell Admin untuk Hardening Windows Server',
				code: `# Pastikan protokol lawas SMBv1 nonaktif
Get-WindowsOptionalFeature -Online -FeatureName SMB1Protocol
Disable-WindowsOptionalFeature -Online -FeatureName SMB1Protocol -NoRestart

# Cek profil Windows Defender Firewall (Domain, Private, Public harus True)
Get-NetFirewallProfile | Select-Object Name, Enabled, DefaultInboundAction

# Cek status Windows Defender & BitLocker
Get-MpComputerStatus | Select-Object AntivirusEnabled, RealTimeProtectionEnabled
Get-BitLockerVolume | Select-Object MountPoint, ProtectionStatus`
			}
		],
		lab: {
			title: 'Lab Praktik: Baseline Hardening Audit pada Host Linux',
			scenario:
				'Kamu baru menerima VPS Ubuntu fresh. Lakukan baseline audit untuk mengecek pembaruan keamanan, parameter kernel sysctl, status AppArmor, dan layanan yang listening.',
			steps: [
				'Periksa apakah `unattended-upgrades` sudah terpasang dan aktif.',
				'Verifikasi parameter kernel penting (`randomize_va_space`, `tcp_syncookies`, `rp_filter`).',
				'Cek profil AppArmor aktif (`aa-status`) dan port yang listening (`ss -tulnp`).',
				'Jika tersedia, jalankan `lynis audit system --quick` untuk mendapat skor hardening dan daftar perbaikan prioritas.'
			],
			codeTitle: 'Script Mini Audit Baseline Linux',
			code: `echo "=== KERNEL SYSCTL ==="
sysctl kernel.randomize_va_space net.ipv4.tcp_syncookies net.ipv4.conf.all.rp_filter

echo "=== UNATTENDED UPGRADES ==="
systemctl is-enabled unattended-upgrades || true

echo "=== LISTENING SOCKETS ==="
ss -tulnp

echo "=== APPARMOR ==="
sudo aa-status --enabled && echo "AppArmor Enabled" || echo "AppArmor Inactive"`,
			expectedOutput: `kernel.randomize_va_space = 2
net.ipv4.tcp_syncookies = 1
net.ipv4.conf.all.rp_filter = 1
AppArmor Enabled`
		},
		quizzes: [
			{
				question:
					'Mengapa opsi mount `noexec,nosuid,nodev` sering dipasang pada direktori publik seperti `/tmp` atau `/var/tmp` saat hardening Linux?',
				answer:
					'Karena banyak exploit atau malware mengunggah payload ke `/tmp` (yang bisa ditulis semua user) lalu mencoba mengeksekusinya dari sana. `noexec` mencegah eksekusi biner langsung dari partisi tersebut, dan `nosuid` menonaktifkan bit SUID.'
			},
			{
				question:
					'Why should PowerShell Script Block Logging (Event ID 4104) be enabled even if Windows Defender Antivirus is already running?',
				answer:
					'Attackers frequently use fileless techniques and encoded/obfuscated PowerShell commands in memory. Script Block Logging records the de-obfuscated code block executed by the PowerShell engine, giving security teams visibility for detection and forensics.'
			},
			{
				question:
					'Apa fungsi AppArmor atau SELinux dibanding permission klasik Linux (`rwx` / `chmod`)?',
				answer:
					'Permission klasik hanya mengatur akses berdasarkan user/group (DAC). AppArmor/SELinux (MAC) membatasi perilaku per-program (misal Nginx hanya boleh membaca `/var/www` dan port 80/443), sehingga meski proses Nginx berhasil diambil alih, ia tetap diblokir mengakses `/etc/shadow` atau `/home`.'
			}
		],
		references: [
			{
				label: 'CIS Benchmarks — OS Hardening Standards',
				url: 'https://www.cisecurity.org/cis-benchmarks'
			}
		]
	},
	{
		id: 'network-security',
		num: '05',
		track: 'Security Fundamentals',
		category: 'Network Security',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		duration: '50 menit',
		title: 'Network Security',
		goal: 'Merancang arsitektur jaringan aman dengan segmentasi DMZ/tier, egress filtering, TLS & mTLS, IDS/IPS, serta mitigasi DDoS dan pengamanan DNS.',
		objectives: [
			'Merancang segmentasi jaringan multi-tier (Public Edge / DMZ -> Application Tier -> Isolated Database Tier).',
			'Memahami pentingnya Egress Filtering (outbound rules) untuk mencegah reverse shell dan eksfiltrasi data.',
			'Memahami cara kerja TLS 1.3 handshake, rantai sertifikat X.509, dan Mutual TLS (mTLS) untuk komunikasi service-to-service.',
			'Mengenal peran WAF, IDS/IPS (Suricata/Snort), proteksi DDoS, serta DNSSEC / DoT / DoH.'
		],
		sections: [
			{
				id: 'segmentation-egress',
				title: '1. Segmentasi Jaringan, DMZ & Egress Filtering',
				paragraphs: [
					'Jangan pernah menaruh web server publik, aplikasi internal, dan database di satu flat network yang sama. Gunakan **Network Segmentation**: letakkan reverse proxy / WAF di zona **DMZ** (atau public subnet), aplikasi backend di **Private App Subnet**, dan database di **Isolated Data Subnet** yang sama sekali tidak punya akses langsung dari internet.',
					'Most teams only configure inbound firewall rules and leave outbound traffic wide open (`allow all outgoing`). However, **Egress Filtering** is crucial: if an attacker exploits a web server and tries to open a reverse shell or exfiltrate database dumps to an external C2 server, strict outbound allowlists stop the connection immediately.'
				],
				diagramTitle: 'Arsitektur Segmentasi 3-Tier dengan Firewall Antar-Zona',
				diagram: `[Internet] ──► [DMZ: Reverse Proxy / WAF (:80, :443)]
                     │  (Hanya izinkan TCP 3000 ke App Tier)
                     ▼
               [Private App Tier: API Containers]
                     │  (Hanya izinkan TCP 5432 ke DB Tier)
                     ▼
               [Isolated Data Tier: PostgreSQL / Redis] (0 akses dari Internet)`
			},
			{
				id: 'tls-mtls-ids',
				title: '2. TLS 1.3, Mutual TLS (mTLS), WAF & IDS/IPS',
				paragraphs: [
					'Pada HTTPS biasa, hanya server yang membuktikan identitasnya ke client melalui sertifikat TLS. Pada komunikasi internal antar-microservice atau API B2B sensitif, gunakan **Mutual TLS (mTLS)**: baik server maupun client saling memverifikasi sertifikat X.509 masing-masing sebelum pertukaran data dimulai.',
					'At the network perimeter, distinguish between a **WAF (Web Application Firewall)**—which inspects Layer 7 HTTP traffic to block SQLi, XSS, and bot floods—and an **IDS/IPS** (such as Suricata or Snort), which inspects network packets across layers to detect port scans, known exploit signatures, and lateral movement.'
				],
				codeTitle: 'Inspeksi Sertifikat TLS & Cipher Suite dari CLI',
				code: `# Lihat rantai sertifikat, masa berlaku & versi TLS dengan openssl
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \\
  | openssl x509 -noout -subject -issuer -dates

# Uji koneksi khusus TLS 1.3
curl -Iv --tlsv1.3 https://example.com 2>&1 | grep -E "SSL connection|subject:|expire date"`
			}
		],
		lab: {
			title: 'Lab Praktik: Audit Rantai Sertifikat TLS & Segmentasi Port',
			scenario:
				'Verifikasi bahwa layanan publik hanya menerima TLS versi modern (1.2/1.3) dengan sertifikat valid, dan pastikan port database tidak pernah terekspos ke antarmuka publik.',
			steps: [
				'Jalankan `openssl s_client` terhadap domain target untuk memeriksa Issuer, Subject, dan tanggal kadaluarsa sertifikat.',
				'Uji apakah protokol usang TLS 1.0/1.1 ditolak oleh server (`-tls1` atau `-tls1_1`).',
				'Periksa socket lokal server (`ss -tulnp`) dan pastikan database hanya bind ke `127.0.0.1` atau IP interface internal.'
			],
			codeTitle: 'Uji TLS Version & Cek Binding Database',
			code: `# Pastikan TLS 1.1 ditolak (harus gagal handshake)
openssl s_client -connect example.com:443 -tls1_1 </dev/null 2>&1 | grep -iE "Protocol|error|alert"

# Cek tanggal kadaluarsa sertifikat
echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null | openssl x509 -noout -dates`,
			expectedOutput: `notBefore=...
notAfter=...`
		},
		quizzes: [
			{
				question:
					'Mengapa database server yang hanya bisa diakses dari App Tier tetap membutuhkan *egress filtering* (pembatasan koneksi keluar)?',
				answer:
					'Untuk mencegah skenario pasca-eksploitasi: jika attacker berhasil menjalankan kode di host DB, egress filtering memblokir koneksi keluar menuju server C2 attacker, download tools/malware (`curl`/`wget`), dan eksfiltrasi data ke IP asing.'
			},
			{
				question:
					'What is the key difference between standard one-way TLS (HTTPS) and Mutual TLS (mTLS)?',
				answer:
					'In standard TLS, only the server presents a certificate to prove its identity to the client. In mTLS, both client and server present and verify X.509 certificates, making it ideal for zero-trust service-to-service communication.'
			},
			{
				question:
					'Apa perbedaan utama fungsi WAF dengan Network Firewall (seperti UFW/Security Group)?',
				answer:
					'Network Firewall menyaring berdasarkan IP, protokol, dan port (Layer 3/4)—ia tetap meloloskan payload SQL Injection selama tujuannya port 443. WAF bekerja di Layer 7 HTTP untuk memeriksa header, URI, dan body guna memblokir serangan aplikasi web.'
			}
		]
	},
	{
		id: 'security-lab-tools',
		num: '06',
		track: 'Security Fundamentals',
		category: 'Security Testing Lab',
		categoryColor: 'bg-purple-50 text-purple-700 border-purple-200',
		duration: '55 menit',
		title: 'Wireshark, Nmap dan Burp Suite di Lab',
		goal: 'Menguasai tiga alat wajib pengujian keamanan jaringan dan web di lingkungan lab terisolasi: Nmap untuk port/service discovery, Wireshark untuk analisis paket, dan Burp Suite untuk HTTP interception.',
		objectives: [
			'Mematuhi etika & aturan legal pengujian: hanya memindai dan menguji aset milik sendiri atau yang memiliki izin tertulis.',
			'Menggunakan Nmap untuk host discovery, port scanning (-sS/-sT), deteksi versi layanan (-sV), dan script aman (-sC).',
			'Menganalisis lalu lintas paket dengan Wireshark/tshark menggunakan display filter dan Follow TCP Stream.',
			'Menggunakan Burp Suite Proxy dan Repeater untuk menginspeksi request/response HTTP dan menguji kontrol akses (IDOR) di lab lokal.'
		],
		sections: [
			{
				id: 'nmap-scanning',
				title: '1. Nmap: Pemetaan Host, Port & Versi Layanan di Lab',
				paragraphs: [
					'**Penting**: Jangan pernah menjalankan Nmap ke target eksternal atau jaringan orang lain tanpa izin resmi—lakukan selalu di lab lokal (`127.0.0.1`, Docker network, atau VM lab). Nmap memetakan permukaan serangan (port apa yang terbuka, layanan dan versi apa yang berjalan di balik port tersebut).',
					'Understand the three main Nmap port states: `open` means an application is actively accepting connections on that port, `closed` means the host is reachable and replied with TCP RST (no daemon listening), and `filtered` means a firewall silently dropped packets or blocked probes with ICMP unreachable.'
				],
				codeTitle: 'Perintah Nmap Dasar untuk Audit Lab',
				code: `# Ping sweep: cari host yang hidup di subnet lab tanpa port scan
nmap -sn 192.168.56.0/24

# Scan 1000 port teratas dengan deteksi versi layanan (-sV) & script aman (-sC)
nmap -sV -sC 127.0.0.1

# Scan seluruh 65535 port TCP secara cepat pada host lab tertentu
nmap -p- -T4 192.168.56.10`
			},
			{
				id: 'wireshark-burp',
				title: '2. Wireshark/tshark (Packet Analysis) & Burp Suite (HTTP Proxy)',
				paragraphs: [
					'**Wireshark** (atau versi CLI-nya `tshark`) menangkap paket jaringan mentah hingga isi payload-nya. Dengan *Display Filter* (seperti `http`, `dns`, `tcp.port == 443`, `tcp.flags.syn == 1 && tcp.flags.ack == 0`) dan fitur *Follow TCP Stream*, kamu bisa melihat langsung mengapa protokol cleartext seperti HTTP/FTP membocorkan password, sementara TLS hanya menampilkan handshake terenkripsi.',
					'**Burp Suite** acts as an intercepting HTTP/HTTPS proxy between your browser and a target web app. Using **Proxy Intercept** and **Repeater**, you can inspect headers, cookies, and JSON bodies, modify parameters (for example, changing `orderId=101` to `102` or tampering with a role field), and verify that the backend properly rejects unauthorized requests.'
				],
				table: {
					caption: 'Filter & Fitur Andalan di Lab Security Testing',
					headers: ['Tool', 'Fitur / Filter Populer', 'Kegunaan di Lab'],
					rows: [
						['Nmap', '-sS -sV -p- -oN scan.txt', 'Deteksi SYN scan, versi service, semua port, simpan laporan'],
						['Wireshark', 'dns || http.request', 'Menampilkan hanya query DNS & request HTTP'],
						['Wireshark', 'tcp.analysis.retransmission', 'Mendeteksi paket hilang / jaringan bermasalah'],
						['Burp Suite', 'Proxy -> Intercept / HTTP History', 'Melihat seluruh traffic API termasuk background requests'],
						['Burp Suite', 'Repeater (Ctrl+R)', 'Mengirim ulang & memodifikasi HTTP request untuk uji validasi server']
					]
				},
				callout: {
					tone: 'warning',
					title: 'Etika & Batasan Hukum Pengujian Keamanan',
					text: 'Memindai atau mengintersep sistem tanpa otorisasi tertulis merupakan tindakan ilegal di banyak yurisdiksi (termasuk UU ITE). Selalu gunakan target lab lokal seperti DVWA, OWASP Juice Shop, atau VM pribadi.'
				}
			}
		],
		lab: {
			title: 'Lab Praktik: Audit Port Lokal & Capture Paket DNS/HTTP',
			scenario:
				'Jalankan audit permukaan jaringan di mesin lab lokal menggunakan `nmap` (atau `ss`) dan tangkap paket loop/interface dengan `tshark` untuk melihat perbedaan traffic plaintext vs TLS.',
			steps: [
				'Jalankan `nmap -sV 127.0.0.1` pada mesin lab dan bandingkan hasilnya dengan `ss -tulnp` dari sisi server.',
				'Tangkap 10 paket DNS atau HTTP di interface aktif menggunakan `tshark` (atau Wireshark GUI).',
				'Untuk latihan web, jalankan OWASP Juice Shop via Docker (`docker run --rm -p 127.0.0.1:3005:3000 bkimminich/juice-shop`) lalu inspeksi request API lewat Burp Repeater.'
			],
			codeTitle: 'Perintah Praktik Nmap & tshark di Lab Lokal',
			code: `# 1. Bandingkan hasil scan eksternal localhost vs socket lokal
nmap -sV 127.0.0.1
ss -tulnp

# 2. Capture ringkas paket DNS dengan tshark (butuh sudo / grup wireshark)
sudo tshark -i any -f "port 53" -c 6`,
			expectedOutput: `PORT     STATE SERVICE VERSION
22/tcp   open  ssh     OpenSSH 9.6p1 Ubuntu
80/tcp   open  http    nginx 1.24.0`
		},
		quizzes: [
			{
				question:
					'Hasil `nmap` menunjukkan port `5432/tcp` berstatus `filtered`, sedangkan `80/tcp` berstatus `open`. Apa artinya bagi penguji?',
				answer:
					'Port `80` aktif menerima koneksi (layanan web berjalan). Port `5432` kemungkinan diblokir oleh firewall (paket probe di-drop tanpa respons) sehingga Nmap tidak dapat memastikan apakah PostgreSQL berjalan di belakangnya.'
			},
			{
				question:
					'Why must you install Burp Suite CA certificate into your lab browser to inspect HTTPS traffic, and why does Wireshark still show encrypted data for TLS unless SSLKEYLOGFILE is set?',
				answer:
					'Burp acts as a controlled TLS MITM proxy, generating per-site certificates signed by its local CA so the browser trusts the intercepted HTTPS session. Wireshark passively captures packets off the wire and cannot decrypt TLS without session keys (`SSLKEYLOGFILE`).'
			},
			{
				question:
					'Pada Burp Suite, kapan kamu memakai fitur **Repeater** dibandingkan hanya mengubah input di form browser?',
				answer:
					'Repeater memungkinkan pengiriman ulang HTTP request mentah secara instan dengan memodifikasi header, cookie, method (`PUT`/`DELETE`), atau field JSON tersembunyi yang tidak bisa diubah lewat validasi UI browser.'
			}
		],
		references: [
			{
				label: 'Nmap Official Reference Guide',
				url: 'https://nmap.org/book/man.html'
			},
			{
				label: 'PortSwigger — Burp Suite Documentation',
				url: 'https://portswigger.net/burp/documentation'
			}
		]
	},
	{
		id: 'vulnerability-assessment',
		num: '07',
		track: 'Security Fundamentals',
		category: 'Risk & Compliance',
		categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
		duration: '45 menit',
		title: 'Vulnerability Assessment',
		goal: 'Menguasai proses Vulnerability Management dari inventarisasi aset, pembacaan skor CVE/CVSS dan KEV, verifikasi false positive, hingga pelaporan perbaikan.',
		objectives: [
			'Membedakan Vulnerability Assessment (VA) dengan Penetration Testing dari sisi cakupan, kedalaman, dan tujuan.',
			'Memahami struktur CVE, perhitungan skor CVSS v3.1/v4.0 (Critical/High/Medium/Low), serta prioritas berbasis CISA KEV & EPSS.',
			'Menjalankan pemindaian kerentanan otomatis pada codebase, container image, dan OS menggunakan tools seperti Trivy atau Nuclei.',
			'Menyaring False Positive dan menyusun laporan temuan yang ringkas, terprioritas, dan langsung bisa dieksekusi oleh tim engineering.'
		],
		sections: [
			{
				id: 'va-vs-pentest-cvss',
				title: '1. VA vs Pentest, CVE & Skor CVSS',
				paragraphs: [
					'**Vulnerability Assessment (VA)** bertujuan menemukan, mengklasifikasikan, dan memprioritaskan sebanyak mungkin kelemahan yang diketahui di seluruh aset secara rutin (mingguan/bulanan). Sebaliknya, **Penetration Testing (Pentest)** melangkah lebih jauh dengan mensimulasikan skenario penyerang nyata untuk merangkai beberapa kelemahan (*exploit chaining*) guna membuktikan dampak bisnisnya.',
					'Standard vulnerability records use **CVE** IDs (e.g., `CVE-2024-3094`) and **CVSS** severity scores from `0.0` to `10.0` based on Attack Vector (Network vs Local), Complexity, Privileges Required, User Interaction, and CIA impact. However, severity alone is not priority: a CVSS 7.5 issue listed on **CISA KEV** (actively exploited in the wild) on an internet-facing server must be patched ahead of a CVSS 9.0 flaw only reachable locally.'
				],
				table: {
					caption: 'Skala Keparahan CVSS & Prioritas Tindakan (SLA Umum)',
					headers: ['Rentang CVSS', 'Tingkat', 'Contoh SLA Remediasi Umum'],
					rows: [
						['9.0 – 10.0', 'Critical', 'Darurat (24–72 jam) jika terekspos ke internet / ada exploit publik'],
						['7.0 – 8.9', 'High', 'Cepat (7–14 hari), prioritaskan yang masuk daftar KEV'],
						['4.0 – 6.9', 'Medium', 'Terjadwal (30 hari) dalam siklus patch/sprint rutin'],
						['0.1 – 3.9', 'Low', 'Perbaikan oportunistik saat pemeliharaan berkala']
					]
				}
			},
			{
				id: 'va-lifecycle-trivy',
				title: '2. Siklus Vulnerability Management & Pemindaian Otomatis (Trivy)',
				paragraphs: [
					'Pemindaian tanpa tindak lanjut hanya menumpuk PDF laporan yang diabaikan. Siklus Vulnerability Management terdiri dari 5 tahap: **1. Asset Discovery** (tahu seluruh server/domain/repo yang ada), **2. Scanning**, **3. Triage & Verifikasi** (buang *false positive* dan nilai konteks eksposur), **4. Remediation / Mitigasi** (patch atau virtual patch via WAF/firewall), dan **5. Rescan** untuk memastikan celah benar-benar tertutup.',
					'In modern Linux and container environments, open-source scanners like **Trivy** can scan local filesystems, OS packages, `package-lock.json`, and Docker images in seconds—flagging known CVEs along with the exact fixed version so developers know immediately what to upgrade.'
				],
				codeTitle: 'Pemindaian Kerentanan Proyek & Docker Image dengan Trivy',
				code: `# Scan dependency proyek lokal (hanya tampilkan HIGH & CRITICAL)
trivy fs --severity HIGH,CRITICAL .

# Scan Docker image sebelum deploy ke produksi
trivy image --severity HIGH,CRITICAL --ignore-unfixed nginx:alpine

# Scan konfigurasi Dockerfile / Kubernetes / Terraform
trivy config .`
			}
		],
		lab: {
			title: 'Lab Praktik: Audit Kerentanan Dependency & Penyusunan Triage Report',
			scenario:
				'Lakukan pemindaian dependency pada project aplikasi atau container image di mesinmu, lalu lakukan triage untuk membedakan temuan yang harus segera di-patch vs yang tidak terekspos.',
			steps: [
				'Jalankan `npm audit` (untuk project Node.js seperti portal ini) atau `trivy fs .` untuk melihat daftar CVE pada dependency.',
				'Ambil 1 temuan dengan skor tertinggi, baca deskripsi CVE-nya: cek apakah fungsi rentan benar-benar dipanggil di produksi atau hanya ada di `devDependencies` (misal tool build/test lokal).',
				'Catat keputusan triage (Patch ke versi X / Mitigasi / Accepted Risk sementara) beserta bukti rescan.'
			],
			codeTitle: 'Audit Dependency Proyek & Format Triage Singkat',
			code: `# Audit cepat paket produksi saja (abaikan devDependencies untuk konteks runtime)
npm audit --omit=dev

# Jika Trivy terpasang, ekspor hasil scan ke JSON untuk diarsipkan
trivy fs --format json --output /tmp/va-report.json . || true`,
			expectedOutput: `found 0 vulnerabilities`
		},
		quizzes: [
			{
				question:
					'Ada dua temuan: (A) CVSS 9.8 pada library CLI internal yang hanya dipakai saat build lokal di CI, dan (B) CVSS 8.1 RCE pada Nginx publik yang sudah masuk daftar CISA KEV. Mana yang diprioritaskan untuk ditangani hari ini?',
				answer:
					'Temuan **(B)** wajib diprioritaskan terlebih dahulu karena terekspos langsung ke internet dan secara aktif sedang dieksploitasi di lapangan (KEV), sehingga risiko nyatanya jauh lebih tinggi.'
			},
			{
				question:
					'Why is running automated vulnerability scans without a triage and verification step ineffective?',
				answer:
					'Automated scanners often generate false positives or flag vulnerabilities in unused code paths and `devDependencies`. Without triage to validate reachability and business context, teams get overwhelmed by noise and miss critical real risks.'
			},
			{
				question:
					'Jika vendor software belum merilis patch untuk sebuah kerentanan kritis (Zero-Day / unfixed CVE), langkah mitigasi sementara apa yang bisa dilakukan tim infrastruktur?',
				answer:
					'Terapkan *compensating controls* (virtual patching): nonaktifkan fitur terkait, pasang rule WAF untuk memblokir pola payload, atau batasi akses layanan hanya lewat VPN/IP allowlist sampai patch resmi tersedia.'
			}
		],
		references: [
			{
				label: 'FIRST — CVSS Specification & Calculator',
				url: 'https://www.first.org/cvss/'
			},
			{
				label: 'Aqua Security — Trivy Documentation',
				url: 'https://aquasecurity.github.io/trivy/'
			}
		]
	}
];
