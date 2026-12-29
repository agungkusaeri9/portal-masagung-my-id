<script lang="ts">
	import TrackCoursePage from '$lib/components/growth/TrackCoursePage.svelte';
	import type { PageProps } from './$types';
	import { devsecopsModules } from '../security/lessons';

	let { data }: PageProps = $props();

	const tracks = [
		{
			name: 'DevSecOps & Advanced Infrastructure',
			shortLabel: 'DevSecOps & Adv Infra',
			badgeClass: 'border-indigo-200 bg-indigo-50 text-indigo-700'
		}
	];

	const flowLines = [
		'1. IaC & Config      : Terraform remote state + trivy config, Ansible Idempotency & Vault',
		'2. Cloud Security    : Shared Responsibility, IAM Roles/OIDC, Private Subnets, S3 Block',
		'3. Container & CI    : Distroless/non-root/cap-drop, SAST (Semgrep) + SCA + DAST (ZAP)',
		'4. Secrets Hygiene   : Gitleaks pre-commit, SOPS / Vault Dynamic Secrets & rotation',
		'5. Detect & IR       : Centralized auth/audit logs -> NIST Containment -> Rebuild dari IaC'
	];
</script>

<TrackCoursePage
	pageTitle="DevSecOps & Advanced Infrastructure | Growth"
	heroBadge="DevSecOps & Advanced Infrastructure"
	heroTitle="Growth — DevSecOps & Advanced Infra"
	heroDescription="7 modul otomasi dan keamanan infrastruktur modern: Infrastructure as Code (Terraform), Configuration Management (Ansible), Cloud Fundamentals (AWS/Azure), Container Security, SAST/DAST & Dependency Scanning, Secrets Management, serta Security Monitoring & Incident Response."
	storagePrefix="growth:devsecops"
	username={data.user?.username}
	lessons={devsecopsModules}
	{tracks}
	flowTitle="DevSecOps Pipeline & Incident Response Flow"
	flowSubtitle="Urutan kontrol keamanan otomatis dari kode/IaC hingga deteksi & pemulihan insiden:"
	{flowLines}
	dodTitle="Target Penguasaan DevSecOps & Advanced Infra"
	dodQuote={`"Infrastruktur modern harus aman secara otomatis: didefinisikan lewat Terraform & Ansible, dipindai dengan SAST/SCA/DAST & Trivy sebelum rilis, bebas secret bocor di Git, dan siap dideteksi serta dibangun ulang cepat saat insiden."`}
	dodHighlight="Menyatukan Infrastructure Automation, Cloud Security, AppSec CI/CD, dan Incident Response."
	accent="emerald"
/>
