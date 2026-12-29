import type { SecurityModule } from '../types';

export const devsecopsModules: SecurityModule[] = [
	{
		id: 'iac-terraform',
		num: '01',
		track: 'DevSecOps & Advanced Infrastructure',
		category: 'IaC & Automation',
		categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		duration: '55 menit',
		title: 'Infrastructure as Code (Terraform)',
		goal: 'Mengelola infrastruktur secara deklaratif dan dapat diaudit menggunakan Terraform, memahami manajemen remote state yang aman, serta memindai celah keamanan IaC.',
		objectives: [
			'Memahami pendekatan deklaratif Terraform dan siklus kerja inti: init -> validate -> plan -> apply -> destroy.',
			'Menulis konfigurasi HCL dasar (provider, resource, variable, output, locals) secara modular dan bebas hardcode.',
			'Mengamankan Terraform State (remote backend terenkripsi + state locking) agar kredensial di state tidak bocor ke Git.',
			'Menjalankan policy & security scanning pada kode Terraform (trivy config / checkov / tfsec) sebelum apply.'
		],
		sections: [
			{
				id: 'terraform-workflow-hcl',
				title: '1. Konsep IaC Deklaratif & Workflow Inti Terraform',
				paragraphs: [
					'**Infrastructure as Code (IaC)** menggantikan konfigurasi manual klik-klik di dashboard cloud (*ClickOps*) dengan kode yang dapat di-review lewat Pull Request, di-version di Git, dan direplikasi antar environment (`staging` vs `prod`). Terraform bersifat **deklaratif**: kamu mendefinisikan kondisi akhir infrastruktur yang diinginkan di file `.tf`, lalu Terraform menghitung perubahan apa yang perlu dilakukan.',
					'Every Terraform change follows a predictable workflow: `terraform init` downloads providers and initializes the backend, `terraform plan` previews the exact resources to create, update, or destroy without touching live infrastructure, and `terraform apply` executes that reviewed plan.'
				],
				codeTitle: 'Contoh Struktur HCL Terraform Aman (main.tf)',
				code: `terraform {
  required_version = ">= 1.9.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.70"
    }
  }
  backend "s3" {
    bucket         = "org-tf-state-prod"
    key            = "app/terraform.tfstate"
    region         = "ap-southeast-1"
    encrypt        = true
    dynamodb_table = "terraform-state-locks"
  }
}

resource "aws_s3_bucket" "app_assets" {
  bucket = "portal-assets-prod-unique"
}

resource "aws_s3_bucket_public_access_block" "app_assets" {
  bucket                  = aws_s3_bucket.app_assets.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}`
			},
			{
				id: 'state-security-scanning',
				title: '2. Keamanan State File & IaC Security Scanning',
				paragraphs: [
					'File `terraform.tfstate` mencatat seluruh metadata infrastruktur termasuk nilai sensitif (password RDS awal, private key, atau token) dalam teks biasa! **Jangan pernah** meng-commit `terraform.tfstate` atau `.tfvars` rahasia ke Git. Simpan state di Remote Backend yang terenkripsi (seperti S3 + SSE-KMS + State Locking DynamoDB) dengan akses IAM yang dibatasi ketat.',
					'Before running `terraform apply` in CI/CD, scan your `.tf` files automatically with **Trivy (`trivy config`)** or **Checkov** to catch dangerous misconfigurations early—such as open `0.0.0.0/0` SSH security groups, unencrypted EBS volumes, or public S3 buckets.'
				],
				callout: {
					tone: 'warning',
					title: 'Waspada Terraform State & Drift',
					text: 'Mengubah resource secara manual di console cloud menyebabkan Configuration Drift. Selalu lakukan perubahan melalui Git PR + terraform plan, dan pastikan *.tfstate* serta *.tfvars masuk ke .gitignore.'
				}
			}
		],
		lab: {
			title: 'Lab Praktik: Validasi HCL, Format & Security Scan IaC',
			scenario:
				'Kamu menulis konfigurasi Terraform baru di repository. Sebelum mengajukan PR atau melakukan apply, pastikan format rapi, valid secara sintaks, dan lolos pemindaian keamanan statis.',
			steps: [
				'Jalankan `terraform fmt -check` dan `terraform validate` untuk memeriksa standar kode HCL.',
				'Jalankan `terraform plan -out=tfplan` untuk meninjau setiap resource yang akan dibuat/diubah/dihapus (waspada tanda `-/+` destroy-and-recreate!).',
				'Pindai direktori Terraform memakai `trivy config .` untuk mendeteksi misconfiguration keamanan sebelum infrastruktur dibuat.'
			],
			codeTitle: 'Pipeline Pengecekan IaC Lokal / CI',
			code: `terraform fmt -check -recursive
terraform init -backend=false
terraform validate
trivy config --severity HIGH,CRITICAL .`,
			expectedOutput: `Success! The configuration is valid.`
		},
		quizzes: [
			{
				question:
					'Mengapa file `terraform.tfstate` tidak boleh pernah di-commit ke repository Git meskipun tidak ada password yang di-hardcode di file `.tf`?',
				answer:
					'Karena Terraform menyimpan seluruh atribut resource hasil provisioning (termasuk generated DB passwords, access keys, atau secrets dari resource/data source) secara plaintext di dalam `terraform.tfstate`.'
			},
			{
				question:
					'Why is Remote State Locking (for example, using DynamoDB or S3 native lockfile) essential when multiple engineers or CI runners share Terraform?',
				answer:
					'Without state locking, two concurrent `terraform apply` runs can read stale state and overwrite each other, corrupting the state file or creating duplicate/broken infrastructure.'
			},
			{
				question:
					'Pada output `terraform plan`, simbol `-/+` (must be replaced) muncul pada resource database produksi. Apa yang harus dilakukan sebelum menjalankan `apply`?',
				answer:
					'Hentikan dan investigasi! Simbol `-/+` berarti Terraform akan MENGHAPUS database yang ada lalu membuat yang baru (berisiko downtime & kehilangan data). Periksa perubahan parameter immutable (seperti nama DB/availability zone) atau gunakan `prevent_destroy` lifecycle rule.'
			}
		],
		references: [
			{
				label: 'HashiCorp Terraform — State & Security Best Practices',
				url: 'https://developer.hashicorp.com/terraform/language/state'
			}
		]
	},
	{
		id: 'ansible-config',
		num: '02',
		track: 'DevSecOps & Advanced Infrastructure',
		category: 'IaC & Automation',
		categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		duration: '50 menit',
		title: 'Configuration Management (Ansible)',
		goal: 'Mengotomatiskan konfigurasi dan hardening banyak server sekaligus secara idempoten dengan Ansible tanpa agen tambahan, serta melindungi variabel rahasia lewat Ansible Vault.',
		objectives: [
			'Memahami arsitektur agentless Ansible (SSH + Python) serta perbedaan perannya dibanding Terraform (provisioning vs configuration).',
			'Memahami prinsip Idempotency sehingga playbook aman dijalankan berulang kali tanpa merusak state server.',
			'Menulis Inventory, Playbook YAML, Tasks, Handlers (notify), dan Roles untuk hardening server.',
			'Mengenkripsi file rahasia dan password menggunakan Ansible Vault.'
		],
		sections: [
			{
				id: 'ansible-idempotency-playbooks',
				title: '1. Agentless Architecture, Idempotency & Playbook YAML',
				paragraphs: [
					'Jika Terraform bertugas menyediakan infrastruktur (*VM, VPC, Load Balancer*), maka **Ansible** bertugas mengonfigurasi isi sistem operasi di dalamnya (instal paket, konfigurasi `sshd_config`, UFW, Nginx, deploy user). Ansible bersifat **agentless**: cukup dijalankan dari laptop atau runner CI menuju server target lewat SSH.',
					'A core strength of Ansible is **Idempotency**: built-in modules (`apt`, `ufw`, `lineinfile`, `systemd`) check the current system state before making changes. Running the same playbook 10 times leaves the server in the exact same desired state—reporting `changed` only on the first run and `ok` on subsequent runs.'
				],
				codeTitle: 'Contoh Inventory (hosts.ini) & Playbook Hardening (hardening.yml)',
				code: `# hosts.ini
[web_servers]
10.20.0.10 ansible_user=deploy
10.20.0.11 ansible_user=deploy

---
# hardening.yml
- name: Baseline Linux Hardening
  hosts: web_servers
  become: true
  tasks:
    - name: Pastikan paket keamanan dasar terpasang
      ansible.builtin.apt:
        name: [ufw, fail2ban, unattended-upgrades]
        state: present
        update_cache: true

    - name: Nonaktifkan login root via SSH
      ansible.builtin.lineinfile:
        path: /etc/ssh/sshd_config
        regexp: '^#?PermitRootLogin'
        line: 'PermitRootLogin no'
        validate: 'sshd -t -f %s'
      notify: Restart SSH

    - name: Aktifkan UFW dan izinkan SSH serta HTTPS
      community.general.ufw:
        rule: allow
        port: "{{ item }}"
        proto: tcp
      loop: ["22", "443"]

    - name: Enforce default deny incoming di UFW
      community.general.ufw:
        state: enabled
        policy: deny
        direction: incoming

  handlers:
    - name: Restart SSH
      ansible.builtin.service:
        name: ssh
        state: reloaded`
			},
			{
				id: 'ansible-vault-check',
				title: '2. Dry-Run (--check), Roles & Ansible Vault',
				paragraphs: [
					'Sebelum menerapkan playbook ke ratusan server produksi, selalu jalankan mode simulasi `--check --diff` agar kamu bisa melihat baris konfigurasi apa saja yang akan berubah. Untuk project yang membesar, pecah playbook menjadi **Roles** (`tasks/`, `handlers/`, `templates/`, `vars/`) agar mudah dipakai ulang.',
					'Never store plaintext API keys, database passwords, or sudo passwords inside `group_vars` in Git. Encrypt sensitive variable files using **Ansible Vault** (`ansible-vault encrypt secrets.yml`) and pass the vault password securely at runtime via CI secrets or `--ask-vault-pass`.'
				],
				codeTitle: 'Menjalankan Playbook dengan Check Mode & Ansible Vault',
				code: `# Simulasi tanpa mengubah server asli
ansible-playbook -i hosts.ini hardening.yml --check --diff

# Enkripsi & edit file rahasia dengan Ansible Vault
ansible-vault create group_vars/all/vault.yml
ansible-vault edit group_vars/all/vault.yml

# Jalankan playbook yang memakai file terenkripsi Vault
ansible-playbook -i hosts.ini hardening.yml --ask-vault-pass`
			}
		],
		lab: {
			title: 'Lab Praktik: Validasi Playbook Hardening & Idempotency Test',
			scenario:
				'Uji playbook hardening SSH + UFW pada 1 target VM lab secara berulang dan pastikan tidak ada syntax error maupun perubahan tak terduga pada eksekusi kedua.',
			steps: [
				'Periksa sintaks dan lint playbook menggunakan `ansible-playbook --syntax-check` serta `ansible-lint` (jika tersedia).',
				'Jalankan dry-run (`--check --diff`) terhadap target inventory lab.',
				'Eksekusi playbook ke server lab, lalu jalankan ulang sekali lagi untuk memastikan seluruh task melaporkan `ok` (`changed=0`).'
			],
			codeTitle: 'Verifikasi Playbook & Idempotency',
			code: `ansible-playbook -i hosts.ini hardening.yml --syntax-check
ansible-playbook -i hosts.ini hardening.yml --check --diff
ansible-playbook -i hosts.ini hardening.yml`,
			expectedOutput: `PLAY RECAP *****************************************************
10.20.0.10 : ok=4    changed=0    unreachable=0    failed=0`
		},
		quizzes: [
			{
				question:
					'Apa fungsi opsi `validate: "sshd -t -f %s"` pada modul `lineinfile` saat mengubah `/etc/ssh/sshd_config` di Ansible?',
				answer:
					'Opsi `validate` menguji file hasil edit sementara dengan `sshd -t` sebelum menimpa file asli. Jika ada typo sintaks, Ansible membatalkan perubahan sehingga kamu tidak mengunci akses SSH ke seluruh armada server.'
			},
			{
				question:
					'Why should you prefer native Ansible modules like `lineinfile` or `template` instead of running raw bash commands with `ansible.builtin.shell`?',
				answer:
					'Native modules are idempotent, track state changes accurately (`changed` vs `ok`), handle edge cases and quoting safely, and support `--check` dry-run mode—whereas raw `shell` commands run blindly every time.'
			},
			{
				question:
					'Kapan sebaiknya memakai Terraform dan kapan sebaiknya memakai Ansible dalam satu arsitektur DevSecOps?',
				answer:
					'Gunakan **Terraform** untuk *provisioning* infrastruktur (VPC, subnet, VM, RDS, S3, load balancer) dan **Ansible** untuk *configuration management* di dalam OS (hardening sysctl, instalasi paket, konfigurasi daemon/agen keamanan).'
			}
		],
		references: [
			{
				label: 'Ansible Documentation — Playbooks & Vault',
				url: 'https://docs.ansible.com/ansible/latest/vault_guide/index.html'
			}
		]
	},
	{
		id: 'cloud-fundamentals',
		num: '03',
		track: 'DevSecOps & Advanced Infrastructure',
		category: 'Cloud Security',
		categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
		duration: '55 menit',
		title: 'Cloud Fundamentals (AWS atau Azure)',
		goal: 'Memahami Shared Responsibility Model, desain IAM Least Privilege & Roles, keamanan VPC/VNet (Public vs Private Subnets), serta proteksi Object Storage dan enkripsi KMS.',
		objectives: [
			'Membedakan tanggung jawab penyedia cloud vs pengguna melalui Shared Responsibility Model.',
			'Menerapkan IAM yang aman: kunci Root Account dengan MFA, gunakan Roles/Managed Identities & OIDC alih-alih static access keys.',
			'Merancang isolasi jaringan cloud (AWS VPC / Azure VNet): Public Subnet vs Private Subnet, NAT Gateway, Security Group (stateful) vs NACL (stateless).',
			'Mengamankan Object Storage (S3 Block Public Access / Azure Storage Firewall) dan enkripsi KMS + audit logging (CloudTrail / Activity Log).'
		],
		sections: [
			{
				id: 'shared-responsibility-iam',
				title: '1. Shared Responsibility Model & IAM Least Privilege',
				paragraphs: [
					'Kesalahpahaman terbesar saat pindah ke cloud adalah menganggap "semua sudah aman karena ditangani AWS/Azure". Dalam **Shared Responsibility Model**, penyedia cloud bertanggung jawab atas *Security OF the Cloud* (keamanan fisik data center, hardware, jaringan inti, hypervisor), sedangkan kamu bertanggung jawab penuh atas *Security IN the Cloud* (IAM policy, konfigurasi firewall/Security Group, patch OS di VM, enkripsi data, dan hak akses bucket S3/Blob).',
					'In Cloud Identity and Access Management (IAM), treat the **Root Account** as emergency-only: enable hardware/TOTP MFA and never generate root access keys. For workloads running on EC2/VMs or GitHub Actions, always use temporary credentials via **IAM Roles / Azure Managed Identities** and **OIDC federation** rather than embedding long-lived `AWS_ACCESS_KEY_ID` secrets.'
				],
				table: {
					caption: 'Pemetaan Konsep Keamanan Dasar: AWS vs Microsoft Azure',
					headers: ['Komponen', 'AWS', 'Microsoft Azure'],
					rows: [
						['Identity & Access', 'IAM Users, Groups, Roles & Policies', 'Microsoft Entra ID + Azure RBAC + Managed Identities'],
						['Virtual Network', 'VPC (Public/Private Subnets, IGW, NAT GW)', 'Virtual Network / VNet (Subnets, NAT Gateway)'],
						['Firewall Stateful', 'Security Groups (Allow-only stateful)', 'Network Security Groups / NSG (Allow & Deny)'],
						['Object Storage', 'Amazon S3 + Block Public Access', 'Azure Blob Storage + Disable Public Blob Access'],
						['Key & Audit Log', 'AWS KMS + AWS CloudTrail', 'Azure Key Vault + Azure Activity Log / Monitor']
					]
				}
			},
			{
				id: 'vpc-networking-storage',
				title: '2. Keamanan VPC/VNet, Security Group & Storage Protection',
				paragraphs: [
					'Dalam arsitektur cloud produksi, letakkan **Load Balancer (ALB)** dan **NAT Gateway** di Public Subnet (punya rute ke Internet Gateway), sedangkan **VM Aplikasi / Container** dan **Managed Database (RDS)** diletakkan di **Private Subnet** tanpa IP publik sama sekali. Dengan begitu, database secara fisik tidak bisa dijangkau dari internet meskipun ada kesalahan konfigurasi port.',
					'Protect Object Storage (S3/Blob) with account-level **Block Public Access**, enforce HTTPS-only bucket policies, enable server-side encryption (SSE-KMS) plus versioning for ransomware resilience, and turn on **CloudTrail / Activity Logs** across all regions so every API call is auditable.'
				],
				diagramTitle: 'Desain VPC Produksi: Public vs Private Subnets',
				diagram: `[Internet] ──► [Internet Gateway]
                     │
         ┌───────────┴───────────┐
         ▼ (Public Subnet)       │
   [ALB / Load Balancer :443]  [NAT Gateway] ◄── (Hanya untuk outbound patch/pull)
         │                       ▲
         ▼ (Private Subnet)      │
   [App Server / ECS / AKS] ─────┘
         │  (Security Group: izinkan TCP 5432 hanya dari SG App)
         ▼ (Isolated Private Subnet)
   [Managed DB (RDS / Azure SQL)] (No Public IP)`
			}
		],
		lab: {
			title: 'Lab Praktik: Menulis IAM Least Privilege Policy & Audit Storage Exposure',
			scenario:
				'Aplikasi backend hanya perlu membaca dan menulis file di satu folder bucket S3 (`uploads/`). Kamu diminta menyusun IAM policy yang ketat (bukan `AdministratorAccess` atau `s3:*`) serta memverifikasi status Public Access Block.',
			steps: [
				'Tinjau contoh IAM policy di bawah dan perhatikan bagaimana `Action` dibatasi hanya `GetObject` & `PutObject` pada prefix `uploads/*` di satu bucket spesifik.',
				'Jika memakai AWS CLI di akun lab, cek apakah `BlockPublicAccess` aktif di bucket dan pastikan MFA aktif pada akun.',
				'Identifikasi penggunaan wildcard `"Resource": "*"` yang berlebihan pada policy lama dan ganti dengan ARN spesifik.'
			],
			codeTitle: 'Contoh IAM Policy Least Privilege & Audit CLI',
			code: `# Contoh IAM Policy Minimal untuk Upload Bucket
cat <<'EOF' > /tmp/s3-least-priv.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowReadWriteUploadsPrefixOnly",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::portal-prod-assets/uploads/*"
    }
  ]
}
EOF

# Perintah audit AWS CLI (jika terkonfigurasi di lab)
# aws s3api get-public-access-block --bucket portal-prod-assets
# aws iam get-account-summary`,
			expectedOutput: `"Action": ["s3:GetObject", "s3:PutObject"]`
		},
		quizzes: [
			{
				question:
					'Sebuah database RDS di AWS kebobolan karena Security Group-nya diset `0.0.0.0/0` pada port `5432` dan memakai password lemah. Siapa yang bertanggung jawab atas insiden ini menurut Shared Responsibility Model?',
				answer:
					'**Pengguna (Customer)**, karena konfigurasi firewall Security Group, penempatan subnet (public vs private), serta manajemen kredensial database berada di bawah *Security IN the Cloud*.'
			},
			{
				question:
					'Why is assigning an IAM Role (or Azure Managed Identity) to a VM/CI job much safer than storing static `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` inside `.env`?',
				answer:
					'IAM Roles and OIDC federation issue short-lived, automatically rotated temporary tokens without storing permanent credentials on disk or in CI secrets—drastically reducing the blast radius if a file or runner is compromised.'
			},
			{
				question:
					'Mengapa Security Group di AWS cukup diatur rule `Inbound` (misal izinkan port 443) tanpa perlu membuka semua port `Outbound` untuk membalas request client?',
				answer:
					'Karena Security Group bersifat **stateful**: traffic balasan untuk koneksi masuk yang diizinkan otomatis diperbolehkan keluar tanpa aturan tambahan.'
			}
		],
		references: [
			{
				label: 'AWS Shared Responsibility Model',
				url: 'https://aws.amazon.com/compliance/shared-responsibility-model/'
			},
			{
				label: 'Microsoft Azure Security Fundamentals',
				url: 'https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility'
			}
		]
	},
	{
		id: 'container-security',
		num: '04',
		track: 'DevSecOps & Advanced Infrastructure',
		category: 'Container & AppSec',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		duration: '50 menit',
		title: 'Container Security',
		goal: 'Mengamankan siklus hidup container dari supply chain image hingga runtime hardening: minimal base image, CVE scanning, non-root execution, capability dropping, dan isolasi socket.',
		objectives: [
			'Memperkecil attack surface image dengan multi-stage build, distroless/alpine image, dan pinning versi/digest.',
			'Memindai CVE pada image dan menghasilkan SBOM menggunakan Trivy sebelum push ke registry.',
			'Menerapkan runtime hardening: non-root USER, read-only root filesystem, --cap-drop=ALL, dan no-new-privileges.',
			'Menghindari risiko kritis container escape: larangan --privileged dan mount /var/run/docker.sock ke container aplikasi.'
		],
		sections: [
			{
				id: 'image-supply-chain',
				title: '1. Keamanan Image & Supply Chain (Build-Time)',
				paragraphs: [
					'Container yang memakai base image gemuk (seperti `ubuntu:latest` atau full SDK) membawa ratusan paket dan shell (`curl`, `bash`, `gcc`) yang tidak dibutuhkan di runtime—sekaligus memperbanyak CVE dan mempermudah penyerang saat berhasil masuk. Gunakan **Multi-Stage Build** dengan image akhir **Distroless** atau **Alpine** yang minimal.',
					'Never embed secrets (`.env`, SSH keys, npm tokens) using `ENV`, `ARG`, or `COPY` in a Dockerfile—even if deleted in a later `RUN` step, they remain accessible inside earlier image layers! Always pin image tags or immutable SHA256 digests, and scan images with `trivy image` in CI before deploying.'
				]
			},
			{
				id: 'runtime-hardening-escape',
				title: '2. Runtime Hardening & Pencegahan Container Escape',
				paragraphs: [
					'Secara default, proses di dalam container Docker berjalan sebagai `uid 0 (root)` jika tidak ditentukan `USER` di Dockerfile. Jika terjadi celah *container escape* di kernel, proses root container berpotensi mendapat hak root di host. Wajib jalankan container sebagai **non-root user**, aktifkan `--read-only` root filesystem (beri `tmpfs` hanya untuk `/tmp`), dan buang semua Linux capabilities (`--cap-drop=ALL`).',
					'Two major runtime anti-patterns can hand full host control to an attacker immediately: running containers with `--privileged` (which disables namespace/cgroup isolation and exposes host devices) and bind-mounting `/var/run/docker.sock` inside untrusted or internet-facing app containers (anyone controlling the Docker socket can spawn a privileged host-mounted container in one API call).'
				],
				codeTitle: 'Contoh Hardening Docker Compose & Perintah Scan Image',
				code: `# Scan image sebelum deploy (gagal jika ada CRITICAL/HIGH yang punya fix)
trivy image --exit-code 1 --severity CRITICAL,HIGH --ignore-unfixed my-api:1.4.0

# Hardening runtime di compose.yml
services:
  api:
    image: ghcr.io/org/api@sha256:abcdef123456...
    user: "10001:10001"
    read_only: true
    tmpfs:
      - /tmp:noexec,nosuid,size=64m
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true`
			}
		],
		lab: {
			title: 'Lab Praktik: Audit Image CVE & Uji Runtime Hardening',
			scenario:
				'Periksa apakah container berjalan sebagai root dan uji flag runtime hardening (`--read-only`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`) pada container uji lokal.',
			steps: [
				'Jalankan container `nginx:alpine` atau `alpine` dengan mode standar vs hardened (`--user 10001:10001 --read-only --cap-drop=ALL --security-opt no-new-privileges`).',
				'Uji di dalam container apakah perintah tulis ke `/etc/test` berhasil diblokir oleh `--read-only` dan cek `id` user.',
				'Jalankan `trivy image alpine:3.20` (jika tersedia) atau periksa konfigurasi `USER` di `Dockerfile` project-mu.'
			],
			codeTitle: 'Simulasi Container Runtime Hardening',
			code: `docker run --rm --user 10001:10001 --read-only --cap-drop=ALL \\
  --security-opt no-new-privileges \\
  alpine:3.20 sh -c 'id && touch /etc/hack 2>&1 || echo "Blocked by read-only rootfs"'`,
			expectedOutput: `uid=10001 gid=10001
touch: /etc/hack: Read-only file system
Blocked by read-only rootfs`
		},
		quizzes: [
			{
				question:
					'Kamu menulis `RUN echo "API_KEY=rahasia" > /key.txt` di Dockerfile lalu menghapusnya di baris berikutnya dengan `RUN rm /key.txt`. Apakah rahasia itu benar-benar hilang dari image?',
				answer:
					'Tidak! Setiap instruksi `RUN` membuat layer image terpisah yang bersifat *immutable*. Siapa pun yang menarik image tetap bisa mengekstrak layer sebelumnya (`docker history` / inspect tar) dan membaca `/key.txt`. Gunakan BuildKit secret mount (`--mount=type=secret`) saat build dan inject runtime secret lewat environment/vault.'
			},
			{
				question:
					'Why is mounting `/var/run/docker.sock` inside a web-facing application container considered equivalent to granting root access on the host server?',
				answer:
					'Any process with access to the Docker socket can instruct the Docker daemon to launch a new `--privileged` container mounting the host root filesystem (`-v /:/host`), giving immediate full root control over the host machine.'
			},
			{
				question:
					'Apa manfaat gabungan `read_only: true`, `cap_drop: ["ALL"]`, dan `no-new-privileges: true` pada container produksi?',
				answer:
					'`read_only` mencegah penyerang menanam webshell/malware ke filesystem container, `cap_drop: ALL` mencabut hak istimewa kernel (seperti `NET_RAW` atau `SYS_ADMIN`), dan `no-new-privileges` mencegah proses menaikkan hak akses lewat biner SUID.'
			}
		],
		references: [
			{
				label: 'OWASP Docker Security Cheat Sheet',
				url: 'https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html'
			}
		]
	},
	{
		id: 'appsec-scanning',
		num: '05',
		track: 'DevSecOps & Advanced Infrastructure',
		category: 'Container & AppSec',
		categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
		duration: '50 menit',
		title: 'SAST, DAST dan Dependency Scanning',
		goal: 'Mengintegrasikan pengujian keamanan otomatis ke dalam CI/CD (Shift-Left Security) melalui SAST, SCA/Dependency Scanning, dan DAST beserta manajemen SBOM.',
		objectives: [
			'Memahami konsep Shift-Left Security dan perbedaan fungsi SAST, SCA (Dependency Scanning), serta DAST.',
			'Mengimplementasikan SAST (Semgrep / CodeQL) untuk menemukan pola bug keamanan di source code sebelum merge.',
			'Mengelola SCA & SBOM (Dependabot, npm audit, Trivy FS) untuk memantau library pihak ketiga ber-CVE.',
			'Menjalankan DAST (OWASP ZAP Baseline / Nuclei) terhadap environment staging untuk menangkap celah konfigurasi & runtime.'
		],
		sections: [
			{
				id: 'sast-sca-dast',
				title: '1. Perbedaan SAST, SCA (Dependency) & DAST dalam SDLC',
				paragraphs: [
					'Menemukan bug keamanan setelah aplikasi live di produksi jauh lebih mahal dan berisiko daripada menemukannya saat kode masih di Pull Request (**Shift-Left Security**). Di pipeline CI/CD modern, ada tiga pilar pemindaian aplikasi yang saling melengkapi karena masing-masing melihat masalah dari sudut berbeda.',
					'**SAST (Static Application Security Testing)** analyzes your own source code without running it (e.g., Semgrep, CodeQL) to spot SQLi, hardcoded secrets, or unsafe deserialization. **SCA (Software Composition Analysis / Dependency Scanning)** checks third-party libraries (`package-lock.json`, `go.sum`) for known CVEs and builds an **SBOM**. **DAST (Dynamic Application Security Testing)** attacks a running staging app from the outside like a real user/attacker (e.g., OWASP ZAP) to catch runtime auth flaws, CORS issues, or missing security headers.'
				],
				table: {
					caption: 'Perbandingan SAST vs SCA vs DAST',
					headers: ['Metode', 'Target Analisis', 'Kapan Dijalankan', 'Contoh Tool Populer'],
					rows: [
						['SAST', 'Source code milik sendiri (white-box)', 'Setiap Pull Request / Push', 'Semgrep, GitHub CodeQL, SonarQube'],
						['SCA / Dependency', 'Library pihak ketiga & SBOM', 'Setiap PR + Scan Harian', 'Trivy FS, Dependabot, npm audit, Snyk'],
						['DAST', 'Aplikasi berjalan via HTTP (black-box)', 'Setelah deploy ke Staging', 'OWASP ZAP, Nuclei']
					]
				}
			},
			{
				id: 'ci-integration-pipeline',
				title: '2. Integrasi Security Gate di GitHub Actions',
				paragraphs: [
					'Agar developer tidak mengalami kelelahan notifikasi (*alert fatigue*), jangan langsung memblokir PR untuk temuan informasi/low yang belum dikurasi. Mulailah dengan memblokir temuan **High/Critical** berkeyakinan tinggi (*high confidence*), sambil mengirimkan laporan penuh ke tab *GitHub Security (SARIF)*.',
					'Notice how the scanners fit sequentially in CI: run fast SAST and SCA checks directly on every pull request in under two minutes, and run slower DAST baseline scans asynchronously against your ephemeral or staging URL after deployment.'
				],
				codeTitle: 'Contoh Snippet .github/workflows/security.yml (SAST + SCA + DAST)',
				code: `name: AppSec Scanning Pipeline
on:
  pull_request:
    branches: [main]

jobs:
  sast-and-sca:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      # 1. SCA: Scan dependency & lockfile dengan Trivy
      - name: Run Trivy SCA & Config Scan
        uses: aquasecurity/trivy-action@0.28.0
        with:
          scan-type: fs
          severity: CRITICAL,HIGH
          exit-code: '1'

      # 2. SAST: Scan pola kode berbahaya dengan Semgrep
      - name: Run Semgrep SAST
        uses: semgrep/semgrep-action@v1
        with:
          config: p/owasp-top-ten

  # DAST dijalankan pada job terpisah terhadap URL staging yang aktif
  # docker run --rm ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t https://staging.example.com`
			}
		],
		lab: {
			title: 'Lab Praktik: Menjalankan SCA Audit & Simulasi SBOM Lokal',
			scenario:
				'Jalankan audit dependency pada project aplikasi serta hasilkan daftar komponen (*Software Bill of Materials / SBOM*) agar kamu tahu seluruh library pihak ketiga yang terpasang.',
			steps: [
				'Jalankan `npm audit` pada project Node.js lokal untuk memeriksa kerentanan dependency saat ini.',
				'Jika Trivy atau Syft terpasang, buat SBOM format CycloneDX (`trivy fs --format cyclonedx ...`) dan periksa output-nya.',
				'Uji baseline DAST aman hanya terhadap server lokalmu sendiri (misal `http://localhost:5173`) dengan mengecek header keamanan dan status endpoint.'
			],
			codeTitle: 'Audit Dependency & Generate SBOM Lokal',
			code: `# 1. Audit dependency Node.js
npm audit

# 2. Generate SBOM CycloneDX dengan Trivy (jika tersedia)
trivy fs --format cyclonedx --output /tmp/sbom.json . || true
head -n 25 /tmp/sbom.json 2>/dev/null || true`,
			expectedOutput: `found 0 vulnerabilities`
		},
		quizzes: [
			{
				question:
					'SAST (Semgrep/CodeQL) lulus 100% tanpa temuan di kode aplikasi, tetapi saat live ditemukan header `Strict-Transport-Security` hilang dan cookie sesi tidak punya flag `Secure`. Mengapa SAST tidak mendeteksinya?',
				answer:
					'Karena header HTTP dan konfigurasi TLS sering diatur di level infrastruktur/Nginx reverse proxy saat runtime, bukan di dalam source code aplikasi. Di sinilah peran **DAST** yang menguji aplikasi berjalan secara end-to-end.'
			},
			{
				question:
					'Why is maintaining an SBOM (Software Bill of Materials) critical when a widespread zero-day library vulnerability like Log4Shell is announced?',
				answer:
					'An SBOM gives an immediate searchable inventory of every third-party and transitive package across all applications and containers, letting security teams pinpoint affected services in minutes instead of manually checking every repository.'
			},
			{
				question:
					'Kapan sebaiknya menjalankan **DAST** aktif (seperti OWASP ZAP full active scan): di URL Produksi atau di URL Staging?',
				answer:
					'Selalu di **Staging / QA environment**, karena DAST active scan mengirimkan ribuan payload agresif (pengujian SQLi/XSS/form submission) yang dapat mengotori database produksi, memicu alert palsu, atau menurunkan performa pengguna asli.'
			}
		],
		references: [
			{
				label: 'OWASP DevSecOps Guideline',
				url: 'https://owasp.org/www-project-devsecops-guideline/'
			}
		]
	},
	{
		id: 'secrets-management',
		num: '06',
		track: 'DevSecOps & Advanced Infrastructure',
		category: 'Secrets & Identity',
		categoryColor: 'bg-purple-50 text-purple-700 border-purple-200',
		duration: '45 menit',
		title: 'Secrets Management',
		goal: 'Mencegah kebocoran kredensial di kode dan Git history, mengelola secret terpusat dengan Vault/SOPS/Cloud Secrets Manager, serta menerapkan dynamic & short-lived credentials.',
		objectives: [
			'Memahami bahaya secret di Git history dan cara memindai kebocoran memakai Gitleaks / TruffleHog.',
			'Membandingkan file .env statis vs Encrypted Git Secrets (SOPS + age) vs Dedicated Secrets Manager (HashiCorp Vault, AWS Secrets Manager, Azure Key Vault).',
			'Menerapkan short-lived credentials & dynamic secrets (OIDC, Vault database lease) untuk meminimalkan risiko kebocoran.',
			'Menyusun prosedur rotasi rahasia darurat ketika terjadi kebocoran token atau API key.'
		],
		sections: [
			{
				id: 'git-leaks-dan-env',
				title: '1. Bahaya Git History & Secret Scanning (Gitleaks)',
				paragraphs: [
					'Kesalahan paling fatal yang sering terjadi di tim developer adalah meng-commit file `.env` atau API key ke Git, lalu "menghapusnya" di commit berikutnya. Menghapus baris di commit baru **tidak menghapusnya dari riwayat Git**—siapa pun yang meng-clone repo tetap bisa melihat secret tersebut lewat `git log -p`!',
					'To catch leaks before they ever reach remote repositories, run **Gitleaks** or **TruffleHog** both as a local pre-commit hook and inside CI pull request checks. Remember the golden rule: once a secret has been pushed to any shared or public Git branch, treat it as **compromised**—rotate and revoke it immediately rather than merely rewriting Git history.'
				],
				table: {
					caption: 'Perbandingan Pendekatan Penyimpanan Secrets',
					headers: ['Pendekatan', 'Kelebihan', 'Keterbatasan & Cocok Untuk'],
					rows: [
						['.env di Server (chmod 600)', 'Sederhana, tidak perlu layanan ekstra', 'Sulit sinkronisasi & rotasi di banyak server; cocok untuk single VPS kecil'],
						['Mozilla SOPS + age/KMS', 'Secret terenkripsi aman disimpan di Git; audit PR jelas', 'Secret masih statis; cocok untuk GitOps / Docker Compose / Kubernetes'],
						['HashiCorp Vault / Cloud Vault', 'Audit log akses, rotasi otomatis, dynamic DB secrets', 'Butuh setup & operasional ekstra; standar tim menengah–enterprise']
					]
				}
			},
			{
				id: 'vault-sops-oidc',
				title: '2. Dedicated Secrets Manager, Dynamic Secrets & OIDC',
				paragraphs: [
					'Platform seperti **HashiCorp Vault**, **AWS Secrets Manager**, atau **Azure Key Vault** memusatkan seluruh kredensial agar tidak tersebar di puluhan file `.env`. Lebih canggih lagi, fitur **Dynamic Secrets** di Vault dapat membuat username & password PostgreSQL unik secara on-demand dengan masa berlaku (TTL) misal 1 jam, lalu otomatis mencabutnya setelah kadaluarsa.',
					'Whenever possible, eliminate static secrets altogether using **Workload Identity / OIDC Federation**. For example, GitHub Actions can exchange a signed short-lived OIDC JWT directly with AWS STS or HashiCorp Vault to obtain temporary credentials valid only for that specific workflow run and branch.'
				],
				codeTitle: 'Deteksi Kebocoran Secret dengan Gitleaks & Enkripsi SOPS',
				code: `# Scan seluruh Git history repo saat ini untuk mendeteksi secret bocor
gitleaks detect --source . --verbose

# Scan hanya perubahan yang belum di-commit (cocok untuk pre-commit hook)
gitleaks protect --staged --verbose

# Contoh enkripsi file .env.prod menggunakan SOPS + age sebelum masuk Git
# age-keygen -o key.txt
# sops --encrypt --age age1xxxxxxxxxxxxxxxxxxxxxxxx .env.prod > .env.prod.enc`
			}
		],
		lab: {
			title: 'Lab Praktik: Audit Git Secret Hygiene & Simulasi Pre-Commit Protection',
			scenario:
				'Periksa repository portal saat ini untuk memastikan `.env` tidak pernah terlacak di Git, dan uji cara kerja pattern scanning sebelum commit.',
			steps: [
				'Periksa `.gitignore` dan jalankan `git ls-files` untuk memverifikasi tidak ada file `.env` atau `.pem`/`.key` yang ter-track oleh Git.',
				'Jika `gitleaks` tersedia, jalankan `gitleaks detect --source .` untuk memindai seluruh riwayat commit.',
				'Susun checklist langkah darurat 3 tahap jika seorang developer tidak sengaja mem-push API key ke GitHub (Revoke/Rotate -> Audit Log -> Clean History).'
			],
			codeTitle: 'Audit File Sensitif yang Terlacak di Git',
			code: `# Pastikan tidak ada .env atau private key ter-commit di repo
git ls-files | grep -E "\\.env$|\\.pem$|\\.key$|id_ed25519" || echo "Clean: tidak ada file sensitif terlacak"

# Cek isi .gitignore untuk rule .env
grep -n "env" .gitignore || true`,
			expectedOutput: `Clean: tidak ada file sensitif terlacak`
		},
		quizzes: [
			{
				question:
					'Seorang developer tidak sengaja mem-push `STRIPE_SECRET_KEY` ke branch GitHub, lalu 2 menit kemudian langsung mem-push commit baru yang menghapus key tersebut (atau `git push --force`). Apakah key tersebut aman untuk tetap dipakai?',
				answer:
					'Tidak aman! Bot pemindai memantau public/shared commits dalam hitungan detik, dan cache/fork/reflog bisa menyimpan nilai lama. Langkah wajib pertama adalah **revoke dan rotate** key di dashboard Stripe segera.'
			},
			{
				question:
					'How do HashiCorp Vault Dynamic Secrets improve database security compared to sharing a single static DB password across all API servers?',
				answer:
					'Vault dynamically generates short-lived, per-instance database credentials with an automatic lease TTL. Even if one server credential leaks, it expires automatically and can be traced or revoked individually without restarting every other service.'
			},
			{
				question:
					'Mengapa file `.env` yang terenkripsi dengan **SOPS** aman disimpan di repository Git sedangkan `.env` biasa tidak?',
				answer:
					'Karena SOPS mengenkripsi setiap *value* sensitif di dalam file menggunakan kunci KMS/age (hanya key namanya yang terbaca untuk diff), sehingga tanpa kunci dekripsi di environment target, isi rahasianya tetap terlindungi.'
			}
		],
		references: [
			{
				label: 'OWASP Secrets Management Cheat Sheet',
				url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html'
			}
		]
	},
	{
		id: 'security-monitoring-ir',
		num: '07',
		track: 'DevSecOps & Advanced Infrastructure',
		category: 'Detection & Response',
		categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
		duration: '55 menit',
		title: 'Security Monitoring dan Incident Response',
		goal: 'Membangun deteksi ancaman berbasis log (SIEM/Loki/auditd) serta menjalankan siklus Incident Response NIST secara tenang, terstruktur, dan menjaga bukti forensik.',
		objectives: [
			'Mengidentifikasi sumber log keamanan bernilai tinggi: /var/log/auth.log, auditd, Nginx/WAF access logs, dan Cloud Audit Logs.',
			'Menyusun aturan deteksi untuk indikator kompromi (brute-force, sudo escalation, perubahan user/SSH key, anomali outbound).',
			'Menjalankan 4 fase Incident Response (NIST SP 800-61): Preparation, Detection & Analysis, Containment/Eradication/Recovery, Post-Incident.',
			'Memahami prinsip Evidence Preservation saat insiden agar jejak forensik tidak hilang akibat reboot atau hapus file sembarangan.'
		],
		sections: [
			{
				id: 'security-logs-detection',
				title: '1. Sumber Log Keamanan & Indikator Kompromi (IoC)',
				paragraphs: [
					'Pencegahan (*prevention*) suatu hari bisa tertembus; karena itu deteksi cepat (*detection*) menentukan apakah insiden berhenti dalam 5 menit atau baru ketahuan 6 bulan kemudian. Kumpulkan log bernilai keamanan tinggi secara terpusat ke **SIEM** (seperti Wazuh/Elastic Security) atau stack **Loki + Grafana** agar penyerang tidak bisa menghapus jejaknya hanya dengan mengedit `/var/log` lokal.',
					'Focus detection rules on high-signal attacker behaviors: spikes in SSH failures followed by a sudden success, unexpected `sudo` escalation or new users added to `/etc/passwd`, unauthorized modifications to `~/.ssh/authorized_keys`, unexpected outbound connections to unknown IPs, and bursts of HTTP 401/403/500 responses on API endpoints.'
				],
				table: {
					caption: 'Log Keamanan Penting & Kejadian yang Harus Dipantau',
					headers: ['Sumber Log', 'Lokasi / Layanan', 'Aktivitas Mencurigakan yang Dideteksi'],
					rows: [
						['Auth & SSH Log', '/var/log/auth.log / journald -u ssh', 'Brute-force SSH, login sukses dari IP asing, perintah sudo tak wajar'],
						['Linux Auditd', '/var/log/audit/audit.log', 'Eksekusi biner mencurigakan, modifikasi /etc/passwd atau /etc/shadow'],
						['Web / WAF Log', '/var/log/nginx/access.log', 'SQLi/XSS probing, directory brute-force (404 spike), credential stuffing'],
						['Cloud Audit Log', 'AWS CloudTrail / Azure Activity Log', 'Pembuatan IAM user/key baru, disable CloudTrail, pembukaan bucket S3']
					]
				}
			},
			{
				id: 'nist-ir-lifecycle',
				title: '2. Siklus Incident Response (NIST) & Evidence Preservation',
				paragraphs: [
					'Saat insiden terjadi, kepanikan sering membuat engineer langsung me-reboot server atau menghapus file malware—padahal tindakan itu menghapus bukti di RAM (proses berjalan, koneksi jaringan aktif) dan gagal menutup pintu masuk awal sehingga penyerang langsung masuk kembali. Ikuti siklus **NIST Incident Response** secara berurutan.',
					'During **Containment**, isolate the compromised host at the network/firewall level (revoke compromised keys/sessions and block external ingress/egress while preserving volatile state for investigation) before moving to **Eradication** (patching the root cause, rebuilding clean from trusted images/IaC) and **Recovery** (restoring verified backups and monitoring closely).'
				],
				diagramTitle: '4 Fase Siklus Incident Response (NIST SP 800-61)',
				diagram: `1. Preparation           ──► Siapkan playbook, kontak tim, centralized log & backup teruji
        │
        ▼
2. Detection & Analysis  ──► Triase alert, cek timeline log, kumpulkan bukti volatile (ss, ps, log)
        │
        ▼
3. Containment,          ──► Isolasi jaringan (jangan asal reboot!), revoke token/key,
   Eradication &             rebuild host bersih dari IaC, restore data terverifikasi
   Recovery
        │
        ▼
4. Post-Incident         ──► Blameless post-mortem, tutup celah akar masalah, perkuat alert`
			}
		],
		lab: {
			title: 'Lab Praktik: Triase Keamanan Cepat pada Host Linux',
			scenario:
				'Sebuah server dicurigai mengalami aktivitas login tidak wajar. Lakukan triase *read-only* untuk mengumpulkan indikator awal tanpa merusak bukti atau me-reboot mesin.',
			steps: [
				'Periksa riwayat login terakhir (`last -n 20`) dan percobaan login gagal (`lastb` atau `journalctl -u ssh`).',
				'Cek apakah ada user baru dengan UID `0` selain `root` di `/etc/passwd`, serta periksa isi `crontab` user & sistem untuk mendeteksi persistence.',
				'Periksa koneksi jaringan aktif (`ss -tunap`) dan proses yang berjalan dari direktori sementara seperti `/tmp` atau `/dev/shm`.'
			],
			codeTitle: 'Checklist Triase Forensik Ringkas (Read-Only)',
			code: `echo "=== LOGIN TERAKHIR ==="
last -n 10

echo "=== CEK USER UID 0 ==="
awk -F: '($3 == 0) {print $1}' /etc/passwd

echo "=== KONEKSI AKTIF ==="
ss -tunap

echo "=== PROSES DARI /tmp ATAU /dev/shm ==="
ps aux | grep -E "/tmp/|/dev/shm/" | grep -v grep || echo "Tidak ditemukan"

echo "=== CRON PERSISTENCE ==="
ls -la /etc/cron.d /var/spool/cron/crontabs 2>/dev/null || true`,
			expectedOutput: `=== CEK USER UID 0 ===
root
=== PROSES DARI /tmp ATAU /dev/shm ===
Tidak ditemukan`
		},
		quizzes: [
			{
				question:
					'Server terindikasi menjalankan cryptominer atau backdoor. Mengapa tidak disarankan langsung menjalankan `sudo reboot` atau `rm -rf` file mencurigakan sebagai langkah pertama?',
				answer:
					'Reboot menghapus isi RAM (proses, environment variable, soket aktif) dan menghapus file membuang bukti forensik yang dibutuhkan untuk mencari tahu bagaimana penyerang masuk (root cause). Lakukan isolasi jaringan (*containment*) dan kumpulkan artefak/log lebih dulu.'
			},
			{
				question:
					'After containing a compromised Linux server, why is rebuilding the host cleanly from Infrastructure as Code (Terraform/Ansible/Docker) and restoring verified backups preferred over manually deleting malware files?',
				answer:
					'Attackers frequently plant hidden persistence mechanisms (extra SSH keys, modified systemd units, cron jobs, or rootkits). Rebuilding from trusted code/images guarantees a clean state, whereas manual cleanup risks leaving backdoors behind.'
			},
			{
				question:
					'Mengapa log keamanan harus dikirim *real-time* ke server terpusat (seperti Loki atau SIEM) dan tidak cukup hanya disimpan di `/var/log` lokal?',
				answer:
					'Penyerang yang berhasil mendapat hak root di server korban hampir selalu menghapus atau memodifikasi `/var/log/auth.log` untuk menutupi jejaknya. Dengan pengiriman real-time ke sistem terpusat terpisah, salinan log sebelum dan saat serangan tetap aman untuk investigasi.'
			}
		],
		references: [
			{
				label: 'NIST SP 800-61 — Computer Security Incident Handling Guide',
				url: 'https://csrc.nist.gov/publications/detail/sp/800-61/rev-2/final'
			}
		]
	}
];
