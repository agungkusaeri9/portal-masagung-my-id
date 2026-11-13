<script lang="ts">
	let copiedKey = $state<string | null>(null);

	async function copySnippet(text: string, key: string) {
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

	const cmdGenerateRunnerKey =
		'ssh-keygen -t ed25519 -C "github-actions-deploy" -f ~/.ssh/github_actions_deploy -N ""';
	const cmdRegisterAuthKeys =
		'cat ~/.ssh/github_actions_deploy.pub >> ~/.ssh/authorized_keys';
	const cmdChmod = `chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
chmod 600 ~/.ssh/github_actions_deploy
chmod 644 ~/.ssh/github_actions_deploy.pub`;
	const cmdPrintPrivateKey = 'cat ~/.ssh/github_actions_deploy';
	const samplePrivateKey = `-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
... (isi key) ...
-----END OPENSSH PRIVATE KEY-----`;

	const cmdGenerateVpsKey =
		'ssh-keygen -t ed25519 -C "vps-deploy-key" -f ~/.ssh/id_ed25519 -N ""';
	const cmdOpenSshConfig = 'nano ~/.ssh/config';
	const sshConfigContent = `Host github.com
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes`;
	const cmdChmodSshConfig = 'chmod 600 ~/.ssh/config';
	const cmdPrintVpsPub = 'cat ~/.ssh/id_ed25519.pub';
	const cmdCheckGitRemote = `cd /path/ke/project-di-vps
git remote -v
# Jika masih https://, ubah ke SSH:
git remote set-url origin git@github.com:agungkusaeri9/rkn-stock-control.git
# Tes koneksi SSH dari VPS ke GitHub:
ssh -T git@github.com`;

	const cmdTailscaleCheck = `tailscale status
tailscale ip -4`;

	const sections = [
		{ id: 'diagram-alur', label: '1. Diagram Alur' },
		{ id: 'konsep-ssh-key', label: '2. Konsep SSH Key' },
		{ id: 'pasang-ssh-key', label: '3. Buat & Pasang SSH Key' },
		{ id: 'tailscale-config', label: '4. Konfigurasi Tailscale' },
		{ id: 'github-secrets', label: '5. GitHub Secrets' },
		{ id: 'langkah-workflow', label: '6. Eksekusi Workflow' },
		{ id: 'troubleshooting', label: '7. Troubleshooting' }
	];

	const deploySteps = [
		{
			step: '[1/7] git pull origin master',
			desc: 'Mengambil commit terbaru dari branch master.'
		},
		{
			step: '[2/7] docker compose up -d --build --remove-orphans',
			desc: 'Membangun ulang/memperbarui container jika ada perubahan konfigurasi atau image tanpa melakukan down (meminimalkan downtime).'
		},
		{
			step: '[3/7] composer install --no-dev --optimize-autoloader --no-interaction',
			desc: 'Menginstal dependensi PHP produksi di dalam container app.'
		},
		{
			step: '[4/7] npm ci & npm run build',
			desc: 'Menginstal dependensi Node.js dan mem-build aset frontend (Vite/Vue/Tailwind) ke folder public/build.'
		},
		{
			step: '[5/7] php artisan migrate --force',
			desc: 'Menjalankan migrasi database baru secara aman di mode produksi.'
		},
		{
			step: '[6/7] php artisan optimize:clear & php artisan optimize',
			desc: 'Membersihkan cache lama (config, route, view) dan melakukan caching ulang agar performa maksimal.'
		},
		{
			step: '[7/7] php artisan queue:restart',
			desc: 'Memulai ulang queue worker agar job di background memakai kode terbaru.'
		}
	];

	const repoSecrets = [
		{
			name: 'TAILSCALE_AUTHKEY',
			value: 'tskey-auth-xxxxxxxxxxxx',
			desc: 'Auth key dari Tailscale Admin Console untuk menghubungkan runner ke jaringan VPN.'
		},
		{
			name: 'VPS_HOST',
			value: '100.xx.xx.xx (atau IP Publik / Domain)',
			desc: 'IP Tailscale VPS (dari tailscale ip -4) atau IP publik server jika tidak lewat Tailscale.'
		},
		{
			name: 'VPS_USERNAME',
			value: 'root atau ubuntu / nama user VPS',
			desc: 'User Linux di VPS yang punya akses ke Docker & folder project.'
		},
		{
			name: 'VPS_SSH_KEY',
			value: '-----BEGIN OPENSSH PRIVATE KEY----- ...',
			desc: 'Isi penuh Private Key dari ~/.ssh/github_actions_deploy di VPS.'
		},
		{
			name: 'VPS_PORT',
			value: '22 (atau port SSH custom VPS)',
			desc: 'Port SSH server. Default di workflow adalah 22 jika kosong.'
		},
		{
			name: 'VPS_DEPLOY_PATH',
			value: '/var/www/stock-control-rkn (contoh)',
			desc: 'Lokasi absolut direktori project Git & docker-compose.yml di dalam VPS.'
		}
	];
</script>

<div class="space-y-8">
	<!-- Guide Header + Quick Jump Nav -->
	<div class="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
		<div class="flex flex-wrap items-center justify-between gap-3 mb-3">
			<div class="flex flex-wrap items-center gap-2">
				<span class="px-2.5 py-1 text-xs font-bold rounded-lg bg-rose-50 text-rose-700 border border-rose-200">
					Laravel 12
				</span>
				<span class="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
					GitHub Actions + Tailscale + Docker Compose
				</span>
			</div>
			<code class="text-xs font-mono px-2.5 py-1 rounded-lg bg-slate-900 text-slate-100">
				.github/workflows/deploy.yml
			</code>
		</div>

		<h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
			Panduan &amp; Alur CI/CD GitHub Actions ke VPS
		</h2>
		<p class="text-sm text-slate-600 leading-relaxed mb-5">
			Dokumen ini merupakan catatan teknis mengenai arsitektur, alur kerja (<em>workflow</em>), pembuatan dan penempatan SSH Key, serta konfigurasi <em>Repository Secrets</em> untuk proses <em>Continuous Deployment</em> (CD) dari GitHub ke VPS menggunakan <strong>GitHub Actions</strong>, <strong>Tailscale</strong>, dan <strong>Docker Compose</strong>.
		</p>

		<div class="flex flex-wrap gap-2 pt-4 border-t border-slate-100">
			{#each sections as sec}
				<a
					href="#{sec.id}"
					class="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200/80 hover:border-indigo-200 transition"
				>
					{sec.label}
				</a>
			{/each}
		</div>
	</div>

	<!-- 1. Diagram Alur CI/CD -->
	<section id="diagram-alur" class="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs scroll-mt-24">
		<h3 class="text-xl font-bold text-slate-900 mb-5">1. Diagram Alur CI/CD</h3>

		<div class="space-y-4">
			<!-- Row 1: Trigger -->
			<div class="grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
				<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
					<p class="text-xs font-bold text-slate-900">Developer Local</p>
					<p class="text-[11px] font-mono text-slate-500 mt-1">git push origin master</p>
				</div>
				<div class="hidden md:flex justify-center text-slate-400 font-bold text-sm">➔</div>
				<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
					<p class="text-xs font-bold text-slate-900">GitHub Repository</p>
					<p class="text-[11px] text-slate-500 mt-1">Trigger Workflow (push / manual)</p>
				</div>
				<div class="hidden md:flex justify-center text-slate-400 font-bold text-sm">➔</div>
				<div class="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-center">
					<p class="text-xs font-bold text-indigo-900">GitHub Actions Runner</p>
					<p class="text-[11px] font-mono text-indigo-700 mt-1">ubuntu-latest</p>
				</div>
			</div>

			<!-- Row 2: Network (Tailscale VPN) -->
			<div class="rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
				<p class="text-[11px] font-bold uppercase tracking-wider text-blue-700 mb-3">
					Koneksi Aman (Tailscale VPN)
				</p>
				<div class="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
					<div class="p-3.5 rounded-xl bg-white border border-blue-200/80 text-center">
						<p class="text-xs font-bold text-slate-800">GitHub Runner</p>
						<p class="text-[11px] text-blue-700 font-mono mt-1">1. Auth via TAILSCALE_AUTHKEY</p>
					</div>
					<div class="p-3.5 rounded-xl bg-white border border-blue-200/80 text-center">
						<p class="text-xs font-bold text-slate-800">Tailscale Mesh Network</p>
						<p class="text-[11px] text-blue-700 font-mono mt-1">2. SSH via VPS_SSH_KEY (Private Key)</p>
					</div>
					<div class="p-3.5 rounded-xl bg-white border border-blue-200/80 text-center">
						<p class="text-xs font-bold text-slate-800">VPS Server</p>
						<p class="text-[11px] text-slate-600 font-mono mt-1">authorized_keys / Public Key</p>
					</div>
				</div>
			</div>

			<!-- Row 3: Deploy in VPS -->
			<div class="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
				<p class="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-3">
					Proses Deploy di VPS (Docker Compose)
				</p>
				<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
					<div class="p-3 rounded-xl bg-white border border-emerald-200/80 font-mono text-slate-800">1. git pull origin master</div>
					<div class="p-3 rounded-xl bg-white border border-emerald-200/80 font-mono text-slate-800">2. docker compose up -d --build</div>
					<div class="p-3 rounded-xl bg-white border border-emerald-200/80 font-mono text-slate-800">3. composer install --no-dev</div>
					<div class="p-3 rounded-xl bg-white border border-emerald-200/80 font-mono text-slate-800">4. npm ci &amp; npm run build</div>
					<div class="p-3 rounded-xl bg-white border border-emerald-200/80 font-mono text-slate-800">5. php artisan migrate --force</div>
					<div class="p-3 rounded-xl bg-white border border-emerald-200/80 font-mono text-slate-800">6. optimize:clear &amp; optimize</div>
					<div class="p-3 rounded-xl bg-white border border-emerald-200/80 font-mono text-slate-800">7. php artisan queue:restart</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 2. Konsep SSH Key -->
	<section id="konsep-ssh-key" class="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs scroll-mt-24">
		<h3 class="text-xl font-bold text-slate-900 mb-3">2. Konsep SSH Key: Public Key vs Private Key</h3>
		<p class="text-sm text-slate-600 leading-relaxed mb-4">
			Saat GitHub Actions ingin masuk ke VPS melalui SSH tanpa mengetik password, dibutuhkan sepasang kunci kriptografi (<strong>Asymmetric Key Pair</strong>):
		</p>

		<div class="overflow-x-auto rounded-2xl border border-slate-200 mb-4">
			<table class="w-full text-left text-xs sm:text-sm">
				<thead class="bg-slate-50 border-b border-slate-200 text-slate-700">
					<tr>
						<th class="px-4 py-3 font-bold">Jenis Key</th>
						<th class="px-4 py-3 font-bold">Nama File Umum</th>
						<th class="px-4 py-3 font-bold">Disimpan Di Mana?</th>
						<th class="px-4 py-3 font-bold">Analogi</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-slate-100 text-slate-700">
					<tr>
						<td class="px-4 py-3 font-bold text-slate-900">Public Key</td>
						<td class="px-4 py-3 font-mono text-xs"><code>id_ed25519.pub</code> / <code>github_actions.pub</code></td>
						<td class="px-4 py-3"><strong>Di dalam VPS</strong> (<code>~/.ssh/authorized_keys</code>)</td>
						<td class="px-4 py-3"><strong>Gembok</strong> yang dipasang di pintu VPS</td>
					</tr>
					<tr>
						<td class="px-4 py-3 font-bold text-slate-900">Private Key</td>
						<td class="px-4 py-3 font-mono text-xs"><code>id_ed25519</code> / <code>github_actions</code></td>
						<td class="px-4 py-3"><strong>Di GitHub Secrets</strong> (<code>VPS_SSH_KEY</code>)</td>
						<td class="px-4 py-3"><strong>Anak Kunci</strong> yang dibawa GitHub untuk membuka gembok</td>
					</tr>
				</tbody>
			</table>
		</div>

		<div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900">
			<strong class="font-bold">IMPORTANT:</strong> <strong>Jangan pernah</strong> membagikan atau meng-commit <strong>Private Key</strong> ke dalam kode repository. Private Key hanya boleh disimpan di menu <strong>GitHub Repository Secrets</strong>.
		</div>
	</section>

	<!-- 3. Langkah Membuat & Memasang SSH Key di VPS -->
	<section id="pasang-ssh-key" class="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs scroll-mt-24 space-y-6">
		<div>
			<h3 class="text-xl font-bold text-slate-900 mb-2">3. Langkah Membuat &amp; Memasang SSH Key di VPS</h3>
			<p class="text-sm text-slate-600">Login ke VPS terlebih dahulu via terminal, lalu ikuti langkah-langkah berikut:</p>
		</div>

		<!-- Sub A -->
		<div class="space-y-4">
			<h4 class="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
				A. Membuat SSH Key untuk Akses GitHub Actions ➔ VPS
			</h4>

			<div class="space-y-2">
				<p class="text-sm text-slate-700">
					<strong>1. Generate SSH Key baru</strong> (direkomendasikan menggunakan algoritma <code>ed25519</code> dan <strong>tanpa passphrase</strong> agar berjalan otomatis di CI/CD):
				</p>
				<div class="relative">
					<button
						type="button"
						onclick={() => copySnippet(cmdGenerateRunnerKey, 'gen-runner')}
						class="absolute right-3 top-2.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
					>
						{copiedKey === 'gen-runner' ? '✓ Tersalin' : 'Salin'}
					</button>
					<pre class="p-4 pr-20 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto">{cmdGenerateRunnerKey}</pre>
				</div>
				<ul class="list-disc pl-5 text-xs text-slate-600 space-y-1">
					<li><code>~/.ssh/github_actions_deploy</code> (<strong>Private Key</strong>)</li>
					<li><code>~/.ssh/github_actions_deploy.pub</code> (<strong>Public Key</strong>)</li>
				</ul>
			</div>

			<div class="space-y-2">
				<p class="text-sm text-slate-700">
					<strong>2. Daftarkan Public Key ke <code>authorized_keys</code> di VPS</strong> agar server mengizinkan login menggunakan key ini:
				</p>
				<div class="relative">
					<button
						type="button"
						onclick={() => copySnippet(cmdRegisterAuthKeys, 'reg-auth')}
						class="absolute right-3 top-2.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
					>
						{copiedKey === 'reg-auth' ? '✓ Tersalin' : 'Salin'}
					</button>
					<pre class="p-4 pr-20 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto">{cmdRegisterAuthKeys}</pre>
				</div>
			</div>

			<div class="space-y-2">
				<p class="text-sm text-slate-700">
					<strong>3. Atur hak akses (permissions)</strong> folder <code>.ssh</code> (wajib ketat agar SSH daemon tidak menolak koneksi):
				</p>
				<div class="relative">
					<button
						type="button"
						onclick={() => copySnippet(cmdChmod, 'chmod')}
						class="absolute right-3 top-2.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
					>
						{copiedKey === 'chmod' ? '✓ Tersalin' : 'Salin'}
					</button>
					<pre class="p-4 pr-20 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed">{cmdChmod}</pre>
				</div>
			</div>

			<div class="space-y-2">
				<p class="text-sm text-slate-700">
					<strong>4. Tampilkan dan salin isi Private Key</strong> untuk dimasukkan ke GitHub Secrets nanti:
				</p>
				<div class="relative">
					<button
						type="button"
						onclick={() => copySnippet(cmdPrintPrivateKey, 'print-priv')}
						class="absolute right-3 top-2.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
					>
						{copiedKey === 'print-priv' ? '✓ Tersalin' : 'Salin'}
					</button>
					<pre class="p-4 pr-20 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto">{cmdPrintPrivateKey}</pre>
				</div>
				<p class="text-xs text-slate-600">Salin seluruh outputnya secara utuh, <strong>termasuk baris header dan footer</strong>:</p>
				<pre class="p-4 bg-slate-100 text-slate-800 rounded-2xl text-xs font-mono overflow-x-auto border border-slate-200">{samplePrivateKey}</pre>
			</div>
		</div>

		<!-- Sub B -->
		<div class="space-y-4 pt-4 border-t border-slate-100">
			<h4 class="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
				B. (Jika Repo GitHub Private) SSH Key untuk <code>git pull</code> di VPS ➔ GitHub
			</h4>
			<p class="text-sm text-slate-600">
				Ketika script CI/CD menjalankan <code>git pull origin master</code> di dalam VPS, VPS perlu memiliki izin baca (<em>read access</em>) ke repository GitHub:
			</p>

			<div class="space-y-3 text-sm text-slate-700">
				<p><strong>1.</strong> Di VPS, buat atau gunakan SSH key utama VPS (misal <code>~/.ssh/id_ed25519</code>):</p>
				<div class="relative">
					<button
						type="button"
						onclick={() => copySnippet(cmdGenerateVpsKey, 'gen-vps')}
						class="absolute right-3 top-2.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
					>
						{copiedKey === 'gen-vps' ? '✓ Tersalin' : 'Salin'}
					</button>
					<pre class="p-4 pr-20 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto">{cmdGenerateVpsKey}</pre>
				</div>

				<p><strong>2.</strong> Konfigurasi <code>~/.ssh/config</code> di VPS agar <code>git pull</code> otomatis memakai SSH key tersebut:</p>
				<div class="relative">
					<button
						type="button"
						onclick={() => copySnippet(cmdOpenSshConfig, 'open-ssh-config')}
						class="absolute right-3 top-2.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
					>
						{copiedKey === 'open-ssh-config' ? '✓ Tersalin' : 'Salin'}
					</button>
					<pre class="p-4 pr-20 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto">{cmdOpenSshConfig}</pre>
				</div>
				<p class="text-xs text-slate-600">Isi dengan konfigurasi berikut, lalu simpan (<code>Ctrl+O</code>, <code>Enter</code>, <code>Ctrl+X</code>):</p>
				<div class="relative">
					<button
						type="button"
						onclick={() => copySnippet(sshConfigContent, 'ssh-config-content')}
						class="absolute right-3 top-2.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
					>
						{copiedKey === 'ssh-config-content' ? '✓ Tersalin' : 'Salin'}
					</button>
					<pre class="p-4 pr-20 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed">{sshConfigContent}</pre>
				</div>
				<div class="relative">
					<button
						type="button"
						onclick={() => copySnippet(cmdChmodSshConfig, 'chmod-ssh-config')}
						class="absolute right-3 top-2.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
					>
						{copiedKey === 'chmod-ssh-config' ? '✓ Tersalin' : 'Salin'}
					</button>
					<pre class="p-4 pr-20 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto">{cmdChmodSshConfig}</pre>
				</div>
				<p class="text-xs text-slate-500">
					Catatan: Jika di VPS ada lebih dari satu repo private dengan Deploy Key berbeda, gunakan alias host (misal <code>Host github-rkn</code>, <code>HostName github.com</code>) dan sesuaikan remote Git menjadi <code>git@github-rkn:username/repo.git</code>.
				</p>

				<p><strong>3.</strong> Tampilkan <strong>Public Key</strong> VPS:</p>
				<div class="relative">
					<button
						type="button"
						onclick={() => copySnippet(cmdPrintVpsPub, 'print-vps-pub')}
						class="absolute right-3 top-2.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
					>
						{copiedKey === 'print-vps-pub' ? '✓ Tersalin' : 'Salin'}
					</button>
					<pre class="p-4 pr-20 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto">{cmdPrintVpsPub}</pre>
				</div>

				<div>
					<p class="mb-1.5"><strong>4.</strong> Buka repository di <strong>GitHub → Settings → Deploy keys → Add deploy key</strong>:</p>
					<ul class="list-disc pl-5 text-xs text-slate-600 space-y-1">
						<li><strong>Title</strong>: <code>VPS Production Read-Only</code></li>
						<li><strong>Key</strong>: Paste isi dari <code>id_ed25519.pub</code></li>
						<li><strong>Allow write access</strong>: Biarkan <strong>tidak dicentang</strong> (cukup <em>read-only</em> untuk <code>git pull</code>).</li>
					</ul>
				</div>

				<p><strong>5.</strong> Pastikan remote Git di folder project VPS menggunakan format SSH (<code>git@github.com:...</code>):</p>
				<div class="relative">
					<button
						type="button"
						onclick={() => copySnippet(cmdCheckGitRemote, 'git-remote')}
						class="absolute right-3 top-2.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
					>
						{copiedKey === 'git-remote' ? '✓ Tersalin' : 'Salin'}
					</button>
					<pre class="p-4 pr-20 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed">{cmdCheckGitRemote}</pre>
				</div>
			</div>
		</div>
	</section>

	<!-- 4. Konfigurasi di Tailscale -->
	<section id="tailscale-config" class="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs scroll-mt-24 space-y-4">
		<h3 class="text-xl font-bold text-slate-900">4. Konfigurasi di Tailscale (Jika VPS Private/Tertutup Firewall)</h3>
		<p class="text-sm text-slate-600 leading-relaxed">
			Workflow di project ini menggunakan <code>tailscale/github-action@v3</code> agar GitHub Actions Runner bisa terhubung ke VPS secara aman melalui jaringan VPN Tailscale tanpa membuka port SSH (<code>22</code>) ke publik internet.
		</p>

		<div class="space-y-3 text-sm text-slate-700">
			<p><strong>1.</strong> Pastikan <strong>Tailscale sudah terpasang dan berjalan di VPS</strong>:</p>
			<div class="relative">
				<button
					type="button"
					onclick={() => copySnippet(cmdTailscaleCheck, 'ts-check')}
					class="absolute right-3 top-2.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer transition"
				>
					{copiedKey === 'ts-check' ? '✓ Tersalin' : 'Salin'}
				</button>
				<pre class="p-4 pr-20 bg-slate-900 text-slate-100 rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed">{cmdTailscaleCheck}</pre>
			</div>
			<p class="text-xs text-slate-600">Catat IP Tailscale VPS tersebut (misalnya <code>100.x.x.x</code>), ini akan digunakan untuk secret <code>VPS_HOST</code>.</p>

			<div>
				<p>
					<strong>2.</strong> Buat <strong>Auth Key</strong> di{' '}
					<a
						href="https://login.tailscale.com/admin/settings/keys"
						target="_blank"
						rel="noopener noreferrer"
						class="text-indigo-600 hover:underline font-semibold"
					>
						Tailscale Admin Console
					</a>:
				</p>
				<ul class="list-disc pl-5 text-xs text-slate-600 space-y-1 mt-1.5">
					<li>Buka menu <strong>Settings → Keys → Generate auth key</strong>.</li>
					<li>Centang <strong>Reusable</strong> (agar key bisa dipakai berulang kali setiap kali GitHub Actions jalan) dan <strong>Ephemeral</strong> (agar node runner otomatis terhapus dari daftar mesin Tailscale setelah job selesai).</li>
					<li>Salin key (<code>tskey-auth-...</code>) untuk secret <code>TAILSCALE_AUTHKEY</code>.</li>
				</ul>
			</div>
		</div>
	</section>

	<!-- 5. Konfigurasi GitHub Repository Secrets -->
	<section id="github-secrets" class="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs scroll-mt-24 space-y-4">
		<h3 class="text-xl font-bold text-slate-900">5. Konfigurasi GitHub Repository Secrets</h3>
		<p class="text-sm text-slate-600">
			Buka repository GitHub Anda, lalu masuk ke: <strong>Settings → Secrets and variables → Actions → New repository secret</strong>. Tambahkan seluruh <em>secrets</em> berikut sesuai dengan yang dipanggil di <code>.github/workflows/deploy.yml</code>:
		</p>

		<div class="overflow-x-auto rounded-2xl border border-slate-200">
			<table class="w-full text-left text-xs sm:text-sm">
				<thead class="bg-slate-50 border-b border-slate-200 text-slate-700">
					<tr>
						<th class="px-4 py-3 font-bold">Nama Secret</th>
						<th class="px-4 py-3 font-bold">Isi / Nilai</th>
						<th class="px-4 py-3 font-bold">Keterangan</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-slate-100 text-slate-700">
					{#each repoSecrets as s}
						<tr>
							<td class="px-4 py-3 font-mono text-xs font-bold text-indigo-700"><code>{s.name}</code></td>
							<td class="px-4 py-3 font-mono text-xs text-slate-800">{s.value}</td>
							<td class="px-4 py-3 text-xs text-slate-600">{s.desc}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900">
			<strong class="font-bold">TIP:</strong> Pastikan user <code>VPS_USERNAME</code> sudah masuk ke grup <code>docker</code> (<code>sudo usermod -aG docker $USER</code>) jika bukan user <code>root</code>, agar perintah <code>docker compose</code> dapat dijalankan tanpa <code>sudo</code>.
		</div>
	</section>

	<!-- 6. Penjelasan Langkah Eksekusi Workflow -->
	<section id="langkah-workflow" class="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs scroll-mt-24 space-y-4">
		<h3 class="text-xl font-bold text-slate-900">6. Penjelasan Langkah Eksekusi Workflow (<code>deploy.yml</code>)</h3>
		<p class="text-sm text-slate-600 leading-relaxed">
			Setiap kali ada <code>git push</code> ke branch <code>master</code> (atau dijalankan manual via tab <strong>Actions → Deploy to Production → Run workflow</strong>), GitHub Actions menjalankan urutan berikut:
		</p>

		<div class="space-y-3">
			<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
				<p class="text-sm font-bold text-slate-900">1. Connect to Tailscale (<code>tailscale/github-action@v3</code>)</p>
				<p class="text-xs sm:text-sm text-slate-600 mt-1">
					Menghubungkan virtual machine GitHub Runner ke jaringan pribadi Tailscale.
				</p>
			</div>

			<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
				<div>
					<p class="text-sm font-bold text-slate-900">2. Deploy via SSH (<code>appleboy/ssh-action@v1.2.0</code>)</p>
					<p class="text-xs sm:text-sm text-slate-600 mt-1">
						Masuk ke VPS menggunakan <code>VPS_HOST</code>, <code>VPS_USERNAME</code>, <code>VPS_PORT</code>, dan <code>VPS_SSH_KEY</code>, lalu menjalankan script berikut di folder <code>VPS_DEPLOY_PATH</code>:
					</p>
				</div>

				<div class="space-y-2">
					{#each deploySteps as item}
						<div class="p-3 rounded-xl bg-white border border-slate-200/80">
							<p class="text-xs font-mono font-bold text-indigo-700">{item.step}</p>
							<p class="text-xs text-slate-600 mt-0.5">{item.desc}</p>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</section>

	<!-- 7. Checklist & Troubleshooting Umum -->
	<section id="troubleshooting" class="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs scroll-mt-24 space-y-4">
		<h3 class="text-xl font-bold text-slate-900">7. Checklist &amp; Troubleshooting Umum</h3>

		<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
			<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
				<p class="text-sm font-bold text-rose-700">Error: <code>ssh: handshake failed: ssh: unable to authenticate</code></p>
				<ul class="list-disc pl-5 text-xs text-slate-600 space-y-1">
					<li>Pastikan yang dimasukkan ke <code>VPS_SSH_KEY</code> adalah <strong>Private Key</strong> (bukan <code>.pub</code>), lengkap dengan baris <code>BEGIN</code> dan <code>END</code>.</li>
					<li>Pastikan <strong>Public Key</strong> (<code>.pub</code>) sudah ada di <code>~/.ssh/authorized_keys</code> milik user <code>VPS_USERNAME</code> di VPS.</li>
					<li>Cek permission di VPS: <code>chmod 700 ~/.ssh</code> dan <code>chmod 600 ~/.ssh/authorized_keys</code>.</li>
				</ul>
			</div>

			<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
				<p class="text-sm font-bold text-rose-700">Error saat <code>git pull origin master</code> (Permission denied / Local changes)</p>
				<ul class="list-disc pl-5 text-xs text-slate-600 space-y-1">
					<li>Jika repo bersifat <em>private</em>, pastikan SSH Deploy Key VPS sudah ditambahkan ke <strong>GitHub → Settings → Deploy keys</strong>.</li>
					<li>Jika ada file di VPS yang berubah manual (conflict), jalankan di VPS: <code>git status</code> lalu reset jika memang tidak diperlukan (<code>git checkout -- .</code>).</li>
				</ul>
			</div>

			<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
				<p class="text-sm font-bold text-amber-700">Error: Tailscale Auth Key Expired</p>
				<p class="text-xs text-slate-600 leading-relaxed">
					Auth Key standar Tailscale memiliki masa berlaku maksimal 90 hari. Jika expired, buat Auth Key baru di Tailscale Admin Console lalu update secret <code>TAILSCALE_AUTHKEY</code> di GitHub. (Alternatif jangka panjang: menggunakan <strong>OAuth Client</strong> Tailscale yang sudah dikomentari di <code>deploy.yml</code>).
				</p>
			</div>

			<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
				<p class="text-sm font-bold text-amber-700">Perubahan Frontend (Vue/CSS) Tidak Berubah di Browser</p>
				<ul class="list-disc pl-5 text-xs text-slate-600 space-y-1">
					<li>Cek log GitHub Actions pada langkah <code>[4/7] npm run build</code> apakah berhasil tanpa error.</li>
					<li>Pastikan tidak ada error permission pada folder <code>public/build</code> di VPS.</li>
				</ul>
			</div>
		</div>
	</section>
</div>
