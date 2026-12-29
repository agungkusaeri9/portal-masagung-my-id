import type { LessonModule } from '../types';

export const devopsReliabilityModules: LessonModule[] = [
	{
		id: 'backup-dr',
		num: '12',
		track: 'Infrastructure & DevOps',
		category: 'Reliability & Observability',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		duration: '50 menit',
		title: 'Backup, Restore dan Disaster Recovery',
		goal: 'Merancang strategi backup yang konsisten dan terenkripsi berdasarkan RPO/RTO, aturan 3-2-1-1-0, serta melatih prosedur restore dan Disaster Recovery.',
		objectives: [
			'Menentukan target RPO (Recovery Point Objective) dan RTO (Recovery Time Objective) untuk layanan dan database.',
			'Menerapkan aturan backup 3-2-1-1-0 serta membedakan logical dump vs physical backup / Point-in-Time Recovery (PITR).',
			'Memahami mengapa menyalin folder data DB aktif secara langsung menyebabkan korup dan cara memakai pg_dump / mysqldump / restic dengan benar.',
			'Menyusun Restore Drill berkala dan Disaster Recovery Plan (DRP) dari nol hingga layanan online kembali.'
		],
		sections: [
			{
				id: 'rpo-rto-321',
				title: '1. RPO, RTO & Aturan Emas 3-2-1-1-0',
				paragraphs: [
					'Sebelum menentukan jadwal dan teknologi backup, tentukan dua angka bisnis utama: **RPO (Recovery Point Objective)** adalah batas maksimal data yang boleh hilang dihitung mundur dari saat bencana terjadi (misal backup tiap jam -> RPO maksimal 1 jam; PITR WAL archiving -> RPO mendekati detik). **RTO (Recovery Time Objective)** adalah batas maksimal waktu pemulihan sampai sistem bisa dipakai lagi oleh pengguna.',
					'To eliminate single points of failure, follow the **3-2-1-1-0** backup rule: keep at least **3** copies of your data, on **2** different storage media, with **1** copy stored offsite (S3/R2 Object Storage), **1** immutable or air-gapped copy (protected from ransomware deletion), and **0** errors verified during restore tests.'
				],
				table: {
					caption: 'Ringkasan Target RPO / RTO dan Strategi Teknisnya',
					headers: ['Skenario Layanan', 'Target RPO', 'Target RTO', 'Strategi Backup yang Tepat'],
					rows: [
						['Blog / Web Statis', '24 jam', '2–4 jam', 'Git repo + snapshot harian + offsite archive'],
						['Portal / App Bisnis', '15–60 menit', '30–60 menit', 'Dump DB terjadwal + file backup Restic ke S3 + IaC/Compose'],
						['Sistem Transaksi / Keuangan', '< 1 menit', '< 15 menit', 'Streaming Replication + Continuous WAL/Binlog PITR + Multi-AZ']
					]
				}
			},
			{
				id: 'konsistensi-db-restic',
				title: '2. Backup Database Konsisten & Backup Offsite Terenkripsi (Restic)',
				paragraphs: [
					'Kesalahan klasik di server produksi adalah melakukan `tar` atau `cp` langsung ke `/var/lib/postgresql/data` atau `/var/lib/mysql` saat database sedang melayani transaksi. Karena data di RAM (dirty pages) dan Write-Ahead Log belum tentu sinkron dengan disk pada detik yang sama, salinan file mentah tersebut berisiko korup dan gagal start saat di-restore.',
					'Always use database-aware tools such as `pg_dump` / `pg_dumpall` (PostgreSQL) or `mysqldump --single-transaction` (MySQL InnoDB) to capture a transactionally consistent snapshot. For application uploads and dumps, modern tools like **Restic** or **BorgBackup** perform deduplication, compression, and client-side encryption before shipping snapshots to Object Storage (AWS S3, Cloudflare R2, or MinIO).'
				],
				codeTitle: 'Contoh Skrip Backup PostgreSQL + Volume dengan Restic ke S3',
				code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Buat dump konsisten dari container PostgreSQL
BACKUP_DIR="/var/backups/portal"
STAMP=$(date +%Y%m%d-%H%M%S)
mkdir -p "$BACKUP_DIR"

docker exec portal-db pg_dump -U app -Fc portal > "$BACKUP_DIR/portal-\${STAMP}.dump"

# 2. Kirim dump + folder upload ke S3 memakai Restic (terenkripsi & deduplikasi)
export RESTIC_REPOSITORY="s3:https://s3.ap-southeast-1.amazonaws.com/my-offsite-backups/portal"
export RESTIC_PASSWORD_FILE="/root/.restic-pass"

restic backup "$BACKUP_DIR" /var/lib/portal-uploads

# 3. Terapkan retensi GFS (7 harian, 4 mingguan, 6 bulanan) & bersihkan dump lokal lama
restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune
find "$BACKUP_DIR" -type f -name "*.dump" -mtime +3 -delete`,
				callout: {
					tone: 'warning',
					title: 'Backup Tanpa Uji Restore = Asumsi Berbahaya',
					text: 'Banyak tim baru menyadari file backup-nya kosong (0 byte), password enkripsinya hilang, atau versi pg_restore tidak cocok justru saat server produksi sudah mati. Jadwalkan Restore Drill minimal sebulan sekali ke server staging/sandbox.'
				}
			},
			{
				id: 'drp-checklist',
				title: '3. Disaster Recovery Plan (DRP) & Prosedur Restore',
				paragraphs: [
					'Disaster Recovery lebih luas daripada sekadar mengembalikan file database. Jika VPS atau data center mati total, kamu harus tahu urutan menghidupkan infrastruktur dari nol: menyiapkan VM baru, mengembalikan konfigurasi `.env` dan sertifikat/secret, menjalankan `docker compose` / Nginx, melakukan restore database, lalu mengarahkan DNS ke IP baru.',
					'Store your DRP runbook and recovery credentials outside the production host (for example, inside an encrypted team password vault), and keep infrastructure definitions in Git so fresh nodes can be provisioned reproducibly under pressure.'
				],
				diagramTitle: 'Urutan Pemulihan Bencana (Disaster Recovery Playbook)',
				diagram: `1. Provision VM Baru (Cloud / Proxmox) + Pasang Docker, Nginx, Firewall
2. Pull Repo & Pulihkan .env / Secrets dari Password Vault
3. Tarik Snapshot Offsite (restic restore latest --target /restore)
4. Nyalakan DB dulu ─► Jalankan pg_restore / mysql < dump.sql ─► Verifikasi row count
5. Nyalakan App & Nginx ─► Uji /health endpoint ─► Update DNS A Record (TTL rendah)`
			}
		],
		lab: {
			title: 'Lab Praktik: Simulasi Backup & Restore Drill PostgreSQL',
			scenario:
				'Uji siklus penuh backup dan restore PostgreSQL di Docker Compose dengan format custom (`-Fc`), lalu buktikan data dapat dipulihkan utuh ke database uji baru.',
			steps: [
				'Ambil backup konsisten dari database aktif menggunakan `pg_dump -Fc` (format terkompresi yang mendukung parallel restore).',
				'Buat database sementara (`portal_drill`) di container DB untuk simulasi pemulihan tanpa mengganggu database produksi.',
				'Restore file dump ke `portal_drill` memakai `pg_restore` dan verifikasi jumlah tabel/baris serta hapus database uji setelah selesai.'
			],
			codeTitle: 'Simulasi Backup & Restore Drill Aman',
			code: `# 1. Dump format custom (-Fc)
docker exec portal-db pg_dump -U app -Fc portal > /tmp/portal-drill.dump
ls -lh /tmp/portal-drill.dump

# 2. Buat database sandbox & lakukan restore
docker exec portal-db createdb -U app portal_drill
cat /tmp/portal-drill.dump | docker exec -i portal-db pg_restore -U app -d portal_drill --clean --if-exists

# 3. Verifikasi tabel berhasil pulih, lalu bersihkan sandbox
docker exec portal-db psql -U app -d portal_drill -c "\\dt"
docker exec portal-db dropdb -U app portal_drill
rm -f /tmp/portal-drill.dump`,
			expectedOutput: `List of relations
 Schema |   Name   | Type  | Owner
--------+----------+-------+-------
 public | users    | table | app`
		},
		quizzes: [
			{
				question:
					'Sebuah perusahaan mensyaratkan maksimal kehilangan data 5 menit (RPO = 5 menit) dan aplikasi harus pulih dalam 30 menit (RTO = 30 menit). Apakah menjalankan `pg_dump` satu kali sehari pukul 02:00 memenuhi syarat tersebut?',
				answer:
					'Tidak. Backup harian pukul 02:00 menghasilkan RPO hingga 24 jam jika server mati pukul 01:50. Untuk RPO 5 menit, dibutuhkan Continuous WAL Archiving (PITR) atau replikasi database, ditambah automasi provisioning agar RTO 30 menit tercapai.'
			},
			{
				question:
					'Why does copying `/var/lib/mysql` with `rsync` while MySQL is actively serving writes risk producing an unbootable backup?',
				answer:
					'Because dirty pages in the InnoDB Buffer Pool and the redo log may not be synchronized with the `.ibd` files on disk at the instant of copying. Always use `mysqldump --single-transaction` or a proper hot-backup tool like Percona XtraBackup.'
			},
			{
				question:
					'Server terinfeksi ransomware dan seluruh file di `/var/backups` ikut terenkripsi. Apa elemen dari prinsip 3-2-1-1-0 yang terlewat?',
				answer:
					'Elemen **1 offsite** dan **1 immutable/offline** tidak diterapkan (backup hanya disimpan lokal di server yang sama atau bucket offsite bisa dihapus/ditimpa langsung memakai kredensial di server tersebut).'
			}
		],
		references: [
			{
				label: 'PostgreSQL Docs — Backup and Restore',
				url: 'https://www.postgresql.org/docs/current/backup.html'
			},
			{
				label: 'Restic Documentation — Encrypted Backups',
				url: 'https://restic.readthedocs.io/en/stable/'
			}
		]
	},
	{
		id: 'prometheus-grafana',
		num: '13',
		track: 'Infrastructure & DevOps',
		category: 'Reliability & Observability',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		duration: '55 menit',
		title: 'Monitoring dengan Prometheus dan Grafana',
		goal: 'Membangun sistem pemantauan metrik infrastruktur & aplikasi menggunakan arsitektur pull Prometheus, Exporters, query PromQL, visualisasi Grafana, dan alerting.',
		objectives: [
			'Memahami perbedaan White-box vs Black-box monitoring, Four Golden Signals, serta metode USE untuk resource OS.',
			'Mengerti arsitektur Pull/Scrape Prometheus, konfigurasi prometheus.yml, dan peran Node Exporter serta cAdvisor.',
			'Membedakan 4 tipe metrik (Counter, Gauge, Histogram, Summary) dan menulis query PromQL menggunakan rate() serta histogram_quantile().',
			'Menghubungkan Prometheus ke Grafana untuk membuat dashboard operasional dan aturan alert yang tidak mudah flapping.'
		],
		sections: [
			{
				id: 'observability-pull-model',
				title: '1. Four Golden Signals & Arsitektur Pull Prometheus',
				paragraphs: [
					'Monitoring infrastruktur yang baik menjawab dua hal: kondisi kesehatan resource (**Metode USE**: *Utilization, Saturation, Errors* untuk CPU, RAM, Disk, Network) dan pengalaman pengguna (**Four Golden Signals**: *Latency, Traffic, Errors, Saturation*).',
					'Unlike legacy agent-push monitoring tools, **Prometheus** follows a **Pull (Scrape)** model: at fixed intervals (such as every 15s), Prometheus fetches metrics over HTTP from `/metrics` endpoints exposed by **Node Exporter** (Linux host metrics on `:9100`), **cAdvisor** (Docker container metrics on `:8080`), and your own backend services.'
				],
				diagramTitle: 'Arsitektur Monitoring Prometheus + Exporters + Grafana',
				diagram: `[Linux Host: node_exporter :9100] ◄──┐
[Docker    : cAdvisor      :8080] ◄──┼──(HTTP GET /metrics tiap 15s)── [Prometheus TSDB :9090] ──► [Alertmanager]
[App API   : /metrics      :3000] ◄──┘                                        ▲
                                                                              │ (PromQL)
                                                                      [Grafana UI :3001]`
			},
			{
				id: 'metric-types-promql',
				title: '2. Tipe Metrik & Query PromQL yang Wajib Dikuasai',
				paragraphs: [
					'Di Prometheus ada 4 tipe metrik utama: **Counter** (angka yang hanya naik terus atau reset ke 0 saat restart, contoh `http_requests_total` atau `node_cpu_seconds_total`), **Gauge** (angka yang bisa naik dan turun, contoh `node_memory_MemAvailable_bytes` atau suhu CPU), **Histogram** (mengelompokkan nilai seperti latensi request ke dalam bucket untuk menghitung persentil p95/p99), dan **Summary**.',
					'A golden PromQL rule: **never graph raw Counter values directly**, because they grow monotonically since process startup. Wrap Counters with `rate(...[5m])` to calculate per-second velocity, and use `histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))` to compute accurate p95 latency across instances.'
				],
				table: {
					caption: 'Query PromQL Praktis untuk Dashboard Infrastruktur',
					headers: ['Metrik yang Dipantau', 'Query PromQL', 'Keterangan'],
					rows: [
						['Pemakaian CPU (%)', '100 - (avg by(instance)(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)', 'Persentase CPU aktif rata-rata 5 menit'],
						['RAM Terpakai (%)', '(1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)) * 100', 'Memakai MemAvailable yang akurat'],
						['Sisa Disk Root (%)', '(node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}) * 100', 'Alert jika di bawah 15%'],
						['Error Rate HTTP 5xx (%)', 'sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) * 100', 'Rasio error 5xx terhadap total traffic'],
						['Latensi p95 (detik)', 'histogram_quantile(0.95, sum by(le)(rate(http_request_duration_seconds_bucket[5m])))', '95% request selesai di bawah waktu ini']
					]
				}
			},
			{
				id: 'prometheus-compose-alert',
				title: '3. Konfigurasi prometheus.yml, Compose Stack & Alert Rules',
				paragraphs: [
					'Kamu dapat menjalankan seluruh stack monitoring (Prometheus, Node Exporter, cAdvisor, dan Grafana) dalam satu `compose.yml` sehingga mudah direplikasi di server mana pun.',
					'When defining **Alert Rules**, always include a `for: 5m` duration clause so brief 10-second CPU spikes do not trigger noisy notifications (alert fatigue / flapping). Connect Grafana to Prometheus as a datasource to visualize trends and route critical alerts to Slack, Discord, or Telegram.'
				],
				codeTitle: 'prometheus.yml & alert-rules.yml',
				code: `# prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - /etc/prometheus/alert-rules.yml

scrape_configs:
  - job_name: "prometheus"
    static_configs:
      - targets: ["localhost:9090"]

  - job_name: "node_exporter"
    static_configs:
      - targets: ["node-exporter:9100"]

  - job_name: "cadvisor"
    static_configs:
      - targets: ["cadvisor:8080"]

---
# alert-rules.yml
groups:
  - name: infra_alerts
    rules:
      - alert: InstanceDown
        expr: up == 0
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Target {{ $labels.instance }} tidak merespons"

      - alert: DiskSpaceLow
        expr: (node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}) * 100 < 15
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Sisa disk root pada {{ $labels.instance }} di bawah 15%"`
			}
		],
		lab: {
			title: 'Lab Praktik: Deploy Stack Prometheus + Node Exporter + Grafana',
			scenario:
				'Jalankan stack monitoring di atas Docker Compose agar metrik Linux host dan container langsung terkumpul dan bisa divisualisasikan di Grafana.',
			steps: [
				'Simpan konfigurasi `prometheus.yml` lalu jalankan stack `compose.yml` di bawah ini.',
				'Buka UI Prometheus (`http://localhost:9090/targets`) dan pastikan seluruh target berstatus `UP`.',
				'Buka Grafana (`http://localhost:3001`), tambahkan datasource Prometheus (`http://prometheus:9090`), lalu import dashboard komunitas ID `1860` (Node Exporter Full) atau jalankan query PromQL CPU & RAM.'
			],
			codeTitle: 'compose.monitoring.yml — Stack Observability Metrik',
			code: `services:
  prometheus:
    image: prom/prometheus:v2.55.1
    restart: unless-stopped
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - prom_data:/prometheus
    command:
      - "--config.file=/etc/prometheus/prometheus.yml"
      - "--storage.tsdb.retention.time=15d"
    ports:
      - "127.0.0.1:9090:9090"

  node-exporter:
    image: prom/node-exporter:v1.8.2
    restart: unless-stopped
    pid: host
    volumes:
      - /:/host:ro,rslave
    command:
      - "--path.rootfs=/host"

  cadvisor:
    image: gcr.io/cadvisor/cadvisor:v0.49.1
    restart: unless-stopped
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro

  grafana:
    image: grafana/grafana:11.3.0
    restart: unless-stopped
    volumes:
      - grafana_data:/var/lib/grafana
    ports:
      - "127.0.0.1:3001:3000"

volumes:
  prom_data:
  grafana_data:`,
			expectedOutput: `Target node_exporter: UP (last scrape 2s ago)
Target cadvisor: UP (last scrape 2s ago)`
		},
		quizzes: [
			{
				question:
					'Mengapa metrik `http_requests_total` (Counter) tidak bermakna jika diplot langsung tanpa fungsi `rate()` atau `increase()` di Grafana?',
				answer:
					'Counter terus bertambah secara kumulatif sejak proses menyala (dan reset ke 0 saat restart). Tanpa `rate(...[5m])`, grafik hanya berbentuk tangga naik dan tidak menunjukkan berapa request per detik (RPS) yang terjadi saat ini.'
			},
			{
				question:
					'When a backend container hangs or crashes and stops responding to `/metrics`, how does Prometheus detect the outage automatically?',
				answer:
					'Prometheus automatically generates a synthetic `up{job="..."}` time series for each scrape target. When a scrape fails or times out, `up` drops to `0`, triggering any `up == 0` alert rule.'
			},
			{
				question:
					'Mengapa untuk menghitung latensi p95 di seluruh instance server tidak boleh memakai `avg(p95_per_instance)`, melainkan harus mengagregasi bucket Histogram dengan `histogram_quantile(0.95, sum by (le) (rate(...)))`?',
				answer:
					'Secara matematis, rata-rata dari beberapa persentil tidak sama dengan persentil sebenarnya dari gabungan populasi data (error-prone saat beban tiap instance tidak merata). Histogram menyimpan distribusi bucket mentah yang dapat dijumlahkan lintas instance secara akurat sebelum dihitung persentilnya.'
			}
		],
		references: [
			{
				label: 'Prometheus Docs — Querying Basics & Exporters',
				url: 'https://prometheus.io/docs/prometheus/latest/querying/basics/'
			}
		]
	},
	{
		id: 'loki-logging',
		num: '14',
		track: 'Infrastructure & DevOps',
		category: 'Reliability & Observability',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		duration: '50 menit',
		title: 'Centralized Logging dengan Loki',
		goal: 'Mengumpulkan log seluruh server dan container secara terpusat dengan Grafana Loki & collector (Alloy/Promtail), menerapkan structured JSON logging, serta menganalisis log dengan LogQL.',
		objectives: [
			'Memahami arsitektur Grafana Loki yang mengindeks label (bukan full-text) sehingga jauh lebih ringan daripada stack full-text indexing.',
			'Merancang pipeline pengiriman log dari stdout Docker / journald -> collector (Grafana Alloy / Promtail) -> Loki -> Grafana.',
			'Menerapkan Structured JSON Logging dan mencegah masalah High Cardinality Labels pada Loki.',
			'Menulis query LogQL (stream selector, line filter, JSON parser, serta metric query rate()) dan mengorelasikan metrik dengan log.'
		],
		sections: [
			{
				id: 'arsitektur-loki',
				title: '1. Mengapa Centralized Logging & Arsitektur Grafana Loki',
				paragraphs: [
					'Ketika kamu mengelola beberapa server atau container yang sering di-recreate saat deploy, membaca log lewat `ssh` satu per satu sangat lambat dan log container yang terhapus akan ikut lenyap. Centralized Logging mengumpulkan seluruh log dari semua layanan ke satu tempat terpusat.',
					'Grafana Loki follows the philosophy *"Like Prometheus, but for logs"*. Instead of full-text indexing every word in every log message like Elasticsearch (which consumes heavy RAM and storage), Loki **only indexes stream labels** (such as `service="api"`, `env="prod"`, `host="vps-1"`) and stores compressed log chunks—keeping resource usage lean and integrating natively inside Grafana.'
				],
				diagramTitle: 'Alur Pengumpulan Log Terpusat dengan Loki',
				diagram: `[Container stdout / Nginx / journald]
         │
         ▼
[Agent Collector: Grafana Alloy / Promtail] ──(Tambahkan Label: env, service, host)
         │  HTTP POST /loki/api/v1/push
         ▼
[Grafana Loki :3100] ──► Simpan Index & Chunks (Filesystem / S3)
         │
         ▼
[Grafana Explore] ──► Filter LogQL & Korelasi dengan Grafik Prometheus`
			},
			{
				id: 'structured-logging-cardinality',
				title: '2. Structured JSON Logs & Aturan Anti High-Cardinality',
				paragraphs: [
					'Format log teks bebas yang berantakan sulit di-filter otomatis. Biasakan aplikasi menulis log ke `stdout` dalam format **JSON satu baris** yang memuat field standar: `timestamp`, `level`, `service`, `msg`, `status`, `latency_ms`, dan `trace_id` / `request_id`.',
					'The most important rule in Loki is maintaining **Low Cardinality Labels**: labels must come from a small, bounded set of static values (`env`, `service`, `host`, `job`). **Never** turn `user_id`, `request_id`, `ip_address`, or `timestamp` into Loki labels—keep those dynamic fields inside the JSON log body and filter them at query time.'
				],
				table: {
					caption: 'Penempatan Metadata di Loki: Label vs JSON Log Body',
					headers: ['Atribut', 'Simpan Sebagai', 'Alasan Teknis'],
					rows: [
						['env ("prod", "staging")', 'Loki Label', 'Kardinalitas rendah (2–4 nilai), ideal untuk indeks stream'],
						['service ("api", "nginx")', 'Loki Label', 'Jumlah service terbatas dan stabil'],
						['request_id / trace_id', 'JSON Log Body', 'Unik per request; jika jadi label akan merusak performa Loki'],
						['ip_address / user_id', 'JSON Log Body', 'Kardinalitas ribuan–jutaan; filter lewat `| json | user_id="..."`'],
						['status (500) / latency_ms', 'JSON Log Body', 'Mudah diparsing & diagregasi dengan `| json | status >= 500`']
					]
				}
			},
			{
				id: 'logql-dan-collector',
				title: '3. Konfigurasi Loki + Promtail/Alloy & Query LogQL',
				paragraphs: [
					'Di sisi collector (Promtail atau penerusnya Grafana Alloy), kamu bisa menggunakan `docker_sd_configs` untuk otomatis mendeteksi seluruh container Docker yang berjalan lewat `/var/run/docker.sock` dan melabelinya dengan nama container/service dari Compose.',
					'Once logs arrive in Loki, query them with **LogQL** inside *Grafana Explore*. A LogQL query starts with a **Stream Selector** (`{...}`), narrows lines with fast **Line Filters** (`|= "error"`, `!= "/health"`), parses structured fields (`| json` or `| logfmt`), and can even derive metrics via `rate(...)` for alerting.'
				],
				codeTitle: 'Contoh Query LogQL dari Dasar Hingga Metrik Alert',
				code: `# 1. Ambil semua log dari service api di environment prod
{service="api", env="prod"}

# 2. Saring cepat yang mengandung "error", tetapi abaikan noise healthcheck
{service="api", env="prod"} |= "error" != "/health"

# 3. Parse JSON body & cari request dengan HTTP >= 500 dan latensi > 1000ms
{service="api"} | json | status >= 500 | latency_ms > 1000

# 4. Ubah log error menjadi grafik rate per 5 menit (bisa dijadikan Alert!)
sum by (service) (rate({env="prod"} |= "error" [5m]))`
			}
		],
		lab: {
			title: 'Lab Praktik: Menjalankan Loki + Promtail untuk Log Docker Otomatis',
			scenario:
				'Jalankan Loki dan agen pengumpul log untuk menangkap seluruh output `stdout/stderr` container Docker secara terpusat dan tampilkan di Grafana.',
			steps: [
				'Simpan konfigurasi `promtail-config.yml` yang membaca Docker socket dan mengekstrak label `container` & `compose_service`.',
				'Jalankan Loki + Promtail menggunakan `compose.logging.yml` lalu hubungkan ke Grafana yang sudah berjalan.',
				'Tambahkan datasource **Loki** (`http://loki:3100`) di Grafana, buka **Explore**, lalu uji stream selector `{compose_service!=""}` dan filter `|= "error"`.'
			],
			codeTitle: 'promtail-config.yml & compose.logging.yml',
			code: `# promtail-config.yml
server:
  http_listen_port: 9080

positions:
  filename: /tmp/positions.yaml

clients:
  - url: http://loki:3100/loki/api/v1/push

scrape_configs:
  - job_name: docker
    docker_sd_configs:
      - host: unix:///var/run/docker.sock
        refresh_interval: 5s
    relabel_configs:
      - source_labels: ["__meta_docker_container_name"]
        regex: "/(.*)"
        target_label: "container"
      - source_labels: ["__meta_docker_container_label_com_docker_compose_service"]
        target_label: "compose_service"

---
# compose.logging.yml
services:
  loki:
    image: grafana/loki:3.3.2
    restart: unless-stopped
    command: -config.file=/etc/loki/local-config.yaml
    volumes:
      - loki_data:/loki
    ports:
      - "127.0.0.1:3100:3100"

  promtail:
    image: grafana/promtail:3.3.2
    restart: unless-stopped
    volumes:
      - ./promtail-config.yml:/etc/promtail/config.yml:ro
      - /var/run/docker.sock:/var/run/docker.sock:ro
    command: -config.file=/etc/promtail/config.yml

volumes:
  loki_data:`,
			expectedOutput: `level=info msg="Adding target" container="portal-api" compose_service="api"`
		},
		quizzes: [
			{
				question:
					'Tim menambahkan `request_id` dan `client_ip` sebagai label stream Loki agar "mudah dicari". Mengapa ini justru berbahaya di produksi?',
				answer:
					'Ini menyebabkan masalah **High Cardinality**: setiap kombinasi label unik membuat stream indeks baru di Loki. Jutaan `request_id` unik akan membuat memori & indeks Loki membengkak drastis dan query melambat. Simpan `request_id`/`client_ip` di dalam body JSON dan filter lewat `| json | request_id="..."`.'
			},
			{
				question:
					'In LogQL, why should you place a line filter like `|= "error"` BEFORE `| json`, as in `{service="api"} |= "error" | json | status >= 500`?',
				answer:
					'Line filters (`|=`) run a fast substring scan before Loki spends CPU parsing JSON on every log line. Filtering out irrelevant lines early makes queries dramatically faster.'
			},
			{
				question:
					'Grafik Prometheus menunjukkan lonjakan HTTP 500 pukul 14:10. Bagaimana cara tercepat menginvestigasi penyebabnya di Grafana tanpa SSH ke server?',
				answer:
					'Di Grafana, buka split-view atau klik *Explore* pada rentang waktu yang sama (14:09–14:12), pilih datasource Loki, lalu jalankan `{service="api"} | json | status >= 500` untuk melihat detail pesan error, stack trace, dan `trace_id` saat lonjakan terjadi.'
			}
		],
		references: [
			{
				label: 'Grafana Loki Docs — LogQL & Labels Best Practices',
				url: 'https://grafana.com/docs/loki/latest/get-started/labels/'
			}
		]
	}
];
