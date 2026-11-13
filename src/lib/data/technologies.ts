export interface NavMenuItem {
	title: string;
	desc?: string;
	href?: string;
	badge?: string | null;
	isExternal?: boolean;
	isSoon?: boolean;
	children?: NavMenuItem[];
}

export const technologyMenuItems: NavMenuItem[] = [
	{
		title: 'Frameworks & Languages',
		desc: 'Programming languages and development frameworks',
		children: [
			{
				title: '.NET Core',
				desc: 'Enterprise Backend, Web API & C# Ecosystem',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'NestJS',
				desc: 'Modular Node.js & TypeScript Framework',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'React.js',
				desc: 'Component-Based UI Library & Ecosystem',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Svelte',
				desc: 'Compiled Reactive Web Framework & SvelteKit',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Laravel',
				desc: 'Full-Stack PHP Web Application Framework',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Flutter',
				desc: 'Cross-Platform Mobile & Multi-Device SDK',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Node.js',
				desc: 'JavaScript Server Runtime & Event-Driven I/O',
				badge: 'Soon',
				isSoon: true
			}
		]
	},
	{
		title: 'Developer Tools',
		desc: 'Tools that support development workflows',
		children: [
			{
				title: 'Git & GitHub',
				desc: 'Version Control, Branching & Collaboration',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Postman',
				desc: 'API Testing, Collections & Mock Workflows',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Swagger / OpenAPI',
				desc: 'REST API Specification & Interactive Docs',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'VS Code',
				desc: 'Lightweight Code Editor & Debug Environment',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'IDE & Extensions',
				desc: 'Productivity Plugins, Linters & Snippets',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Testing Tools',
				desc: 'Unit, Integration & End-to-End Test Suites',
				badge: 'Soon',
				isSoon: true
			}
		]
	},
	{
		title: 'Infrastructure & DevOps',
		desc: 'Deployment, infrastructure and automation',
		children: [
			{
				title: 'Docker',
				desc: 'Containerization, Images & Multi-Stage Builds',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Kubernetes',
				desc: 'Container Orchestration, Scaling & Resilience',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'CI/CD (GitHub Actions)',
				desc: 'Automated Pipeline for Laravel 12, .NET & NestJS',
				href: '/technologies/ci-cd',
				badge: 'Active'
			},
			{
				title: 'Linux Server',
				desc: 'System Administration, Shell & Process Tuning',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Nginx',
				desc: 'Reverse Proxy, Load Balancing & TLS Termination',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Cloud Computing',
				desc: 'Managed Compute, Storage & Cloud Networking',
				badge: 'Soon',
				isSoon: true
			}
		]
	},
	{
		title: 'Database & Messaging',
		desc: 'Data storage, caching and asynchronous processing',
		children: [
			{
				title: 'PostgreSQL',
				desc: 'Advanced Open-Source Relational Database',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'MySQL',
				desc: 'High-Performance Relational Database Engine',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'SQL Server',
				desc: 'Enterprise RDBMS, T-SQL & High Availability',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Redis',
				desc: 'In-Memory Caching, Pub/Sub & Data Structures',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'RabbitMQ',
				desc: 'Reliable AMQP Message Queue & Routing',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Kafka',
				desc: 'Distributed Event Streaming & Log Platform',
				badge: 'Soon',
				isSoon: true
			}
		]
	},
	{
		title: 'Observability & Monitoring',
		desc: 'Application monitoring and troubleshooting',
		children: [
			{
				title: 'Logging',
				desc: 'Structured Logs, Aggregation & Correlation IDs',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Distributed Tracing',
				desc: 'End-to-End Request Flow Across Services',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'OpenTelemetry',
				desc: 'Vendor-Neutral Telemetry Signals & SDKs',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Prometheus',
				desc: 'Time-Series Metrics Scraping & Alerting',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Grafana',
				desc: 'Operational Dashboards & Metric Visualization',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'APM',
				desc: 'Application Performance Profiling & Bottlenecks',
				badge: 'Soon',
				isSoon: true
			}
		]
	},
	{
		title: 'Security & Authentication',
		desc: 'Application security and access management',
		children: [
			{
				title: 'JWT',
				desc: 'Stateless Token Claims & Signature Verification',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'OAuth2',
				desc: 'Delegated Authorization Flows & Scopes',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'OpenID Connect',
				desc: 'Federated Identity Layer on Top of OAuth2',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'RBAC',
				desc: 'Role-Based Access Control & Permissions',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Encryption',
				desc: 'Data Protection at Rest & in Transit (TLS/AES)',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'OWASP',
				desc: 'Web Security Standards & Vulnerability Prevention',
				badge: 'Soon',
				isSoon: true
			}
		]
	},
	{
		title: 'Architecture & Design Patterns',
		desc: 'Software architecture and engineering principles',
		children: [
			{
				title: 'Microservices',
				desc: 'Independent Services, Boundaries & Resilience',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Monolithic Architecture',
				desc: 'Modular Monolith & Unified Deployment',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Clean Architecture',
				desc: 'Dependency Rule & Separation of Concerns',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Domain-Driven Design',
				desc: 'Bounded Contexts, Aggregates & Ubiquitous Language',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Event-Driven Architecture',
				desc: 'Asynchronous Domain Events & Loose Coupling',
				badge: 'Soon',
				isSoon: true
			},
			{
				title: 'Design Patterns',
				desc: 'Reusable Object-Oriented & System Patterns',
				badge: 'Soon',
				isSoon: true
			}
		]
	}
];
