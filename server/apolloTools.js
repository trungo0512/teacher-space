import { tuitionGroups, tuitionStatus } from '../src/lib/tuition.js';
import fs from 'node:fs';
import path from 'node:path';
import { createClassesStore } from './classesStore.js';
import { listQuizzes, readQuizFromDisk } from './quizStore.js';
import { resolveSafeChildPath } from './securityGuard.js';
import { stripDashes } from './apolloStore.js';

const MAX_TOOL_OUTPUT_CHARS = 2200;

const NON_DECK_DIRS = new Set([
  '_template',
  'notes',
  'notes-boards',
  'quizzes',
  'whiteboards',
  'visuals',
  'course-books',
  'ebooks',
  'images'
]);

const BUILTIN_DOCS = [
  { id: 'basic-sb', title: 'Basic - Student Book', level: 'Basic', type: 'Student Book' },
  { id: 'basic-wb', title: 'Basic - Workbook', level: 'Basic', type: 'Workbook' },
  { id: 'foundation-sb', title: 'Foundation - Student Book', level: 'Foundation', type: 'Student Book' },
  { id: 'foundation-wb', title: 'Foundation - Workbook', level: 'Foundation', type: 'Workbook' },
  { id: 'intermediate-sb', title: 'Intermediate - Student Book', level: 'Intermediate', type: 'Student Book' },
  { id: 'intermediate-wb', title: 'Intermediate - Workbook', level: 'Intermediate', type: 'Workbook' }
];

function cleanStr(val, maxLen = 200) {
  return stripDashes(String(val ?? '')).replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function foldVietnamese(val) {
  return String(val ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u0111\u0110]/g, 'd')
    .toLowerCase();
}

function capResult(obj) {
  const raw = stripDashes(JSON.stringify(obj));
  if (raw.length <= MAX_TOOL_OUTPUT_CHARS) return obj;
  return {
    truncated: true,
    preview: raw.slice(0, MAX_TOOL_OUTPUT_CHARS - 80)
  };
}

function readJsonFile(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function computeHcmcNow() {
  const now = new Date();
  try {
    const weekday = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Ho_Chi_Minh',
      weekday: 'short'
    }).format(now);
    const dateParts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).formatToParts(now);
    const getP = (tp) => dateParts.find((p) => p.type === tp)?.value || '';
    const time = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(now);
    return {
      iso: `${getP('year')}-${getP('month')}-${getP('day')}`,
      displayDate: `${getP('day')}/${getP('month')}/${getP('year')}`,
      weekday,
      time
    };
  } catch {
    return {
      iso: now.toISOString().slice(0, 10),
      displayDate: now.toLocaleDateString('en-GB'),
      weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()],
      time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    };
  }
}

function addDaysIso(isoDate, deltaDays) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').slice(0, 10));
  if (!m) return '';
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

function computeClassStatus(cls, todayIso) {
  if (!cls || cls.archived) return 'archived';
  const start = String(cls.startDate || '').trim();
  const end = String(cls.endDate || '').trim();
  if (end && end < todayIso) return 'completed';
  if (start && start > todayIso) return 'upcoming';
  return 'active';
}

function formatTimeSlots(slots = []) {
  if (!Array.isArray(slots) || slots.length === 0) return '';
  return slots
    .map((s) => {
      const days = Array.isArray(s?.days) ? s.days.join('/') : '';
      const time = [s?.startTime, s?.endTime].filter(Boolean).join('-');
      return [days, time].filter(Boolean).join(' ');
    })
    .filter(Boolean)
    .join(', ');
}

function extractTiptapText(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (node.type === 'text' && typeof node.text === 'string') {
    out.push(node.text);
    return out;
  }
  if (Array.isArray(node.content)) {
    for (const child of node.content) {
      extractTiptapText(child, out);
    }
    if (node.type === 'paragraph' || node.type === 'heading' || node.type === 'listItem') {
      out.push('\n');
    }
  }
  return out;
}

function scanDecksOnDisk(decksRoot) {
  const results = [];
  if (!fs.existsSync(decksRoot)) return results;

  const walk = (dir, relParts = []) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const ent of entries) {
      if (!ent.isDirectory()) continue;
      if (relParts.length === 0 && NON_DECK_DIRS.has(ent.name)) continue;
      if (ent.name === 'images' || ent.name.startsWith('.')) continue;

      const nextDir = resolveSafeChildPath(dir, ent.name);
      if (!nextDir) continue;
      const slidesFile = path.join(nextDir, 'slides.json');
      if (fs.existsSync(slidesFile)) {
        const parsed = readJsonFile(slidesFile);
        const slides = Array.isArray(parsed?.slides) ? parsed.slides : [];
        const folder = relParts[0] || '';
        const subfolder = relParts[1] || '';
        results.push({
          slug: ent.name,
          relDir: [...relParts, ent.name].join('/'),
          folder,
          subfolder,
          title: cleanStr(parsed?.title || ent.name, 120),
          subtitle: cleanStr(parsed?.subtitle || '', 160),
          slideCount: slides.length,
          slidesFile
        });
      } else if (relParts.length < 2) {
        walk(nextDir, [...relParts, ent.name]);
      }
    }
  };

  walk(decksRoot, []);
  return results;
}

function scanNotesOnDisk(notesRoot) {
  const results = [];
  if (!fs.existsSync(notesRoot)) return results;
  const entries = fs.readdirSync(notesRoot, { withFileTypes: true });
  for (const ent of entries) {
    if (!ent.isDirectory() || ent.name.startsWith('.')) continue;
    const noteDir = resolveSafeChildPath(notesRoot, ent.name);
    if (!noteDir) continue;
    const meta = readJsonFile(path.join(noteDir, 'meta.json')) || {};
    results.push({
      slug: ent.name,
      title: cleanStr(meta.title || ent.name, 120),
      subtitle: cleanStr(meta.subtitle || '', 140),
      pageCount: Number(meta.pageCount) || 1,
      updatedAt: cleanStr(meta.updatedAt || '', 24),
      noteDir
    });
  }
  return results;
}

function scanDocsOnDisk(decksRoot) {
  const customPath = path.join(decksRoot, 'ebooks', 'ebooks.json');
  const raw = readJsonFile(customPath);
  const custom = Array.isArray(raw)
    ? raw
        .filter((it) => it && it.id && it.title)
        .map((it) => ({
          id: cleanStr(it.id, 80),
          title: cleanStr(it.title, 120),
          level: cleanStr(it.level || '', 40),
          type: cleanStr(it.type || it.format || 'pdf', 40)
        }))
    : [];
  return [...BUILTIN_DOCS, ...custom];
}

function summarizeSlide(slide, index) {
  if (!slide || typeof slide !== 'object') return '';
  const bits = [`#${index + 1} [${slide.type || 'slide'}]`];
  if (slide.title) bits.push(cleanStr(slide.title, 90));
  if (slide.subtitle) bits.push(cleanStr(slide.subtitle, 80));
  if (Array.isArray(slide.body) && slide.body.length > 0) {
    bits.push(slide.body.slice(0, 3).map((b) => cleanStr(b, 80)).join(' | '));
  }
  if (Array.isArray(slide.items) && slide.items.length > 0) {
    const itemTitles = slide.items.slice(0, 4).map((it) => cleanStr(it?.title || it?.label || '', 50)).filter(Boolean);
    if (itemTitles.length > 0) bits.push(itemTitles.join(', '));
  }
  if (Array.isArray(slide.points) && slide.points.length > 0) {
    bits.push(slide.points.slice(0, 3).map((p) => cleanStr(p, 70)).join(' | '));
  }
  if (slide.quote) bits.push(`"${cleanStr(slide.quote, 90)}"`);
  return bits.join(' - ');
}

function toCompactActionProposal(type, payload = {}, summary = '') {
  return {
    type,
    summary: cleanStr(summary || type, 180),
    ...payload
  };
}

export function createTeacherToolRegistry({ rootDir, apolloStore, mailService = null, mailStore = null, gcalService = null }) {
  const getActiveMailAccount = () => mailService?.getPublicConfig?.() || { activeAccountId: '', email: '' };
  const dataDir = path.join(rootDir, 'data');
  const decksRoot = path.join(rootDir, 'decks');
  const notesRoot = path.join(decksRoot, 'notes');
  const quizzesRoot = path.join(decksRoot, 'quizzes');
  const classesStore = createClassesStore({ dataDir });

  const tools = [
    {
      name: 'get_workspace_briefing',
      group: 'briefing',
      mutating: false,
      statusVi: 'Dang xem lich day va danh sach cong viec...',
      statusEn: 'Checking schedule and to-do tasks...',
      description: 'Get today Ho Chi Minh date/time, today scheduled classes, teacher to-do tasks (due today, due this week, overdue, pending), and counts of classes, students, decks, notes, quizzes. Include overdue and upcoming tuition reminders in daily briefings when present. Use get_class_tuition for details.',
      parameters: {
        type: 'object',
        properties: {},
        additionalProperties: false
      },
      async execute(_args = {}, ctx = {}) {
        const now = computeHcmcNow();
        const { classes, students, scores, tuition } = classesStore.getAll();
        const decks = scanDecksOnDisk(decksRoot);
        const notes = scanNotesOnDisk(notesRoot);
        const quizzes = listQuizzes(quizzesRoot);
        let active = 0;
        let upcoming = 0;
        const todayClasses = [];
        for (const c of classes) {
          const st = computeClassStatus(c, now.iso);
          if (st === 'active') active += 1;
          else if (st === 'upcoming') upcoming += 1;
          if (st === 'active') {
            const slots = Array.isArray(c.timeSlots) ? c.timeSlots : [];
            const hasToday = slots.some((s) => Array.isArray(s.days) && s.days.includes(now.weekday));
            if (hasToday) {
              todayClasses.push({
                code: cleanStr(c.code, 16),
                name: cleanStr(c.name, 80),
                schedule: formatTimeSlots(slots),
                room: cleanStr(c.room || c.location || '', 60)
              });
            }
          }
        }
        const rawTasks = Array.isArray(ctx?.clientTasks) ? ctx.clientTasks : [];
        const weekEndIso = addDaysIso(now.iso, 7) || now.iso;
        const pendingTasks = rawTasks.filter((t) => t && !t.done && t.text);
        const toBriefTask = (t) => ({
          text: cleanStr(t.text, 120),
          dueDate: cleanStr(t.dueDate || '', 10),
          priority: cleanStr(t.priority || 'medium', 12)
        });
        const dueToday = [];
        const dueThisWeek = [];
        const overdue = [];
        const upcomingOrNoDate = [];
        for (const t of pendingTasks.slice(0, 16)) {
          const d = cleanStr(t.dueDate || '', 10) || cleanStr(t.remindAt || '', 10);
          const item = toBriefTask({ ...t, dueDate: d });
          if (d && d < now.iso) {
            overdue.push(item);
          } else if (d && d === now.iso) {
            dueToday.push(item);
            dueThisWeek.push(item);
          } else if (d && d > now.iso && d <= weekEndIso) {
            dueThisWeek.push(item);
          } else {
            upcomingOrNoDate.push(item);
          }
        }
        let todayGoogleCalendarEvents = [];
        try {
          if (gcalService) {
            const gCache = gcalService.getCachedEvents();
            if (gCache?.configured && Array.isArray(gCache.events)) {
              todayGoogleCalendarEvents = gCache.events
                .filter((ev) => ev && ev.date === now.iso)
                .slice(0, 12)
                .map((ev) => ({
                  title: cleanStr(ev.title, 90),
                  startTime: ev.allDay ? 'All day' : cleanStr(ev.startTime || '', 10),
                  endTime: cleanStr(ev.endTime || '', 10),
                  location: cleanStr(ev.location || '', 60),
                  calendar: cleanStr(ev.feedLabel || 'Google Calendar', 40)
                }));
            }
          }
        } catch {}

        const bills = tuitionGroups(classes, tuition, now.iso);
        const summarizeBills = groups => ({
          groupCount: groups.length,
          totalAmount: groups.reduce((sum, g) => sum + g.totalAmount, 0),
          groups: groups.slice(0, 3).map(g => ({
            class: g.classCode || g.className, period: g.periodLabel,
            dueDate: g.dueDate, studentCount: g.studentCount, amount: g.totalAmount
          }))
        });
        const tuitionDueSoon = summarizeBills(bills.filter(g => !g.overdue && g.dueDate <= weekEndIso));
        const tuitionOverdue = summarizeBills(bills.filter(g => g.overdue));
        return capResult({
          now,
          tuitionDueSoon,
          tuitionOverdue,
          weekWindow: { start: now.iso, end: weekEndIso },
          counts: {
            activeClasses: active,
            upcomingClasses: upcoming,
            totalClasses: classes.length,
            totalStudents: students.length,
            totalScores: scores.length,
            totalDecks: decks.length,
            totalNotes: notes.length,
            totalQuizzes: quizzes.length,
            totalTasks: rawTasks.length,
            pendingTasks: pendingTasks.length,
            todayGoogleEvents: todayGoogleCalendarEvents.length
          },
          tasks: {
            total: rawTasks.length,
            pending: pendingTasks.length,
            overdue: overdue.slice(0, 8),
            dueToday: dueToday.slice(0, 8),
            dueThisWeek: dueThisWeek.slice(0, 10),
            upcomingOrNoDate: upcomingOrNoDate.slice(0, 6)
          },
          todayClasses: todayClasses.slice(0, 8),
          todayGoogleCalendarEvents,
          recentDecks: decks.slice(0, 5).map((d) => ({ slug: d.slug, title: d.title, folder: d.folder })),
          recentQuizzes: quizzes.slice(0, 5).map((q) => ({ slug: q.slug, title: cleanStr(q.title, 80), questionCount: q.questionCount }))
        });
      }
    },
    {
      name: 'search_workspace',
      group: 'search',
      mutating: false,
      statusVi: 'Dang tim tai lieu, bai giang va lop hoc lien quan...',
      statusEn: 'Searching decks, notes, quizzes, and classes...',
      description: 'Search classes, students, slide decks, notes, quizzes, and course books by keyword.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Keyword to search (can be empty to list top items)' },
          kind: { type: 'string', description: 'Optional filter: all, deck, note, quiz, class, student, doc' }
        },
        required: ['query'],
        additionalProperties: false
      },
      async execute({ query = '', kind = 'all' } = {}) {
        const q = cleanStr(query, 80).toLowerCase();
        const k = cleanStr(kind, 20).toLowerCase() || 'all';
        const match = (text) => !q || String(text || '').toLowerCase().includes(q);
        const hits = [];

        if (k === 'all' || k === 'class' || k === 'student') {
          const { classes, students } = classesStore.getAll();
          if (k === 'all' || k === 'class') {
            for (const c of classes) {
              if (match(`${c.code} ${c.name} ${c.level} ${c.syllabus}`)) {
                hits.push({ kind: 'class', code: c.code, title: cleanStr(c.name, 80), level: cleanStr(c.level, 30) });
              }
              if (hits.length >= 14) break;
            }
          }
          if (k === 'all' || k === 'student') {
            for (const s of students) {
              if (match(`${s.name} ${s.entryLevel} ${s.targetLevel} ${s.note}`)) {
                hits.push({ kind: 'student', id: s.id, title: cleanStr(s.name, 80), target: cleanStr(s.targetLevel, 20) });
              }
              if (hits.length >= 14) break;
            }
          }
        }

        if (k === 'all' || k === 'deck') {
          for (const d of scanDecksOnDisk(decksRoot)) {
            if (match(`${d.slug} ${d.title} ${d.subtitle} ${d.folder} ${d.subfolder}`)) {
              hits.push({ kind: 'deck', slug: d.slug, title: d.title, folder: d.folder, slideCount: d.slideCount });
            }
            if (hits.length >= 14) break;
          }
        }

        if (k === 'all' || k === 'note') {
          for (const n of scanNotesOnDisk(notesRoot)) {
            if (match(`${n.slug} ${n.title} ${n.subtitle}`)) {
              hits.push({ kind: 'note', slug: n.slug, title: n.title, pageCount: n.pageCount });
            }
            if (hits.length >= 14) break;
          }
        }

        if (k === 'all' || k === 'quiz') {
          for (const qz of listQuizzes(quizzesRoot)) {
            if (match(`${qz.slug} ${qz.title} ${qz.subtitle}`)) {
              hits.push({ kind: 'quiz', slug: qz.slug, title: cleanStr(qz.title, 80), questionCount: qz.questionCount });
            }
            if (hits.length >= 14) break;
          }
        }

        if (k === 'all' || k === 'doc') {
          for (const doc of scanDocsOnDisk(decksRoot)) {
            if (match(`${doc.id} ${doc.title} ${doc.level}`)) {
              hits.push({ kind: 'doc', id: doc.id, title: doc.title, level: doc.level });
            }
            if (hits.length >= 14) break;
          }
        }

        return capResult({ query: q, count: hits.length, results: hits.slice(0, 12) });
      }
    },
    {
      name: 'list_classes_and_students',
      group: 'classes',
      mutating: false,
      statusVi: 'Dang kiem tra danh sach lop va hoc sinh...',
      statusEn: 'Checking classes and student roster...',
      description: 'List classes by status (active, upcoming, completed, all) and matching students.',
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', description: 'active, upcoming, completed, or all' },
          classCode: { type: 'string', description: 'Optional class code or name filter' },
          studentQuery: { type: 'string', description: 'Optional student name filter' }
        },
        additionalProperties: false
      },
      async execute({ status = 'active', classCode = '', studentQuery = '' } = {}) {
        const now = computeHcmcNow();
        const { classes, students } = classesStore.getAll();
        const stFilter = cleanStr(status, 20).toLowerCase() || 'active';
        const codeFilter = cleanStr(classCode, 40).toLowerCase();
        const stuFilter = cleanStr(studentQuery, 60).toLowerCase();

        const classById = new Map(classes.map((c) => [c.id, c]));
        const matchedClasses = classes
          .filter((c) => {
            const st = computeClassStatus(c, now.iso);
            if (stFilter !== 'all' && st !== stFilter) return false;
            if (codeFilter) {
              const hay = `${c.code || ''} ${c.name || ''}`.toLowerCase();
              if (!hay.includes(codeFilter)) return false;
            }
            return true;
          })
          .slice(0, 12)
          .map((c) => ({
            id: c.id,
            code: cleanStr(c.code, 16),
            name: cleanStr(c.name, 80),
            status: computeClassStatus(c, now.iso),
            level: cleanStr(c.level, 40),
            schedule: formatTimeSlots(c.timeSlots),
            startDate: c.startDate || '',
            endDate: c.endDate || '',
            feeAmount: Number(c.feeAmount || 0),
            feeCycle: c.feeCycle || 'monthly',
            studentCount: students.filter((s) => Array.isArray(s.classIds) && s.classIds.includes(c.id)).length
          }));

        const matchedClassIds = new Set(matchedClasses.map((c) => c.id));
        const matchedStudents = students
          .filter((s) => {
            if (stuFilter && !String(s.name || '').toLowerCase().includes(stuFilter)) return false;
            if (codeFilter) {
              const ids = Array.isArray(s.classIds) ? s.classIds : [];
              if (!ids.some((id) => matchedClassIds.has(id))) return false;
            }
            return true;
          })
          .slice(0, 20)
          .map((s) => ({
            id: s.id,
            name: cleanStr(s.name, 60),
            classes: (s.classIds || []).map((id) => classById.get(id)?.code).filter(Boolean),
            entry: cleanStr(s.entryLevel, 20),
            target: cleanStr(s.targetLevel, 20),
            note: cleanStr(s.note, 80)
          }));

        return capResult({ classes: matchedClasses, students: matchedStudents });
      }
    },
    {
      name: 'get_student_scores',
      group: 'classes',
      mutating: false,
      statusVi: 'Dang doc bang diem hoc sinh...',
      statusEn: 'Reading student score records...',
      description: 'Read recent score records filtered by student name or class code.',
      parameters: {
        type: 'object',
        properties: {
          studentName: { type: 'string', description: 'Student name filter' },
          classCode: { type: 'string', description: 'Class code or name filter' }
        },
        additionalProperties: false
      },
      async execute({ studentName = '', classCode = '' } = {}) {
        const { classes, students, scores } = classesStore.getAll();
        const stuNeedle = cleanStr(studentName, 60).toLowerCase();
        const clsNeedle = cleanStr(classCode, 40).toLowerCase();
        const stuById = new Map(students.map((s) => [s.id, s]));
        const clsById = new Map(classes.map((c) => [c.id, c]));

        const rows = [];
        for (const sc of scores) {
          const stu = stuById.get(sc.studentId);
          const cls = clsById.get(sc.classId);
          const sName = cleanStr(stu?.name || sc.studentId, 60);
          const cCode = cleanStr(cls?.code || '', 20);
          const cName = cleanStr(cls?.name || '', 60);
          if (stuNeedle && !sName.toLowerCase().includes(stuNeedle)) continue;
          if (clsNeedle && !`${cCode} ${cName}`.toLowerCase().includes(clsNeedle)) continue;
          rows.push({
            student: sName,
            classCode: cCode,
            date: sc.date || '',
            subject: cleanStr(sc.subject, 50),
            score: cleanStr(sc.score, 20),
            note: cleanStr(sc.note, 90)
          });
          if (rows.length >= 20) break;
        }
        return capResult({ count: rows.length, scores: rows });
      }
    },
    {
      name: 'get_class_attendance_homework',
      group: 'classes',
      mutating: false,
      statusVi: 'Dang kiem tra chuyen can va bai tap ve nha...',
      statusEn: 'Checking attendance and homework logs...',
      description: 'Read class attendance (on_time, late, absent) and homework completion (on_time, late, unsubmitted) summary and recent records. Leave classCode and studentName empty to scan ALL classes immediately; never ask the user for classCode when looking up records.',
      parameters: {
        type: 'object',
        properties: {
          classCode: { type: 'string', description: 'Optional class code or name filter' },
          studentName: { type: 'string', description: 'Optional student name filter' },
          limit: { type: 'number', description: 'Max records to return (default 20, max 40)' }
        },
        additionalProperties: false
      },
      async execute({ classCode = '', studentName = '', limit = 20 } = {}) {
        const { classes, students, attendance } = classesStore.getAll();
        const clsNeedle = cleanStr(classCode, 40).toLowerCase();
        const stuNeedle = cleanStr(studentName, 60).toLowerCase();
        const maxRows = Math.max(1, Math.min(40, Number(limit) || 20));
        const clsById = new Map(classes.map((c) => [c.id, c]));
        const stuById = new Map(students.map((s) => [s.id, s]));

        const matched = [];
        for (const row of attendance) {
          if (!row || typeof row !== 'object') continue;
          const cls = clsById.get(row.classId);
          const stu = stuById.get(row.studentId);
          const cCode = cleanStr(cls?.code || '', 20);
          const cName = cleanStr(cls?.name || '', 60);
          const sName = cleanStr(stu?.name || row.studentId, 60);
          if (clsNeedle && !`${cCode} ${cName}`.toLowerCase().includes(clsNeedle)) continue;
          if (stuNeedle && !sName.toLowerCase().includes(stuNeedle)) continue;
          matched.push({
            id: row.id,
            date: row.date || '',
            classCode: cCode,
            className: cName,
            studentName: sName,
            attendance: row.attendance || 'on_time',
            homework: row.homework || 'on_time',
            note: cleanStr(row.note, 90)
          });
        }

        let attOnTime = 0;
        let attLate = 0;
        let attAbsent = 0;
        let hwOnTime = 0;
        let hwLate = 0;
        let hwUnsubmitted = 0;
        for (const r of matched) {
          if (r.attendance === 'late') attLate += 1;
          else if (r.attendance === 'absent') attAbsent += 1;
          else attOnTime += 1;
          if (r.homework === 'late') hwLate += 1;
          else if (r.homework === 'unsubmitted') hwUnsubmitted += 1;
          else hwOnTime += 1;
        }
        const total = matched.length;
        return capResult({
          summary: {
            total,
            attOnTime,
            attLate,
            attAbsent,
            attendanceRate: total ? Math.round(((attOnTime + attLate) / total) * 100) : null,
            hwOnTime,
            hwLate,
            hwUnsubmitted,
            homeworkRate: total ? Math.round(((hwOnTime + hwLate) / total) * 100) : null
          },
          records: matched.slice(0, maxRows)
        });
      }
    },
    {
      name: 'get_class_tuition',
      group: 'classes',
      mutating: false,
      statusVi: 'Dang kiem tra tinh hinh hoc phi...',
      statusEn: 'Checking class tuition records...',
      description: 'Read class tuition collection summary and student payment records filtered by class, student, or status (paid, unpaid, overdue, all). Leave classCode and studentName empty to scan ALL classes immediately; never ask the user for classCode when checking unpaid or overdue tuition.',
      parameters: {
        type: 'object',
        properties: {
          classCode: { type: 'string', description: 'Optional class code or name filter' },
          studentName: { type: 'string', description: 'Optional student name filter' },
          status: { type: 'string', description: 'Optional status filter: paid, unpaid, overdue, or all' }
        },
        additionalProperties: false
      },
      async execute({ classCode = '', studentName = '', status = 'all' } = {}) {
        const { classes, students, tuition } = classesStore.getAll();
        const clsNeedle = cleanStr(classCode, 40).toLowerCase();
        const stuNeedle = cleanStr(studentName, 60).toLowerCase();
        const statusFilter = cleanStr(status, 20).toLowerCase() || 'all';
        const clsById = new Map(classes.map((c) => [c.id, c]));
        const stuById = new Map(students.map((s) => [s.id, s]));

        const matched = [];
        const today = computeHcmcNow().iso;
        for (const row of tuition) {
          if (!row || typeof row !== 'object') continue;
          const cls = clsById.get(row.classId);
          const stu = stuById.get(row.studentId);
          const cCode = cleanStr(cls?.code || '', 20);
          const cName = cleanStr(cls?.name || '', 60);
          const sName = cleanStr(stu?.name || row.studentName || row.studentId, 60);
          const rowStatus = tuitionStatus(row, today);
          if (clsNeedle && !`${cCode} ${cName}`.toLowerCase().includes(clsNeedle)) continue;
          if (stuNeedle && !sName.toLowerCase().includes(stuNeedle)) continue;
          if (statusFilter !== 'all' && rowStatus !== statusFilter) continue;
          matched.push({
            id: row.id,
            classId: row.classId || '',
            classCode: cCode,
            className: cName,
            studentId: row.studentId || '',
            studentName: sName,
            periodLabel: cleanStr(row.periodLabel, 60),
            amount: Number(row.amount || 0),
            status: rowStatus,
            dueDate: row.dueDate || '',
            paidDate: row.paidDate || '',
            note: cleanStr(row.note, 90)
          });
        }

        let paidCount = 0;
        let unpaidCount = 0;
        let overdueCount = 0;
        let totalAmount = 0;
        let paidAmount = 0;
        for (const r of matched) {
          const amt = Math.max(0, Math.round(Number(r.amount || 0)));
          totalAmount += amt;
          if (r.status === 'paid') {
            paidCount += 1;
            paidAmount += amt;
          } else if (r.status === 'overdue') {
            overdueCount += 1;
          } else {
            unpaidCount += 1;
          }
        }
        return capResult({
          summary: {
            totalCount: matched.length,
            paidCount,
            unpaidCount,
            overdueCount,
            totalAmount,
            paidAmount,
            remainingAmount: Math.max(0, totalAmount - paidAmount)
          },
          records: matched.slice(0, 30)
        });
      }
    },
    {
      name: 'read_deck_content',
      group: 'lesson',
      mutating: false,
      statusVi: 'Dang doc noi dung Slide Deck...',
      statusEn: 'Reading Slide Deck outline...',
      description: 'Read title and slide outline of a specific Slide Deck by slug or partial title.',
      parameters: {
        type: 'object',
        properties: {
          slugOrTitle: { type: 'string', description: 'Deck slug or title keywords' }
        },
        required: ['slugOrTitle'],
        additionalProperties: false
      },
      async execute({ slugOrTitle = '' } = {}) {
        const needle = cleanStr(slugOrTitle, 100).toLowerCase();
        const decks = scanDecksOnDisk(decksRoot);
        const found =
          decks.find((d) => d.slug.toLowerCase() === needle) ||
          decks.find((d) => d.slug.toLowerCase().includes(needle) || d.title.toLowerCase().includes(needle));
        if (!found) {
          return {
            found: false,
            error: `Khong tim thay deck "${cleanStr(slugOrTitle, 60)}".`,
            suggestions: decks.slice(0, 6).map((d) => ({ slug: d.slug, title: d.title }))
          };
        }
        const raw = readJsonFile(found.slidesFile);
        const slides = Array.isArray(raw?.slides) ? raw.slides : [];
        const outlines = [];
        let budget = 1750;
        for (let i = 0; i < slides.length; i += 1) {
          const line = summarizeSlide(slides[i], i);
          if (!line) continue;
          if (budget - line.length < 0) break;
          outlines.push(line);
          budget -= line.length + 2;
        }
        return capResult({
          found: true,
          slug: found.slug,
          title: found.title,
          subtitle: found.subtitle,
          folder: found.folder,
          totalSlides: slides.length,
          shownSlides: outlines.length,
          outlines
        });
      }
    },
    {
      name: 'read_note_content',
      group: 'notes',
      mutating: false,
      statusVi: 'Dang doc noi dung Word Note...',
      statusEn: 'Reading Word Note content...',
      description: 'Read plain text content of a Word Note by slug or title.',
      parameters: {
        type: 'object',
        properties: {
          slugOrTitle: { type: 'string', description: 'Note slug or title keywords' }
        },
        required: ['slugOrTitle'],
        additionalProperties: false
      },
      async execute({ slugOrTitle = '' } = {}) {
        const needle = cleanStr(slugOrTitle, 100).toLowerCase();
        const notes = scanNotesOnDisk(notesRoot);
        const found =
          notes.find((n) => n.slug.toLowerCase() === needle) ||
          notes.find((n) => n.slug.toLowerCase().includes(needle) || n.title.toLowerCase().includes(needle));
        if (!found) {
          return {
            found: false,
            error: `Khong tim thay note "${cleanStr(slugOrTitle, 60)}".`,
            suggestions: notes.slice(0, 6).map((n) => ({ slug: n.slug, title: n.title }))
          };
        }
        const noteJson = readJsonFile(path.join(found.noteDir, 'note.json'));
        const pages = Array.isArray(noteJson?.pages) ? noteJson.pages : [];
        const textPages = pages.slice(0, 4).map((p, idx) => {
          const rawText = extractTiptapText(p?.content, []).join(' ').replace(/\s+/g, ' ').trim();
          return {
            page: idx + 1,
            title: cleanStr(p?.title || `Page ${idx + 1}`, 60),
            text: cleanStr(rawText, 750)
          };
        });
        return capResult({
          found: true,
          slug: found.slug,
          title: found.title,
          pageCount: pages.length || found.pageCount,
          pages: textPages
        });
      }
    },
    {
      name: 'read_quiz_content',
      group: 'quiz',
      mutating: false,
      statusVi: 'Dang doc danh sach cau hoi Quiz...',
      statusEn: 'Reading Quiz questions...',
      description: 'Read questions inside a Quiz by slug or title.',
      parameters: {
        type: 'object',
        properties: {
          slugOrTitle: { type: 'string', description: 'Quiz slug or title keywords' }
        },
        required: ['slugOrTitle'],
        additionalProperties: false
      },
      async execute({ slugOrTitle = '' } = {}) {
        const needle = cleanStr(slugOrTitle, 100).toLowerCase();
        const quizzes = listQuizzes(quizzesRoot);
        const found =
          quizzes.find((q) => q.slug.toLowerCase() === needle) ||
          quizzes.find((q) => q.slug.toLowerCase().includes(needle) || String(q.title || '').toLowerCase().includes(needle));
        if (!found) {
          return {
            found: false,
            error: `Khong tim thay quiz "${cleanStr(slugOrTitle, 60)}".`,
            suggestions: quizzes.slice(0, 6).map((q) => ({ slug: q.slug, title: cleanStr(q.title, 70) }))
          };
        }
        const full = readQuizFromDisk(quizzesRoot, found.slug);
        const qs = Array.isArray(full?.quiz?.questions) ? full.quiz.questions : [];
        const items = qs.slice(0, 12).map((q, idx) => ({
          no: idx + 1,
          type: q.type,
          prompt: cleanStr(q.questionText || q.instruction || '', 120)
        }));
        return capResult({
          found: true,
          slug: found.slug,
          title: cleanStr(full?.meta?.title || found.title, 100),
          totalQuestions: qs.length,
          questions: items
        });
      }
    },
    {
      name: 'recall_memory_and_history',
      group: 'memory',
      mutating: false,
      statusVi: 'Dang tim lai ghi nho va cac cuoc tro chuyen cu...',
      statusEn: 'Searching saved memory and past chats...',
      description: 'Search teacher profile, saved memory notes, and past chat sessions.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Topic or keyword to look up in memory and past chats' }
        },
        required: ['query'],
        additionalProperties: false
      },
      async execute({ query = '' } = {}) {
        const { userProfile, memoryItems } = apolloStore.readProfileAndMemory();
        const daily = apolloStore.readDailyNotes({ days: 2 });
        const pastSessions = apolloStore.searchSessions(query, 4);
        const q = cleanStr(query, 60).toLowerCase();
        const matchedMem = q
          ? memoryItems.filter((m) => m.text.toLowerCase().includes(q))
          : memoryItems.slice(-8);
        return capResult({
          userProfile: cleanStr(userProfile, 260),
          memoryItems: (matchedMem.length > 0 ? matchedMem : memoryItems.slice(-5)).slice(0, 8),
          dailyNotes: daily.entries,
          pastSessions
        });
      }
    },
    {
      name: 'save_memory',
      group: 'memory',
      mutating: false,
      statusVi: 'Dang luu ghi nho cho nhung lan sau...',
      statusEn: 'Saving note to long-term memory...',
      description: 'Save a short persistent preference or teaching rule to MEMORY.md.',
      parameters: {
        type: 'object',
        properties: {
          fact: { type: 'string', description: 'Short 1-sentence preference or fact to remember' },
          category: { type: 'string', description: 'general, style, class, or workflow' }
        },
        required: ['fact'],
        additionalProperties: false
      },
      async execute({ fact = '', category = 'general' } = {}) {
        const res = apolloStore.addMemoryItem(fact, category);
        if (!res.ok) return { ok: false, error: res.error };
        return { ok: true, saved: res.item, deduplicated: Boolean(res.deduplicated) };
      }
    },
    {
      name: 'propose_create_deck',
      group: 'lesson',
      mutating: true,
      statusVi: 'Dang chuan bi ban thao Slide Deck...',
      statusEn: 'Preparing Slide Deck draft...',
      description: 'Create a new Slide Deck proposal for user approval (or auto-apply).',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          subtitle: { type: 'string' },
          folderId: { type: 'string', description: 'Default slide-decks or lesson-decks' },
          slides: {
            type: 'array',
            description: 'Array of slides (cover, toc, editorial, split, grid, compare, steps, stats, quote, closing)',
            items: {
              type: 'object',
              properties: {
                type: {
                  type: 'string',
                  enum: ['cover', 'toc', 'editorial', 'split', 'grid', 'compare', 'steps', 'stats', 'quote', 'closing']
                },
                kicker: { type: 'string' },
                title: { type: 'string' },
                subtitle: { type: 'string' },
                body: { type: 'array', items: { type: 'string' } },
                points: { type: 'array', items: { type: 'string' } },
                noteLabel: { type: 'string' },
                note: { type: 'string' },
                quote: { type: 'string' },
                author: { type: 'string' }
              },
              required: ['type']
            }
          }
        },
        required: ['title', 'slides'],
        additionalProperties: false
      },
      async execute(args = {}) {
        return {
          proposal: toCompactActionProposal(
            'create_deck',
            {
              folderId: cleanStr(args.folderId || 'slide-decks', 60),
              title: cleanStr(args.title, 100),
              subtitle: cleanStr(args.subtitle || '', 180),
              slides: Array.isArray(args.slides) ? args.slides.slice(0, 16) : []
            },
            `Create Slide Deck "${cleanStr(args.title, 80)}"`
          )
        };
      }
    },
    {
      name: 'propose_create_note',
      group: 'notes',
      mutating: true,
      statusVi: 'Dang chuan bi ban thao Word Note...',
      statusEn: 'Preparing Word Note draft...',
      description: 'Create a new structured Word Note proposal.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          subtitle: { type: 'string' },
          nodes: {
            type: 'array',
            description: 'Structured note blocks',
            items: {
              type: 'object',
              properties: {
                type: { type: 'string', enum: ['heading', 'paragraph', 'bulletList', 'orderedList', 'callout'] },
                level: { type: 'number', description: 'Heading level 1, 2, or 3' },
                text: { type: 'string', description: 'Block text content' },
                items: { type: 'array', items: { type: 'string' }, description: 'List items for bulletList/orderedList' }
              },
              required: ['type']
            }
          }
        },
        required: ['title', 'nodes'],
        additionalProperties: false
      },
      async execute(args = {}) {
        const rawNodes = Array.isArray(args.nodes) ? args.nodes.slice(0, 40) : [];
        const normalizedNodes = rawNodes
          .map((nd) => {
            if (!nd || typeof nd !== 'object') return null;
            if (Array.isArray(nd.content)) return nd;
            const nType = cleanStr(nd.type || 'paragraph', 24);
            const txt = cleanStr(nd.text || '', 1200);
            if (nType === 'bulletList' || nType === 'orderedList') {
              const listItems = (Array.isArray(nd.items) ? nd.items : txt ? [txt] : [])
                .map((it) => cleanStr(it, 500))
                .filter(Boolean)
                .map((it) => ({
                  type: 'listItem',
                  content: [{ type: 'paragraph', content: [{ type: 'text', text: it }] }]
                }));
              if (listItems.length === 0) return null;
              return { type: nType, content: listItems };
            }
            if (!txt) return null;
            if (nType === 'heading') {
              const lvl = Math.max(1, Math.min(3, Number(nd.level) || 2));
              return { type: 'heading', attrs: { level: lvl }, content: [{ type: 'text', text: txt }] };
            }
            if (nType === 'callout') {
              return {
                type: 'callout',
                attrs: { tone: 'tip' },
                content: [{ type: 'paragraph', content: [{ type: 'text', text: txt }] }]
              };
            }
            return { type: 'paragraph', content: [{ type: 'text', text: txt }] };
          })
          .filter(Boolean);
        return {
          proposal: toCompactActionProposal(
            'create_note',
            {
              title: cleanStr(args.title, 100),
              subtitle: cleanStr(args.subtitle || '', 140),
              nodes: normalizedNodes
            },
            `Create Word Note "${cleanStr(args.title, 80)}"`
          )
        };
      }
    },
    {
      name: 'propose_create_quiz',
      group: 'quiz',
      mutating: true,
      statusVi: 'Dang chuan bi bo cau hoi Quiz...',
      statusEn: 'Preparing Quiz draft...',
      description: 'Create a new Quiz proposal with well-formed questions. For questions in the same exercise/part, reuse the exact same instruction string so Auto Batch groups them together; put per-item hints in questionText.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          subtitle: { type: 'string' },
          questions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                type: {
                  type: 'string',
                  enum: ['mcq_single', 'mcq_multi', 'true_false', 'fill_blank', 'short_answer', 'free_text']
                },
                instruction: {
                  type: 'string',
                  description: 'Shared exercise instruction. Use the exact same string across questions in the same exercise so Batch View merges them under one header; put per-question hints in questionText.'
                },
                questionText: { type: 'string', description: 'The question prompt (use [1], [2] for fill_blank)' },
                options: {
                  type: 'array',
                  description: 'Answer choices for mcq_single, mcq_multi, or true_false',
                  items: {
                    type: 'object',
                    properties: {
                      text: { type: 'string' },
                      isCorrect: { type: 'boolean' },
                      explanation: { type: 'string' }
                    },
                    required: ['text', 'isCorrect']
                  }
                },
                blanks: {
                  type: 'array',
                  description: 'For fill_blank: accepted answers per blank',
                  items: {
                    type: 'object',
                    properties: {
                      label: { type: 'string' },
                      acceptedAnswers: { type: 'array', items: { type: 'string' } },
                      explanation: { type: 'string' }
                    }
                  }
                },
                shortAnswer: {
                  type: 'object',
                  properties: {
                    acceptedAnswers: { type: 'array', items: { type: 'string' } },
                    maxWords: { type: 'number' }
                  }
                },
                generalExplanation: { type: 'string', description: 'Brief explanation in Vietnamese or English' }
              },
              required: ['type', 'questionText']
            }
          }
        },
        required: ['title', 'questions'],
        additionalProperties: false
      },
      async execute(args = {}) {
        const ALLOWED_Q = new Set(['mcq_single', 'mcq_multi', 'true_false', 'fill_blank', 'short_answer', 'free_text']);
        const rawQs = Array.isArray(args.questions) ? args.questions.slice(0, 40) : [];
        const qs = rawQs
          .map((q) => {
            if (!q || typeof q !== 'object') return null;
            const rawType = cleanStr(q.type || 'mcq_single', 24).toLowerCase();
            const qType = ALLOWED_Q.has(rawType) ? rawType : 'mcq_single';
            const qText = cleanStr(q.questionText || q.question || q.prompt || q.title || '', 800);
            if (!qText) return null;
            const out = {
              type: qType,
              instruction: cleanStr(q.instruction || '', 200),
              questionText: qText,
              points: 1,
              generalExplanation: cleanStr(q.generalExplanation || q.explanation || '', 600)
            };
            if (qType === 'mcq_single' || qType === 'mcq_multi' || qType === 'true_false') {
              const rawOpts = Array.isArray(q.options) ? q.options : [];
              const opts = rawOpts
                .map((op) => {
                  if (typeof op === 'string') return { text: cleanStr(op, 240), isCorrect: false, explanation: '' };
                  if (!op || typeof op !== 'object') return null;
                  const txt = cleanStr(op.text || op.label || '', 240);
                  if (!txt) return null;
                  return {
                    text: txt,
                    isCorrect: Boolean(op.isCorrect),
                    explanation: cleanStr(op.explanation || '', 240)
                  };
                })
                .filter(Boolean);
              if (qType === 'true_false' && opts.length === 0) {
                opts.push({ text: 'True', isCorrect: true, explanation: '' }, { text: 'False', isCorrect: false, explanation: '' });
              }
              if (opts.length > 0 && !opts.some((o) => o.isCorrect)) {
                opts[0].isCorrect = true;
              }
              out.options = opts;
            } else if (qType === 'fill_blank') {
              out.blanks = Array.isArray(q.blanks) ? q.blanks : [];
            } else if (qType === 'short_answer') {
              out.shortAnswer = q.shortAnswer && typeof q.shortAnswer === 'object' ? q.shortAnswer : { acceptedAnswers: [] };
            } else if (qType === 'free_text') {
              out.writing = q.writing && typeof q.writing === 'object' ? q.writing : { maxWords: 250 };
            }
            return out;
          })
          .filter(Boolean);

        return {
          proposal: toCompactActionProposal(
            'create_quiz',
            {
              title: cleanStr(args.title, 120),
              subtitle: cleanStr(args.subtitle || '', 180),
              questions: qs
            },
            `Create Quiz "${cleanStr(args.title, 80)}" (${qs.length} Qs)`
          )
        };
      }
    },
    {
      name: 'propose_create_class',
      group: 'classes',
      mutating: true,
      statusVi: 'Dang chuan bi thong tin lop hoc moi...',
      statusEn: 'Preparing new class draft...',
      description: 'Create a new Class (with optional students array) proposal.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          code: { type: 'string' },
          teacher: { type: 'string' },
          level: { type: 'string' },
          startDate: { type: 'string' },
          endDate: { type: 'string' },
          timeSlots: { type: 'array', items: { type: 'object' } },
          note: { type: 'string' },
          students: { type: 'array', items: { type: 'object' } }
        },
        required: ['name'],
        additionalProperties: false
      },
      async execute(args = {}) {
        const name = cleanStr(args.name, 100);
        const students = Array.isArray(args.students) ? args.students.slice(0, 30) : [];
        return {
          proposal: toCompactActionProposal(
            'create_class',
            {
              name,
              code: cleanStr(args.code || '', 16),
              teacher: cleanStr(args.teacher || '', 80),
              level: cleanStr(args.level || '', 60),
              startDate: cleanStr(args.startDate || '', 24),
              endDate: cleanStr(args.endDate || '', 24),
              timeSlots: Array.isArray(args.timeSlots) ? args.timeSlots.slice(0, 7) : [],
              note: cleanStr(args.note || '', 500),
              students
            },
            students.length > 0 ? `Create Class "${name}" + ${students.length} student(s)` : `Create Class "${name}"`
          )
        };
      }
    },
    {
      name: 'propose_create_students',
      group: 'classes',
      mutating: true,
      statusVi: 'Dang chuan bi danh sach hoc sinh...',
      statusEn: 'Preparing new student entries...',
      description: 'Add one or more students to existing classes.',
      parameters: {
        type: 'object',
        properties: {
          students: { type: 'array', items: { type: 'object' } }
        },
        required: ['students'],
        additionalProperties: false
      },
      async execute(args = {}) {
        const list = Array.isArray(args.students) ? args.students.slice(0, 30) : [];
        return {
          proposal: toCompactActionProposal(
            'create_students',
            { students: list },
            `Add ${list.length} student(s)`
          )
        };
      }
    },
    {
      name: 'propose_add_score',
      group: 'classes',
      mutating: true,
      statusVi: 'Dang chuan bi nhap diem cho hoc sinh...',
      statusEn: 'Preparing score entry...',
      description: 'Record a score for a student (in auto mode saves immediately; in manual mode shows Apply card).',
      parameters: {
        type: 'object',
        properties: {
          studentName: { type: 'string' },
          classCode: { type: 'string' },
          subject: { type: 'string' },
          score: { type: 'string' },
          date: { type: 'string' },
          note: { type: 'string' }
        },
        required: ['studentName', 'subject', 'score'],
        additionalProperties: false
      },
      async execute(args = {}, { executionMode = 'manual' } = {}) {
        const { classes, students } = classesStore.getAll();
        const sNeedle = cleanStr(args.studentName, 80).toLowerCase();
        const cNeedle = cleanStr(args.classCode || '', 24).toLowerCase();
        const student = students.find((s) => String(s.name || '').toLowerCase().includes(sNeedle));
        const cls = cNeedle
          ? classes.find((c) => `${c.code || ''} ${c.name || ''}`.toLowerCase().includes(cNeedle))
          : null;

        if (executionMode === 'auto' && student) {
          const saved = classesStore.saveScore({
            studentId: student.id,
            classId: cls?.id || '',
            subject: cleanStr(args.subject, 80),
            score: cleanStr(args.score, 32),
            date: cleanStr(args.date || '', 20),
            note: cleanStr(args.note || '', 400)
          });
          if (saved.ok) {
            return {
              autoApplied: true,
              savedScore: {
                student: student.name,
                subject: saved.item.subject,
                score: saved.item.score,
                date: saved.item.date
              }
            };
          }
        }

        return {
          proposal: toCompactActionProposal(
            'add_score',
            {
              studentId: student?.id || '',
              studentName: student?.name || cleanStr(args.studentName, 80),
              classId: cls?.id || '',
              classCode: cls?.code || cleanStr(args.classCode || '', 16),
              subject: cleanStr(args.subject, 80),
              score: cleanStr(args.score, 32),
              date: cleanStr(args.date || '', 20),
              note: cleanStr(args.note || '', 400)
            },
            `Add score ${cleanStr(args.score, 20)} (${cleanStr(args.subject, 40)}) for ${student?.name || cleanStr(args.studentName, 50)}`
          )
        };
      }
    },
    {
      name: 'propose_log_attendance_homework',
      group: 'classes',
      mutating: true,
      statusVi: 'Dang chuan bi ghi diem danh va bai tap...',
      statusEn: 'Preparing attendance and homework log...',
      description: 'Log or update attendance (on_time, late, absent) and homework (on_time, late, unsubmitted) for a student in a class. Auto mode applies immediately; Manual mode shows Apply card.',
      parameters: {
        type: 'object',
        properties: {
          classCode: { type: 'string', description: 'Class code or name' },
          studentName: { type: 'string', description: 'Student full or partial name' },
          date: { type: 'string', description: 'Session date YYYY-MM-DD or DD/MM/YYYY' },
          attendance: { type: 'string', description: 'on_time, late, or absent' },
          homework: { type: 'string', description: 'on_time, late, or unsubmitted' },
          note: { type: 'string' }
        },
        required: ['classCode', 'studentName'],
        additionalProperties: false
      },
      async execute(args = {}, { executionMode = 'manual' } = {}) {
        const { classes, students } = classesStore.getAll();
        const cNeedle = cleanStr(args.classCode, 40).toLowerCase();
        const sNeedle = cleanStr(args.studentName, 80).toLowerCase();
        const cls = classes.find((c) => `${c.code || ''} ${c.name || ''}`.toLowerCase().includes(cNeedle));
        const student = students.find((s) => String(s.name || '').toLowerCase().includes(sNeedle));
        const att = ['on_time', 'late', 'absent'].includes(cleanStr(args.attendance || 'on_time', 20).toLowerCase())
          ? cleanStr(args.attendance || 'on_time', 20).toLowerCase()
          : 'on_time';
        const hw = ['on_time', 'late', 'unsubmitted'].includes(cleanStr(args.homework || 'on_time', 20).toLowerCase())
          ? cleanStr(args.homework || 'on_time', 20).toLowerCase()
          : 'on_time';
        const dateVal = cleanStr(args.date || '', 24);
        const noteVal = cleanStr(args.note || '', 300);

        if (executionMode === 'auto' && cls && student) {
          const saved = classesStore.saveAttendance({
            classId: cls.id,
            studentId: student.id,
            date: dateVal,
            attendance: att,
            homework: hw,
            note: noteVal
          });
          if (saved.ok) {
            return {
              autoApplied: true,
              savedAttendance: {
                classCode: cls.code,
                student: student.name,
                date: saved.item.date,
                attendance: saved.item.attendance,
                homework: saved.item.homework,
                note: saved.item.note
              }
            };
          }
        }

        const cLabel = cls?.code || cleanStr(args.classCode, 16);
        const sLabel = student?.name || cleanStr(args.studentName, 50);
        return {
          proposal: toCompactActionProposal(
            'log_attendance_homework',
            {
              classId: cls?.id || '',
              classCode: cls?.code || cleanStr(args.classCode, 16),
              className: cls?.name || '',
              studentId: student?.id || '',
              studentName: sLabel,
              date: dateVal,
              attendance: att,
              homework: hw,
              note: noteVal
            },
            `Log attendance (${att}) & homework (${hw}) for ${sLabel} (${cLabel})`
          )
        };
      }
    },
    {
      name: 'propose_add_tuition',
      group: 'classes',
      mutating: true,
      statusVi: 'Dang tao de xuat khoan hoc phi...',
      statusEn: 'Preparing tuition record proposal...',
      description: 'Propose adding a tuition billing record for a student in a class. ALWAYS requires 1-click user confirmation even in Auto mode.',
      parameters: {
        type: 'object',
        properties: {
          classCode: { type: 'string', description: 'Class code or name' },
          studentName: { type: 'string', description: 'Student full or partial name' },
          periodLabel: { type: 'string', description: 'Billing period (e.g. Dec 2026 or Course 1)' },
          amount: { type: 'number', description: 'Tuition amount in VND (defaults to class feeAmount if omitted)' },
          dueDate: { type: 'string', description: 'Due date YYYY-MM-DD or DD/MM/YYYY' },
          status: { type: 'string', description: 'paid, unpaid, or overdue (default unpaid)' },
          note: { type: 'string' }
        },
        required: ['classCode', 'studentName', 'periodLabel'],
        additionalProperties: false
      },
      async execute(args = {}) {
        const { classes, students } = classesStore.getAll();
        const cNeedle = cleanStr(args.classCode, 40).toLowerCase();
        const sNeedle = cleanStr(args.studentName, 80).toLowerCase();
        const cls = classes.find((c) => `${c.code || ''} ${c.name || ''}`.toLowerCase().includes(cNeedle));
        const student = students.find((s) => String(s.name || '').toLowerCase().includes(sNeedle));
        const rawAmt = Number(args.amount);
        const amount = Number.isFinite(rawAmt) && rawAmt > 0 ? Math.round(rawAmt) : Math.max(0, Math.round(Number(cls?.feeAmount || 0)));
        const rawStatus = cleanStr(args.status || 'unpaid', 20).toLowerCase();
        const status = ['paid', 'unpaid', 'overdue'].includes(rawStatus) ? rawStatus : 'unpaid';
        const periodLabel = cleanStr(args.periodLabel, 80);
        const cLabel = cls?.code || cleanStr(args.classCode, 16);
        const sLabel = student?.name || cleanStr(args.studentName, 50);

        return {
          proposal: toCompactActionProposal(
            'add_tuition',
            {
              classId: cls?.id || '',
              classCode: cls?.code || cleanStr(args.classCode, 16),
              className: cls?.name || '',
              studentId: student?.id || '',
              studentName: sLabel,
              periodLabel,
              amount,
              dueDate: cleanStr(args.dueDate || '', 24),
              status,
              note: cleanStr(args.note || '', 300)
            },
            `Tuition "${periodLabel}" for ${sLabel} (${cLabel}): ${amount.toLocaleString('en-US')} [${status}]`
          )
        };
      }
    },
    {
      name: 'propose_update_tuition_status',
      group: 'classes',
      mutating: true,
      statusVi: 'Dang chuan bi cap nhat trang thai hoc phi...',
      statusEn: 'Preparing tuition status update...',
      description: 'Propose marking an existing tuition record as paid, unpaid, or overdue. ALWAYS requires 1-click user confirmation even in Auto mode.',
      parameters: {
        type: 'object',
        properties: {
          tuitionId: { type: 'string', description: 'Optional tuition record id' },
          classCode: { type: 'string', description: 'Optional class code or name' },
          studentName: { type: 'string', description: 'Student name if tuitionId omitted' },
          periodLabel: { type: 'string', description: 'Optional billing period filter' },
          status: { type: 'string', description: 'Target status: paid, unpaid, or overdue' }
        },
        required: ['status'],
        additionalProperties: false
      },
      async execute(args = {}) {
        const { classes, students, tuition } = classesStore.getAll();
        const clsById = new Map(classes.map((c) => [c.id, c]));
        const stuById = new Map(students.map((s) => [s.id, s]));
        const tId = cleanStr(args.tuitionId || '', 40);
        const cNeedle = cleanStr(args.classCode || '', 40).toLowerCase();
        const sNeedle = cleanStr(args.studentName || '', 80).toLowerCase();
        const pNeedle = cleanStr(args.periodLabel || '', 60).toLowerCase();
        const nextStatus = cleanStr(args.status, 20).toLowerCase();
        if (!['paid', 'unpaid', 'overdue'].includes(nextStatus)) {
          return { ok: false, error: 'Invalid status. Use paid, unpaid, or overdue.' };
        }

        let item = tId ? tuition.find((t) => t.id === tId) : null;
        if (!item && (sNeedle || cNeedle || pNeedle)) {
          item = tuition.find((t) => {
            const cls = clsById.get(t.classId);
            const stu = stuById.get(t.studentId);
            const sName = String(stu?.name || t.studentName || '').toLowerCase();
            const cText = `${cls?.code || ''} ${cls?.name || ''}`.toLowerCase();
            const pText = String(t.periodLabel || '').toLowerCase();
            if (sNeedle && !sName.includes(sNeedle)) return false;
            if (cNeedle && !cText.includes(cNeedle)) return false;
            if (pNeedle && !pText.includes(pNeedle)) return false;
            return true;
          });
        }

        if (!item) {
          return { ok: false, error: 'Matching tuition record not found. Call get_class_tuition first.' };
        }

        const cls = clsById.get(item.classId);
        const stu = stuById.get(item.studentId);
        const cCode = cls?.code || '';
        const sName = stu?.name || item.studentName || '';
        return {
          proposal: toCompactActionProposal(
            'update_tuition_status',
            {
              tuitionId: item.id,
              classId: item.classId || '',
              classCode: cCode,
              studentName: sName,
              periodLabel: item.periodLabel || '',
              amount: Number(item.amount || 0),
              currentStatus: item.status || 'unpaid',
              nextStatus
            },
            `Update tuition "${item.periodLabel}" (${sName}) -> ${nextStatus}`
          )
        };
      }
    },
    {
      name: 'list_recent_emails',
      group: 'mail',
      mutating: false,
      statusVi: 'Dang kiem tra hop thu email...',
      statusEn: 'Checking emails...',
      description: 'List emails from any folder (inbox, sent, drafts, scheduled, archive) of the active mailbox. Use read_email with uid and folder for full text.',
      parameters: {
        type: 'object',
        properties: {
          folder: { type: 'string', description: 'Folder: inbox, sent, drafts, scheduled, or archive (default inbox)' },
          unreadOnly: { type: 'boolean', description: 'Set true to fetch only unread emails (inbox)' },
          limit: { type: 'number', description: 'Max emails to return (1-25)' }
        },
        additionalProperties: false
      },
      async execute({ folder = 'inbox', unreadOnly = false, limit = 15 } = {}) {
        if (!mailService) return { ok: false, error: 'Mail service unavailable.' };
        const cleanFolder = ['inbox', 'sent', 'drafts', 'scheduled', 'archive'].includes(String(folder || '').toLowerCase())
          ? String(folder).toLowerCase()
          : 'inbox';
        const acc = getActiveMailAccount();
        const messages = await mailService.listMessages({
          folder: cleanFolder,
          unreadOnly: cleanFolder === 'inbox' ? Boolean(unreadOnly) : false,
          limit: Math.max(1, Math.min(25, Number(limit) || 15))
        });
        let localItems = [];
        if (cleanFolder === 'drafts' && mailStore) {
          localItems = mailStore.listDrafts(acc.activeAccountId || '').slice(0, 10).map((d) => ({
            source: 'local_draft',
            id: d.id,
            to: d.to,
            subject: d.subject,
            snippet: cleanStr(d.body, 140),
            updatedAt: d.updatedAt
          }));
        } else if (cleanFolder === 'scheduled' && mailStore) {
          localItems = mailStore.listScheduled(acc.activeAccountId || '').slice(0, 15).map((s) => ({
            source: 'local_scheduled',
            id: s.id,
            to: s.to,
            subject: s.subject,
            sendAtIso: s.sendAtIso,
            status: s.status
          }));
        }
        return capResult({
          accountEmail: acc.email || '',
          folder: cleanFolder,
          count: messages.length + localItems.length,
          localItems,
          messages
        });
      }
    },
    {
      name: 'search_emails',
      group: 'mail',
      mutating: false,
      statusVi: 'Dang tim kiem email lien quan...',
      statusEn: 'Searching emails...',
      description: 'Search emails by keyword, sender name, or email address across a mailbox folder.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Keyword in subject or sender' },
          from: { type: 'string', description: 'Sender email or name filter' },
          folder: { type: 'string', description: 'Folder: inbox, sent, drafts, scheduled, or archive (default inbox)' },
          limit: { type: 'number', description: 'Max results (default 10)' }
        },
        additionalProperties: false
      },
      async execute({ query = '', from = '', folder = 'inbox', limit = 10 } = {}) {
        if (!mailService) return { ok: false, error: 'Mail service unavailable.' };
        const cleanFolder = ['inbox', 'sent', 'drafts', 'scheduled', 'archive'].includes(String(folder || '').toLowerCase())
          ? String(folder).toLowerCase()
          : 'inbox';
        const acc = getActiveMailAccount();
        const messages = await mailService.searchMessages({ query, from, folder: cleanFolder, limit });
        return capResult({ accountEmail: acc.email || '', folder: cleanFolder, count: messages.length, messages });
      }
    },
    {
      name: 'read_email',
      group: 'mail',
      mutating: false,
      statusVi: 'Dang doc noi dung email...',
      statusEn: 'Reading email content...',
      description: 'Read clean text body and headers of an email by UID and folder.',
      parameters: {
        type: 'object',
        properties: {
          uid: { type: 'number', description: 'Email UID from list_recent_emails or search_emails' },
          folder: { type: 'string', description: 'Folder: inbox, sent, drafts, scheduled, or archive (default inbox)' }
        },
        required: ['uid'],
        additionalProperties: false
      },
      async execute({ uid, folder = 'inbox' } = {}) {
        if (!mailService) return { ok: false, error: 'Mail service unavailable.' };
        const cleanFolder = ['inbox', 'sent', 'drafts', 'scheduled', 'archive'].includes(String(folder || '').toLowerCase())
          ? String(folder).toLowerCase()
          : 'inbox';
        const msg = await mailService.readMessage(uid, cleanFolder);
        return capResult({
          uid: msg.uid,
          folder: cleanFolder,
          subject: msg.subject,
          from: msg.from,
          fromEmail: msg.fromEmail,
          date: msg.date,
          unread: msg.unread,
          messageId: msg.messageId,
          attachments: (msg.attachments || []).slice(0, 8).map((a) => ({
            filename: a.filename,
            size: a.size,
            contentType: a.contentType
          })),
          body: msg.textClean
        });
      }
    },
    {
      name: 'propose_send_email',
      group: 'mail',
      mutating: true,
      statusVi: 'Dang soan ban thao email cho sep duyet...',
      statusEn: 'Preparing email draft for approval...',
      description: 'Prepare an outgoing email draft card for the teacher to review and click Send Email. Never sends automatically.',
      parameters: {
        type: 'object',
        properties: {
          to: { type: 'string', description: 'Recipient email address' },
          subject: { type: 'string', description: 'Email subject line' },
          body: { type: 'string', description: 'Plain text email body' },
          inReplyTo: { type: 'string', description: 'Optional Message-ID header when replying' }
        },
        required: ['to', 'subject', 'body'],
        additionalProperties: false
      },
      async execute(args = {}) {
        const to = cleanStr(args.to, 140);
        const subject = cleanStr(args.subject, 180);
        const body = cleanStr(args.body, 8000);
        const acc = getActiveMailAccount();
        return {
          proposal: toCompactActionProposal(
            'send_email',
            {
              to,
              subject,
              body,
              inReplyTo: cleanStr(args.inReplyTo || '', 200),
              accountId: acc.activeAccountId || ''
            },
            `Send Email to ${to}: "${cleanStr(subject, 60)}"`
          )
        };
      }
    },
    {
      name: 'save_email_draft',
      group: 'mail',
      mutating: true,
      statusVi: 'Dang luu thu nhap vao hop thu...',
      statusEn: 'Saving email draft...',
      description: 'Save a non-destructive email draft into the local Drafts folder for the active mailbox.',
      parameters: {
        type: 'object',
        properties: {
          to: { type: 'string', description: 'Recipient email address (optional for drafts)' },
          subject: { type: 'string', description: 'Draft subject line' },
          body: { type: 'string', description: 'Draft body text' },
          inReplyTo: { type: 'string', description: 'Optional Message-ID header' }
        },
        required: ['subject', 'body'],
        additionalProperties: false
      },
      async execute(args = {}) {
        if (!mailStore) return { ok: false, error: 'Mail store unavailable.' };
        const acc = getActiveMailAccount();
        const draft = mailStore.saveDraft({
          to: cleanStr(args.to || '', 180),
          subject: cleanStr(args.subject, 200),
          body: cleanStr(args.body, 16000),
          inReplyTo: cleanStr(args.inReplyTo || '', 200),
          accountId: acc.activeAccountId || '',
          accountEmail: acc.email || ''
        });
        return {
          ok: true,
          draft: { id: draft.id, to: draft.to, subject: draft.subject, accountEmail: draft.accountEmail }
        };
      }
    },
    {
      name: 'propose_schedule_email',
      group: 'mail',
      mutating: true,
      statusVi: 'Dang len lich gui email cho sep duyet...',
      statusEn: 'Preparing scheduled email for approval...',
      description: 'Prepare a scheduled email card (ISO timestamp) for the teacher to review and click Schedule Email. Never schedules or sends automatically.',
      parameters: {
        type: 'object',
        properties: {
          to: { type: 'string', description: 'Recipient email address' },
          subject: { type: 'string', description: 'Email subject line' },
          body: { type: 'string', description: 'Plain text email body' },
          sendAtIso: { type: 'string', description: 'Scheduled send date/time in ISO 8601 format (with timezone, e.g. +07:00)' },
          inReplyTo: { type: 'string', description: 'Optional Message-ID header' }
        },
        required: ['to', 'subject', 'body', 'sendAtIso'],
        additionalProperties: false
      },
      async execute(args = {}) {
        const to = cleanStr(args.to, 140);
        const subject = cleanStr(args.subject, 180);
        const body = cleanStr(args.body, 8000);
        const sendAtIso = String(args.sendAtIso || '').trim();
        const dt = new Date(sendAtIso);
        if (Number.isNaN(dt.getTime())) {
          return { ok: false, error: 'Invalid sendAtIso datetime. Use ISO 8601 e.g. 2026-12-15T08:30:00+07:00.' };
        }
        const acc = getActiveMailAccount();
        return {
          proposal: toCompactActionProposal(
            'schedule_email',
            {
              to,
              subject,
              body,
              sendAtIso: dt.toISOString(),
              inReplyTo: cleanStr(args.inReplyTo || '', 200),
              accountId: acc.activeAccountId || ''
            },
            `Schedule Email to ${to} (${sendAtIso.slice(0, 16)}): "${cleanStr(subject, 50)}"`
          )
        };
      }
    },
    {
      name: 'manage_email_status',
      group: 'mail',
      mutating: true,
      statusVi: 'Dang cap nhat trang thai email...',
      statusEn: 'Updating email status...',
      description: 'Archive, mark_read, mark_unread, or propose delete for an email by UID and folder. Delete always creates a 1-click approval card instead of deleting directly.',
      parameters: {
        type: 'object',
        properties: {
          uid: { type: 'number', description: 'Email UID' },
          folder: { type: 'string', description: 'Folder: inbox, sent, drafts, scheduled, or archive (default inbox)' },
          action: { type: 'string', description: 'One of: archive, mark_read, mark_unread, delete' },
          subject: { type: 'string', description: 'Optional subject for confirmation label when action is delete' }
        },
        required: ['uid', 'action'],
        additionalProperties: false
      },
      async execute({ uid, folder = 'inbox', action = '', subject = '' } = {}) {
        if (!mailService) return { ok: false, error: 'Mail service unavailable.' };
        const cleanFolder = ['inbox', 'sent', 'drafts', 'scheduled', 'archive'].includes(String(folder || '').toLowerCase())
          ? String(folder).toLowerCase()
          : 'inbox';
        const act = String(action || '').trim().toLowerCase();
        if (act === 'delete') {
          return {
            proposal: toCompactActionProposal(
              'delete_email',
              { uid: Number(uid), folder: cleanFolder, subject: cleanStr(subject || `UID ${uid}`, 80) },
              `Delete Email UID ${uid} ("${cleanStr(subject || cleanFolder, 50)}")`
            )
          };
        }
        if (act === 'archive') {
          const res = await mailService.archiveMessage(uid, cleanFolder);
          return { ok: true, action: 'archive', uid: res.uid, folder: cleanFolder };
        }
        if (act === 'mark_read' || act === 'mark_unread') {
          const res = await mailService.setMessageRead(uid, act === 'mark_read', cleanFolder);
          return { ok: true, action: act, uid: res.uid, seen: res.seen, folder: cleanFolder };
        }
        return { ok: false, error: 'Unsupported action. Use archive, mark_read, mark_unread, or delete.' };
      }
    }
  ];

  const toolMap = new Map(tools.map((t) => [t.name, t]));

  const validateToolArgs = (tool, rawArgs) => {
    if (!tool) {
      return { ok: false, error: 'Unknown tool.', hint: 'Pick a tool from your available tool list.' };
    }
    const args = rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs) ? rawArgs : {};
    const required = Array.isArray(tool.parameters?.required) ? tool.parameters.required : [];
    const props = tool.parameters?.properties || {};
    const missing = [];
    for (const key of required) {
      const val = args[key];
      const expectedType = props[key]?.type;
      if (val === undefined || val === null) {
        missing.push(key);
      } else if (expectedType === 'string' && String(val).trim() === '') {
        missing.push(key);
      } else if (expectedType === 'array' && (!Array.isArray(val) || val.length === 0)) {
        missing.push(key);
      }
    }
    if (missing.length > 0) {
      return {
        ok: false,
        error: `Missing required parameter(s) for ${tool.name}: ${missing.join(', ')}.`,
        hint: `Retry ${tool.name} providing non-empty: ${missing.join(', ')}.`
      };
    }
    return { ok: true, args };
  };

  const selectToolsForTurn = ({ message = '', recentContext = '', mode = 'agent', activeContext = null } = {}) => {
    const text = foldVietnamese([recentContext, message].filter(Boolean).join(' '));
    const currentText = foldVietnamese(message);
    const wantsRemember =
      /\b(nho giup|ghi nho|luu y nay|nho rang|tu nay|sau nay|luon luon|mac dinh|khong bao gio|quy tac|phong cach|uu tien|goi anh|goi em|goi toi|xung ho|remember|don't forget|from now on|always|never|prefer|call me|refer to)\b/i.test(
        currentText
      );

    if (mode === 'chat') {
      return wantsRemember ? [toolMap.get('save_memory')] : [];
    }

    const isMailCtx = activeContext?.mode === 'mail';
    const hasCreateVerb = /\b(tao|soan|viet|them|lap|len|create|make|build|draft|add|generate|new)\b/i.test(text);
    const mentionsAttendanceHw =
      /\b(diem danh|chuyen can|vang|tre|nghi hoc|btvn|bai tap ve nha|attendance|homework|on time|unsubmitted)\b/i.test(text);
    const mentionsTuition =
      /\b(hoc phi|dong tien|thu tien|chua dong|da dong|qua han|tuition|fee|overdue|unpaid|paid)\b/i.test(text);
    const mentionsClass =
      mentionsAttendanceHw ||
      mentionsTuition ||
      /\b(lop|hoc sinh|hoc vien|si so|diem|lich|hom nay|tuan|khai giang|class|student|score|schedule|today|brief)\b/i.test(text);
    const maxTools = isMailCtx || mentionsClass ? 8 : 6;
    const picked = new Set();
    const add = (name) => {
      if (toolMap.has(name) && picked.size < maxTools) picked.add(name);
    };
    const mentionsTask = /\b(task|tasks|todo|to-do|due|week|deadline|tomorrow|calendar|event|viec|cong viec|nhiem vu|han|ngay mai|tuan nay|lich trinh|su kien)\b/i.test(text);
    const mentionsDeck = /\b(slide|deck|bai giang|giao an|trinh chieu|lesson)\b/i.test(text);
    const mentionsQuiz = /\b(quiz|trac nghiem|cau hoi|bai tap|kiem tra|de thi|question)\b/i.test(text);
    const mentionsNote = /\b(note|ghi chu|word note|writing|cham bai|tai lieu|outline)\b/i.test(text);
    const mentionsMemory = /\b(nho|truoc kia|lan truoc|hom qua|cuoc tro chuyen|memory|remember|history|profile)\b/i.test(text);
    const mentionsMail =
      isMailCtx ||
      /\b(mail|email|gmail|inbox|hop thu|thu moi|gui thu|tra loi thu|phan hoi thu|chua doc|unread|reply|imap|smtp|draft|nhap|scheduled|hen gio|len lich|archive|luu tru|sent|da gui|xoa thu|thu rac|mailbox|hom thu)\b/i.test(
        text
      );
    const mentionsSearch = /\b(tim|kiem|xem|co bao nhieu|danh sach|doc|kiem tra|search|find|list|read|check|show|tom tat|summarize)\b/i.test(text);

    if (mentionsMail) {
      add('list_recent_emails');
      add('search_emails');
      add('read_email');
      if (isMailCtx || hasCreateVerb || /\b(gui|tra loi|phan hoi|reply|send|soan|viet|chinh)\b/i.test(text)) {
        add('propose_send_email');
      }
      if (isMailCtx || /\b(draft|nhap|luu nhap|save)\b/i.test(text)) {
        add('save_email_draft');
      }
      if (isMailCtx || /\b(schedule|hen gio|len lich)\b/i.test(text)) {
        add('propose_schedule_email');
      }
      if (isMailCtx || /\b(archive|luu tru|unread|chua doc|da doc|mark|delete|xoa)\b/i.test(text)) {
        add('manage_email_status');
      }
    }

    if (mentionsTask) {
      add('get_workspace_briefing');
    }

    if (mentionsClass) {
      add('get_workspace_briefing');
      add('list_classes_and_students');
      if (/\b(diem|score|cham|ket qua)\b/i.test(text)) add('get_student_scores');
      if (mentionsAttendanceHw) {
        add('get_class_attendance_homework');
        if (hasCreateVerb || /\b(cap nhat|ghi|danh dau|cham|log|mark|record|update|diem danh)\b/i.test(text)) {
          add('propose_log_attendance_homework');
        }
      }
      if (mentionsTuition) {
        add('get_class_tuition');
        if (/\b(da dong|da thu|chua dong|qua han|mark|paid|unpaid|overdue|cap nhat|doi trang thai|update|thu tien|xac nhan)\b/i.test(text)) {
          add('propose_update_tuition_status');
        }
        if (hasCreateVerb) {
          add('propose_add_tuition');
        }
      }
      if (hasCreateVerb && !mentionsAttendanceHw && !mentionsTuition) {
        if (/\b(diem|score)\b/i.test(text)) add('propose_add_score');
        else if (/\b(hoc sinh|hoc vien|student)\b/i.test(text) && !/\b(lop|class)\b/i.test(text)) add('propose_create_students');
        else add('propose_create_class');
      }
    }

    if (mentionsDeck) {
      add('search_workspace');
      add('read_deck_content');
      if (hasCreateVerb) add('propose_create_deck');
    }

    if (mentionsQuiz) {
      add('search_workspace');
      add('read_quiz_content');
      if (mentionsDeck || /\bbam sat\b/i.test(text)) add('read_deck_content');
      if (hasCreateVerb) add('propose_create_quiz');
    }

    if (mentionsNote) {
      add('search_workspace');
      add('read_note_content');
      if (hasCreateVerb) add('propose_create_note');
    }

    if (wantsRemember) {
      add('save_memory');
    }

    if (mentionsMemory) {
      add('recall_memory_and_history');
      if (wantsRemember || /\b(luu|save|nho rang)\b/i.test(text)) add('save_memory');
    }

    if (activeContext?.mode === 'deck') add('read_deck_content');
    if (activeContext?.mode === 'note') add('read_note_content');
    if (activeContext?.mode === 'quiz') add('read_quiz_content');

    // Pure small-talk or general IELTS grammar/vocab question with no workspace intent -> 0 tools (saves tokens)
    if (picked.size === 0 && (mentionsSearch || hasCreateVerb)) {
      add('get_workspace_briefing');
      add('search_workspace');
      add('recall_memory_and_history');
    }

    return Array.from(picked).map((name) => toolMap.get(name)).filter(Boolean);
  };

  return {
    allTools: tools,
    getTool: (name) => toolMap.get(name) || null,
    validateToolArgs,
    selectToolsForTurn
  };
}
