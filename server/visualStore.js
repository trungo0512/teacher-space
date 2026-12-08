import fs from 'node:fs';
import path from 'node:path';
import { resolveSafeChildPath } from './securityGuard.js';

export const VISUAL_RATIOS = ['1:1', '4:5', '3:4', '9:16', '16:9'];

export const VISUAL_SURFACES = [
  'ivory',
  'paper-grain',
  'graph-grid',
  'dot-grid',
  'notebook-ruled',
  'diagonal-hatch'
];

export const VISUAL_BG_GRADIENTS = [
  'grad-soft-sky',
  'grad-soft-mist',
  'grad-bold-cobalt',
  'grad-bold-sunset',
  'grad-bold-emerald'
];

export const VISUAL_BG_IMAGES = [
  'bg-ocean-canvas',
  'bg-azure-brush',
  'bg-frosted-glass',
  'bg-cyan-prism',
  'bg-abstract-blue',
  'bg-abstract-horizon',
  'bg-ocean-wave',
  'bg-mucha-soft-blue',
  'bg-leather-texture',
  'bg-aqua-silk',
  'bg-aqua-silk-2',
  'bg-aqua-silk-3',
  'bg-aqua-silk-4',
  'bg-aqua-silk-5',
  'bg-aqua-silk-6',
  'bg-aqua-silk-7',
  'bg-aqua-silk-8',
  'bg-aqua-silk-9',
  'bg-aqua-silk-10',
  'bg-cobalt-wash',
  'bg-cobalt-wash-2',
  'bg-cobalt-wash-3',
  'bg-cobalt-wash-4',
  'bg-cobalt-wash-5',
  'bg-deep-teal',
  'bg-sage-mist',
  'bg-sage-mist-2',
  'bg-forest-moss',
  'bg-warm-sand',
  'bg-warm-sand-2',
  'bg-warm-sand-3',
  'bg-warm-sand-4',
  'bg-golden-glow',
  'bg-golden-glow-2',
  'bg-terracotta-wash',
  'bg-terracotta-wash-2',
  'bg-crimson-dusk'
];

export const VISUAL_TEMPLATES = [
  'editorial-cover',
  'note-cover',
  'ui-digest',
  'ticket-stack',
  'pinned-roadmap',
  'note-body',
  'compare-dodont',
  'compare-split',
  'compare-myth',
  'chat-bubbles',
  'fanned-bookmark',
  'social-bento',
  'testimonial-stack',
  'testimonial-card',
  'testimonial-echo',
  'activity-feed',
  'calendar-pins',
  'event-list',
  'closing-outro',
  'notif-cover',
  'qa-sticky'
];

export const VISUAL_FONT_PAIRS = [
  'editorial-classic',
  'magazine-display',
  'timeless-serif',
  'bold-condensed',
  'geometric-modern',
  'academic-serif',
  'warm-script',
  'handwritten-note',
  'loubag-circular',
  'circular-clean',
  'apple-sf-pro'
];

export function isValidVisualSlug(slug) {
  return typeof slug === 'string' && /^[a-z0-9][a-z0-9_-]{0,95}$/i.test(slug.trim());
}

export function slugifyVisualTitle(name) {
  return String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function formatVisualDateDDMMYY(d = new Date()) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
}

export function parseVisualDateSortVal(val) {
  const s = String(val || '').trim();
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{2})$/);
  if (m) return Number(`20${m[3]}${m[2]}${m[1]}`);
  const t = Date.parse(s);
  if (!Number.isNaN(t)) {
    const dt = new Date(t);
    return Number(
      `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, '0')}${String(dt.getDate()).padStart(2, '0')}`
    );
  }
  return 0;
}

function cleanStr(val, maxLen = 2400) {
  return String(val ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .trim()
    .slice(0, maxLen);
}

function cleanHexColor(val, fallback = '#2563EB') {
  const s = String(val || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toUpperCase() : fallback;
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
        userRole: 'Study Mentor',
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
        footerUrl: 'teacherspace.studio'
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
    default:
      return createDefaultCanvasData('editorial-cover');
  }
}

export function createStarterCanvases() {
  return [
    { id: uid('c'), template: 'editorial-cover', surfaceOverride: 'paper-grain', bgColor: '', accentOverride: '', data: createDefaultCanvasData('editorial-cover') },
    { id: uid('c'), template: 'ui-digest', surfaceOverride: 'diagonal-hatch', bgColor: '', accentOverride: '', data: createDefaultCanvasData('ui-digest') },
    { id: uid('c'), template: 'ticket-stack', surfaceOverride: 'ivory', bgColor: '', accentOverride: '', data: createDefaultCanvasData('ticket-stack') },
    { id: uid('c'), template: 'pinned-roadmap', surfaceOverride: 'notebook-ruled', bgColor: '', accentOverride: '', data: createDefaultCanvasData('pinned-roadmap') },
    { id: uid('c'), template: 'social-bento', surfaceOverride: 'ivory', bgColor: '', accentOverride: '', data: createDefaultCanvasData('social-bento') },
    { id: uid('c'), template: 'activity-feed', surfaceOverride: 'ivory', bgColor: '', accentOverride: '', data: createDefaultCanvasData('activity-feed') },
    { id: uid('c'), template: 'calendar-pins', surfaceOverride: 'ivory', bgColor: '', accentOverride: '', data: createDefaultCanvasData('calendar-pins') },
    { id: uid('c'), template: 'event-list', surfaceOverride: 'ivory', bgColor: '', accentOverride: '', data: createDefaultCanvasData('event-list') }
  ];
}

function normalizeCanvasData(templateId, raw) {
  const def = createDefaultCanvasData(templateId);
  const src = raw && typeof raw === 'object' ? raw : {};

  if (templateId === 'editorial-cover') {
    return {
      handle: cleanStr(src.handle ?? def.handle, 80),
      headline: cleanStr(src.headline ?? def.headline, 360),
      cta: cleanStr(src.cta ?? def.cta, 80)
    };
  }

  if (templateId === 'ui-digest') {
    const rawRows = Array.isArray(src.rows) ? src.rows : def.rows;
    const rawLinks = Array.isArray(src.footerLinks) ? src.footerLinks : def.footerLinks;
    return {
      headerTitle: cleanStr(src.headerTitle ?? def.headerTitle, 80),
      headerMeta: cleanStr(src.headerMeta ?? def.headerMeta, 60),
      greeting: cleanStr(src.greeting ?? def.greeting, 80),
      topRight: cleanStr(src.topRight ?? def.topRight, 60),
      lead: cleanStr(src.lead ?? def.lead, 400),
      sectionTitle: cleanStr(src.sectionTitle ?? def.sectionTitle, 80),
      rows: rawRows.slice(0, 6).map((r) => ({
        title: cleanStr(r?.title, 180),
        badge: cleanStr(r?.badge, 32),
        tone: ['red', 'amber', 'purple', 'blue', 'green'].includes(r?.tone) ? r.tone : 'blue'
      })),
      footerLinks: rawLinks.slice(0, 5).map((l) => ({
        text: cleanStr(l?.text, 120),
        action: cleanStr(l?.action || '->', 16)
      })),
      watermark: cleanStr(src.watermark ?? def.watermark, 80)
    };
  }

  if (templateId === 'ticket-stack') {
    const rawItems = Array.isArray(src.items) ? src.items : def.items;
    const items = rawItems.slice(0, 5).map((it) => ({
      topLeft: cleanStr(it?.topLeft, 40),
      topRight: cleanStr(it?.topRight, 40),
      title: cleanStr(it?.title, 140),
      subtitle: cleanStr(it?.subtitle, 160),
      duration: cleanStr(it?.duration, 24),
      tone: ['peach', 'pink', 'blue', 'green', 'purple'].includes(it?.tone) ? it.tone : 'peach'
    }));
    const idx = Number.isInteger(src.featuredIndex) ? Math.max(-1, Math.min(items.length - 1, src.featuredIndex)) : 1;
    return { featuredIndex: idx, items };
  }

  if (templateId === 'pinned-roadmap') {
    const rawSteps = Array.isArray(src.steps) ? src.steps : def.steps;
    return {
      steps: rawSteps.slice(0, 6).map((st, idx) => ({
        num: cleanStr(st?.num || String(idx + 1).padStart(2, '0'), 10),
        title: cleanStr(st?.title, 80),
        body: cleanStr(st?.body, 260),
        tone: ['peach', 'blue', 'purple', 'green'].includes(st?.tone) ? st.tone : 'peach',
        pin: ['orange', 'blue', 'purple'].includes(st?.pin) ? st.pin : 'orange'
      }))
    };
  }

  if (templateId === 'social-bento') {
    const rawParas = Array.isArray(src.paragraphs) ? src.paragraphs : def.paragraphs;
    return {
      authorName: cleanStr(src.authorName ?? def.authorName, 80),
      authorHandle: cleanStr(src.authorHandle ?? def.authorHandle, 80),
      initials: cleanStr(src.initials ?? def.initials, 4) || 'TS',
      verified: src.verified !== false,
      paragraphs: rawParas.slice(0, 5).map((p) => cleanStr(p, 500)),
      footerLeft: cleanStr(src.footerLeft ?? def.footerLeft, 80),
      footerRight: cleanStr(src.footerRight ?? def.footerRight, 80)
    };
  }

  if (templateId === 'activity-feed') {
    const rawGroups = Array.isArray(src.groups) ? src.groups : def.groups;
    return {
      title: cleanStr(src.title ?? def.title, 60),
      count: cleanStr(src.count ?? def.count, 12),
      filterLabel: cleanStr(src.filterLabel ?? def.filterLabel, 24),
      groups: rawGroups.slice(0, 4).map((g) => ({
        label: cleanStr(g?.label, 40),
        items: (Array.isArray(g?.items) ? g.items : []).slice(0, 4).map((it) => ({
          dot: ['amber', 'red', 'blue', 'green', 'purple'].includes(it?.dot) ? it.dot : 'blue',
          title: cleanStr(it?.title, 60),
          status: cleanStr(it?.status, 32),
          desc: cleanStr(it?.desc, 140),
          time: cleanStr(it?.time, 24)
        }))
      }))
    };
  }

  if (templateId === 'calendar-pins') {
    const rawNotes = Array.isArray(src.notes) ? src.notes : def.notes;
    const dayNum = Number(src.highlightDay);
    return {
      hookLine1: cleanStr(src.hookLine1 ?? def.hookLine1, 100),
      hookLine2: cleanStr(src.hookLine2 ?? def.hookLine2, 100),
      viewMode: src.viewMode === 'Day' ? 'Day' : 'Week',
      highlightDay: Number.isFinite(dayNum) && dayNum >= 1 && dayNum <= 31 ? Math.round(dayNum) : 15,
      notes: rawNotes.slice(0, 6).map((n, i) => {
        const fb = def.notes[i % def.notes.length];
        return {
          text: cleanStr(n?.text, 160),
          x: Number.isFinite(Number(n?.x)) ? Math.max(4, Math.min(76, Number(n.x))) : fb.x,
          y: Number.isFinite(Number(n?.y)) ? Math.max(4, Math.min(76, Number(n.y))) : fb.y,
          rotate: Number.isFinite(Number(n?.rotate)) ? Math.max(-14, Math.min(14, Number(n.rotate))) : fb.rotate,
          pin: ['purple', 'orange', 'blue'].includes(n?.pin) ? n.pin : 'purple'
        };
      })
    };
  }

  if (templateId === 'event-list') {
    const rawEvents = Array.isArray(src.events) ? src.events : def.events;
    const rawDrop = Array.isArray(src.dropdownItems) ? src.dropdownItems : def.dropdownItems;
    return {
      userName: cleanStr(src.userName ?? def.userName, 60),
      userRole: cleanStr(src.userRole ?? def.userRole, 60),
      initials: cleanStr(src.initials ?? def.initials, 4) || 'AN',
      headerTitle: cleanStr(src.headerTitle ?? def.headerTitle, 60),
      filterLabel: cleanStr(src.filterLabel ?? def.filterLabel, 24),
      ctaLabel: cleanStr(src.ctaLabel ?? def.ctaLabel, 24),
      showDropdown: src.showDropdown !== false,
      dropdownItems: rawDrop.slice(0, 6).map((d) => cleanStr(d, 32)).filter(Boolean),
      events: rawEvents.slice(0, 5).map((ev) => ({
        dayNum: cleanStr(ev?.dayNum, 6),
        dayName: cleanStr(ev?.dayName, 8),
        title: cleanStr(ev?.title, 120),
        badge: cleanStr(ev?.badge, 24),
        tone: ['blue', 'red', 'amber', 'green', 'purple'].includes(ev?.tone) ? ev.tone : 'blue',
        dateText: cleanStr(ev?.dateText, 48),
        location: cleanStr(ev?.location, 64)
      }))
    };
  }

  if (templateId === 'note-cover') {
    return {
      handle: cleanStr(src.handle ?? def.handle, 80),
      folderLabel: cleanStr(src.folderLabel ?? def.folderLabel, 40),
      headline: cleanStr(src.headline ?? def.headline, 240),
      subtitle: cleanStr(src.subtitle ?? def.subtitle, 180)
    };
  }

  if (templateId === 'note-body') {
    return {
      pageBadge: cleanStr(src.pageBadge ?? def.pageBadge, 24),
      body: cleanStr(src.body ?? def.body, 2200)
    };
  }

  if (templateId === 'compare-dodont') {
    const rawLeft = Array.isArray(src.leftItems) ? src.leftItems : def.leftItems;
    const rawRight = Array.isArray(src.rightItems) ? src.rightItems : def.rightItems;
    return {
      title: cleanStr(src.title ?? def.title, 220),
      leftLabel: cleanStr(src.leftLabel ?? def.leftLabel, 24),
      rightLabel: cleanStr(src.rightLabel ?? def.rightLabel, 24),
      leftItems: rawLeft.slice(0, 6).map((x) => cleanStr(x, 140)),
      rightItems: rawRight.slice(0, 6).map((x) => cleanStr(x, 140)),
      footer: cleanStr(src.footer ?? def.footer, 100)
    };
  }

  if (templateId === 'compare-split') {
    const rawTop = Array.isArray(src.topItems) ? src.topItems : def.topItems;
    const rawBottom = Array.isArray(src.bottomItems) ? src.bottomItems : def.bottomItems;
    return {
      topLeft: cleanStr(src.topLeft ?? def.topLeft, 48),
      topRight: cleanStr(src.topRight ?? def.topRight, 32),
      topBoxTitle: cleanStr(src.topBoxTitle ?? def.topBoxTitle, 100),
      topItems: rawTop.slice(0, 5).map((x) => cleanStr(x, 140)),
      bottomBoxTitle: cleanStr(src.bottomBoxTitle ?? def.bottomBoxTitle, 100),
      bottomItems: rawBottom.slice(0, 5).map((x) => cleanStr(x, 140)),
      bottomLeft: cleanStr(src.bottomLeft ?? def.bottomLeft, 48),
      bottomRight: cleanStr(src.bottomRight ?? def.bottomRight, 32)
    };
  }

  if (templateId === 'compare-myth') {
    return {
      title: cleanStr(src.title ?? def.title, 180),
      mythLabel: cleanStr(src.mythLabel ?? def.mythLabel, 24),
      mythText: cleanStr(src.mythText ?? def.mythText, 320),
      truthLabel: cleanStr(src.truthLabel ?? def.truthLabel, 24),
      truthText: cleanStr(src.truthText ?? def.truthText, 320),
      handle: cleanStr(src.handle ?? def.handle, 64)
    };
  }

  if (templateId === 'testimonial-stack') {
    const r = Number(src.rating ?? def.rating);
    return {
      headingTop: cleanStr(src.headingTop ?? def.headingTop, 40),
      headingScript: cleanStr(src.headingScript ?? def.headingScript, 40),
      authorName: cleanStr(src.authorName ?? def.authorName, 60),
      authorMeta: cleanStr(src.authorMeta ?? def.authorMeta, 80),
      quote: cleanStr(src.quote ?? def.quote, 900),
      rating: Number.isFinite(r) ? Math.max(1, Math.min(5, Math.round(r))) : 5
    };
  }

  if (templateId === 'testimonial-card') {
    const r = Number(src.rating ?? def.rating);
    return {
      brandLabel: cleanStr(src.brandLabel ?? def.brandLabel, 48),
      heading: cleanStr(src.heading ?? def.heading, 80),
      subPill: cleanStr(src.subPill ?? def.subPill, 60),
      authorName: cleanStr(src.authorName ?? def.authorName, 60),
      authorRole: cleanStr(src.authorRole ?? def.authorRole, 60),
      initials: cleanStr(src.initials ?? def.initials, 4) || 'LN',
      rating: Number.isFinite(r) ? Math.max(1, Math.min(5, Math.round(r))) : 5,
      quote: cleanStr(src.quote ?? def.quote, 900),
      footerUrl: cleanStr(src.footerUrl ?? def.footerUrl, 80)
    };
  }

  if (templateId === 'testimonial-echo') {
    const r = Number(src.rating ?? def.rating);
    return {
      echoText: cleanStr(src.echoText ?? def.echoText, 40),
      cardTitle: cleanStr(src.cardTitle ?? def.cardTitle, 40),
      rating: Number.isFinite(r) ? Math.max(1, Math.min(5, Math.round(r))) : 5,
      message: cleanStr(src.message ?? def.message, 420)
    };
  }

  if (templateId === 'chat-bubbles') {
    const rawMsgs = Array.isArray(src.messages) ? src.messages : def.messages;
    return {
      title: cleanStr(src.title ?? def.title, 60),
      messages: rawMsgs.slice(0, 8).map((m) => ({
        side: m?.side === 'right' ? 'right' : 'left',
        text: cleanStr(m?.text, 360),
        time: cleanStr(m?.time, 24),
        reaction: Boolean(m?.reaction)
      }))
    };
  }

  if (templateId === 'fanned-bookmark') {
    return {
      topNote: cleanStr(src.topNote ?? def.topNote, 80),
      kicker: cleanStr(src.kicker ?? def.kicker, 100),
      title: cleanStr(src.title ?? def.title, 120),
      description: cleanStr(src.description ?? def.description, 320),
      footerLeft: cleanStr(src.footerLeft ?? def.footerLeft, 48),
      footerCenter: cleanStr(src.footerCenter ?? def.footerCenter, 48),
      footerRight: cleanStr(src.footerRight ?? def.footerRight, 48)
    };
  }

  if (templateId === 'closing-outro') {
    return {
      metaCol1Top: cleanStr(src.metaCol1Top ?? def.metaCol1Top, 40),
      metaCol1Sub: cleanStr(src.metaCol1Sub ?? def.metaCol1Sub, 40),
      metaCol2Top: cleanStr(src.metaCol2Top ?? def.metaCol2Top, 40),
      metaCol2Sub: cleanStr(src.metaCol2Sub ?? def.metaCol2Sub, 40),
      handle: cleanStr(src.handle ?? def.handle, 64),
      headline: cleanStr(src.headline ?? def.headline, 180),
      pillHandle: cleanStr(src.pillHandle ?? def.pillHandle, 64),
      saveText: cleanStr(src.saveText ?? def.saveText, 120)
    };
  }

  if (templateId === 'notif-cover') {
    return {
      brandTop: cleanStr(src.brandTop ?? def.brandTop, 40),
      brandSub: cleanStr(src.brandSub ?? def.brandSub, 40),
      badgeNum: cleanStr(src.badgeNum ?? def.badgeNum, 8),
      appName: cleanStr(src.appName ?? def.appName, 40),
      timeLabel: cleanStr(src.timeLabel ?? def.timeLabel, 24),
      notifTitle: cleanStr(src.notifTitle ?? def.notifTitle, 100),
      bgNumber: cleanStr(src.bgNumber ?? def.bgNumber, 8),
      kicker: cleanStr(src.kicker ?? def.kicker, 48),
      headline: cleanStr(src.headline ?? def.headline, 48),
      footerLeft: cleanStr(src.footerLeft ?? def.footerLeft, 80),
      handle: cleanStr(src.handle ?? def.handle, 64)
    };
  }

  if (templateId === 'qa-sticky') {
    const rawAvatar = typeof src.authorAvatar === 'string' ? src.authorAvatar.trim() : '';
    const safeAvatar =
      rawAvatar && /^(https?:\/\/|\/|data:image\/)/i.test(rawAvatar)
        ? rawAvatar.slice(0, 2000000)
        : '';
    return {
      badgeNum: cleanStr(src.badgeNum ?? def.badgeNum, 12),
      questionTitle: cleanStr(src.questionTitle ?? def.questionTitle, 60),
      questionBody: cleanStr(src.questionBody ?? def.questionBody, 600),
      answerTitle: cleanStr(src.answerTitle ?? def.answerTitle, 60),
      answerBody: cleanStr(src.answerBody ?? def.answerBody, 900),
      authorName: cleanStr(src.authorName ?? def.authorName, 100),
      authorAvatar: safeAvatar
    };
  }

  return def;
}

function normalizeCanvas(raw, idx = 0) {
  const template = VISUAL_TEMPLATES.includes(raw?.template) ? raw.template : 'editorial-cover';
  const rawSurfaceOverride =
    raw?.surfaceOverride === 'soft-bento' || raw?.surfaceOverride === 'pastel-tint'
      ? 'ivory'
      : raw?.surfaceOverride;
  const surfaceOverride = VISUAL_SURFACES.includes(rawSurfaceOverride) ? rawSurfaceOverride : '';
  const rawBg = typeof raw?.bgColor === 'string' ? raw.bgColor.trim() : '';
  const bgColor = VISUAL_BG_GRADIENTS.includes(rawBg) ? rawBg : rawBg ? cleanHexColor(rawBg, '') : '';
  let rawBgImg = typeof raw?.bgImage === 'string' ? raw.bgImage.trim() : '';
  if ((rawBgImg.startsWith('"') && rawBgImg.endsWith('"')) || (rawBgImg.startsWith("'") && rawBgImg.endsWith("'"))) {
    rawBgImg = rawBgImg.slice(1, -1).trim();
  }
  const bgImage = VISUAL_BG_IMAGES.includes(rawBgImg)
    ? rawBgImg
    : /^(https?:\/\/|\/visual-bgs\/|\/@api\/visuals\/local-bg|data:image\/|[a-zA-Z]:[\\/]|\/)/i.test(rawBgImg)
      ? rawBgImg.slice(0, 2000000)
      : '';
  const accentOverride = raw?.accentOverride ? cleanHexColor(raw.accentOverride, '') : '';
  const textColor = raw?.textColor ? cleanHexColor(raw.textColor, '') : '';
  const bgOverlayEnabled = Boolean(raw?.bgOverlayEnabled);
  const bgOverlayColor = cleanHexColor(raw?.bgOverlayColor, '#0F172A');
  const rawOverlayOp = Number(raw?.bgOverlayOpacity);
  const bgOverlayOpacity = Number.isFinite(rawOverlayOp)
    ? Math.max(0, Math.min(85, Math.round(rawOverlayOp)))
    : 38;
  return {
    id: cleanStr(raw?.id, 64) || `c-${idx + 1}`,
    template,
    surfaceOverride,
    bgColor,
    bgImage,
    accentOverride,
    textColor,
    bgOverlayEnabled,
    bgOverlayColor,
    bgOverlayOpacity,
    data: normalizeCanvasData(template, raw?.data)
  };
}

export function normalizeVisualData(raw, fallbackTitle = 'Untitled Visual Set') {
  const src = raw && typeof raw === 'object' ? raw : {};
  const ratio = VISUAL_RATIOS.includes(src.ratio) ? src.ratio : '3:4';
  const rawSurface = src.surface === 'soft-bento' || src.surface === 'pastel-tint' ? 'ivory' : src.surface;
  const surface = VISUAL_SURFACES.includes(rawSurface) ? rawSurface : 'ivory';
  const accent = cleanHexColor(src.accent, '#2563EB');
  const fontPair = VISUAL_FONT_PAIRS.includes(src.fontPair) ? src.fontPair : 'editorial-classic';
  const rawCanvases = Array.isArray(src.canvases) ? src.canvases : [];
  const canvases =
    rawCanvases.length > 0
      ? rawCanvases.slice(0, 50).map((c, idx) => normalizeCanvas(c, idx))
      : [normalizeCanvas({ template: 'editorial-cover' }, 0)];

  return {
    version: 1,
    title: cleanStr(src.title, 140) || cleanStr(fallbackTitle, 140) || 'Untitled Visual Set',
    subtitle: cleanStr(src.subtitle, 220),
    ratio,
    surface,
    accent,
    fontPair,
    watermark: cleanStr(src.watermark ?? '@teacherspace', 80),
    updatedAt: cleanStr(src.updatedAt, 32) || formatVisualDateDDMMYY(),
    canvases
  };
}

function buildVisualMeta(slug, visual, existingMeta = null, updatedAt = formatVisualDateDDMMYY()) {
  const templates = [...new Set((visual.canvases || []).map((c) => c.template))];
  return {
    slug,
    title: visual.title,
    subtitle: visual.subtitle || '',
    ratio: visual.ratio || '3:4',
    surface: visual.surface || 'ivory',
    canvasCount: Array.isArray(visual.canvases) ? visual.canvases.length : 0,
    templates,
    createdAt: existingMeta?.createdAt || updatedAt,
    updatedAt
  };
}

export function listVisuals(visualsRoot) {
  const out = [];
  if (!fs.existsSync(visualsRoot)) return out;
  const entries = fs.readdirSync(visualsRoot, { withFileTypes: true });
  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const slug = ent.name;
    if (!isValidVisualSlug(slug)) continue;
    const dir = resolveSafeChildPath(visualsRoot, slug);
    if (!dir) continue;
    const metaFile = path.join(dir, 'meta.json');
    const visualFile = path.join(dir, 'visual.json');
    let meta = {
      slug,
      title: slug.replace(/-/g, ' '),
      subtitle: '',
      ratio: '3:4',
      surface: 'ivory',
      canvasCount: 0,
      templates: [],
      createdAt: '',
      updatedAt: ''
    };
    if (fs.existsSync(metaFile)) {
      try {
        meta = { ...meta, ...JSON.parse(fs.readFileSync(metaFile, 'utf8')), slug };
      } catch {}
    } else if (fs.existsSync(visualFile)) {
      try {
        const parsed = normalizeVisualData(JSON.parse(fs.readFileSync(visualFile, 'utf8')), slug);
        meta = buildVisualMeta(slug, parsed, meta);
      } catch {}
    }
    out.push(meta);
  }
  out.sort((a, b) => {
    const ta = parseVisualDateSortVal(a.updatedAt || a.createdAt);
    const tb = parseVisualDateSortVal(b.updatedAt || b.createdAt);
    if (tb !== ta) return tb - ta;
    return a.slug.localeCompare(b.slug, undefined, { numeric: true });
  });
  return out;
}

export function readVisualFromDisk(visualsRoot, slug) {
  if (!isValidVisualSlug(slug)) return null;
  const dir = resolveSafeChildPath(visualsRoot, slug);
  if (!dir || !fs.existsSync(dir)) return null;
  const metaFile = path.join(dir, 'meta.json');
  const visualFile = path.join(dir, 'visual.json');
  let existingMeta = { slug, title: slug, subtitle: '', ratio: '3:4', surface: 'ivory', canvasCount: 0, templates: [] };
  if (fs.existsSync(metaFile)) {
    try {
      existingMeta = { ...existingMeta, ...JSON.parse(fs.readFileSync(metaFile, 'utf8')), slug };
    } catch {}
  }
  let visual;
  if (fs.existsSync(visualFile)) {
    const parsed = JSON.parse(fs.readFileSync(visualFile, 'utf8'));
    visual = normalizeVisualData(parsed, existingMeta.title || slug);
  } else {
    visual = normalizeVisualData(
      { title: existingMeta.title || slug, subtitle: existingMeta.subtitle || '', canvases: createStarterCanvases() },
      existingMeta.title || slug
    );
  }
  const meta = buildVisualMeta(slug, visual, existingMeta, existingMeta.updatedAt || formatVisualDateDDMMYY());
  return { meta, visual };
}

export function createVisualOnDisk(visualsRoot, { title, subtitle = '', ratio = '3:4', withStarter = true }) {
  const safeTitle = cleanStr(title, 140);
  if (!safeTitle) {
    return { ok: false, status: 400, error: 'Please enter a Visual Studio set title.' };
  }
  fs.mkdirSync(visualsRoot, { recursive: true });
  const baseSlug = slugifyVisualTitle(safeTitle) || `visual-${Date.now()}`;
  let slug = baseSlug;
  let n = 2;
  while (fs.existsSync(path.join(visualsRoot, slug))) {
    slug = `${baseSlug}-${n++}`;
  }
  const dir = resolveSafeChildPath(visualsRoot, slug);
  if (!dir) {
    return { ok: false, status: 400, error: 'Invalid visual set path.' };
  }
  fs.mkdirSync(dir, { recursive: true });
  const todayStr = formatVisualDateDDMMYY();
  const safeRatio = VISUAL_RATIOS.includes(ratio) ? ratio : '3:4';
  const canvases = withStarter ? createStarterCanvases() : [{ id: uid('c'), template: 'editorial-cover', surfaceOverride: '', accentOverride: '', data: createDefaultCanvasData('editorial-cover') }];
  const visual = normalizeVisualData(
    {
      title: safeTitle,
      subtitle,
      ratio: safeRatio,
      surface: 'ivory',
      accent: '#2563EB',
      watermark: '@teacherspace',
      updatedAt: todayStr,
      canvases
    },
    safeTitle
  );
  const meta = buildVisualMeta(slug, visual, { createdAt: todayStr }, todayStr);
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(dir, 'visual.json'), JSON.stringify(visual, null, 2) + '\n', 'utf8');
  return { ok: true, slug, meta, visual };
}

export function saveVisualOnDisk(visualsRoot, slug, rawVisual) {
  if (!isValidVisualSlug(slug)) {
    return { ok: false, status: 400, error: 'Invalid visual slug.' };
  }
  const dir = resolveSafeChildPath(visualsRoot, slug);
  if (!dir) {
    return { ok: false, status: 400, error: 'Invalid visual path.' };
  }
  fs.mkdirSync(dir, { recursive: true });
  const metaFile = path.join(dir, 'meta.json');
  let existingMeta = null;
  if (fs.existsSync(metaFile)) {
    try {
      existingMeta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
    } catch {}
  }
  const todayStr = formatVisualDateDDMMYY();
  const visual = normalizeVisualData({ ...(rawVisual || {}), updatedAt: todayStr }, existingMeta?.title || slug);
  const meta = buildVisualMeta(slug, visual, existingMeta, todayStr);
  fs.writeFileSync(path.join(dir, 'visual.json'), JSON.stringify(visual, null, 2) + '\n', 'utf8');
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n', 'utf8');
  return { ok: true, meta, visual };
}

export function renameVisualOnDisk(visualsRoot, { slug, title, subtitle }) {
  const safeTitle = cleanStr(title, 140);
  if (!isValidVisualSlug(slug) || !safeTitle) {
    return { ok: false, status: 400, error: 'Invalid visual rename parameters.' };
  }
  const dir = resolveSafeChildPath(visualsRoot, slug);
  if (!dir || !fs.existsSync(dir)) {
    return { ok: false, status: 404, error: 'Visual set not found.' };
  }
  const metaFile = path.join(dir, 'meta.json');
  const visualFile = path.join(dir, 'visual.json');
  const existing = readVisualFromDisk(visualsRoot, slug);
  const visual = existing
    ? { ...existing.visual, title: safeTitle }
    : normalizeVisualData({ title: safeTitle }, safeTitle);
  if (typeof subtitle === 'string') {
    visual.subtitle = cleanStr(subtitle, 220);
  }
  const todayStr = formatVisualDateDDMMYY();
  visual.updatedAt = todayStr;
  const meta = buildVisualMeta(slug, visual, existing?.meta, todayStr);
  fs.writeFileSync(visualFile, JSON.stringify(visual, null, 2) + '\n', 'utf8');
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n', 'utf8');
  return { ok: true, meta };
}

export function deleteVisualOnDisk(visualsRoot, slug) {
  if (!isValidVisualSlug(slug)) {
    return { ok: false, status: 400, error: 'Invalid visual slug.' };
  }
  const dir = resolveSafeChildPath(visualsRoot, slug);
  if (!dir || !fs.existsSync(dir)) {
    return { ok: false, status: 404, error: 'Visual set not found.' };
  }
  fs.rmSync(dir, { recursive: true, force: true });
  return { ok: true };
}
