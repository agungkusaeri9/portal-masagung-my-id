<script lang="ts">
	import TrackCoursePage from '$lib/components/growth/TrackCoursePage.svelte';
	import type { PageProps } from './$types';
	import { securityFundamentalsModules } from './lessons';

	let { data }: PageProps = $props();

	const tracks = [
		{
			name: 'Security Fundamentals',
			shortLabel: 'Security Fundamentals',
			badgeClass: 'border-rose-200 bg-rose-50 text-rose-700'
		}
	];

	const flowLines = [
		'1. Risk & Core       : CIA Triad, Threat vs Vulnerability vs Risk, Least Privilege',
		'2. App & Auth        : OWASP Top 10 checks, Argon2id, HttpOnly/OIDC, RBAC/ABAC',
		'3. OS & Network      : CIS Hardening, sysctl, AppArmor, DMZ + Egress filter, TLS 1.3',
		'4. Lab Testing       : Nmap (-sV -sC), Wireshark/tshark filters, Burp Suite Repeater',
		'5. Vuln Management   : CVE/CVSS + KEV triage (Trivy/npm audit) -> Patch -> Rescan'
	];
</script>

<TrackCoursePage
	pageTitle="Security Fundamentals | Growth"
	heroBadge="Security Fundamentals"
	heroTitle="Growth — Security Fundamentals"
	heroDescription="7 modul fundamental keamanan sistem dan aplikasi: CIA Triad & prinsip pertahanan berlapis, OWASP Top 10, Authentication & Authorization, Linux & Windows Hardening, Network Security, Lab Wireshark/Nmap/Burp Suite, serta Vulnerability Assessment."
	storagePrefix="growth:security-fundamentals"
	username={data.user?.username}
	lessons={securityFundamentalsModules}
	{tracks}
	flowTitle="Security Fundamentals Operational Checklist"
	flowSubtitle="Urutan penerapan fondasi keamanan dari desain risiko hingga audit kerentanan:"
	{flowLines}
	dodTitle="Target Penguasaan Security Fundamentals"
	dodQuote={`"Keamanan dimulai dari memahami risiko (CIA & Threat/Risk), menutup celah klasik OWASP & Auth, memperkecil attack surface OS/jaringan, hingga mampu memverifikasi celah sendiri di lab menggunakan Nmap, Wireshark, dan Burp Suite."`}
	dodHighlight="Fondasi wajib sebelum melangkah ke DevSecOps, Cloud Security & Incident Response."
	accent="rose"
/>
