<script lang="ts">
	import TrackCoursePage from '$lib/components/growth/TrackCoursePage.svelte';
	import type { PageProps } from './$types';
	import { lessons } from './lessons';

	let { data }: PageProps = $props();

	const tracks = [
		{
			name: 'Infrastructure Fundamentals',
			shortLabel: 'Fundamentals',
			badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700'
		},
		{
			name: 'Infrastructure & DevOps',
			shortLabel: 'Infra & DevOps',
			badgeClass: 'border-purple-200 bg-purple-50 text-purple-700'
		}
	];

	const flowLines = [
		'1. Host & VM         : uptime, free -h, df -h/i, qm list, systemctl --failed',
		'2. Container & Proxy : docker compose ps, nginx -t, curl -I',
		'3. Network & Access  : ip route get, dig, ss -tulpn, ufw status, sshd -T',
		'4. Metrics (PromQL)  : up == 0, rate(5xx[5m]), p95 latency di Grafana',
		'5. Logs (LogQL)      : {service="api"} |= "error" | json | status >= 500'
	];
</script>

<TrackCoursePage
	pageTitle="IT Infrastructure | Growth"
	heroBadge="IT Infrastructure Roadmap"
	heroTitle="Growth — IT Infrastructure"
	heroDescription="Kurikulum lengkap dari fondasi hingga operasional produksi: Infrastructure Fundamentals (Linux, Permissions, TCP/IP, Subnetting, DNS/VLAN, SSH/VPN, Bash) dan Infrastructure & DevOps (Proxmox/Hyper-V, Docker, Nginx, GitHub Actions CI/CD, Backup/DR, Prometheus/Grafana, serta Loki)."
	storagePrefix="growth:it-infrastructure"
	username={data.user?.username}
	{lessons}
	{tracks}
	flowTitle="Production Operations & Troubleshooting Flow"
	flowSubtitle="Alur investigasi lengkap dari level host/jaringan hingga observability modern:"
	{flowLines}
	dodTitle="Target Penguasaan Infrastructure & DevOps"
	dodQuote={`"Infrastruktur yang matang bukan hanya soal server bisa hidup, melainkan bisa di-deploy otomatis lewat CI/CD, aman di balik firewall & reverse proxy, terpantau metrik serta log-nya secara terpusat, dan siap pulih cepat lewat backup yang teruji restore."`}
	dodHighlight="14 modul ini membentuk alur penuh dari Linux dasar sampai Observability & Disaster Recovery."
	accent="emerald"
/>
