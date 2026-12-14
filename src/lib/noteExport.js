import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { dkFetch } from './apiClient.js';
import { sanitizeNoDashes } from './apolloSanitizer.js';
import { extractPageSummary, renderNotePageHtml } from '../components/noteExtensions.jsx';

export function sanitizeExportFilename(raw, fallback = 'Untitled') {
  const cleaned = sanitizeNoDashes(String(raw ?? ''))
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 72);
  return cleaned || fallback;
}

export function buildPageExportName(page, idx, fallbackTitle = 'Page') {
  const summary = extractPageSummary(page?.content);
  const rawHeading = String(page?.title || '').trim() || summary?.headings?.[0]?.text || summary?.preview || fallbackTitle;
  const cleanTitle = sanitizeExportFilename(rawHeading, `Page ${idx + 1}`);
  return `Page ${idx + 1} - ${cleanTitle}`;
}

function collectAppStylesCss() {
  const chunks = [];
  try {
    for (const sheet of Array.from(document.styleSheets || [])) {
      try {
        if (sheet.cssRules) {
          const rulesText = Array.from(sheet.cssRules)
            .map((r) => r.cssText)
            .join('\n');
          chunks.push(rulesText);
        }
      } catch {
        if (sheet.href) {
          chunks.push(`@import url("${sheet.href}");`);
        }
      }
    }
  } catch {}
  return chunks.join('\n');
}

const PAPER_LIGHT_PRINT_CSS = `
  @page { size: A4 portrait; margin: 0; }
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #FFFFFF !important;
    color: #1C1917 !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    overflow: visible !important;
    height: auto !important;
  }
  :root, html[data-palette], body {
    --paper: #FFFFFF !important;
    --paper-elevated: #FAF8F5 !important;
    --paper-border: #E7E5E4 !important;
    --ink-primary: #1C1917 !important;
    --ink-secondary: #57534E !important;
    --accent: #B91C1C !important;
    --accent-soft: rgba(185, 28, 28, 0.08) !important;
  }
  .note-export-root {
    background: #FFFFFF !important;
    margin: 0;
    padding: 0;
  }
  .note-export-page {
    width: 210mm;
    min-height: 297mm;
    box-sizing: border-box;
    padding: 16mm 17mm 18mm;
    background: #FFFFFF !important;
    color: #1C1917 !important;
    page-break-after: always;
    break-after: page;
    overflow: hidden;
  }
  .note-export-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .note-export-page .note-a4-sheet {
    width: 100% !important;
    max-width: none !important;
    min-height: auto !important;
    padding: 0 !important;
    margin: 0 !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: #FFFFFF !important;
    color: #1C1917 !important;
    opacity: 1 !important;
  }
  .note-export-page .dk-note-prosemirror {
    color: #1C1917 !important;
  }
  .note-export-page .dk-note-callout {
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .note-export-page img {
    max-width: 100%;
    break-inside: avoid;
  }
`;

function waitImagesReady(rootEl) {
  const imgs = Array.from(rootEl.querySelectorAll('img'));
  return Promise.all(
    imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        setTimeout(done, 4000);
      });
    })
  );
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function triggerDataUrlDownload(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function buildPaperLightHtmlDocument({ title, pages, fontFamilyCss, extensions }) {
  const baseHref = typeof window !== 'undefined' ? window.location.origin : '';
  const appCss = collectAppStylesCss();
  const safeTitle = sanitizeExportFilename(title, 'Document');
  const pagesHtml = pages
    .map((page, idx) => {
      const innerHtml = renderNotePageHtml(page?.content, extensions);
      return `
        <section class="note-export-page" data-page-index="${idx + 1}">
          <div class="note-a4-sheet" style="font-family: ${fontFamilyCss};">
            <div class="ProseMirror dk-note-prosemirror">${innerHtml}</div>
          </div>
        </section>
      `;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="vi" data-palette="1">
<head>
  <meta charset="utf-8" />
  <base href="${baseHref}/" />
  <title>${safeTitle}</title>
  <style>${appCss}</style>
  <style>${PAPER_LIGHT_PRINT_CSS}</style>
</head>
<body class="note-export-root" style="background:#FFFFFF;color:#1C1917;">
  ${pagesHtml}
</body>
</html>`;
}

function openBrowserPrintFallback(htmlString) {
  return new Promise((resolve) => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.left = '-99999px';
    iframe.style.top = '0';
    iframe.style.width = '794px';
    iframe.style.height = '1123px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
      iframe.remove();
      resolve();
      return;
    }
    doc.open();
    doc.write(htmlString);
    doc.close();
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {}
      setTimeout(() => {
        iframe.remove();
        resolve();
      }, 1500);
    }, 350);
  });
}

export async function exportNoteToPdf({ title, pages, fontFamilyCss, extensions }) {
  const cleanTitle = sanitizeExportFilename(title, 'Word Note');
  const filename = `${cleanTitle}.pdf`;
  const html = buildPaperLightHtmlDocument({ title: cleanTitle, pages, fontFamilyCss, extensions });

  const resp = await dkFetch('/@api/notes/export-pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ html, filename })
  });

  if (resp.ok) {
    const blob = await resp.blob();
    triggerBlobDownload(blob, filename);
    return { ok: true, mode: 'direct-pdf', filename };
  }

  const errJson = await resp.json().catch(() => ({}));
  if (resp.status === 501 || errJson?.fallbackPrint) {
    await openBrowserPrintFallback(html);
    return { ok: true, mode: 'print-dialog', filename };
  }

  throw new Error(sanitizeNoDashes(errJson?.error || `PDF export failed (${resp.status})`));
}

export async function exportNoteToPngBatch({ title, pages, fontFamilyCss, extensions, onProgress }) {
  const list = Array.isArray(pages) ? pages : [];
  if (list.length === 0) throw new Error('No pages to export.');

  const prevPalette = document.documentElement.getAttribute('data-palette');
  document.documentElement.setAttribute('data-palette', '1');

  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-99999px';
  host.style.top = '0';
  host.style.width = '794px';
  host.style.zIndex = '-1';
  host.style.pointerEvents = 'none';
  host.style.background = '#FFFFFF';
  document.body.appendChild(host);

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {});
    }

    const usedNames = new Map();
    const results = [];

    for (let i = 0; i < list.length; i += 1) {
      onProgress?.(i + 1, list.length);
      const sheet = document.createElement('div');
      sheet.className = 'note-a4-sheet';
      sheet.style.width = '794px';
      sheet.style.maxWidth = '794px';
      sheet.style.minHeight = '1123px';
      sheet.style.background = '#FFFFFF';
      sheet.style.color = '#1C1917';
      sheet.style.border = 'none';
      sheet.style.borderRadius = '0';
      sheet.style.boxShadow = 'none';
      sheet.style.fontFamily = fontFamilyCss || "'Inter', sans-serif";

      const prose = document.createElement('div');
      prose.className = 'ProseMirror dk-note-prosemirror';
      prose.innerHTML = renderNotePageHtml(list[i]?.content, extensions);
      sheet.appendChild(prose);

      host.replaceChildren(sheet);
      await waitImagesReady(sheet);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      const dataUrl = await toPng(sheet, {
        pixelRatio: 2,
        backgroundColor: '#FFFFFF',
        cacheBust: true,
        width: 794,
        height: Math.max(1123, sheet.scrollHeight)
      });

      const baseName = buildPageExportName(list[i], i, title);
      const seenCount = (usedNames.get(baseName) || 0) + 1;
      usedNames.set(baseName, seenCount);
      const fileName = seenCount > 1 ? `${baseName} (${seenCount}).png` : `${baseName}.png`;
      results.push({ fileName, dataUrl });
    }

    if (results.length === 1) {
      triggerDataUrlDownload(results[0].dataUrl, results[0].fileName);
      return { ok: true, count: 1, filename: results[0].fileName };
    }

    const zip = new JSZip();
    for (const item of results) {
      const b64 = item.dataUrl.split(',')[1] || '';
      zip.file(item.fileName, b64, { base64: true });
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const zipName = `${sanitizeExportFilename(title, 'Word Note')} - PNG Pages.zip`;
    triggerBlobDownload(zipBlob, zipName);
    return { ok: true, count: results.length, filename: zipName };
  } finally {
    host.remove();
    if (prevPalette !== null) document.documentElement.setAttribute('data-palette', prevPalette);
    else document.documentElement.removeAttribute('data-palette');
  }
}
