import type { LessonModule } from '../types';

export const networkingModules: LessonModule[] = [
	{
		id: 'layers',
		num: '03',
		track: 'Infrastructure Fundamentals',
		category: 'Networking',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		duration: '45 menit',
		title: 'TCP/IP dan OSI Model',
		goal: 'Memahami pemetaan 7 lapisan OSI ke 4 lapisan TCP/IP, proses enkapsulasi paket, perbedaan TCP vs UDP, konsep port, dan diagnosa konektivitas per layer.',
		objectives: [
			'Memetakan 7 layer OSI Model ke 4 layer TCP/IP Model beserta protokol dan perangkat di tiap lapisannya.',
			'Menjelaskan proses enkapsulasi paket dari data aplikasi hingga frame Ethernet dan bits di media fisik.',
			'Membedakan karakteristik TCP (3-way handshake, reliable) dengan UDP (connectionless, low overhead) serta mengenal port standar.',
			'Melakukan troubleshooting jaringan secara sistematis dari layer bawah ke atas (L2/ARP -> L3/ICMP -> L4/TCP -> L7/HTTP).'
		],
		sections: [
			{
				id: 'osi-vs-tcpip',
				title: '1. Pemetaan OSI Model (7 Layer) vs TCP/IP Model (4 Layer)',
				paragraphs: [
					'Model OSI (Open Systems Interconnection) adalah kerangka konseptual 7 lapisan untuk memahami bagaimana data berpindah antar komputer. Sementara itu, TCP/IP Model (4 lapisan) adalah arsitektur praktis yang benar-benar diimplementasikan di internet modern.',
					'Understanding these layers gives you a structured troubleshooting mental model. Instead of guessing why a web app is unreachable, an engineer checks layer by layer: physical/link status (L1/L2), IP routing (L3), TCP port reachability (L4), and TLS/HTTP behavior (L7).'
				],
				table: {
					caption: 'Pemetaan Lapisan OSI vs TCP/IP, PDU, dan Protokol',
					headers: ['OSI Layer', 'TCP/IP Layer', 'Unit Data (PDU)', 'Contoh Protokol / Konsep', 'Tools Diagnosa'],
					rows: [
						['7. Application\n6. Presentation\n5. Session', '4. Application', 'Data / Payload', 'HTTP/HTTPS, DNS, SSH, SMTP, TLS', 'curl, dig, openssl s_client'],
						['4. Transport', '3. Transport', 'Segment (TCP) / Datagram (UDP)', 'TCP, UDP, Port (22, 80, 443)', 'ss -tulpn, nc -zv, tcpdump'],
						['3. Network', '2. Internet', 'Packet', 'IPv4, IPv6, ICMP, Routing', 'ip addr, ip route, ping, mtr'],
						['2. Data Link\n1. Physical', '1. Network Access', 'Frame / Bits', 'Ethernet, Wi-Fi (802.11), MAC, ARP, VLAN', 'ip link, ip neigh (ARP), ethtool']
					]
				}
			},
			{
				id: 'enkapsulasi',
				title: '2. Alur Enkapsulasi Paket & Perjalanan Permintaan Web',
				paragraphs: [
					'Saat browser mengirim permintaan HTTP GET, data tersebut dibungkus (enkapsulasi) header demi header saat turun dari layer atas ke bawah. Di sisi penerima, header tersebut dibuka satu per satu (dekapsulasi) dari layer bawah ke atas.',
					'Within the same local subnet (LAN), delivery relies on Layer 2 MAC addresses resolved via ARP (Address Resolution Protocol). When the destination lives outside the local subnet, the Layer 2 frame is addressed to the Default Gateway MAC address, while the Layer 3 IP header keeps pointing to the final destination server.'
				],
				diagramTitle: 'Enkapsulasi Data dari Aplikasi ke Media Fisik',
				diagram: `[ Application ]  HTTP Payload (GET /api/health)
       │         + Header TLS (enkripsi)
       ▼
[ Transport   ]  [ TCP Header: SrcPort 51234 -> DstPort 443 | Payload ]  (Segment)
       │
       ▼
[ Internet    ]  [ IP Header: SrcIP 10.20.0.8 -> DstIP 203.0.113.5 | Segment ]  (Packet)
       │
       ▼
[ Net Access  ]  [ Eth Header: SrcMAC -> GatewayMAC | Packet | FCS ]  (Frame -> Bits)`
			},
			{
				id: 'tcp-vs-udp-ports',
				title: '3. Layer 4 Transport: TCP vs UDP & Well-Known Ports',
				paragraphs: [
					'Lapisan Transport menggunakan nomor Port (0–65535) agar satu IP server bisa menjalankan banyak layanan sekaligus. Port 0–1023 adalah *well-known ports*, 1024–49151 *registered ports*, dan 49152–65535 *ephemeral ports* (port sementara di sisi client).',
					'TCP is connection-oriented: before exchanging payload data, client and server perform a 3-Way Handshake (`SYN` -> `SYN-ACK` -> `ACK`), guarantee packet ordering, and retransmit lost segments. UDP is connectionless: it sends datagrams immediately without a handshake, giving low overhead for DNS lookups, streaming, HTTP/3 (QUIC), and WireGuard VPN.'
				],
				diagramTitle: 'TCP 3-Way Handshake',
				diagram: `Client                                  Server (Port 443)
  │ ─────────── SYN (seq=x) ───────────► │
  │ ◄──── SYN-ACK (seq=y, ack=x+1) ───── │
  │ ────────── ACK (ack=y+1) ──────────► │
  │ ══════ Koneksi ESTABLISHED ═════════ │`,
				table: {
					caption: 'Port Standar yang Wajib Dihafal Engineer Infrastruktur',
					headers: ['Port', 'Protokol', 'Layanan', 'Catatan Operasional'],
					rows: [
						['22', 'TCP', 'SSH / SFTP', 'Akses terminal aman ke server Linux'],
						['53', 'UDP / TCP', 'DNS', 'UDP untuk query biasa; TCP untuk zone transfer/payload besar'],
						['80 / 443', 'TCP (443+UDP QUIC)', 'HTTP / HTTPS', 'Traffic web; 443 wajib memakai TLS'],
						['3306 / 5432', 'TCP', 'MySQL / PostgreSQL', 'Jangan dibuka ke publik (0.0.0.0/0); batasi ke private subnet'],
						['6379', 'TCP', 'Redis', 'In-memory cache/queue; wajib password & bind private']
					]
				}
			},
			{
				id: 'diagnosa-per-layer',
				title: '4. Metodologi Diagnosa Koneksi per Layer',
				paragraphs: [
					'Kesalahan umum saat server tidak bisa diakses adalah menganggap "ping berhasil berarti server sehat". Padahal `ping` menggunakan protokol ICMP di Layer 3—ia hanya membuktikan IP tujuan hidup dan dapat dirutekan, tidak membuktikan proses web di port 443 berjalan atau tidak diblokir firewall.',
					'Make it a habit to verify connectivity step by step from Layer 2 up to Layer 7 using built-in Linux networking commands.'
				],
				codeTitle: 'Checklist Diagnosa Per Layer di Linux',
				code: `# Layer 1 & 2: Cek status interface & tabel ARP (tetangga LAN)
ip -br link show
ip neigh show

# Layer 3: Cek IP lokal, gateway, konektivitas ICMP & hop routing
ip -br addr show
ping -c 3 1.1.1.1
traceroute -n example.com   # atau: mtr -rw example.com

# Layer 4: Cek port yang sedang LISTEN di server ini & tes port tujuan
ss -tulpn
nc -zv 203.0.113.5 443

# Layer 7: Cek resolusi DNS, TLS handshake & response HTTP lengkap
curl -Iv https://example.com`
			}
		],
		lab: {
			title: 'Lab Praktik: Menelusuri & Memverifikasi Layanan per Layer',
			scenario:
				'Sebuah aplikasi web berjalan di server lokal atau remote. Kamu perlu memastikan layer network, port TCP, hingga respons HTTP/TLS berjalan dengan baik.',
			steps: [
				'Periksa interface jaringan aktif dan tabel ARP lokal.',
				'Cek seluruh port TCP/UDP yang sedang berstatus LISTEN pada mesin.',
				'Uji konektivitas TCP ke port 443 suatu domain menggunakan nc -zv.',
				'Inspeksi fase DNS, koneksi TCP, negosiasi TLS, dan header HTTP dengan curl -Iv.'
			],
			codeTitle: 'Perintah Diagnosa Lengkap',
			code: `ip -br addr show
ss -tulnp
nc -zv example.com 443
curl -Iv --max-time 5 https://example.com 2>&1 | head -n 30`,
			expectedOutput: `Connection to example.com (93.184.215.14) 443 port [tcp/https] succeeded!
* Connected to example.com ... port 443
* TLSv1.3 (OUT), TLS handshake, Client hello ...
< HTTP/2 200`
		},
		quizzes: [
			{
				question:
					'Server merespons `ping` dengan normal (0% packet loss), tetapi `curl https://server-app` mengalami Connection Refused. Layer mana yang bermasalah?',
				answer:
					'Layer 3 (Internet/IP) berjalan normal karena ICMP ping dibalas. Error "Connection Refused" pada port 443 terjadi di Layer 4/7: proses web server tidak sedang LISTEN di port 443, atau firewall mengirimkan paket TCP RST.'
			},
			{
				question:
					'What is the difference between "Connection Refused" and "Connection Timed Out" when running `nc -zv <ip> 443`?',
				answer:
					'"Connection Refused" means the packet reached the destination host and the host actively replied with a TCP RST (usually because the service is down or a firewall rule uses REJECT). "Connection Timed Out" means packets were silently dropped along the path or by a firewall using DROP.'
			},
			{
				question:
					'Ketika laptop mengirim paket ke server di internet (beda subnet), MAC Address tujuan pada frame Ethernet (Layer 2) diisi MAC siapa?',
				answer:
					'Diisi MAC Address milik Default Gateway (router lokal), bukan MAC server tujuan di internet. Header Layer 2 selalu bersifat hop-by-hop (berubah di setiap router), sedangkan IP tujuan di header Layer 3 tetap IP server akhir.'
			}
		]
	},
	{
		id: 'routing',
		num: '04',
		track: 'Infrastructure Fundamentals',
		category: 'Networking',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		duration: '55 menit',
		title: 'IP Address, Subnetting dan Routing',
		goal: 'Menguasai anatomi IPv4, rentang IP Private vs Public, perhitungan CIDR subnetting (/24–/32), serta logika tabel routing dan Longest Prefix Match.',
		objectives: [
			'Membedakan Network ID, Host ID, IP Private (RFC 1918), Loopback, dan CGNAT.',
			'Menghitung subnet mask, ukuran blok, Network Address, rentang Host usable, dan Broadcast Address dari notasi CIDR.',
			'Membagi satu jaringan /24 menjadi beberapa subnet lebih kecil sesuai kebutuhan kapasitas host (VLSM dasar).',
			'Membaca tabel routing Linux (ip route) dan menentukan rute berdasarkan aturan Longest Prefix Match.'
		],
		sections: [
			{
				id: 'ipv4-private-public',
				title: '1. Anatomi IPv4, Biner & Rentang IP Khusus',
				paragraphs: [
					'Alamat IPv4 tersusun dari 32 bit yang dibagi menjadi 4 oktet (masing-masing 8 bit, bernilai 0–255). Setiap alamat IPv4 selalu berpasangan dengan Subnet Mask (atau notasi CIDR seperti `/24`) untuk memisahkan mana bagian Network ID dan mana bagian Host ID.',
					'Public IP addresses are globally routable on the internet, whereas Private IP addresses (RFC 1918) are reserved for internal networks (offices, home LANs, cloud VPCs) and cannot be routed directly over the public internet without NAT.'
				],
				table: {
					caption: 'Blok IP Khusus yang Wajib Dikenali',
					headers: ['Rentang CIDR', 'Rentang Alamat', 'Kategori & Penggunaan Umum'],
					rows: [
						['10.0.0.0/8', '10.0.0.0 – 10.255.255.255', 'Private Class A — jaringan enterprise, VPC cloud, Kubernetes'],
						['172.16.0.0/12', '172.16.0.0 – 172.31.255.255', 'Private Class B — Docker bridge default (172.17.0.0/16), jaringan internal'],
						['192.168.0.0/16', '192.168.0.0 – 192.168.255.255', 'Private Class C — router rumah, Wi-Fi kantor, lab kecil'],
						['100.64.0.0/10', '100.64.0.0 – 100.127.255.255', 'CGNAT (RFC 6598) — ISP Carrier-Grade NAT & jaringan mesh Tailscale'],
						['127.0.0.0/8', '127.0.0.1 (localhost)', 'Loopback — komunikasi internal di dalam mesin yang sama']
					]
				}
			},
			{
				id: 'cidr-subnetting',
				title: '2. Cara Cepat Menghitung Subnetting CIDR',
				paragraphs: [
					'Notasi `/N` (*prefix length*) menyatakan berapa bit dari kiri yang menjadi Network ID. Sisa bitnya (`h = 32 - N`) adalah Host ID. Total alamat dalam satu blok adalah `2^h`. Karena alamat paling pertama adalah Network Address dan alamat paling terakhir adalah Broadcast Address, jumlah alamat yang bisa dipasang ke perangkat (*usable hosts*) adalah `(2^h) - 2`.',
					'A quick mental shortcut for prefixes `/24` through `/32` is to compute the block size `2^(32 - N)` and list multiples from 0 in the fourth octet. For `192.168.10.70/26`, `h = 32 - 26 = 6`, so the block size is `2^6 = 64` (blocks `0`, `64`, `128`, `192`). Since `.70` falls between `64` and `127`, it belongs to `192.168.10.64/26`.'
				],
				table: {
					caption: 'Cheatsheet Subnetting IPv4 (/24 sampai /32)',
					headers: ['CIDR', 'Subnet Mask', 'Total IP', 'Usable Host', 'Kelipatan Blok (Oktet 4)', 'Kegunaan Umum'],
					rows: [
						['/24', '255.255.255.0', '256', '254', '1 subnet penuh (0–255)', 'LAN standar, 1 VLAN kantor'],
						['/25', '255.255.255.128', '128', '126', '0, 128', 'Membagi /24 menjadi 2 segmen'],
						['/26', '255.255.255.192', '64', '62', '0, 64, 128, 192', 'Subnet server cluster / lantai gedung'],
						['/27', '255.255.255.224', '32', '30', '0, 32, 64, 96, 128, ...', 'Segmen DMZ atau subnet kecil'],
						['/28', '255.255.255.240', '16', '14', '0, 16, 32, 48, ...', 'Subnet DB / manajemen kecil'],
						['/30', '255.255.255.252', '4', '2', '0, 4, 8, 12, ...', 'Link Point-to-Point antar 2 router'],
						['/32', '255.255.255.255', '1', '1 (Host)', 'Tunggal', 'Host route spesifik, aturan firewall 1 IP']
					]
				},
				diagramTitle: 'Bedah Contoh Kasus: 192.168.10.70/26',
				diagram: `Prefix /26 -> Subnet Mask: 255.255.255.192  |  Ukuran Blok: 64
Blok dalam /24: [0..63]  [64..127]  [128..191]  [192..255]
                           ▲ .70 ada di blok ini

• Network Address  : 192.168.10.64   (tidak bisa dipakai host)
• First Usable IP  : 192.168.10.65   (biasanya dipakai gateway)
• Last Usable IP   : 192.168.10.126
• Broadcast Address: 192.168.10.127  (kirim ke seluruh host subnet ini)
• Total Usable     : 64 - 2 = 62 host`
			},
			{
				id: 'routing-logic',
				title: '3. Logika Routing, Default Gateway & Longest Prefix Match',
				paragraphs: [
					'Setiap komputer maupun router memiliki Routing Table. Ketika mengirim paket ke IP tujuan X, sistem memeriksa: apakah IP tujuan berada dalam subnet yang sama (*on-link*)? Jika ya, kirim langsung lewat ARP di interface lokal. Jika tidak, kirimkan paket ke Default Gateway (rute `0.0.0.0/0`).',
					'When multiple entries in a routing table match the same destination IP, the kernel or router always selects the route with the longest prefix (most specific match). For example, to reach `10.20.0.5`, a `/32` host route beats `/24`, which in turn beats the `0.0.0.0/0` default route.'
				],
				codeTitle: 'Membaca & Menguji Tabel Routing di Linux',
				code: `# Lihat semua alamat IP & interface
ip -br addr

# Lihat tabel routing utama
ip route show

# Simulasikan rute mana yang dipilih kernel untuk mencapai IP tertentu
ip route get 192.168.10.130
ip route get 8.8.8.8

# Contoh menambahkan & menghapus static route sementara
sudo ip route add 10.50.0.0/24 via 192.168.10.65 dev eth0
sudo ip route del 10.50.0.0/24`,
				callout: {
					tone: 'info',
					title: 'Symmetric Routing itu Penting',
					text: 'Agar koneksi berhasil, rute pergi saja tidak cukup—server tujuan juga harus memiliki rute balik menuju IP pengirim. Pada kasus VPN atau multi-NIC server, asymmetric routing sering menyebabkan paket balasan terbuang oleh stateful firewall.'
				}
			}
		],
		lab: {
			title: 'Lab Praktik: Analisis Subnetting & Simulasi Routing Linux',
			scenario:
				'Sebuah host memiliki IP 192.168.10.70/26 dengan default gateway 192.168.10.65. Kamu diminta menentukan tujuan paket lokal vs gateway serta memverifikasi tabel rute di sistemmu.',
			steps: [
				'Tentukan apakah 192.168.10.90 dan 192.168.10.130 berada di subnet yang sama dengan 192.168.10.70/26.',
				'Jalankan perintah ip route show dan ip route get 1.1.1.1 di Linux untuk melihat interface sumber dan gateway aktif.',
				'Gunakan python3 modul ipaddress (jika tersedia) untuk memverifikasi perhitungan subnet CIDR.'
			],
			codeTitle: 'Inspeksi Rute & Kalkulator Subnet via CLI',
			code: `ip route show
ip route get 1.1.1.1

# Verifikasi cepat subnet 192.168.10.70/26 dengan Python ipaddress
python3 -c "import ipaddress; n=ipaddress.ip_network('192.168.10.70/26', strict=False); print('Network:', n.network_address, 'Broadcast:', n.broadcast_address, 'Hosts:', n.num_addresses-2, 'Mask:', n.netmask)"`,
			expectedOutput: `default via 192.168.1.1 dev eth0 proto dhcp ...
Network: 192.168.10.64 Broadcast: 192.168.10.127 Hosts: 62 Mask: 255.255.255.192`
		},
		quizzes: [
			{
				question:
					'Sebuah host berada pada subnet `192.168.10.70/26` dengan gateway `.65`. Ketika mengirim paket ke `192.168.10.90` dan `192.168.10.130`, paket mana yang melewati gateway?',
				answer:
					'Paket ke `.90` dikirim langsung di LAN karena masih dalam blok `.64–.127`. Paket ke `.130` dikirim melewati gateway `.65` karena `.130` berada di blok subnet berikutnya (`.128/26`).'
			},
			{
				question:
					'You need to split `10.10.1.0/24` into 4 equal subnets where each subnet supports at least 50 devices. Which CIDR prefix should you choose?',
				answer:
					'Use `/26` (64 total IPs, 62 usable hosts per subnet). A `/26` divides a `/24` into 4 subnets (`0/26`, `64/26`, `128/26`, `192/26`), each easily accommodating 50 devices.'
			},
			{
				question:
					'Jika tabel routing punya entri `10.0.0.0/8 via 10.0.0.1`, `10.20.0.0/16 via 10.0.0.2`, dan `0.0.0.0/0 via 192.168.1.1`, gateway mana yang dipilih untuk tujuan `10.20.5.12`?',
				answer:
					'Gateway `10.0.0.2`, karena rute `10.20.0.0/16` memiliki prefix terpanjang (/16 lebih spesifik daripada /8 dan /0) sesuai aturan Longest Prefix Match.'
			}
		]
	},
	{
		id: 'network-services',
		num: '05',
		track: 'Infrastructure Fundamentals',
		category: 'Networking',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		duration: '50 menit',
		title: 'DNS, DHCP, NAT dan VLAN',
		goal: 'Memahami cara kerja layanan inti jaringan modern: alokasi IP otomatis (DHCP), resolusi nama (DNS), translasi alamat (NAT/PAT), dan segmentasi jaringan Layer 2 (VLAN).',
		objectives: [
			'Menjelaskan alur 4 langkah DHCP (DORA) dan parameter jaringan yang diberikan ke client.',
			'Mengerti proses resolusi DNS rekursif serta fungsi record A, AAAA, CNAME, MX, TXT, NS, dan PTR.',
			'Membedakan SNAT/PAT (Masquerade) untuk akses keluar internet dengan DNAT (Port Forwarding) untuk mengekspos layanan internal.',
			'Memahami konsep VLAN IEEE 802.1Q, perbedaan Access Port vs Trunk Port, serta kebutuhan Inter-VLAN Routing.'
		],
		sections: [
			{
				id: 'dhcp-dora',
				title: '1. DHCP (Dynamic Host Configuration Protocol)',
				paragraphs: [
					'DHCP mengotomatiskan pemberian konfigurasi jaringan agar perangkat tidak perlu diisi IP manual satu per satu. Selain IP Address dan Subnet Mask, DHCP biasanya membagikan Default Gateway, alamat DNS Server, serta *Lease Time* (masa berlaku pinjaman IP).',
					'DHCP operates over UDP ports 67 (server) and 68 (client) using a 4-step handshake known as DORA (Discover, Offer, Request, Acknowledge). For servers or printers that require a predictable IP, administrators configure DHCP Reservations bound to a MAC address or assign static IPs outside the DHCP pool.'
				],
				diagramTitle: 'Siklus 4 Langkah DHCP (DORA)',
				diagram: `Client (Belum punya IP)                           DHCP Server
  │ ── 1. DHCP DISCOVER (Broadcast 255.255.255.255) ────► │
  │ ◄─ 2. DHCP OFFER    (Tawarkan IP 10.20.0.8 + Lease) ─ │
  │ ── 3. DHCP REQUEST  (Broadcast: "Saya pilih IP ini")► │
  │ ◄─ 4. DHCP ACK      (Konfirmasi + Gateway + DNS) ──── │`
			},
			{
				id: 'dns-resolution',
				title: '2. DNS (Domain Name System) & Jenis Record',
				paragraphs: [
					'DNS menerjemahkan nama domain yang mudah diingat manusia (seperti `api.masagung.my.id`) menjadi alamat IP. Sebelum bertanya ke server DNS luar, OS memeriksa cache lokal dan file `/etc/hosts` terlebih dahulu.',
					'If the answer is not cached locally, the OS stub resolver queries a Recursive Resolver (such as `1.1.1.1` or `8.8.8.8`), which walks the hierarchy from Root servers (`.`) to TLD servers (`.id` / `.com`) and finally the Authoritative Nameserver. Every DNS record includes a TTL (Time To Live) controlling how long resolvers may cache the response.'
				],
				table: {
					caption: 'DNS Record Utama yang Sering Dikelola',
					headers: ['Record', 'Fungsi', 'Contoh Nilai'],
					rows: [
						['A', 'Memetakan domain/subdomain ke IPv4', 'portal.example -> 203.0.113.5'],
						['AAAA', 'Memetakan domain ke IPv6', 'portal.example -> 2001:db8::5'],
						['CNAME', 'Alias satu nama domain ke nama domain lain', 'www.example -> portal.example'],
						['MX', 'Menunjuk mail server penerima email domain', '10 mail.example'],
						['TXT', 'Teks bebas untuk verifikasi domain, SPF, DKIM, DMARC', '"v=spf1 include:_spf.google.com ~all"'],
						['NS / PTR', 'NS menunjuk authoritative DNS; PTR memetakan IP -> nama (Reverse DNS)', '5.113.0.203.in-addr.arpa -> srv1.example']
					]
				},
				codeTitle: 'Diagnosa DNS dengan dig, resolvectl & /etc/hosts',
				code: `# Query A record langsung ke resolver 1.1.1.1 (jawaban singkat)
dig @1.1.1.1 +short masagung.my.id A

# Telusuri jalur resolusi dari Root -> TLD -> Authoritative
dig +trace masagung.my.id

# Cek DNS resolver yang aktif dipakai systemd-resolved di Ubuntu
resolvectl status
cat /etc/hosts`
			},
			{
				id: 'nat-pat',
				title: '3. NAT (Network Address Translation): SNAT, PAT & DNAT',
				paragraphs: [
					'Karena IPv4 publik terbatas, jaringan internal memakai IP Private (misal `10.20.0.0/24`). Agar perangkat internal bisa mengakses internet, router melakukan **SNAT (Source NAT)** atau *Masquerade*: mengubah IP sumber privat di paket menjadi IP publik router saat keluar, dan menyimpannya di tabel state NAT untuk mengembalikan balasan ke host yang benar.',
					'The most common form of SNAT is PAT (Port Address Translation, or NAT Overload), allowing hundreds of office devices to share a single public IP by tracking unique source ports. Conversely, DNAT (Destination NAT / Port Forwarding) translates incoming traffic on a public router IP and port (e.g., `:443`) to an internal server behind the router (`10.20.0.50:443`).'
				]
			},
			{
				id: 'vlan-8021q',
				title: '4. VLAN (IEEE 802.1Q): Segmentasi Layer 2',
				paragraphs: [
					'Tanpa VLAN, seluruh port pada sebuah switch berada dalam satu Broadcast Domain yang sama—artinya traffic Wi-Fi tamu, CCTV, laptop staf, dan server keuangan saling bercampur secara Layer 2. VLAN memisahkan satu switch fisik menjadi beberapa jaringan logis terisolasi.',
					'Switch ports operate in two main modes: Access Ports (connected to end devices, carrying a single untagged VLAN) and Trunk Ports (connecting switches or a switch to a router, carrying multiple VLANs tagged with 4-byte IEEE 802.1Q headers). Because each VLAN maps to a distinct subnet, traffic between VLANs must pass through a router or Layer 3 switch (Inter-VLAN Routing), where firewall policies are enforced.'
				],
				diagramTitle: 'Arsitektur End-to-End: VLAN + DHCP + DNS + Routing + NAT',
				diagram: `[Laptop Staf] ──Access VLAN 20──► [Switch] ══Trunk (VLAN 10,20)══► [Router/Firewall] ──NAT──► [Internet]
   IP via DHCP: 10.20.0.8/24                                            │
   Gateway    : 10.20.0.1                                       Inter-VLAN Policy
   DNS        : 10.10.0.2                                               ▼
                                                            [VLAN 10: Server 10.10.0.0/24]`
			}
		],
		lab: {
			title: 'Lab Praktik: Menguji DNS Resolution & Memetakan Alur Jaringan Kantor',
			scenario:
				'Seorang rekan mengeluh: ia mendapat IP dari Wi-Fi kantor dan bisa `ping 10.10.0.5` (server internal), tetapi tidak bisa membuka `http://portal.internal`.',
			steps: [
				'Periksa konfigurasi IP, gateway, dan DNS resolver yang aktif di sistemmu.',
				'Uji resolusi DNS menggunakan dig terhadap domain publik dan lihat bagian ANSWER SECTION serta SERVER yang menjawab.',
				'Bandingkan hasil query ke resolver default OS vs resolver publik (1.1.1.1) untuk mengisolasi masalah DNS lokal.'
			],
			codeTitle: 'Perintah Pengecekan DHCP/DNS Client',
			code: `# Cek IP & DNS aktif
ip -br addr
cat /etc/resolv.conf

# Bandingkan query ke DNS default vs 1.1.1.1
dig example.com +noall +answer +stats
dig @1.1.1.1 example.com +short`,
			expectedOutput: `example.com.   300   IN   A   93.184.215.14
;; Query time: 18 msec
;; SERVER: 1.1.1.1#53(1.1.1.1)`
		},
		quizzes: [
			{
				question:
					'Laptop mendapat IP `10.20.0.8/24` dari DHCP dan bisa mengakses server `203.0.113.5` lewat IP, tetapi gagal membuka `portal.example` ("Could not resolve host"). Apa yang harus diperiksa lebih dulu?',
				answer:
					'Periksa alamat DNS resolver yang diterima dari DHCP (`cat /etc/resolv.conf` atau `resolvectl status`) dan uji resolusi dengan `dig portal.example`. Masalah berada pada DNS resolver atau record DNS, bukan pada konektivitas IP/routing.'
			},
			{
				question:
					'Why must a switch port connected to a router handling VLANs 10, 20, and 30 be configured as a Trunk Port instead of an Access Port?',
				answer:
					'An Access Port carries only a single untagged VLAN. A Trunk Port uses IEEE 802.1Q tagging to label each frame with its VLAN ID so the router can separate traffic across VLANs 10, 20, and 30 over one physical link.'
			},
			{
				question:
					'Apa perbedaan utama fungsi SNAT/PAT dan DNAT pada router gateway?',
				answer:
					'SNAT/PAT mengubah IP sumber paket privat menjadi IP publik agar klien di jaringan internal bisa keluar ke internet. DNAT (Port Forwarding) mengubah IP tujuan dari IP publik router ke IP server internal agar layanan internal bisa diakses dari internet.'
			}
		]
	}
];
