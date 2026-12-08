import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ALLOWED_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const ALLOWED_DAY_SET = new Set(ALLOWED_DAYS);

function cleanStr(val, maxLen = 160) {
  if (val == null) return '';
  return String(val)
    .replace(/[\u2013\u2014]/g, '-')
    .trim()
    .slice(0, maxLen);
}

export function cleanDate(val) {
  const s = cleanStr(val, 24);
  if (!s) return '';
  let y = 0;
  let m = 0;
  let d = 0;
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  const dmyMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (isoMatch) {
    y = Number(isoMatch[1]);
    m = Number(isoMatch[2]);
    d = Number(isoMatch[3]);
  } else if (dmyMatch) {
    d = Number(dmyMatch[1]);
    m = Number(dmyMatch[2]);
    y = Number(dmyMatch[3]);
  } else {
    return '';
  }
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 2100) return '';
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return '';
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function cleanAge(val) {
  if (val === '' || val == null) return '';
  const num = Number(String(val).trim());
  if (!Number.isFinite(num)) return '';
  const rounded = Math.round(num);
  return rounded >= 3 && rounded <= 99 ? rounded : '';
}

export function cleanShortCode(rawCode, _fallbackName = '', usedCodes = new Set()) {
  const manual = cleanStr(rawCode, 24).replace(/[^A-Za-z0-9_-]/g, '');
  if (manual) return manual;

  const usedLower = new Set(Array.from(usedCodes, (c) => String(c || '').toLowerCase()).filter(Boolean));
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  for (let attempt = 0; attempt < 200; attempt += 1) {
    let code = '';
    for (let i = 0; i < 4; i += 1) {
      code += letters[crypto.randomInt(0, letters.length)];
    }
    if (!usedLower.has(code)) return code;
  }
  return `c${crypto.randomBytes(2).toString('hex').slice(0, 3)}`;
}

export function normalizeTimeSlots(rawSlots) {
  if (!Array.isArray(rawSlots)) return [];
  const out = [];
  for (const slot of rawSlots.slice(0, 7)) {
    if (!slot || typeof slot !== 'object') continue;
    const rawDays = Array.isArray(slot.days) ? slot.days : [];
    let pickedDay = '';
    for (const d of rawDays) {
      const cleanDay = cleanStr(d, 8);
      if (ALLOWED_DAY_SET.has(cleanDay)) {
        pickedDay = cleanDay;
        break;
      }
    }
    const days = pickedDay ? [pickedDay] : [];
    const startTime = cleanStr(slot.startTime, 16);
    const endTime = cleanStr(slot.endTime, 16);
    if (days.length === 0 && !startTime && !endTime) continue;
    out.push({ days, startTime, endTime });
  }
  return out;
}

function readJsonArray(filePath) {
  if (!fs.existsSync(filePath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.items)) return parsed.items;
    return [];
  } catch {
    return [];
  }
}

function writeJsonAtomic(filePath, items) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  const body = JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), items }, null, 2);
  fs.writeFileSync(tmpPath, body, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function createClassesStore({ dataDir = path.resolve(process.cwd(), 'data') } = {}) {
  const classesPath = path.join(dataDir, 'classes.json');
  const studentsPath = path.join(dataDir, 'students.json');
  const scoresPath = path.join(dataDir, 'scores.json');

  const todayIsoDate = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const getAll = () => {
    const classes = readJsonArray(classesPath);
    const students = readJsonArray(studentsPath);
    const scores = readJsonArray(scoresPath);
    return { classes, students, scores };
  };

  const saveClass = (payload = {}) => {
    const { classes, students, scores } = getAll();
    const reqId = cleanStr(payload.id, 40);
    const existingIdx = reqId ? classes.findIndex((c) => c.id === reqId) : -1;
    const existing = existingIdx >= 0 ? classes[existingIdx] : null;

    const name = cleanStr(payload.name, 120);
    if (!name) {
      return { ok: false, error: 'Class name is required.' };
    }

    const usedCodes = new Set(
      classes
        .filter((c) => !existing || c.id !== existing.id)
        .map((c) => String(c.code || '').toUpperCase())
        .filter(Boolean)
    );
    const now = new Date().toISOString();
    const item = {
      id: existing ? existing.id : `cls_${crypto.randomBytes(5).toString('hex')}`,
      name,
      code: cleanShortCode(payload.code, name, usedCodes),
      teacher: cleanStr(payload.teacher, 100),
      level: cleanStr(payload.level, 80),
      syllabus: cleanStr(payload.syllabus, 160),
      location: cleanStr(payload.location, 120),
      room: cleanStr(payload.room, 80),
      startDate: cleanDate(payload.startDate),
      endDate: cleanDate(payload.endDate),
      timeSlots: normalizeTimeSlots(payload.timeSlots),
      note: cleanStr(payload.note, 1500),
      archived: Boolean(payload.archived),
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };

    const nextClasses = [...classes];
    if (existingIdx >= 0) {
      nextClasses[existingIdx] = item;
    } else {
      nextClasses.unshift(item);
    }

    writeJsonAtomic(classesPath, nextClasses);
    return { ok: true, item, classes: nextClasses, students, scores };
  };

  const deleteClass = (rawId) => {
    const id = cleanStr(rawId, 40);
    if (!id) {
      return { ok: false, error: 'Missing class id.' };
    }
    const { classes, students, scores } = getAll();
    const nextClasses = classes.filter((c) => c.id !== id);
    if (nextClasses.length === classes.length) {
      return { ok: false, error: 'Class not found.' };
    }

    let studentsChanged = false;
    const now = new Date().toISOString();
    const nextStudents = students.map((st) => {
      const list = Array.isArray(st.classIds) ? st.classIds : [];
      if (!list.includes(id)) return st;
      studentsChanged = true;
      return {
        ...st,
        classIds: list.filter((cid) => cid !== id),
        updatedAt: now
      };
    });

    let scoresChanged = false;
    const nextScores = scores.map((sc) => {
      if (sc.classId !== id) return sc;
      scoresChanged = true;
      return {
        ...sc,
        classId: '',
        updatedAt: now
      };
    });

    writeJsonAtomic(classesPath, nextClasses);
    if (studentsChanged) {
      writeJsonAtomic(studentsPath, nextStudents);
    }
    if (scoresChanged) {
      writeJsonAtomic(scoresPath, nextScores);
    }
    return { ok: true, classes: nextClasses, students: nextStudents, scores: nextScores };
  };

  const saveStudent = (payload = {}) => {
    const { classes, students, scores } = getAll();
    const validClassIds = new Set(classes.map((c) => c.id));
    const reqId = cleanStr(payload.id, 40);
    const existingIdx = reqId ? students.findIndex((s) => s.id === reqId) : -1;
    const existing = existingIdx >= 0 ? students[existingIdx] : null;

    const name = cleanStr(payload.name, 120);
    if (!name) {
      return { ok: false, error: 'Student name is required.' };
    }

    const rawClassIds = Array.isArray(payload.classIds) ? payload.classIds : [];
    const seen = new Set();
    const classIds = [];
    for (const cid of rawClassIds) {
      const cleanCid = cleanStr(cid, 40);
      if (validClassIds.has(cleanCid) && !seen.has(cleanCid)) {
        seen.add(cleanCid);
        classIds.push(cleanCid);
      }
    }

    const now = new Date().toISOString();
    const item = {
      id: existing ? existing.id : `stu_${crypto.randomBytes(5).toString('hex')}`,
      name,
      age: cleanAge(payload.age),
      contact: cleanStr(payload.contact, 160),
      classIds,
      entryLevel: cleanStr(payload.entryLevel, 60),
      targetLevel: cleanStr(payload.targetLevel, 60),
      note: cleanStr(payload.note, 1500),
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };

    const nextStudents = [...students];
    if (existingIdx >= 0) {
      nextStudents[existingIdx] = item;
    } else {
      nextStudents.unshift(item);
    }

    writeJsonAtomic(studentsPath, nextStudents);
    return { ok: true, item, classes, students: nextStudents, scores };
  };

  const deleteStudent = (rawId) => {
    const id = cleanStr(rawId, 40);
    if (!id) {
      return { ok: false, error: 'Missing student id.' };
    }
    const { classes, students, scores } = getAll();
    const nextStudents = students.filter((s) => s.id !== id);
    if (nextStudents.length === students.length) {
      return { ok: false, error: 'Student not found.' };
    }
    const nextScores = scores.filter((sc) => sc.studentId !== id);
    writeJsonAtomic(studentsPath, nextStudents);
    if (nextScores.length !== scores.length) {
      writeJsonAtomic(scoresPath, nextScores);
    }
    return { ok: true, classes, students: nextStudents, scores: nextScores };
  };

  const saveScore = (payload = {}) => {
    const { classes, students, scores } = getAll();
    const validStudentIds = new Set(students.map((s) => s.id));
    const validClassIds = new Set(classes.map((c) => c.id));
    const reqId = cleanStr(payload.id, 40);
    const existingIdx = reqId ? scores.findIndex((sc) => sc.id === reqId) : -1;
    const existing = existingIdx >= 0 ? scores[existingIdx] : null;

    const studentId = cleanStr(payload.studentId, 40);
    if (!studentId || !validStudentIds.has(studentId)) {
      return { ok: false, error: 'Please select a valid student.' };
    }

    const rawClassId = cleanStr(payload.classId, 40);
    if (rawClassId && !validClassIds.has(rawClassId)) {
      return { ok: false, error: 'Selected class not found.' };
    }

    const subject = cleanStr(payload.subject, 80);
    if (!subject) {
      return { ok: false, error: 'Subject / Skill is required.' };
    }

    const score = cleanStr(payload.score, 40);
    if (!score) {
      return { ok: false, error: 'Score is required.' };
    }

    const now = new Date().toISOString();
    const item = {
      id: existing ? existing.id : `scr_${crypto.randomBytes(5).toString('hex')}`,
      studentId,
      classId: rawClassId,
      date: cleanDate(payload.date) || todayIsoDate(),
      subject,
      score,
      note: cleanStr(payload.note, 1000),
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };

    const nextScores = [...scores];
    if (existingIdx >= 0) {
      nextScores[existingIdx] = item;
    } else {
      nextScores.unshift(item);
    }

    writeJsonAtomic(scoresPath, nextScores);
    return { ok: true, item, classes, students, scores: nextScores };
  };

  const saveScoresBatch = (payload = {}) => {
    const { classes, students, scores } = getAll();
    const validStudentIds = new Set(students.map((s) => s.id));
    const validClassIds = new Set(classes.map((c) => c.id));

    const rawClassId = cleanStr(payload.classId, 40);
    if (rawClassId && !validClassIds.has(rawClassId)) {
      return { ok: false, error: 'Selected class not found.' };
    }

    const subject = cleanStr(payload.subject, 80);
    if (!subject) {
      return { ok: false, error: 'Subject / Skill is required.' };
    }

    const date = cleanDate(payload.date) || todayIsoDate();
    const rawEntries = Array.isArray(payload.entries) ? payload.entries : [];
    const now = new Date().toISOString();
    const created = [];

    for (const entry of rawEntries.slice(0, 120)) {
      if (!entry || typeof entry !== 'object') continue;
      const studentId = cleanStr(entry.studentId, 40);
      const score = cleanStr(entry.score, 40);
      if (!studentId || !validStudentIds.has(studentId) || !score) continue;
      created.push({
        id: `scr_${crypto.randomBytes(5).toString('hex')}`,
        studentId,
        classId: rawClassId,
        date,
        subject,
        score,
        note: cleanStr(entry.note, 1000),
        createdAt: now,
        updatedAt: now
      });
    }

    if (created.length === 0) {
      return { ok: false, error: 'Please enter a score for at least one student.' };
    }

    const nextScores = [...created, ...scores];
    writeJsonAtomic(scoresPath, nextScores);
    return { ok: true, items: created, classes, students, scores: nextScores };
  };

  const deleteScore = (rawId) => {
    const id = cleanStr(rawId, 40);
    if (!id) {
      return { ok: false, error: 'Missing score id.' };
    }
    const { classes, students, scores } = getAll();
    const nextScores = scores.filter((sc) => sc.id !== id);
    if (nextScores.length === scores.length) {
      return { ok: false, error: 'Score record not found.' };
    }
    writeJsonAtomic(scoresPath, nextScores);
    return { ok: true, classes, students, scores: nextScores };
  };

  return {
    getAll,
    saveClass,
    deleteClass,
    saveStudent,
    deleteStudent,
    saveScore,
    saveScoresBatch,
    deleteScore,
    classesPath,
    studentsPath,
    scoresPath
  };
}
