import JSZip from 'jszip';
import { sanitizeNoteDoc } from '../components/noteExtensions.jsx';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';

function localName(el) {
  return el?.localName || el?.nodeName?.split(':').pop() || '';
}

function childByLocal(parent, name) {
  if (!parent) return null;
  for (const node of Array.from(parent.childNodes || [])) {
    if (node.nodeType === 1 && localName(node) === name) return node;
  }
  return null;
}

function childrenByLocal(parent, name) {
  if (!parent) return [];
  return Array.from(parent.childNodes || []).filter((n) => n.nodeType === 1 && localName(n) === name);
}

function getAttr(el, attrLocal) {
  if (!el) return '';
  return (
    el.getAttribute(`w:${attrLocal}`) ||
    el.getAttribute(`r:${attrLocal}`) ||
    el.getAttributeNS(W_NS, attrLocal) ||
    el.getAttributeNS(R_NS, attrLocal) ||
    el.getAttribute(attrLocal) ||
    ''
  );
}

function guessMimeFromName(target = '') {
  const low = target.toLowerCase();
  if (low.endsWith('.jpg') || low.endsWith('.jpeg')) return 'image/jpeg';
  if (low.endsWith('.webp')) return 'image/webp';
  if (low.endsWith('.gif')) return 'image/gif';
  return 'image/png';
}

function mapHighlightColor(val) {
  const map = {
    yellow: '#FEF08A',
    green: '#BBF7D0',
    cyan: '#BAE6FD',
    magenta: '#FBCFE8',
    blue: '#BFDBFE',
    red: '#FECACA',
    darkYellow: '#FDE047',
    lightGray: '#E2E8F0'
  };
  return map[val] || '#FEF08A';
}

function extractInlineContent(paraEl, relMap, mediaMap) {
  const inline = [];
  let hasExplicitBreak = false;

  const pushText = (txt, marks) => {
    if (!txt) return;
    const node = { type: 'text', text: txt };
    if (marks.length > 0) node.marks = marks;
    inline.push(node);
  };

  const walkRun = (runEl, extraLinkHref = '') => {
    const rPr = childByLocal(runEl, 'rPr');
    const marks = [];
    if (rPr) {
      const bEl = childByLocal(rPr, 'b');
      if (bEl && getAttr(bEl, 'val') !== '0' && getAttr(bEl, 'val') !== 'false') {
        marks.push({ type: 'bold' });
      }
      const iEl = childByLocal(rPr, 'i');
      if (iEl && getAttr(iEl, 'val') !== '0' && getAttr(iEl, 'val') !== 'false') {
        marks.push({ type: 'italic' });
      }
      const uEl = childByLocal(rPr, 'u');
      if (uEl && getAttr(uEl, 'val') !== 'none') {
        marks.push({ type: 'underline' });
      }
      const sEl = childByLocal(rPr, 'strike') || childByLocal(rPr, 'dstrike');
      if (sEl && getAttr(sEl, 'val') !== '0' && getAttr(sEl, 'val') !== 'false') {
        marks.push({ type: 'strike' });
      }
      const colorEl = childByLocal(rPr, 'color');
      const hex = getAttr(colorEl, 'val');
      if (hex && /^[0-9a-fA-F]{6}$/.test(hex) && hex.toUpperCase() !== '000000' && hex.toLowerCase() !== 'auto') {
        marks.push({ type: 'textStyle', attrs: { color: `#${hex.toUpperCase()}` } });
      }
      const hlEl = childByLocal(rPr, 'highlight');
      const hlVal = getAttr(hlEl, 'val');
      if (hlVal && hlVal !== 'none') {
        marks.push({ type: 'highlight', attrs: { color: mapHighlightColor(hlVal) } });
      }
    }
    if (extraLinkHref) {
      marks.push({ type: 'link', attrs: { href: extraLinkHref, target: '_blank' } });
    }

    for (const ch of Array.from(runEl.childNodes || [])) {
      if (ch.nodeType !== 1) continue;
      const ln = localName(ch);
      if (ln === 't') {
        pushText(ch.textContent || '', marks);
      } else if (ln === 'tab') {
        pushText('    ', marks);
      } else if (ln === 'br') {
        if (getAttr(ch, 'type') === 'page') {
          hasExplicitBreak = true;
        } else {
          inline.push({ type: 'hardBreak' });
        }
      } else if (ln === 'lastRenderedPageBreak') {
        hasExplicitBreak = true;
      } else if (ln === 'drawing' || ln === 'pict') {
        const blips = ch.getElementsByTagNameNS(A_NS, 'blip');
        const blip = blips?.[0] || ch.getElementsByTagName('a:blip')?.[0];
        const rId = blip ? getAttr(blip, 'embed') || getAttr(blip, 'link') : '';
        const target = rId ? relMap.get(rId) : '';
        const dataUrl = target ? mediaMap.get(target) : '';
        if (dataUrl) {
          inline.push({ type: 'image', attrs: { src: dataUrl, alt: 'Imported image' } });
        }
      }
    }
  };

  for (const ch of Array.from(paraEl.childNodes || [])) {
    if (ch.nodeType !== 1) continue;
    const ln = localName(ch);
    if (ln === 'r') {
      walkRun(ch);
    } else if (ln === 'hyperlink') {
      const rId = getAttr(ch, 'id');
      const href = rId ? relMap.get(rId) || '' : '';
      for (const rEl of childrenByLocal(ch, 'r')) {
        walkRun(rEl, href);
      }
    }
  }

  return { inline, hasExplicitBreak };
}

function parseParagraphBlock(paraEl, relMap, mediaMap) {
  const pPr = childByLocal(paraEl, 'pPr');
  const styleId = getAttr(childByLocal(pPr, 'pStyle'), 'val').toLowerCase();
  const jc = getAttr(childByLocal(pPr, 'jc'), 'val').toLowerCase();
  const numPr = childByLocal(pPr, 'numPr');
  const align = jc === 'center' || jc === 'right' || jc === 'left' ? jc : jc === 'both' ? 'justify' : null;
  const attrs = align ? { textAlign: align } : {};

  const { inline, hasExplicitBreak } = extractInlineContent(paraEl, relMap, mediaMap);
  const textInline = inline.filter((n) => n.type !== 'image');
  const imageNodes = inline.filter((n) => n.type === 'image');

  const blocks = [];
  if (textInline.length > 0 || imageNodes.length === 0) {
    if (styleId === 'title') {
      blocks.push({ type: 'docTitle', content: textInline.length ? textInline : [] });
    } else if (/^heading\s*1$|^h1$|^1$/.test(styleId)) {
      blocks.push({ type: 'heading', attrs: { ...attrs, level: 1 }, content: textInline });
    } else if (/^heading\s*2$|^h2$|^2$/.test(styleId)) {
      blocks.push({ type: 'heading', attrs: { ...attrs, level: 2 }, content: textInline });
    } else if (/^heading\s*3$|^h3$|^3$|^subtitle$/.test(styleId)) {
      blocks.push({ type: 'heading', attrs: { ...attrs, level: 3 }, content: textInline });
    } else if (numPr) {
      const numId = getAttr(childByLocal(numPr, 'numId'), 'val');
      const paraNode = { type: 'paragraph', attrs, content: textInline };
      blocks.push({ type: '__listItem', ordered: Number(numId) > 1 && Number(numId) % 2 === 0, paraNode });
    } else {
      blocks.push(
        textInline.length > 0 ? { type: 'paragraph', attrs, content: textInline } : { type: 'paragraph' }
      );
    }
  }

  for (const imgNode of imageNodes) {
    blocks.push(imgNode);
  }

  return { blocks, hasExplicitBreak };
}

function parseTableBlock(tblEl, relMap, mediaMap) {
  const rows = [];
  const trList = childrenByLocal(tblEl, 'tr');
  trList.forEach((trEl, rIdx) => {
    const cells = [];
    const tcList = childrenByLocal(trEl, 'tc');
    for (const tcEl of tcList) {
      const cellContent = [];
      for (const pEl of childrenByLocal(tcEl, 'p')) {
        const { blocks } = parseParagraphBlock(pEl, relMap, mediaMap);
        for (const blk of blocks) {
          if (blk.type === '__listItem') cellContent.push(blk.paraNode);
          else if (blk.type !== 'image') cellContent.push(blk);
        }
      }
      cells.push({
        type: rIdx === 0 ? 'tableHeader' : 'tableCell',
        content: cellContent.length > 0 ? cellContent : [{ type: 'paragraph' }]
      });
    }
    if (cells.length > 0) rows.push({ type: 'tableRow', content: cells });
  });
  return rows.length > 0 ? { type: 'table', content: rows } : null;
}

function flushListGroups(blocks) {
  const out = [];
  let activeList = null;

  const flush = () => {
    if (activeList && activeList.content.length > 0) {
      out.push(activeList);
    }
    activeList = null;
  };

  for (const blk of blocks) {
    if (blk && blk.type === '__listItem') {
      const listType = blk.ordered ? 'orderedList' : 'bulletList';
      if (!activeList || activeList.type !== listType) {
        flush();
        activeList = { type: listType, content: [] };
      }
      activeList.content.push({ type: 'listItem', content: [blk.paraNode] });
    } else {
      flush();
      if (blk) out.push(blk);
    }
  }
  flush();
  return out;
}

export async function parseDocxFileToNotePages(file) {
  if (!file) throw new Error('No .docx file selected.');
  const zip = await JSZip.loadAsync(file);
  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) {
    throw new Error('Invalid .docx file (missing word/document.xml).');
  }

  const parser = new DOMParser();
  const docXmlStr = await docXmlFile.async('string');
  const xmlDoc = parser.parseFromString(docXmlStr, 'application/xml');
  const bodyEl = xmlDoc.getElementsByTagNameNS(W_NS, 'body')?.[0] || xmlDoc.getElementsByTagName('w:body')?.[0];
  if (!bodyEl) {
    throw new Error('Cannot read body content from .docx file.');
  }

  // Parse relationships for hyperlinks & images
  const relMap = new Map();
  const relsFile = zip.file('word/_rels/document.xml.rels');
  if (relsFile) {
    const relXml = parser.parseFromString(await relsFile.async('string'), 'application/xml');
    for (const rel of Array.from(relXml.getElementsByTagName('Relationship'))) {
      const id = rel.getAttribute('Id') || '';
      const target = rel.getAttribute('Target') || '';
      if (id && target) relMap.set(id, target);
    }
  }

  // Load embedded images safely as base64 data URLs
  const mediaMap = new Map();
  for (const relTarget of new Set(relMap.values())) {
    if (!/media\//i.test(relTarget) && !/\.(png|jpe?g|webp|gif)$/i.test(relTarget)) continue;
    const cleanTarget = relTarget.replace(/^\/+/, '');
    const zipEntry = zip.file(`word/${cleanTarget}`) || zip.file(cleanTarget);
    if (!zipEntry) continue;
    try {
      const b64 = await zipEntry.async('base64');
      if (b64.length > 6 * 1024 * 1024) continue;
      const mime = guessMimeFromName(cleanTarget);
      mediaMap.set(relTarget, `data:${mime};base64,${b64}`);
    } catch {}
  }

  const rawPages = [[]];
  let sawExplicitBreak = false;

  for (const child of Array.from(bodyEl.childNodes || [])) {
    if (child.nodeType !== 1) continue;
    const ln = localName(child);
    if (ln === 'p') {
      const { blocks, hasExplicitBreak } = parseParagraphBlock(child, relMap, mediaMap);
      if (blocks.length > 0) rawPages[rawPages.length - 1].push(...blocks);
      if (hasExplicitBreak) {
        sawExplicitBreak = true;
        rawPages.push([]);
      }
    } else if (ln === 'tbl') {
      const tbl = parseTableBlock(child, relMap, mediaMap);
      if (tbl) rawPages[rawPages.length - 1].push(tbl);
    }
  }

  let normalizedPages = rawPages
    .map((blkList) => flushListGroups(blkList))
    .filter((blkList) => blkList.length > 0);

  // Visual A4 height estimator (~960px printable content height inside 1123px A4 sheet)
  const collectTextLen = (n) => {
    if (!n) return 0;
    if (typeof n.text === 'string') return n.text.length;
    if (!Array.isArray(n.content)) return 0;
    return n.content.reduce((sum, c) => sum + collectTextLen(c), 0);
  };
  const estimateListItemPx = (li) => {
    const len = collectTextLen(li);
    return Math.max(1, Math.ceil(len / 72)) * 22 + 6;
  };
  const estimateBlockHeightPx = (blk) => {
    if (!blk || typeof blk !== 'object') return 24;
    if (blk.type === 'docTitle') return 58;
    if (blk.type === 'heading') {
      const lvl = Number(blk.attrs?.level) || 1;
      const len = collectTextLen(blk);
      return (lvl === 1 ? 40 : 34) + Math.max(0, Math.ceil(len / 56) - 1) * 24;
    }
    if (blk.type === 'paragraph') {
      const len = collectTextLen(blk);
      if (len === 0) return 18;
      return Math.max(1, Math.ceil(len / 76)) * 22 + 8;
    }
    if (blk.type === 'bulletList' || blk.type === 'orderedList') {
      return 10 + (blk.content || []).reduce((sum, li) => sum + estimateListItemPx(li), 0);
    }
    if (blk.type === 'table') {
      const rows = blk.content || [];
      return (
        16 +
        rows.reduce((sum, r) => {
          const maxCellLen = (r.content || []).reduce((mx, c) => Math.max(mx, collectTextLen(c)), 0);
          const lines = Math.max(1, Math.ceil(maxCellLen / 30));
          return sum + Math.max(36, lines * 20 + 14);
        }, 0)
      );
    }
    if (blk.type === 'image') return 220;
    return 32;
  };

  const MAX_A4_CONTENT_PX = 960;
  const paginatedPages = [];
  for (const pageBlocks of normalizedPages) {
    let cur = [];
    let curH = 0;
    const pushPage = () => {
      if (cur.length > 0) paginatedPages.push(cur);
      cur = [];
      curH = 0;
    };

    for (let i = 0; i < pageBlocks.length; i += 1) {
      const blk = pageBlocks[i];
      if ((blk.type === 'bulletList' || blk.type === 'orderedList') && Array.isArray(blk.content) && blk.content.length > 1) {
        let sliceItems = [];
        let sliceH = 10;
        let consumed = 0;
        for (const li of blk.content) {
          const itemH = estimateListItemPx(li);
          if (curH + sliceH + itemH > MAX_A4_CONTENT_PX && (cur.length > 0 || sliceItems.length > 0)) {
            if (sliceItems.length > 0) {
              const firstAttrs = blk.type === 'orderedList' && consumed > 0 ? { ...(blk.attrs || {}), start: consumed + 1 } : blk.attrs;
              cur.push({ type: blk.type, ...(firstAttrs ? { attrs: firstAttrs } : {}), content: sliceItems });
              consumed += sliceItems.length;
            }
            pushPage();
            sliceItems = [li];
            sliceH = 10 + itemH;
          } else {
            sliceItems.push(li);
            sliceH += itemH;
          }
        }
        if (sliceItems.length > 0) {
          const restAttrs = blk.type === 'orderedList' && consumed > 0 ? { ...(blk.attrs || {}), start: consumed + 1 } : blk.attrs;
          cur.push({ type: blk.type, ...(restAttrs ? { attrs: restAttrs } : {}), content: sliceItems });
          curH += sliceH;
        }
        continue;
      }

      const h = estimateBlockHeightPx(blk);
      const isHeading = blk.type === 'heading' || blk.type === 'docTitle';
      const nextH = isHeading && i + 1 < pageBlocks.length ? Math.min(estimateBlockHeightPx(pageBlocks[i + 1]), 70) : 0;
      const needed = isHeading ? h + nextH : h;
      if (cur.length > 0 && curH + needed > MAX_A4_CONTENT_PX) {
        pushPage();
      }
      cur.push(blk);
      curH += h;
    }
    pushPage();
  }
  normalizedPages = paginatedPages;

  if (normalizedPages.length === 0) {
    normalizedPages = [[{ type: 'paragraph' }]];
  }

  const docTitleBase = String(file.name || 'Imported Word').replace(/\.docx$/i, '').trim() || 'Imported Word';
  const pages = normalizedPages.map((content, idx) => ({
    id: `p-${idx + 1}`,
    content: sanitizeNoteDoc({ type: 'doc', content })
  }));

  return {
    title: docTitleBase,
    pages
  };
}
