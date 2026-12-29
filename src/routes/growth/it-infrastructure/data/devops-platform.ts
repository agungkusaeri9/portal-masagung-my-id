import type { LessonModule } from '../types';

export const devopsPlatformModules: LessonModule[] = [
	{
		id: 'virtualization',
		num: '08',
		track: 'Infrastructure & DevOps',
		category: 'Virtualization & Container',
		categoryColor: 'bg-purple-50 text-purple-700 border-purple-200',
		duration: '50 menit',
		title: 'Virtualization (Proxmox / Hyper-V)',
		goal: 'Memahami arsitektur hypervisor Type 1, membandingkan VM vs LXC Container, mengelola resource compute/storage/network bridge, serta provisioning cepat dengan Cloud-Init.',
		objectives: [
			'Membedakan Hypervisor Type 1 (Proxmox VE/KVM, Hyper-V) dan Type 2, serta kapan memilih VM penuh dibanding LXC container.',
			'Mengonfigurasi alokasi vCPU (host vs kvm64), RAM (static vs ballooning), serta storage pool (ZFS/LVM-Thin vs VHDX, thin provisioning).',
			'Merancang virtual networking menggunakan Linux Bridge (vmbr0), VLAN-aware bridge di Proxmox, dan External/Internal Virtual Switch di Hyper-V.',
			'Melakukan provisioning VM otomatis via Cloud-Init template serta mengelola snapshot, qemu-guest-agent, dan CLI qm/Get-VM.'
		],
		sections: [
			{
				id: 'hypervisor-vm-lxc',
				title: '1. Hypervisor Type 1 vs Type 2 & VM vs LXC Container',
				paragraphs: [
					'Virtualisasi memungkinkan satu server fisik menjalankan banyak sistem operasi secara terisolasi. Hypervisor Type 1 (Bare-Metal) seperti Proxmox VE (berbasis KVM), VMware ESXi, dan Microsoft Hyper-V berjalan langsung di atas hardware fisik sehingga efisiensinya tinggi dan cocok untuk server produksi. Hypervisor Type 2 (Hosted) seperti VirtualBox atau VMware Workstation berjalan di atas OS host (Windows/macOS) dan biasanya hanya untuk lab lokal.',
					'In Proxmox VE, you can also choose between a full KVM Virtual Machine (which runs its own isolated kernel and supports Linux, Windows, or Docker safely) and an LXC Container (which shares the host kernel, making it lightweight for Linux services like DNS or reverse proxies, though less suitable for Docker or custom kernels).'
				],
				table: {
					caption: 'Perbandingan Virtual Machine (KVM / Hyper-V) vs LXC Container',
					headers: ['Aspek', 'Virtual Machine (KVM / Hyper-V)', 'LXC Container (Proxmox)'],
					rows: [
						['Isolasi Kernel', 'Penuh (tiap VM punya kernel & OS sendiri)', 'Berbagi kernel Linux dengan host Proxmox'],
						['Dukungan OS', 'Linux, Windows Server, BSD, dll.', 'Hanya distro Linux'],
						['Overhead RAM & Boot', 'Lebih tinggi; boot ~15–45 detik', 'Sangat ringan; boot ~1–3 detik'],
						['Cocok untuk Docker/K8s', 'Sangat disarankan (isolasi aman)', 'Kurang disarankan di produksi (isu cgroup/nesting)']
					]
				}
			},
			{
				id: 'compute-storage-network',
				title: '2. Compute, Storage Pool & Virtual Networking (Bridge / vSwitch)',
				paragraphs: [
					'Saat mengatur VM, hindari overcommit CPU berlebihan. Di Proxmox, memilih CPU type `host` meneruskan seluruh instruksi CPU fisik ke VM untuk performa terbaik (selama node di cluster homogen). Untuk storage, *Thin Provisioning* (ZFS, LVM-Thin, atau VHDX Dynamic) mengalokasikan disk sesuai pemakaian aktual, sehingga hemat ruang namun tetap perlu dipantau agar storage pool tidak pernah menyentuh 100%.',
					'On the networking side, Proxmox uses a Linux Bridge (`vmbr0`) acting like a Layer 2 virtual switch connecting the physical NIC (`eno1`) to each VM virtual NIC (`tap`). Enabling **VLAN-aware** on the bridge allows one `vmbr0` to carry multiple VLANs simply by tagging each VM NIC; in Microsoft Hyper-V, the equivalent setup uses an **External Virtual Switch**.'
				],
				diagramTitle: 'Topologi Jaringan Virtual Bridge (Proxmox & Hyper-V)',
				diagram: `[VM #1 Ubuntu: tap100i0 (VLAN 10)] ──┐
[VM #2 App   : tap101i0 (VLAN 20)] ──┼──► [Linux Bridge vmbr0 (VLAN-aware)] ──► [NIC Fisik eno1] ──► [Switch Trunk]
[VM #3 DB    : tap102i0 (VLAN 20)] ──┘
                                       (Di Hyper-V: External Virtual Switch + VLAN ID per VM Adapter)`
			},
			{
				id: 'cloud-init-snapshot',
				title: '3. Cloud-Init Template, Guest Agent & Snapshot vs Backup',
				paragraphs: [
					'Menginstal OS dari file `.iso` secara manual untuk setiap VM baru memakan waktu lama dan rawan tidak konsisten. Standar modern adalah menyiapkan satu VM Template berbasis Cloud Image (misal Ubuntu Cloud Image) dengan paket `qemu-guest-agent` dan `cloud-init`, sehingga setiap clone VM baru langsung mendapat hostname, IP statis, user, dan SSH public key dalam hitungan detik.',
					'Also understand the critical difference between a **Snapshot** (Proxmox Snapshot / Hyper-V Checkpoint) and a **Backup**. A snapshot captures delta disk changes for quick rollback before risky upgrades, but it still depends on the primary disk and degrades I/O if kept too long—never treat snapshots as backups!'
				],
				codeTitle: 'Perintah Operasional Proxmox CLI (qm) & Hyper-V PowerShell',
				code: `# --- PROXMOX VE (Linux Shell di Node Proxmox) ---
# Lihat daftar VM & LXC container
qm list
pct list

# Membuat VM Ubuntu Cloud-Init Template (VM ID 9000)
qm create 9000 --name ubuntu-2404-tmpl --memory 2048 --cores 2 --net0 virtio,bridge=vmbr0
qm importdisk 9000 noble-server-cloudimg-amd64.img local-lvm
qm set 9000 --scsihw virtio-scsi-single --scsi0 local-lvm:vm-9000-disk-0
qm set 9000 --ide2 local-lvm:cloudinit --boot order=scsi0 --serial0 socket --vga serial0
qm set 9000 --agent enabled=1
qm template 9000

# Clone cepat dari template & pasang IP + SSH key
qm clone 9000 101 --name prod-app-01 --full
qm set 101 --ipconfig0 ip=10.20.0.15/24,gw=10.20.0.1 --sshkeys ~/.ssh/id_ed25519.pub
qm start 101

# Snapshot sebelum upgrade & hapus setelah sukses
qm snapshot 101 pre-upgrade --description "Sebelum upgrade app"
qm delsnapshot 101 pre-upgrade

# --- MICROSOFT HYPER-V (PowerShell Admin) ---
Get-VM
Checkpoint-VM -Name "prod-app-01" -SnapshotName "pre-upgrade"
Remove-VMSnapshot -VMName "prod-app-01" -Name "pre-upgrade"`,
				callout: {
					tone: 'warning',
					title: 'Jangan Biarkan Snapshot Menumpuk di Produksi',
					text: 'Snapshot/Checkpoint jangka panjang membuat rantai delta disk membengkak, memperlambat I/O disk, dan bisa memenuhi storage secara tiba-tiba. Selalu hapus snapshot setelah verifikasi perubahan selesai.'
				}
			}
		],
		lab: {
			title: 'Lab Praktik: Lifecycle VM & Manajemen Snapshot/Cloud-Init',
			scenario:
				'Kamu menyiapkan VM baru dari template di Proxmox (atau Hyper-V), memverifikasi guest agent aktif agar IP terbaca dari host, lalu melatih rollback menggunakan snapshot.',
			steps: [
				'Siapkan atau periksa VM template yang sudah memasang qemu-guest-agent.',
				'Clone VM baru (ID 101), atur alokasi vCPU/RAM/IP Cloud-Init, lalu nyalakan VM.',
				'Cek status interface & IP VM langsung dari node Proxmox menggunakan `qm guest cmd 101 network-get-interfaces`.',
				'Buat snapshot uji, ubah file sementara di dalam VM, lalu lakukan rollback (`qm rollback`) untuk membuktikan state kembali seperti semula.'
			],
			codeTitle: 'Verifikasi Guest Agent & Uji Rollback Snapshot (Proxmox)',
			code: `qm status 101
qm guest cmd 101 network-get-interfaces
qm snapshot 101 lab-test
# (Buat perubahan uji di dalam VM, lalu kembalikan ke titik snapshot)
qm rollback 101 lab-test
qm delsnapshot 101 lab-test`,
			expectedOutput: `status: running
[{ "name": "eth0", "ip-addresses": [{ "ip-address": "10.20.0.15", ... }] }]`
		},
		quizzes: [
			{
				question:
					'Mengapa di server produksi sebaiknya Docker Engine dijalankan di dalam KVM Virtual Machine (atau Hyper-V Linux VM) daripada di dalam LXC Container Proxmox?',
				answer:
					'LXC container berbagi kernel yang sama dengan host Proxmox dan memerlukan fitur nesting/unprivileged mapping khusus yang rentan bermasalah saat upgrade kernel atau konfigurasi overlay/cgroup Docker. VM penuh memiliki isolasi kernel sendiri sehingga jauh lebih stabil dan aman.'
			},
			{
				question:
					'Your Proxmox storage pool suffers RAID failure or ransomware. Can VM snapshots stored on the same pool recover your data?',
				answer:
					'No. Snapshots only store delta blocks within the same storage pool as the main disk. If that pool fails or is encrypted, both the VM and its snapshots are lost. Real disaster recovery requires separate offsite backups.'
			},
			{
				question:
					'Kamu ingin satu kabel fisik `eno1` pada host Proxmox melayani VM di VLAN 10 (Server) dan VM di VLAN 20 (DMZ). Fitur apa yang harus diaktifkan pada `vmbr0`?',
				answer:
					'Aktifkan opsi `VLAN aware` pada `vmbr0` (dan pastikan port switch fisik yang terhubung ke `eno1` diset sebagai Trunk Port 802.1Q untuk VLAN 10 & 20). Setelah itu, cukup isi VLAN Tag per virtual NIC di masing-masing VM.'
			}
		],
		references: [
			{
				label: 'Proxmox VE Documentation',
				url: 'https://pve.proxmox.com/pve-docs/'
			},
			{
				label: 'Microsoft Learn — Hyper-V on Windows Server',
				url: 'https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/hyper-v-technology-overview'
			}
		]
	},
	{
		id: 'docker-compose',
		num: '09',
		track: 'Infrastructure & DevOps',
		category: 'Virtualization & Container',
		categoryColor: 'bg-purple-50 text-purple-700 border-purple-200',
		duration: '55 menit',
		title: 'Docker dan Docker Compose',
		goal: 'Memahami cara kerja container Linux (Namespaces & cgroups), menulis Dockerfile multi-stage yang aman, serta mengelola stack multi-service dengan Docker Compose.',
		objectives: [
			'Menjelaskan perbedaan container vs VM serta peran Linux Namespaces dan cgroups.',
			'Menulis Dockerfile production-ready (multi-stage build, layer caching, .dockerignore, non-root user, HEALTHCHECK).',
			'Membedakan Bind Mount vs Named Volume dan memahami User-Defined Bridge Network dengan embedded DNS antar-service.',
			'Mengorkestrasi aplikasi + database + cache via compose.yml lengkap dengan healthcheck, resource limits, dan log rotation.'
		],
		sections: [
			{
				id: 'container-internals',
				title: '1. Cara Kerja Container: Namespaces, cgroups & Image Layers',
				paragraphs: [
					'Container bukanlah VM mini yang punya OS sendiri. Container hanyalah proses Linux biasa yang berjalan di atas kernel host, namun terisolasi oleh **Linux Namespaces** (memisahkan tampilan PID proses, filesystem mount, hostname, dan network interface) serta dibatasi kuota CPU/RAM-nya oleh **cgroups (Control Groups)**.',
					'A Docker image is built from stacked read-only layers. When a container starts, Docker adds a thin writable container layer on top. Because that container layer is ephemeral, persistent data such as databases or user uploads must always live inside **Volumes**, never inside the container filesystem.'
				]
			},
			{
				id: 'dockerfile-best-practice',
				title: '2. Dockerfile Production-Ready (Multi-Stage & Non-Root)',
				paragraphs: [
					'Dockerfile yang buruk menghasilkan image berukuran gigabyte, lambat di-build, dan berjalan sebagai user `root`. Gunakan **Multi-Stage Build**: stage pertama memakai image SDK/builder lengkap untuk mengompilasi aplikasi, lalu stage kedua hanya menyalin hasil build ke image runtime yang ramping (seperti `alpine` atau `distroless`) dan menjalankannya sebagai user non-root.',
					'To maximize **Build Cache** efficiency, always copy dependency manifests (`package.json`, `composer.json`, `go.mod`) and install packages before copying your full application source code. Include a `.dockerignore` file (excluding `.git`, `node_modules`, `.env`, `dist`) to keep the build context small and prevent leaking secrets into image layers.'
				],
				codeTitle: 'Contoh Multi-Stage Dockerfile (Node.js / TypeScript)',
				code: `# Stage 1: Builder
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# Stage 2: Production Runtime
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Buat non-root user untuk keamanan
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder --chown=appuser:appgroup /app/package*.json ./
COPY --from=builder --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appgroup /app/build ./build

USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \\
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1

CMD ["node", "build/index.js"]`
			},
			{
				id: 'networking-volumes-compose',
				title: '3. Networking, Volume & Docker Compose Stack',
				paragraphs: [
					'Saat menjalankan beberapa layanan di satu host dengan `docker compose`, Docker otomatis membuat **User-Defined Bridge Network**. Di dalam network ini terdapat embedded DNS server sehingga container `api` dapat terhubung ke PostgreSQL cukup memakai hostname `db` (nama service di `compose.yml`), tanpa perlu hardcode IP container yang bisa berubah.',
					'For database persistence, use **Named Volumes** managed by Docker under `/var/lib/docker/volumes/`. Reserve **Bind Mounts** for mapping host config files (e.g., `./nginx.conf:/etc/nginx/conf.d/default.conf:ro`). Always configure log rotation (`max-size` and `max-file`) so container stdout logs never fill up the server disk.'
				],
				codeTitle: 'compose.yml Produksi dengan Healthcheck, Resource Limit & Logging',
				code: `services:
  api:
    build: .
    restart: unless-stopped
    env_file: .env
    ports:
      - "127.0.0.1:3000:3000"   # Bind ke localhost saja agar diakses lewat Nginx
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - app_net
    deploy:
      resources:
        limits:
          cpus: "1.0"
          memory: 512M
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"

  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: portal
      POSTGRES_USER: app
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d portal"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - app_net

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    command: ["redis-server", "--appendonly", "yes"]
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5
    networks:
      - app_net

volumes:
  pg_data:
  redis_data:

networks:
  app_net:
    driver: bridge`
			}
		],
		lab: {
			title: 'Lab Praktik: Menjalankan Stack Compose & Verifikasi Persistensi',
			scenario:
				'Jalankan stack service dengan Docker Compose, uji DNS internal antar-container, lalu uji apakah data di Named Volume tetap selamat setelah container dihapus dan dibuat ulang.',
			steps: [
				'Jalankan seluruh stack di background dengan `docker compose up -d --build`.',
				'Verifikasi status health seluruh container memakai `docker compose ps` dan pantau log dengan `docker compose logs -f`.',
				'Masuk ke container `api` dan uji resolusi DNS ke service `db` atau `redis`.',
				'Hapus container dengan `docker compose down` (TANPA `-v`!), lalu jalankan lagi `docker compose up -d` dan pastikan volume `pg_data` masih utuh.'
			],
			codeTitle: 'Perintah Operasional Docker & Compose Harian',
			code: `docker compose up -d --build
docker compose ps
docker compose logs --tail=50 -f api

# Uji koneksi internal antar-service lewat nama service
docker compose exec api ping -c 2 db

# Cek pemakaian disk oleh image, container, volume & build cache
docker system df

# Recreate container tanpa menghapus volume data
docker compose down && docker compose up -d`,
			expectedOutput: `NAME          STATUS                   PORTS
project-api   Up 20 seconds (healthy)  127.0.0.1:3000->3000/tcp
project-db    Up 30 seconds (healthy)  5432/tcp`
		},
		quizzes: [
			{
				question:
					'Apa perbedaan antara menjalankan `docker compose down` dan `docker compose down -v` terhadap database PostgreSQL yang memakai Named Volume?',
				answer:
					'`docker compose down` menghentikan dan menghapus container serta network, tetapi membiarkan Named Volume (`pg_data`) tetap aman di disk. Menambahkan `-v` (`--volumes`) akan ikut MENGHAPUS seluruh Named Volume beserta seluruh isi databasenya.'
			},
			{
				question:
					'Why is binding `"127.0.0.1:3000:3000"` in `compose.yml` preferred over `"3000:3000"` when Nginx runs on the same host as a reverse proxy?',
				answer:
					'Using `"3000:3000"` binds to `0.0.0.0` (all interfaces) and Docker modifies iptables rules directly, often bypassing default UFW inbound blocks. Binding to `127.0.0.1` restricts access so only Nginx on localhost can reach port 3000.'
			},
			{
				question:
					'Aplikasi Node/Laravel sering crash saat startup pertama kali dengan error "Connection refused to db:5432" meski `depends_on: [db]` sudah ditulis. Mengapa?',
				answer:
					'`depends_on` biasa hanya menunggu sampai container `db` berstatus started, bukan sampai PostgreSQL di dalamnya siap menerima koneksi. Solusinya adalah mendefinisikan `healthcheck` (`pg_isready`) pada service `db` lalu menambahkan `condition: service_healthy` di `depends_on`.'
			}
		],
		references: [
			{
				label: 'Docker Docs — Compose Specification & Best Practices',
				url: 'https://docs.docker.com/compose/'
			}
		]
	},
	{
		id: 'nginx-reverse-proxy',
		num: '10',
		track: 'Infrastructure & DevOps',
		category: 'Web & Delivery',
		categoryColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
		duration: '50 menit',
		title: 'Nginx dan Reverse Proxy',
		goal: 'Mengonfigurasi Nginx sebagai reverse proxy berkinerja tinggi, TLS termination dengan Let\'s Encrypt, dukungan WebSocket, load balancing upstream, dan rate limiting.',
		objectives: [
			'Membedakan Forward Proxy vs Reverse Proxy serta memahami arsitektur event-driven non-blocking Nginx.',
			'Menyusun server block virtual host (/etc/nginx/sites-available) beserta proxy headers standar (Host, X-Real-IP, X-Forwarded-For, X-Forwarded-Proto).',
			'Mengaktifkan HTTPS/TLS menggunakan Certbot (Let\'s Encrypt), redirect HTTP -> HTTPS, serta dukungan WebSocket (Upgrade/Connection).',
			'Mengimplementasikan upstream load balancing, limit_req_zone rate limiting, dan prosedur reload konfigurasi tanpa downtime.'
		],
		sections: [
			{
				id: 'reverse-proxy-arsitektur',
				title: '1. Konsep Reverse Proxy & Struktur Direktori Nginx',
				paragraphs: [
					'Forward Proxy berdiri di sisi client (misal proxy kantor atau VPN keluar), sedangkan **Reverse Proxy** berdiri di depan satu atau beberapa server backend. Client di internet hanya berkomunikasi dengan Nginx di port 80/443, lalu Nginx meneruskan permintaan ke aplikasi backend internal (misal Node.js di `127.0.0.1:3000`, .NET di `5000`, atau PHP-FPM).',
					'Placing Nginx in front of your applications gives you a unified entry point for SSL/TLS termination, Gzip/Brotli compression, fast static asset caching, request rate limiting, and zero-downtime backend traffic switching without exposing internal service ports.'
				],
				diagramTitle: 'Alur Trafik Reverse Proxy & Load Balancing',
				diagram: `[Browser HTTPS :443] ──► [Nginx Reverse Proxy + TLS + Rate Limit]
                               ├── /api  ──► upstream backend (127.0.0.1:3001, 3002)
                               └── /ws   ──► WebSocket Upgrade ──► 127.0.0.1:3001`
			},
			{
				id: 'vhost-headers-websocket',
				title: '2. Server Block, Proxy Headers & Dukungan WebSocket',
				paragraphs: [
					'Di Ubuntu/Debian, konfigurasi virtual host diletakkan di `/etc/nginx/sites-available/<domain>.conf`, lalu diaktifkan dengan membuat symlink ke `/etc/nginx/sites-enabled/`. Selalu teruskan header proxy (`Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`) agar aplikasi backend tahu domain asli, IP client asli, dan apakah client memakai HTTPS.',
					'For real-time applications using WebSockets (Socket.IO, Vite HMR, live notifications), Nginx must use HTTP/1.1 (`proxy_http_version 1.1`) and forward the `Upgrade` and `Connection "upgrade"` headers. Also check `client_max_body_size`: Nginx defaults to just 1 MB, which often triggers `413 Request Entity Too Large` errors on file uploads.'
				],
				codeTitle: 'Contoh Lengkap /etc/nginx/sites-available/portal.conf',
				code: `# Definisikan rate limit zone (10 MB shared memory, maksimal 10 req/detik per IP)
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

# Upstream group untuk load balancing
upstream app_backend {
    least_conn;
    server 127.0.0.1:3000 max_fails=3 fail_timeout=15s;
    # server 127.0.0.1:3001 max_fails=3 fail_timeout=15s;
    keepalive 32;
}

server {
    listen 80;
    server_name portal.example.com;

    # Redirect seluruh HTTP ke HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name portal.example.com;

    # Sertifikat TLS (dikelola otomatis oleh Certbot)
    ssl_certificate     /etc/letsencrypt/live/portal.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/portal.example.com/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;

    # Security headers & batas upload file
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    client_max_body_size 25M;

    location / {
        limit_req zone=api_limit burst=20 nodelay;

        proxy_pass http://app_backend;
        proxy_http_version 1.1;

        # Header identitas client & protokol asli
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Dukungan WebSocket
        proxy_set_header Upgrade           $http_upgrade;
        proxy_set_header Connection        "upgrade";

        proxy_connect_timeout 10s;
        proxy_read_timeout    60s;
    }
}`
			},
			{
				id: 'ssl-certbot-tuning',
				title: '3. Automasi TLS Let\'s Encrypt (Certbot) & Validasi Aman',
				paragraphs: [
					'Gunakan Certbot dengan plugin Nginx (`python3-certbot-nginx`) untuk menerbitkan sertifikat TLS gratis dari Let\'s Encrypt sekaligus memasang cron/systemd timer perpanjangan otomatis setiap 60–90 hari.',
					'Never restart Nginx blindly after editing a configuration file. Always run `sudo nginx -t` first to validate syntax, then run `sudo systemctl reload nginx` so active client connections finish gracefully without interruption.'
				],
				codeTitle: 'Aktivasi Virtual Host, Certbot & Debugging Nginx',
				code: `# Aktifkan site lewat symlink
sudo ln -s /etc/nginx/sites-available/portal.conf /etc/nginx/sites-enabled/portal.conf

# Validasi konfigurasi & reload tanpa memutus koneksi aktif
sudo nginx -t && sudo systemctl reload nginx

# Terbitkan sertifikat HTTPS otomatis & uji auto-renewal
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d portal.example.com
sudo certbot renew --dry-run

# Pantau error & access log Nginx saat debugging 502/504
sudo tail -f /var/log/nginx/error.log`
			}
		],
		lab: {
			title: 'Lab Praktik: Menguji Reverse Proxy, Header & Reload Aman',
			scenario:
				'Aplikasi backend berjalan di `127.0.0.1:3000`. Kamu memasang Nginx sebagai reverse proxy di depan aplikasi tersebut dan memverifikasi header serta error handling-nya.',
			steps: [
				'Periksa konfigurasi Nginx aktif menggunakan `sudo nginx -T` (huruf besar T mencetak seluruh config tergabung).',
				'Uji validitas sintaks dengan `sudo nginx -t` sebelum melakukan `systemctl reload nginx`.',
				'Verifikasi status HTTP, TLS, dan security headers menggunakan `curl -I`.',
				'Jika muncul `502 Bad Gateway`, cek `error.log` dan pastikan backend benar-benar LISTEN di `127.0.0.1:3000` (`ss -tlnp`).'
			],
			codeTitle: 'Verifikasi Konfigurasi & Respon Reverse Proxy',
			code: `sudo nginx -t
sudo systemctl reload nginx
ss -tlnp | grep -E ":80|:443|:3000"
curl -I https://portal.example.com
sudo tail -n 20 /var/log/nginx/error.log`,
			expectedOutput: `nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
HTTP/2 200`
		},
		quizzes: [
			{
				question:
					'Saat aplikasi backend mencatat log IP pengunjung, semua request tercatat berasal dari `127.0.0.1`. Mengapa ini terjadi dan bagaimana cara memperbaikinya?',
				answer:
					'Karena koneksi TCP ke backend berasal dari Nginx di mesin lokal. Nginx harus mengirim `proxy_set_header X-Real-IP $remote_addr;` dan `X-Forwarded-For $proxy_add_x_forwarded_for;`, serta aplikasi backend harus dikonfigurasi untuk mempercayai proxy header (`trust proxy`).'
			},
			{
				question:
					'What is the difference between a `502 Bad Gateway` and a `504 Gateway Timeout` response from an Nginx Reverse Proxy?',
				answer:
					'`502 Bad Gateway` means Nginx failed to connect to the upstream backend (for example, the backend service is down) or received a malformed response. `504 Gateway Timeout` means Nginx connected successfully, but the backend took longer than `proxy_read_timeout` to respond.'
			},
			{
				question:
					'User gagal mengunggah gambar berukuran 5 MB dan mendapat respons `413 Request Entity Too Large` sebelum request sempat menyentuh backend. Directive Nginx apa yang perlu disesuaikan?',
				answer:
					'Tambahkan atau perbesar directive `client_max_body_size` (misal `client_max_body_size 25M;`) di blok `http`, `server`, atau `location` karena batas default Nginx hanya `1m`.'
			}
		],
		references: [
			{
				label: 'Nginx Admin Guide — Reverse Proxy & Load Balancing',
				url: 'https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/'
			}
		]
	},
	{
		id: 'cicd-github-actions',
		num: '11',
		track: 'Infrastructure & DevOps',
		category: 'Web & Delivery',
		categoryColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
		duration: '55 menit',
		title: 'CI/CD dengan GitHub Actions',
		goal: 'Merancang pipeline otomatis dari commit kode hingga deployment aman ke VPS/Container Registry menggunakan GitHub Actions, Secrets, dan rollback strategy.',
		objectives: [
			'Membedakan Continuous Integration (lint, test, build) dengan Continuous Delivery/Deployment serta struktur file workflow YAML.',
			'Membangun dan mem-push Docker image ke GitHub Container Registry (ghcr.io) dengan tag commit SHA dan layer caching.',
			'Mengimplementasikan deployment aman ke VPS lewat SSH (atau VPN Tailscale + SSH) serta verifikasi healthcheck pasca-deploy.',
			'Menerapkan praktik keamanan pipeline: least-privilege GITHUB_TOKEN permissions, concurrency lock, Environments approval, dan rollback cepat.'
		],
		sections: [
			{
				id: 'ci-vs-cd-anatomy',
				title: '1. Konsep CI/CD & Anatomi Workflow GitHub Actions',
				paragraphs: [
					'**Continuous Integration (CI)** memastikan setiap perubahan kode (push / Pull Request) otomatis diuji lewat linter, typecheck, unit test, dan build sehingga bug terdeteksi sebelum masuk ke branch utama. **Continuous Deployment (CD)** melanjutkan proses tersebut dengan mempublikasikan artefak (seperti Docker image) dan merilisnya ke server staging atau produksi secara terstandar.',
					'GitHub Actions workflows live inside `.github/workflows/*.yml`. Each workflow is triggered by an `on` event (such as `push` or `pull_request`), runs one or more `jobs` in parallel by default (unless chained via `needs`), and executes inside virtual runners like `ubuntu-latest`.'
				],
				diagramTitle: 'Alur Pipeline CI/CD Modern ke VPS Produksi',
				diagram: `[Git Push main / PR]
       │
       ▼
[Job 1: CI Verify] ──► Install deps ─► Lint & Typecheck ─► Unit Test
       │ (hanya jika push ke main & CI lulus)
       ▼
[Job 2: Build & Push] ──► Docker Buildx ─► Push ke ghcr.io/user/app:<sha> & :latest
       │
       ▼
[Job 3: Deploy VPS] ──► (Opsional Tailscale VPN) ─► SSH ke VPS ─► Compose Pull & Up ─► Healthcheck`
			},
			{
				id: 'workflow-docker-vps',
				title: '2. Menulis Pipeline Build Image (GHCR) & Deploy ke VPS',
				paragraphs: [
					'Dibanding mengirim source code mentah ke server atau mengandalkan build manual, pola paling bersih adalah mem-build Docker image di runner CI lalu men-tag dengan `${{ github.sha }}` (unik per commit) serta `:latest`. Dengan tag SHA, jika rilis baru bermasalah, kamu bisa rollback dalam hitungan detik hanya dengan mengarahkan `compose.yml` ke tag SHA sebelumnya.',
					'Use a `concurrency` group so two back-to-back pushes to `main` never collide during deployment. For production safety, wrap the deploy job in **GitHub Environments** (e.g., `environment: production`) to enforce manual reviewer approvals or branch protection rules before deploying.'
				],
				codeTitle: '.github/workflows/deploy.yml — CI + Build GHCR + Deploy SSH',
				code: `name: CI/CD Production Pipeline

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read
  packages: write

concurrency:
  group: deploy-\${{ github.ref }}
  cancel-in-progress: false

jobs:
  test:
    name: CI Test & Typecheck
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run check
      - run: npm run build

  build-and-push:
    name: Build & Push Docker Image
    needs: test
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    outputs:
      image_tag: \${{ github.sha }}
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: |
            ghcr.io/\${{ github.repository }}:\${{ github.sha }}
            ghcr.io/\${{ github.repository }}:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy:
    name: Deploy to Production VPS
    needs: build-and-push
    environment: production
    runs-on: ubuntu-latest
    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1.2.0
        with:
          host: \${{ secrets.VPS_HOST }}
          username: \${{ secrets.VPS_USERNAME }}
          key: \${{ secrets.VPS_SSH_KEY }}
          port: \${{ secrets.VPS_PORT }}
          script: |
            set -euo pipefail
            cd \${{ secrets.VPS_DEPLOY_PATH }}
            echo "\${{ secrets.GITHUB_TOKEN }}" | docker login ghcr.io -u \${{ github.actor }} --password-stdin
            export IMAGE_TAG=\${{ needs.build-and-push.outputs.image_tag }}
            docker compose pull app
            docker compose up -d --remove-orphans
            docker image prune -f --filter "until=168h"`
			},
			{
				id: 'secrets-keamanan',
				title: '3. Keamanan Secrets, Pull Request Fork & Rollback',
				paragraphs: [
					'Simpan seluruh kredensial (`VPS_HOST`, `VPS_SSH_KEY`, `VPS_USERNAME`, `TAILSCALE_AUTHKEY`) di **Repository/Environment Secrets**—jangan pernah melakukan hardcode di file YAML atau mencetak nilai secret ke log. Di sisi VPS, buat SSH key khusus untuk GitHub Actions (`~/.ssh/github_actions_deploy`) yang terpisah dari SSH key pribadimu.',
					'If your VPS restricts SSH strictly to a private VPN (such as Tailscale), add a Tailscale step (`tailscale/github-action`) right before SSH so your server stays closed to the public internet. Also ensure deploy jobs never run on `pull_request` events—especially from forks—to protect production secrets.'
				],
				callout: {
					tone: 'tip',
					title: 'Korelasi dengan Panduan CI/CD di Menu Technologies',
					text: 'Untuk contoh kasus lengkap setup SSH key runner ke VPS + Tailscale + deploy Laravel 12 di repo ini, kamu juga bisa membuka menu Technologies → CI/CD GitHub Actions.'
				}
			}
		],
		lab: {
			title: 'Lab Praktik: Menyiapkan Secrets & Verifikasi Rollback Image Tag',
			scenario:
				'Kamu ingin memastikan server VPS bisa menarik image dari `ghcr.io`, melakukan deploy otomatis berbasis `IMAGE_TAG`, dan bisa melakukan rollback instan jika rilis terbaru bermasalah.',
			steps: [
				'Di `compose.yml` pada VPS, gunakan variabel `image: ghcr.io/user/app:${IMAGE_TAG:-latest}`.',
				'Siapkan GitHub Environment `production` dan daftarkan `VPS_HOST`, `VPS_USERNAME`, `VPS_SSH_KEY`, `VPS_PORT`, dan `VPS_DEPLOY_PATH`.',
				'Simulasikan deploy dengan tag SHA tertentu, lalu uji skenario rollback ke tag SHA sebelumnya.'
			],
			codeTitle: 'Simulasi Deploy & Rollback Berbasis Image Tag di VPS',
			code: `# Deploy versi baru
IMAGE_TAG=a1b2c3d docker compose pull app
IMAGE_TAG=a1b2c3d docker compose up -d --remove-orphans
curl -fsS http://127.0.0.1:3000/health

# Rollback cepat ke SHA stabil sebelumnya jika healthcheck gagal
IMAGE_TAG=9f8e7d6 docker compose up -d --remove-orphans`,
			expectedOutput: `{"status":"ok"}`
		},
		quizzes: [
			{
				question:
					'Mengapa lebih aman men-tag Docker image dengan `${{ github.sha }}` saat deploy dibanding selalu men-deploy `:latest`?',
				answer:
					'Tag `:latest` bersifat mutable (selalu tertimpa). Dengan `${{ github.sha }}`, setiap rilis terikat permanen ke commit spesifik sehingga audit versi jelas dan rollback ke versi sebelumnya cukup mengganti `IMAGE_TAG` tanpa perlu rebuild.'
			},
			{
				question:
					'What is the purpose of `concurrency: { group: deploy-${{ github.ref }}, cancel-in-progress: false }` in a deployment workflow?',
				answer:
					'It prevents two deployment jobs from running simultaneously against the same VPS (which could cause race conditions during `docker compose` or database migrations). Setting `cancel-in-progress: false` queues the second deployment until the active one finishes cleanly.'
			},
			{
				question:
					'Mengapa SSH key untuk GitHub Actions sebaiknya dipisah dari SSH key laptop pribadi, dan mengapa `permissions` workflow sebaiknya diatur eksplisit?',
				answer:
					'Memisahkan SSH key memudahkan rotasi/pencabutan akses segera jika key CI bocor tanpa memutus akses admin. Mengatur `permissions` (misal `contents: read`) menerapkan Principle of Least Privilege pada `GITHUB_TOKEN`.'
			}
		],
		references: [
			{
				label: 'GitHub Actions Docs — Workflow Syntax & Security',
				url: 'https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions'
			}
		]
	}
];
