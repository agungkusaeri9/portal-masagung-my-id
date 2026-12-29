import type { VocabularyPart } from '$lib/data/vocabulary';

function escapeHtml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

function slugifyFileName(value: string): string {
	return value
		.replace(/[^a-zA-Z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-');
}

export function exportVocabularyPartToPdf(part: VocabularyPart): void {
	if (typeof window === 'undefined' || typeof document === 'undefined') return;

	const exportDate = new Intl.DateTimeFormat('id-ID', {
		day: '2-digit',
		month: 'long',
		year: 'numeric'
	}).format(new Date());

	const fileTitle = `Daily-Vocabulary-Bagian-${part.num}-${slugifyFileName(part.subtitle || part.title)}`;

	const rowsHtml = part.items
		.map((item) => {
			const examplesHtml = item.examples
				.map(
					(ex) => `
					<div class="example-item">
						<div class="example-en">"${escapeHtml(ex.en)}"</div>
						<div class="example-id">${escapeHtml(ex.id)}</div>
					</div>
				`
				)
				.join('');

			const tipHtml = item.tip
				? `<div class="tip"><strong>Catatan:</strong> ${escapeHtml(item.tip)}</div>`
				: '';

			return `
				<tr>
					<td class="col-no">${escapeHtml(item.num)}</td>
					<td class="col-word">
						<div class="word-text">${escapeHtml(item.word)}</div>
						<div class="word-pos">${escapeHtml(item.partOfSpeech)}</div>
					</td>
					<td class="col-read">
						<div class="read-text">${escapeHtml(item.readAs)}</div>
						<div class="ipa-text">${escapeHtml(item.ipa)}</div>
					</td>
					<td class="col-meaning">
						<div class="meaning-text">${escapeHtml(item.meaning)}</div>
						${tipHtml}
					</td>
					<td class="col-examples">
						${examplesHtml}
					</td>
				</tr>
			`;
		})
		.join('');

	const html = `<!DOCTYPE html>
<html lang="id">
<head>
	<meta charset="UTF-8" />
	<title>${escapeHtml(fileTitle)}</title>
	<style>
		@page {
			size: A4 portrait;
			margin: 10mm;
		}
		* {
			box-sizing: border-box;
		}
		body {
			margin: 0;
			font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
			color: #0f172a;
			background: #ffffff;
			-webkit-print-color-adjust: exact;
			print-color-adjust: exact;
		}
		.header {
			display: flex;
			justify-content: space-between;
			align-items: flex-end;
			gap: 12px;
			border-bottom: 2px solid #0f172a;
			padding-bottom: 8px;
			margin-bottom: 12px;
		}
		.kicker {
			font-size: 9px;
			font-weight: 700;
			text-transform: uppercase;
			letter-spacing: 0.08em;
			color: #4f46e5;
			margin-bottom: 3px;
		}
		h1 {
			margin: 0;
			font-size: 17px;
			font-weight: 800;
			color: #0f172a;
		}
		.desc {
			margin: 3px 0 0;
			font-size: 10px;
			color: #475569;
			max-width: 440px;
		}
		.meta {
			text-align: right;
			font-size: 10px;
			color: #475569;
			white-space: nowrap;
		}
		.meta strong {
			display: block;
			color: #0f172a;
			font-size: 11px;
		}
		table {
			width: 100%;
			border-collapse: collapse;
			font-size: 9.5px;
			table-layout: fixed;
		}
		thead {
			display: table-header-group;
		}
		tr {
			break-inside: avoid;
			page-break-inside: avoid;
		}
		th {
			background: #f1f5f9;
			color: #334155;
			font-size: 9px;
			font-weight: 700;
			text-transform: uppercase;
			letter-spacing: 0.04em;
			text-align: left;
			padding: 6px 7px;
			border: 1px solid #cbd5e1;
		}
		td {
			padding: 6px 7px;
			border: 1px solid #e2e8f0;
			vertical-align: top;
			line-height: 1.4;
			word-wrap: break-word;
			overflow-wrap: break-word;
		}
		tbody tr:nth-child(even) {
			background: #f8fafc;
		}
		.col-no {
			width: 5%;
			text-align: center;
			font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
			font-weight: 700;
			color: #64748b;
		}
		.col-word {
			width: 16%;
		}
		.word-text {
			font-size: 11px;
			font-weight: 800;
			color: #0f172a;
		}
		.word-pos {
			display: inline-block;
			margin-top: 3px;
			padding: 1px 5px;
			font-size: 8.5px;
			font-weight: 600;
			color: #475569;
			background: #f1f5f9;
			border: 1px solid #e2e8f0;
			border-radius: 4px;
		}
		.col-read {
			width: 16%;
		}
		.read-text {
			display: inline-block;
			font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
			font-weight: 700;
			font-size: 9.5px;
			color: #3730a3;
			background: #eef2ff;
			padding: 2px 5px;
			border-radius: 4px;
		}
		.ipa-text {
			margin-top: 3px;
			font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
			font-size: 8.5px;
			color: #64748b;
		}
		.col-meaning {
			width: 22%;
		}
		.meaning-text {
			font-weight: 600;
			color: #1e293b;
		}
		.tip {
			margin-top: 4px;
			padding: 3px 5px;
			font-size: 8.5px;
			color: #78350f;
			background: #fffbeb;
			border: 1px solid #fde68a;
			border-radius: 4px;
		}
		.col-examples {
			width: 41%;
		}
		.example-item {
			margin-bottom: 5px;
		}
		.example-item:last-child {
			margin-bottom: 0;
		}
		.example-en {
			font-weight: 600;
			color: #0f172a;
		}
		.example-id {
			font-size: 9px;
			color: #475569;
			margin-top: 1px;
		}
	</style>
</head>
<body>
	<div class="header">
		<div>
			<div class="kicker">Growth English — Daily Vocabulary</div>
			<h1>${escapeHtml(part.title)}</h1>
			<p class="desc">${escapeHtml(part.description)}</p>
		</div>
		<div class="meta">
			<strong>Bagian ${escapeHtml(part.num)} &bull; ${part.items.length} Kosakata</strong>
			<span>Diekspor: ${escapeHtml(exportDate)}</span>
		</div>
	</div>

	<table>
		<colgroup>
			<col style="width: 5%;" />
			<col style="width: 16%;" />
			<col style="width: 16%;" />
			<col style="width: 22%;" />
			<col style="width: 41%;" />
		</colgroup>
		<thead>
			<tr>
				<th style="text-align:center;">No</th>
				<th>Bahasa Inggris</th>
				<th>Dibacanya</th>
				<th>Artinya</th>
				<th>Contoh Kalimat</th>
			</tr>
		</thead>
		<tbody>
			${rowsHtml}
		</tbody>
	</table>
</body>
</html>`;

	const iframe = document.createElement('iframe');
	iframe.style.position = 'fixed';
	iframe.style.right = '0';
	iframe.style.bottom = '0';
	iframe.style.width = '0';
	iframe.style.height = '0';
	iframe.style.border = '0';
	iframe.setAttribute('aria-hidden', 'true');
	document.body.appendChild(iframe);

	const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
	const iframeWin = iframe.contentWindow;
	if (!iframeDoc || !iframeWin) {
		iframe.remove();
		return;
	}

	const originalTitle = document.title;
	let cleanedUp = false;

	const cleanup = () => {
		if (cleanedUp) return;
		cleanedUp = true;
		document.title = originalTitle;
		setTimeout(() => iframe.remove(), 300);
	};

	iframeDoc.open();
	iframeDoc.write(html);
	iframeDoc.close();

	iframeWin.onafterprint = cleanup;

	setTimeout(() => {
		document.title = fileTitle;
		iframeWin.focus();
		iframeWin.print();
		// Fallback cleanup if onafterprint does not fire
		setTimeout(cleanup, 60000);
	}, 150);
}
