import { dkFetch } from './apiClient.js';

const visualMetaModules = import.meta.glob('../../decks/visuals/*/meta.json', { eager: true });
const visualDocLoaders = import.meta.glob('../../decks/visuals/*/visual.json');

export const VISUAL_RATIOS = [
  { id: '1:1', label: '1:1 Square', short: '1:1', width: 1080, height: 1080, desc: 'IG / FB / LinkedIn Post' },
  { id: '4:5', label: '4:5 Portrait', short: '4:5', width: 1080, height: 1350, desc: 'Instagram Feed Carousel' },
  { id: '3:4', label: '3:4 Editorial', short: '3:4', width: 1080, height: 1440, desc: 'Threads / X / XiaoHongShu' },
  { id: '9:16', label: '9:16 Story', short: '9:16', width: 1080, height: 1920, desc: 'Story / Reels / TikTok Cover' },
  { id: '16:9', label: '16:9 Wide', short: '16:9', width: 1920, height: 1080, desc: 'YouTube / Slide / Blog Cover' }
];

export const VISUAL_RATIO_BY_ID = Object.fromEntries(VISUAL_RATIOS.map((r) => [r.id, r]));

export const VISUAL_SURFACES = [
  { id: 'ivory', labelVi: 'Trơn (Không họa tiết)', labelEn: 'Solid (No Pattern)', previewBg: '#F6F4EE' },
  { id: 'paper-grain', labelVi: 'Giấy nhám', labelEn: 'Paper Grain', previewBg: '#EFECE3' },
  { id: 'graph-grid', labelVi: 'Lưới caro', labelEn: 'Graph Grid', previewBg: '#FAF8F2' },
  { id: 'dot-grid', labelVi: 'Chấm bi sổ tay', labelEn: 'Dot Grid', previewBg: '#F8F7F2' },
  { id: 'notebook-ruled', labelVi: 'Kẻ ngang vở', labelEn: 'Notebook Ruled', previewBg: '#F9F8F4' },
  { id: 'diagonal-hatch', labelVi: 'Vân chéo nhẹ', labelEn: 'Diagonal Hatch', previewBg: '#F5F3EC' }
];

export const VISUAL_CANVAS_COLORS = [
  { id: 'ivory', value: '#F6F5F1', label: 'Warm Ivory' },
  { id: 'lavender', value: '#EAE8F4', label: 'Soft Lavender' },
  { id: 'sage', value: '#E8F1EB', label: 'Sage Mist' },
  { id: 'sky', value: '#E8F1FA', label: 'Sky Fog' },
  { id: 'peach', value: '#F9ECE6', label: 'Blush Peach' },
  { id: 'lime', value: '#E5F87A', label: 'Lime Pop' },
  { id: 'electric-royal', value: '#2563EB', label: 'Electric Royal' },
  { id: 'deep-teal', value: '#0D9488', label: 'Deep Teal' },
  { id: 'vivid-violet', value: '#6D28D9', label: 'Vivid Violet' },
  { id: 'crimson-berry', value: '#E11D48', label: 'Crimson Berry' },
  { id: 'tangerine-pop', value: '#EA580C', label: 'Tangerine Pop' },
  { id: 'marigold-gold', value: '#F59E0B', label: 'Marigold Gold' },
  {
    id: 'grad-soft-sky',
    value: 'grad-soft-sky',
    label: 'Soft Aurora',
    css: 'linear-gradient(135deg, #EEF4FF 0%, #F8E8FF 52%, #FFF3E8 100%)',
    isDark: false,
    isGradient: true
  },
  {
    id: 'grad-soft-mist',
    value: 'grad-soft-mist',
    label: 'Studio Mist',
    css: 'linear-gradient(180deg, #FFFFFF 0%, #E2E6EE 100%)',
    isDark: false,
    isGradient: true
  },
  {
    id: 'grad-bold-cobalt',
    value: 'grad-bold-cobalt',
    label: 'Bold Cobalt',
    css: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
    isDark: true,
    isGradient: true
  },
  {
    id: 'grad-bold-sunset',
    value: 'grad-bold-sunset',
    label: 'Bold Sunset',
    css: 'linear-gradient(135deg, #FF512F 0%, #DD2476 100%)',
    isDark: true,
    isGradient: true
  },
  {
    id: 'grad-bold-emerald',
    value: 'grad-bold-emerald',
    label: 'Bold Emerald',
    css: 'linear-gradient(135deg, #0F766E 0%, #10B981 100%)',
    isDark: true,
    isGradient: true
  }
];

export const VISUAL_ACCENTS = [
  { id: 'impact-red', color: '#C8102E', label: 'Impact Red' },
  { id: 'royal', color: '#2563EB', label: 'Royal Blue' },
  { id: 'teal', color: '#0D9488', label: 'Deep Teal' },
  { id: 'violet', color: '#7C3AED', label: 'Vivid Violet' },
  { id: 'tangerine', color: '#EA580C', label: 'Tangerine' },
  { id: 'amber', color: '#D97706', label: 'Warm Amber' },
  { id: 'emerald', color: '#059669', label: 'Emerald' },
  { id: 'berry', color: '#DB2777', label: 'Berry Rose' },
  { id: 'sky', color: '#38BDF8', label: 'Sky Cyan' },
  { id: 'carbon', color: '#111827', label: 'Carbon Ink' }
];

export const VISUAL_TEXT_COLORS = [
  { id: 'white', color: '#FFFFFF', label: 'Pure White' },
  { id: 'snow', color: '#F8FAFC', label: 'Soft Snow' },
  { id: 'mist', color: '#E2E8F0', label: 'Cool Mist' },
  { id: 'slate', color: '#475569', label: 'Slate Gray' },
  { id: 'carbon', color: '#18181B', label: 'Carbon Ink' },
  { id: 'navy', color: '#0F172A', label: 'Deep Navy' },
  { id: 'royal', color: '#1E3A8A', label: 'Royal Ink' },
  { id: 'espresso', color: '#3F2E26', label: 'Espresso' },
  { id: 'forest', color: '#14532D', label: 'Forest Ink' },
  { id: 'burgundy', color: '#7F1D1D', label: 'Burgundy Ink' }
];

export const VISUAL_BG_OVERLAY_COLORS = [
  { id: 'navy', color: '#0F172A', label: 'Deep Navy' },
  { id: 'black', color: '#000000', label: 'Pure Black' },
  { id: 'slate', color: '#1E293B', label: 'Slate Dark' },
  { id: 'white', color: '#FFFFFF', label: 'Pure White' },
  { id: 'cream', color: '#F6F5F1', label: 'Warm Cream' },
  { id: 'cobalt', color: '#1D4ED8', label: 'Royal Blue' },
  { id: 'emerald', color: '#065F46', label: 'Deep Emerald' },
  { id: 'crimson', color: '#7F1D1D', label: 'Crimson Dark' }
];

export const VISUAL_BG_IMAGES = [
  { id: '', labelVi: 'Không dùng ảnh nền', labelEn: 'No custom background', url: '' },
  { id: 'bg-ocean-canvas', labelVi: 'Sơn dầu Biển Xanh', labelEn: 'Ocean Canvas', url: '/visual-bgs/bg-ocean-canvas.webp' },
  { id: 'bg-azure-brush', labelVi: 'Cọ Xanh Trắng', labelEn: 'Azure Brush', url: '/visual-bgs/bg-azure-brush.webp' },
  { id: 'bg-frosted-glass', labelVi: 'Kính Mờ Sương', labelEn: 'Frosted Glass', url: '/visual-bgs/bg-frosted-glass.webp' },
  { id: 'bg-cyan-prism', labelVi: 'Kính Sáng Xanh', labelEn: 'Cyan Prism', url: '/visual-bgs/bg-cyan-prism.webp' },
  { id: 'bg-abstract-blue', labelVi: 'Xanh Trừu Tượng', labelEn: 'Abstract Blue', url: '/visual-bgs/bg-abstract-blue.webp' },
  { id: 'bg-abstract-horizon', labelVi: 'Chân Trời Trừu Tượng', labelEn: 'Abstract Horizon', url: '/visual-bgs/bg-abstract-horizon.webp' },
  { id: 'bg-ocean-wave', labelVi: 'Sóng Biển', labelEn: 'Ocean Wave', url: '/visual-bgs/bg-ocean-wave.webp' },
  { id: 'bg-mucha-soft-blue', labelVi: 'Xanh Phấn Mucha', labelEn: 'Mucha Soft Blue', url: '/visual-bgs/bg-mucha-soft-blue.webp' },
  { id: 'bg-leather-texture', labelVi: 'Vân Da Tối', labelEn: 'Leather Texture', url: '/visual-bgs/bg-leather-texture.webp' },
  { id: 'bg-aqua-silk', labelVi: 'Xanh Ngọc', labelEn: 'Aqua Silk', url: '/visual-bgs/bg-aqua-silk.webp' },
  { id: 'bg-aqua-silk-2', labelVi: 'Xanh Ngọc 2', labelEn: 'Aqua Silk 2', url: '/visual-bgs/bg-aqua-silk-2.webp' },
  { id: 'bg-aqua-silk-3', labelVi: 'Xanh Ngọc 3', labelEn: 'Aqua Silk 3', url: '/visual-bgs/bg-aqua-silk-3.webp' },
  { id: 'bg-aqua-silk-4', labelVi: 'Xanh Ngọc 4', labelEn: 'Aqua Silk 4', url: '/visual-bgs/bg-aqua-silk-4.webp' },
  { id: 'bg-aqua-silk-5', labelVi: 'Xanh Ngọc 5', labelEn: 'Aqua Silk 5', url: '/visual-bgs/bg-aqua-silk-5.webp' },
  { id: 'bg-aqua-silk-6', labelVi: 'Xanh Ngọc 6', labelEn: 'Aqua Silk 6', url: '/visual-bgs/bg-aqua-silk-6.webp' },
  { id: 'bg-aqua-silk-7', labelVi: 'Xanh Ngọc 7', labelEn: 'Aqua Silk 7', url: '/visual-bgs/bg-aqua-silk-7.webp' },
  { id: 'bg-aqua-silk-8', labelVi: 'Xanh Ngọc 8', labelEn: 'Aqua Silk 8', url: '/visual-bgs/bg-aqua-silk-8.webp' },
  { id: 'bg-aqua-silk-9', labelVi: 'Xanh Ngọc 9', labelEn: 'Aqua Silk 9', url: '/visual-bgs/bg-aqua-silk-9.webp' },
  { id: 'bg-aqua-silk-10', labelVi: 'Xanh Ngọc 10', labelEn: 'Aqua Silk 10', url: '/visual-bgs/bg-aqua-silk-10.webp' },
  { id: 'bg-cobalt-wash', labelVi: 'Xanh Coban', labelEn: 'Cobalt Wash', url: '/visual-bgs/bg-cobalt-wash.webp' },
  { id: 'bg-cobalt-wash-2', labelVi: 'Xanh Coban 2', labelEn: 'Cobalt Wash 2', url: '/visual-bgs/bg-cobalt-wash-2.webp' },
  { id: 'bg-cobalt-wash-3', labelVi: 'Xanh Coban 3', labelEn: 'Cobalt Wash 3', url: '/visual-bgs/bg-cobalt-wash-3.webp' },
  { id: 'bg-cobalt-wash-4', labelVi: 'Xanh Coban 4', labelEn: 'Cobalt Wash 4', url: '/visual-bgs/bg-cobalt-wash-4.webp' },
  { id: 'bg-cobalt-wash-5', labelVi: 'Xanh Coban 5', labelEn: 'Cobalt Wash 5', url: '/visual-bgs/bg-cobalt-wash-5.webp' },
  { id: 'bg-deep-teal', labelVi: 'Xanh Mòng Két', labelEn: 'Deep Teal', url: '/visual-bgs/bg-deep-teal.webp' },
  { id: 'bg-sage-mist', labelVi: 'Xanh Xô Thơm', labelEn: 'Sage Mist', url: '/visual-bgs/bg-sage-mist.webp' },
  { id: 'bg-sage-mist-2', labelVi: 'Xanh Xô Thơm 2', labelEn: 'Sage Mist 2', url: '/visual-bgs/bg-sage-mist-2.webp' },
  { id: 'bg-forest-moss', labelVi: 'Xanh Rêu', labelEn: 'Forest Moss', url: '/visual-bgs/bg-forest-moss.webp' },
  { id: 'bg-warm-sand', labelVi: 'Cát Ấm', labelEn: 'Warm Sand', url: '/visual-bgs/bg-warm-sand.webp' },
  { id: 'bg-warm-sand-2', labelVi: 'Cát Ấm 2', labelEn: 'Warm Sand 2', url: '/visual-bgs/bg-warm-sand-2.webp' },
  { id: 'bg-warm-sand-3', labelVi: 'Cát Ấm 3', labelEn: 'Warm Sand 3', url: '/visual-bgs/bg-warm-sand-3.webp' },
  { id: 'bg-warm-sand-4', labelVi: 'Cát Ấm 4', labelEn: 'Warm Sand 4', url: '/visual-bgs/bg-warm-sand-4.webp' },
  { id: 'bg-golden-glow', labelVi: 'Nắng Vàng', labelEn: 'Golden Glow', url: '/visual-bgs/bg-golden-glow.webp' },
  { id: 'bg-golden-glow-2', labelVi: 'Nắng Vàng 2', labelEn: 'Golden Glow 2', url: '/visual-bgs/bg-golden-glow-2.webp' },
  { id: 'bg-terracotta-wash', labelVi: 'Đất Nung', labelEn: 'Terracotta Wash', url: '/visual-bgs/bg-terracotta-wash.webp' },
  { id: 'bg-terracotta-wash-2', labelVi: 'Đất Nung 2', labelEn: 'Terracotta Wash 2', url: '/visual-bgs/bg-terracotta-wash-2.webp' },
  { id: 'bg-crimson-dusk', labelVi: 'Đỏ Đô', labelEn: 'Crimson Dusk', url: '/visual-bgs/bg-crimson-dusk.webp' }
];

export const VISUAL_BG_IMAGE_BY_ID = Object.fromEntries(VISUAL_BG_IMAGES.map((b) => [b.id, b]));

export function resolveVisualBgImageUrl(rawBgImage) {
  let clean = String(rawBgImage || '').trim();
  if ((clean.startsWith('"') && clean.endsWith('"')) || (clean.startsWith("'") && clean.endsWith("'"))) {
    clean = clean.slice(1, -1).trim();
  }
  if (!clean) return '';
  if (VISUAL_BG_IMAGE_BY_ID[clean]) return VISUAL_BG_IMAGE_BY_ID[clean].url;
  if (/^(https?:\/\/|\/visual-bgs\/|\/@api\/visuals\/local-bg|data:image\/)/i.test(clean)) return clean;
  if (/^([a-zA-Z]:[\\/]|\/)/.test(clean)) {
    return `/@api/visuals/local-bg?path=${encodeURIComponent(clean)}`;
  }
  return '';
}

export function isDarkHexColor(hex) {
  const s = String(hex || '').trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return false;
  const r = parseInt(s.slice(0, 2), 16);
  const g = parseInt(s.slice(2, 4), 16);
  const b = parseInt(s.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.5;
}

export function resolveCanvasBg(bgColor) {
  const raw = String(bgColor || '').trim();
  const grad = VISUAL_CANVAS_COLORS.find((c) => c.isGradient && c.value === raw);
  if (grad) {
    return { css: grad.css, isDark: Boolean(grad.isDark), isGradient: true };
  }
  const hex = /^#[0-9a-fA-F]{6}$/.test(raw) ? raw.toUpperCase() : '#F6F5F1';
  return { css: hex, isDark: isDarkHexColor(hex), isGradient: false };
}

export const VISUAL_FONT_PAIRS = [
  {
    id: 'editorial-classic',
    label: 'Editorial Classic',
    displayLabel: 'Playfair Display',
    bodyLabel: 'Inter',
    vnSupported: true,
    displayCss: "'Playfair Display', Georgia, serif",
    bodyCss: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
  },
  {
    id: 'magazine-display',
    label: 'Magazine Display',
    displayLabel: 'DM Serif Display',
    bodyLabel: 'DM Sans',
    vnSupported: false,
    displayCss: "'DM Serif Display', Georgia, serif",
    bodyCss: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif"
  },
  {
    id: 'timeless-serif',
    label: 'Timeless Serif',
    displayLabel: 'Libre Baskerville',
    bodyLabel: 'Montserrat',
    vnSupported: false,
    displayCss: "'Libre Baskerville', Georgia, serif",
    bodyCss: "'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif"
  },
  {
    id: 'bold-condensed',
    label: 'Bold Condensed',
    displayLabel: 'Oswald',
    bodyLabel: 'Inter',
    vnSupported: true,
    displayCss: "'Oswald', 'Inter', sans-serif",
    bodyCss: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
  },
  {
    id: 'geometric-modern',
    label: 'Geometric Modern',
    displayLabel: 'League Spartan',
    bodyLabel: 'Manrope',
    vnSupported: true,
    displayCss: "'League Spartan', 'Manrope', sans-serif",
    bodyCss: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif"
  },
  {
    id: 'academic-serif',
    label: 'Academic Serif',
    displayLabel: 'Lora',
    bodyLabel: 'Plus Jakarta Sans',
    vnSupported: true,
    displayCss: "'Lora', Georgia, serif",
    bodyCss: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
  },
  {
    id: 'warm-script',
    label: 'Warm Script',
    displayLabel: 'Dancing Script',
    bodyLabel: 'Quicksand',
    vnSupported: true,
    displayCss: "'Dancing Script', cursive",
    bodyCss: "'Quicksand', -apple-system, BlinkMacSystemFont, sans-serif"
  },
  {
    id: 'handwritten-note',
    label: 'Handwritten Note',
    displayLabel: 'Caveat',
    bodyLabel: 'DM Sans',
    vnSupported: false,
    displayCss: "'Caveat', cursive",
    bodyCss: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif"
  },
  {
    id: 'loubag-circular',
    label: 'Loubag Editorial',
    displayLabel: 'Loubag',
    bodyLabel: 'Circular Std',
    vnSupported: false,
    displayCss: "'Loubag', 'League Spartan', sans-serif",
    bodyCss: "'Circular Std', 'Plus Jakarta Sans', -apple-system, sans-serif"
  },
  {
    id: 'circular-clean',
    label: 'Circular Modern',
    displayLabel: 'Circular Std',
    bodyLabel: 'Inter',
    vnSupported: false,
    displayCss: "'Circular Std', 'Plus Jakarta Sans', sans-serif",
    bodyCss: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
  },
  {
    id: 'apple-sf-pro',
    label: 'Apple SF Pro',
    displayLabel: 'SF Pro Display',
    bodyLabel: 'SF Pro Text',
    vnSupported: true,
    displayCss: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Inter', sans-serif",
    bodyCss: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Inter', sans-serif"
  }
];

export const VISUAL_FONT_PAIR_BY_ID = Object.fromEntries(VISUAL_FONT_PAIRS.map((fp) => [fp.id, fp]));

export const VISUAL_TEMPLATE_GROUPS = [
  { id: 'opening', labelEn: 'Opening', labelVi: 'Opening' },
  { id: 'body', labelEn: 'Body', labelVi: 'Body' },
  { id: 'closing', labelEn: 'Closing', labelVi: 'Closing' }
];

// Each template includes `group` (opening | body | closing) to support grouped UI
// and future same-group JSON text transfer when switching templates.
export const VISUAL_TEMPLATES = [
  {
    id: 'editorial-cover',
    group: 'opening',
    nameVi: 'Ảnh bìa Serif',
    nameEn: 'Editorial Cover',
    descVi: 'Chữ serif lớn, highlight khối màu & CTA',
    descEn: 'Big serif headline, highlight block & CTA',
    badge: 'COVER',
    defaultSurface: 'paper-grain'
  },
  {
    id: 'note-cover',
    group: 'opening',
    fullCanvas: true,
    nameVi: 'Bìa Ghi Chú iOS',
    nameEn: 'Notes Cover',
    descVi: 'Thẻ Apple Notes toàn khung, tiêu đề lớn có pill nhấn & subtitle',
    descEn: 'Full-canvas iOS Notes cover with bold headline pill & subtitle',
    badge: 'NOTE',
    defaultSurface: 'ivory'
  },
  {
    id: 'notif-cover',
    group: 'opening',
    nameVi: 'Bìa Thông Báo',
    nameEn: 'Notification Cover',
    descVi: 'Thẻ thông báo xếp lớp, số nền cỡ lớn, tiêu đề đậm & 3 icon mạng xã hội',
    descEn: 'Stacked notification card, giant watermark number, bold title & social icons',
    badge: 'ALERT',
    defaultSurface: 'ivory'
  },
  {
    id: 'ui-digest',
    group: 'body',
    nameVi: 'Thẻ Tóm Tắt UI',
    nameEn: 'UI Digest Card',
    descVi: 'Thẻ cửa sổ checklist có pill highlight',
    descEn: 'Soft window card with pill highlights & rows',
    badge: 'DIGEST',
    defaultSurface: 'diagonal-hatch'
  },
  {
    id: 'ticket-stack',
    group: 'body',
    nameVi: 'Chuỗi Thẻ Vé',
    nameEn: 'Ticket Stack',
    descVi: '3-4 thẻ viền nét đứt, thẻ nghiêng tạo điểm nhấn',
    descEn: 'Dashed ticket cards with tilted highlight card',
    badge: 'STACK',
    defaultSurface: 'ivory'
  },
  {
    id: 'qa-sticky',
    group: 'body',
    nameVi: 'Thẻ Hỏi Đáp',
    nameEn: 'Q&A Sticky Card',
    descVi: 'Thẻ Question xanh cốm nghiêng đè lên thẻ Answer viền đen bóng cứng',
    descEn: 'Tilted lime Question card overlapping a bold neo-brutalist Answer card',
    badge: 'Q&A',
    defaultSurface: 'graph-grid'
  },
  {
    id: 'pinned-roadmap',
    group: 'body',
    nameVi: 'Lộ Trình Ghim Đinh',
    nameEn: 'Pinned Roadmap',
    descVi: 'Các bước zig-zag nối nét đứt trên nền kẻ',
    descEn: 'Zig-zag step cards with 3D pushpins',
    badge: 'STEPS',
    defaultSurface: 'notebook-ruled'
  },
  {
    id: 'note-body',
    group: 'body',
    nameVi: 'Trang Ghi Chú iOS',
    nameEn: 'Notes Story Card',
    descVi: 'Thẻ Apple Notes kể chuyện có badge số trang & toolbar đáy',
    descEn: 'Floating iOS Notes body card with page counter & note toolbar',
    badge: 'STORY',
    defaultSurface: 'ivory'
  },
  {
    id: 'compare-dodont',
    group: 'body',
    nameVi: "So sánh Do / Don't",
    nameEn: "Do vs Don't Cards",
    descVi: '2 thẻ so sánh song song có pill oval nghiêng & bullet chấm tròn',
    descEn: 'Two side-by-side outlined cards with tilted oval headers',
    badge: "DO/DON'T",
    defaultSurface: 'ivory'
  },
  {
    id: 'compare-split',
    group: 'body',
    nameVi: 'Đối chiếu Trên - Dưới',
    nameEn: 'Split Contrast',
    descVi: 'Chia đôi trên dưới bằng đường kẻ, hộp nhãn nghiêng & checklist',
    descEn: 'Horizontal split layout with tilted accent boxes & bullet rows',
    badge: 'VS SPLIT',
    defaultSurface: 'ivory'
  },
  {
    id: 'compare-myth',
    group: 'body',
    nameVi: 'Lầm tưởng vs Sự thật',
    nameEn: 'Myth vs Truth',
    descVi: '2 thẻ xếp dọc gắn huy hiệu X / Check so sánh đúng sai',
    descEn: 'Stacked fact-check cards with X and check starburst badges',
    badge: 'MYTH',
    defaultSurface: 'ivory'
  },
  {
    id: 'chat-bubbles',
    group: 'body',
    nameVi: 'Hội thoại Tin nhắn',
    nameEn: 'Chat Dialogue',
    descVi: 'Bong bóng chat 2 chiều kèm giờ, tick đọc & thả tim',
    descEn: 'Two-sided messenger bubbles with timestamps, checks & reaction',
    badge: 'CHAT',
    defaultSurface: 'ivory'
  },
  {
    id: 'fanned-bookmark',
    group: 'body',
    nameVi: 'Thẻ Lưu Bài Xòe Quạt',
    nameEn: 'Fanned Bookmark Card',
    descVi: 'Thẻ vuông màu nhấn xòe 3 lớp sau, icon bookmark & CTA lưu bài',
    descEn: 'Centered accent card over fanned backing layers with bookmark badge',
    badge: 'SAVE',
    defaultSurface: 'ivory'
  },
  {
    id: 'social-bento',
    group: 'closing',
    nameVi: 'Thẻ Bài Đăng Bento',
    nameEn: 'Social Bento Card',
    descVi: 'Khung quote mạng xã hội trên lưới Bento',
    descEn: 'Floating social card over bento tile grid',
    badge: 'QUOTE',
    defaultSurface: 'ivory'
  },
  {
    id: 'activity-feed',
    group: 'body',
    nameVi: 'Bảng Tiến Độ',
    nameEn: 'Activity Feed',
    descVi: 'Nhật ký theo mốc thời gian kèm chấm trạng thái',
    descEn: 'Grouped timeline rows with status dots',
    badge: 'LOG',
    defaultSurface: 'ivory'
  },
  {
    id: 'calendar-pins',
    group: 'opening',
    nameVi: 'Lịch Dán Sticky Note',
    nameEn: 'Calendar Sticky Pins',
    descVi: 'Hook chữ đậm + lịch tháng dán giấy note',
    descEn: 'Bold hook + calendar grid with sticky notes',
    badge: 'HOOK',
    defaultSurface: 'ivory'
  },
  {
    id: 'event-list',
    group: 'closing',
    nameVi: 'Danh Sách Lịch Học',
    nameEn: 'Event List UI',
    descVi: 'Lịch sự kiện cột ngày, tag trạng thái & dropdown',
    descEn: 'Crisp event rows with date column & tags',
    badge: 'LIST',
    defaultSurface: 'ivory'
  },
  {
    id: 'testimonial-stack',
    group: 'closing',
    nameVi: 'Review Xếp Chồng',
    nameEn: 'Client Testimonial Stack',
    descVi: 'Tiêu đề 2 dòng + thẻ đánh giá màu nhấn xếp 3 lớp & 5 sao',
    descEn: 'Bold + italic title with 3-layer stacked accent review card',
    badge: 'REVIEW',
    defaultSurface: 'ivory'
  },
  {
    id: 'testimonial-card',
    group: 'closing',
    nameVi: 'Thẻ Đánh Giá Học Viên',
    nameEn: 'Guest Testimonial Card',
    descVi: 'Tiêu đề Display + pill tối màu + thẻ trắng nổi 3 lớp & tick xanh',
    descEn: 'Display title, dark pill subhead & floating 3-layer white card',
    badge: 'GUEST',
    defaultSurface: 'ivory'
  },
  {
    id: 'testimonial-echo',
    group: 'closing',
    nameVi: 'Thẻ Quote Lặp Mờ',
    nameEn: 'Echo Quote Stack',
    descVi: 'Chữ lặp mờ xếp tầng nền sau + thẻ trắng 3 lớp & 5 sao',
    descEn: 'Blurred repeated background typography behind 3-layer white card',
    badge: 'ECHO',
    defaultSurface: 'ivory'
  },
  {
    id: 'closing-outro',
    group: 'closing',
    nameVi: 'Trang Kết Sky CTA',
    nameEn: 'Sky Outro CTA',
    descVi: 'Nền trời gradient, tiêu đề lớn góc dưới trái, pill con trỏ & nút lưu bài',
    descEn: 'Sky gradient closing card with big headline, cursor pill & save CTA',
    badge: 'OUTRO',
    defaultSurface: 'ivory',
    defaultBg: 'linear-gradient(180deg, #4E96EA 0%, #6BB4F1 52%, #A9DDF7 100%)',
    defaultBgDark: true,
    defaultAccent: '#F6FA6B'
  }
];

export const VISUAL_TEMPLATE_BY_ID = Object.fromEntries(VISUAL_TEMPLATES.map((t) => [t.id, t]));

export function formatVisualDate(val) {
  const s = String(val || '').trim();
  if (!s) return '';
  if (/^\d{2}\/\d{2}\/\d{2}$/.test(s)) return s;
  const t = Date.parse(s);
  if (Number.isNaN(t)) return '';
  const d = new Date(t);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
}

function parseDateSort(val) {
  const f = formatVisualDate(val);
  const m = f.match(/^(\d{2})\/(\d{2})\/(\d{2})$/);
  if (m) return Number(`20${m[3]}${m[2]}${m[1]}`);
  return 0;
}

function uid(prefix = 'c') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createDefaultCanvasData(templateId) {
  switch (templateId) {
    case 'editorial-cover':
      return {
        handle: '@teacherspace',
        headline: 'Stop saying [box]"very good"[/box] in *IELTS* Writing',
        cta: 'Swipe to upgrade ->'
      };
    case 'ui-digest':
      return {
        headerTitle: 'Morning digest',
        headerMeta: 'Lesson 04',
        greeting: 'Band 7.5 Checklist',
        topRight: 'Task 2 Essay',
        lead: 'Before submitting, double check [pill]3 grammar traps[/pill], [pill]2 linking words[/pill], and [pill]1 thesis focus[/pill]',
        sectionTitle: 'What needs fixing',
        rows: [
          { title: 'Replace informal phrasal verbs with formal lexis', badge: 'Priority', tone: 'red' },
          { title: 'Check subject-verb agreement in complex clauses', badge: 'Review', tone: 'amber' },
          { title: 'Verify every body paragraph links back to prompt', badge: 'Check', tone: 'purple' }
        ],
        footerLinks: [
          { text: '4 academic collocations ready', action: '->' },
          { text: '2 sample paragraphs included', action: '->' },
          { text: '1 full essay outline', action: '->' }
        ],
        watermark: '@teacherspace'
      };
    case 'ticket-stack':
      return {
        featuredIndex: 1,
        items: [
          { topLeft: 'BAND 5.5', topRight: 'BASIC', title: 'People think technology is good.', subtitle: 'Too general - lacks lexical precision', duration: 'Weak', tone: 'peach' },
          { topLeft: 'BAND 7.5', topRight: 'UPGRADED', title: 'Digital tools streamline daily workflows.', subtitle: 'Clear subject + strong collocation', duration: '+2.0', tone: 'pink' },
          { topLeft: 'BAND 8.0', topRight: 'ACADEMIC', title: 'Automation boosts industrial productivity.', subtitle: 'Concise nominalization & academic tone', duration: 'Top', tone: 'blue' },
          { topLeft: 'TIP', topRight: 'RULE', title: 'Swap "good/bad" for exact verbs', subtitle: 'Always ask: good in what measurable way?', duration: '1m', tone: 'green' }
        ]
      };
    case 'qa-sticky':
      return {
        badgeNum: '3',
        questionTitle: 'Question',
        questionBody: "The theme of the year is 'Empower People to Lead.' For organizations that want to move beyond the slogan and actually implement this, where do they start?",
        answerTitle: 'Answer',
        answerBody: 'Organizations must first build a culture of trust and accountability, then give employees clear goals, right tools, and the freedom to make decisions without fear.',
        authorName: 'Teacher\nSpace',
        authorAvatar: ''
      };
    case 'pinned-roadmap':
      return {
        steps: [
          { num: '01', title: 'Analyze the Prompt', body: 'Underline keywords, topic limits, and the exact question type in 60 seconds.', tone: 'peach', pin: 'orange' },
          { num: '02', title: 'Plan 2 Main Ideas', body: 'Pick one clear reason per body paragraph with a concrete real-world example.', tone: 'blue', pin: 'blue' },
          { num: '03', title: 'Write Clean Intro', body: 'Paraphrase the question in one sentence, then state a direct thesis.', tone: 'purple', pin: 'purple' },
          { num: '04', title: 'Develop Body 1 & 2', body: 'Follow PEEL: Point, Explain why it matters, give Evidence, Link back.', tone: 'peach', pin: 'orange' },
          { num: '05', title: 'Vary Structures', body: 'Mix one complex sentence, one relative clause, and clear referencing.', tone: 'blue', pin: 'blue' },
          { num: '06', title: 'Edit for Accuracy', body: 'Save 3 minutes at the end to scan articles, plurals, and verb tenses.', tone: 'purple', pin: 'purple' }
        ]
      };
    case 'social-bento':
      return {
        authorName: 'Teacher-Space',
        authorHandle: 'Academic Writing Tips',
        initials: 'TS',
        verified: true,
        paragraphs: [
          'Vocabulary = precision, not big words.\nForced idioms lower Coherence.\nNatural collocations raise it.',
          '-> Write clear topic sentences\n-> Support every claim with why\n-> Keep register consistent',
          'Think of grammar as the frame of your argument - once clean, your ideas shine.'
        ],
        footerLeft: 'Writing Insights',
        footerRight: 'by Teacher-Space'
      };
    case 'activity-feed':
      return {
        title: 'Study Log',
        count: '7',
        filterLabel: 'All',
        groups: [
          {
            label: 'TODAY',
            items: [
              { dot: 'amber', title: 'Task 2 Draft', status: 'In Progress', desc: 'Rewriting Body 2 topic sentence...', time: '2m' },
              { dot: 'red', title: 'Listening Sec 3', status: 'Missed 2 Qs', desc: 'Distractor trap on speaker agreement', time: '1h' },
              { dot: 'blue', title: 'Grammar Drill', status: 'Completed', desc: 'Mastered 12 inversion examples', time: '2h' }
            ]
          },
          {
            label: 'YESTERDAY',
            items: [
              { dot: 'blue', title: 'Speaking Part 2', status: 'Completed', desc: '2-minute cue card recorded, 0 long pauses', time: 'yesterday' },
              { dot: 'blue', title: 'Vocab Review', status: 'Completed', desc: '20 Environment collocations', time: 'yesterday' }
            ]
          },
          {
            label: 'THIS WEEK',
            items: [
              { dot: 'red', title: 'Reading T/F/NG', status: 'Needs Focus', desc: 'Confused NOT GIVEN with FALSE on Q19', time: 'Mon' },
              { dot: 'blue', title: 'Mock Test 02', status: 'Completed', desc: 'Overall 7.0 across 4 skills', time: 'Sun' }
            ]
          }
        ]
      };
    case 'calendar-pins':
      return {
        hookLine1: 'This was your study week.',
        hookLine2: 'Until you had a system.',
        viewMode: 'Week',
        highlightDay: 15,
        notes: [
          { text: 'Watched 5 grammar videos. Still froze in Speaking.', x: 14, y: 12, rotate: -6, pin: 'purple' },
          { text: 'Memorized 40 rare words with zero context.', x: 60, y: 10, rotate: 5, pin: 'purple' },
          { text: 'Wrote an essay and hoped the structure worked.', x: 40, y: 39, rotate: -4, pin: 'purple' },
          { text: 'Skipped error review on Listening mistakes.', x: 10, y: 58, rotate: -5, pin: 'purple' },
          { text: 'Practice test dropped 0.5 band. Found out Friday.', x: 62, y: 63, rotate: 6, pin: 'purple' }
        ]
      };
    case 'event-list':
      return {
        userName: 'Alex Nguyen',
        userRole: 'IELTS Mentor',
        initials: 'AN',
        headerTitle: 'Upcoming Sessions',
        filterLabel: 'All',
        ctaLabel: 'Add new',
        showDropdown: true,
        dropdownItems: ['All', 'Upcoming', 'Pending', 'Completed', 'Cancelled'],
        events: [
          { dayNum: '20', dayName: 'FRI', title: 'Writing Task 2 Workshop', badge: 'Upcoming', tone: 'blue', dateText: 'Dec 20 at 7:00 pm', location: 'Room 204' },
          { dayNum: '22', dayName: 'SUN', title: 'Pronunciation Clinic', badge: 'Cancelled', tone: 'red', dateText: 'Dec 22 at 9:30 am', location: 'Online Zoom' },
          { dayNum: '25', dayName: 'WED', title: 'Reading T/F/NG Intensive', badge: 'Pending', tone: 'amber', dateText: 'Dec 25 at 6:00 pm', location: 'Main Studio' },
          { dayNum: '03', dayName: 'MON', title: 'Full Mock Test Review', badge: 'Completed', tone: 'green', dateText: 'Oct 03 at 8:05 am', location: 'Lab A' }
        ]
      };
    case 'note-cover':
      return {
        handle: '@teacherspace',
        folderLabel: 'Notes',
        headline: 'Stop overthinking\n[pill]IELTS[/pill] Writing!',
        subtitle: 'and what actually raises your band score?'
      };
    case 'note-body':
      return {
        pageBadge: '2/4',
        body: 'There came a point when memorizing random band 9 idioms stopped working. Every essay felt stiff, unnatural, and exhausting to write under exam time.\n\nOnce we shifted focus to **clear topic sentences, simple logic, and natural collocations**, writing stopped feeling like a chore - and band scores climbed steadily.'
      };
    case 'compare-dodont':
      return {
        title: "The Do's & Don'ts of IELTS Writing\n(Most Students Get This Wrong)",
        leftLabel: 'Do',
        rightLabel: "Don't",
        leftItems: [
          'Answer every part of the prompt directly',
          'Keep one clear main idea per body paragraph',
          'Use natural academic collocations',
          'Reserve 3 minutes to proofread grammar'
        ],
        rightItems: [
          "Don't memorize generic essay templates",
          "Don't force rare idioms into formal essays",
          "Don't write long sentences without control",
          "Don't skip planning before you start"
        ],
        footer: 'Follow @teacherspace for more tips'
      };
    case 'compare-split':
      return {
        topLeft: 'NO BS GUIDE',
        topRight: '2026',
        topBoxTitle: "THINGS THAT\nDON'T RAISE\nYOUR BAND",
        topItems: [
          'Stuffing rare C2 vocabulary',
          'Writing 350+ rambling words',
          'Memorizing one-size-fits-all intros'
        ],
        bottomBoxTitle: 'THINGS THAT DO',
        bottomItems: [
          'A direct, logical thesis statement',
          'Well-developed ideas with clear examples',
          'Clean grammar with low reader effort'
        ],
        bottomLeft: '@teacherspace',
        bottomRight: 'SWIPE ->'
      };
    case 'compare-myth':
      return {
        title: "Myth or Truth?\nLet's Fact Check!",
        mythLabel: 'MYTH',
        mythText: 'Using complex, fancy words in every sentence automatically gets Band 8.0.',
        truthLabel: 'TRUTH',
        truthText: 'Precision, natural collocations, and clear task response are what actually earn Band 8.0.',
        handle: '@teacherspace'
      };
    case 'testimonial-stack':
      return {
        headingTop: 'Student',
        headingScript: 'Testimonial',
        authorName: 'Minh Anh',
        authorMeta: 'IELTS Overall 7.5 - Writing 7.5',
        quote: 'Before joining the course, I was stuck at 6.0 Writing for months. The clear paragraph frameworks and line-by-line feedback helped me spot my logic gaps immediately. After 8 weeks, writing under exam pressure finally felt natural and structured.',
        rating: 5
      };
    case 'testimonial-card':
      return {
        brandLabel: 'TEACHER SPACE',
        heading: 'Student Testimonial',
        subPill: 'What do they say?',
        authorName: 'Linh Nguyen',
        authorRole: 'IELTS Intensive Student',
        initials: 'LN',
        rating: 5,
        quote: '"I have tried several IELTS classes before, but this system feels completely different in clarity. Every lesson is practical, the feedback is direct, and my Speaking confidence jumped within the first month."',
        footerUrl: 'teacher-space.local'
      };
    case 'testimonial-echo':
      return {
        echoText: 'Band 8.0',
        cardTitle: 'Band 8.0',
        rating: 5,
        message: 'Trust your daily system. Every small focused review, no matter how simple it feels, moves you closer to your target score.'
      };
    case 'chat-bubbles':
      return {
        title: 'Teacher Space',
        messages: [
          { side: 'left', text: 'Hey! How did you jump from 6.0 to 7.5 Writing?', time: '11:47', reaction: false },
          { side: 'right', text: 'I stopped memorizing rare words and focused on clear topic sentences plus 1 concrete example per paragraph.', time: '11:47', reaction: false },
          { side: 'right', text: 'Sending you my checklist now!', time: '11:48', reaction: true },
          { side: 'left', text: 'Haha yes please, thank you!', time: '11:48', reaction: false }
        ]
      };
    case 'fanned-bookmark':
      return {
        topNote: 'Save this post\nfor later',
        kicker: 'Grammar Rules Every Learner Needs',
        title: 'Active vs. Passive\nExplained!',
        description: 'A simple guide to choosing the right voice in IELTS Writing Task 1 and Task 2 without sounding robotic.',
        footerLeft: 'Learn',
        footerCenter: 'Teacher Space',
        footerRight: 'Practice'
      };
    case 'closing-outro':
      return {
        metaCol1Top: 'IELTS WRITING',
        metaCol1Sub: 'IN PRACTICE',
        metaCol2Top: 'STUDY',
        metaCol2Sub: 'TIPS',
        handle: '@teacherspace',
        headline: 'Thank\nYou For\nWatching!',
        pillHandle: '@teacherspace',
        saveText: 'Save this for\nyour next essay'
      };
    case 'notif-cover':
      return {
        brandTop: 'Teacher',
        brandSub: 'Space',
        badgeNum: '03',
        appName: 'Calendar',
        timeLabel: 'Now',
        notifTitle: 'Take Three: Band 7.5+!',
        bgNumber: '03',
        kicker: 'Welcome,',
        headline: 'Writing',
        footerLeft: 'Happy\nNew Week.',
        handle: 'teacherspace'
      };
    default:
      return createDefaultCanvasData('editorial-cover');
  }
}

export function createEmptyCanvas(templateId = 'editorial-cover') {
  const tmpl = VISUAL_TEMPLATE_BY_ID[templateId] || VISUAL_TEMPLATE_BY_ID['editorial-cover'];
  return {
    id: uid('c'),
    template: tmpl.id,
    surfaceOverride: '',
    bgColor: '',
    bgImage: '',
    accentOverride: '',
    data: createDefaultCanvasData(tmpl.id)
  };
}

export function isCanvasDataModified(canvas) {
  if (!canvas) return false;
  const current = JSON.stringify(canvas.data ?? {});
  const defaults = JSON.stringify(createDefaultCanvasData(canvas.template));
  return current !== defaults;
}

function buildStaticVisuals() {
  const list = [];
  for (const [modPath, mod] of Object.entries(visualMetaModules)) {
    const m = modPath.match(/decks\/visuals\/([^/]+)\/meta\.json$/);
    if (!m) continue;
    const slug = m[1];
    const data = mod.default || mod;
    list.push({
      slug,
      title: data.title || slug.replace(/-/g, ' '),
      subtitle: data.subtitle || '',
      ratio: data.ratio || '3:4',
      surface: data.surface || 'ivory',
      canvasCount: Number(data.canvasCount) || 0,
      templates: Array.isArray(data.templates) ? data.templates : [],
      createdAt: formatVisualDate(data.createdAt),
      updatedAt: formatVisualDate(data.updatedAt || data.createdAt)
    });
  }
  list.sort((a, b) => parseDateSort(b.updatedAt || b.createdAt) - parseDateSort(a.updatedAt || a.createdAt));
  return list;
}

let cachedVisuals = buildStaticVisuals();

export function getAllVisuals() {
  return cachedVisuals;
}

export function getVisualBySlug(slug) {
  return cachedVisuals.find((v) => v.slug === slug) || null;
}

export async function fetchAllVisuals() {
  try {
    const resp = await dkFetch('/@api/visuals/list', { cache: 'no-store' });
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.ok && Array.isArray(data.visuals)) {
        cachedVisuals = data.visuals.map((v) => ({
          ...v,
          createdAt: formatVisualDate(v.createdAt),
          updatedAt: formatVisualDate(v.updatedAt || v.createdAt)
        }));
        return cachedVisuals;
      }
    }
  } catch {
    // Fallback to static build list
  }
  return cachedVisuals;
}

export async function loadVisualSet(slug) {
  try {
    const resp = await dkFetch(`/@api/visuals/read?slug=${encodeURIComponent(slug)}`, { cache: 'no-store' });
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.ok && data.visual) {
        return {
          meta: data.meta || getVisualBySlug(slug) || { slug, title: slug },
          visual: data.visual
        };
      }
    }
  } catch {
    // Fallback to static JSON
  }

  const key = `../../decks/visuals/${slug}/visual.json`;
  const loader = visualDocLoaders[key];
  const meta = getVisualBySlug(slug) || { slug, title: slug };
  if (loader) {
    try {
      const mod = await loader();
      const rawVisual = mod.default || mod;
      return { meta, visual: rawVisual };
    } catch {}
  }
  return null;
}

export async function saveVisualSet(slug, visualData) {
  const resp = await dkFetch('/@api/visuals/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug, visual: visualData })
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.ok) {
    throw new Error(data.error || 'Cannot save Visual Studio set.');
  }
  await fetchAllVisuals();
  return data;
}
