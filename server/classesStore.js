import {
  ADJUSTMENT_UNITS,
  DISCOUNT_RECURRENCE_MODES,
  FEE_BASIS_OPTIONS,
  computeBillingUnitAmount,
  computeStudentDiscounts,
  periodKey
} from '../src/lib/tuition.js';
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
  const attendancePath = path.join(dataDir, 'attendance.json');
  const tuitionPath = path.join(dataDir, 'tuition.json');
  const discountsPath = path.join(dataDir, 'discounts.json');
  const refundsPath = path.join(dataDir, 'refunds.json');
  const ATTENDANCE_STATUSES = new Set(['on_time', 'late', 'absent']);
  const HOMEWORK_STATUSES = new Set(['on_time', 'late', 'unsubmitted']);
  const FEE_CYCLES = new Set(['monthly', 'session', 'course']);
  const FEE_BASIS_SET = new Set(FEE_BASIS_OPTIONS);
  const TUITION_STATUSES = new Set(['unpaid', 'paid', 'overdue']);
  const UNIT_SET = new Set(ADJUSTMENT_UNITS);
  const RECURRENCE_SET = new Set(DISCOUNT_RECURRENCE_MODES);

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
    const attendance = readJsonArray(attendancePath);
    const tuition = readJsonArray(tuitionPath);
    const discounts = readJsonArray(discountsPath);
    const refunds = readJsonArray(refundsPath);
    return { classes, students, scores, attendance, tuition, discounts, refunds };
  };

  const cleanPositiveInt = (val, max = 500) => {
    if (val === '' || val == null) return 0;
    const num = Number(String(val).trim());
    if (!Number.isFinite(num) || num <= 0) return 0;
    return Math.min(max, Math.round(num));
  };

  const cleanDecimal = (val, max = 1000000000) => {
    const num = Number(String(val ?? '').replace(/,/g, '').trim());
    if (!Number.isFinite(num) || num < 0) return 0;
    return Math.min(max, Math.round(num * 100) / 100);
  };

  const cleanMoney = (val) => {
    const num = Number(String(val ?? '').replace(/,/g, '').trim());
    if (!Number.isFinite(num) || num < 0) return 0;
    return Math.round(num);
  };

  const saveClass = (payload = {}) => {
    const { classes, students, scores, attendance, tuition } = getAll();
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
    const rawFeeBasis = cleanStr(payload.feeBasis, 16).toLowerCase();
    const rawFeeCycle = cleanStr(payload.feeCycle, 24).toLowerCase();
    const fallbackBasis = existing?.feeBasis || (rawFeeCycle === 'course' || existing?.feeCycle === 'course' ? 'course' : 'month');
    const feeBasis = FEE_BASIS_SET.has(rawFeeBasis) ? rawFeeBasis : fallbackBasis;
    const feeCycle = feeBasis === 'month'
      ? 'monthly'
      : (FEE_CYCLES.has(rawFeeCycle) ? rawFeeCycle : (existing?.feeCycle || 'course'));
    const feeAmount = payload.feeAmount !== undefined ? cleanMoney(payload.feeAmount) : cleanMoney(existing?.feeAmount);
    const totalSessions = payload.totalSessions !== undefined
      ? cleanPositiveInt(payload.totalSessions, 500)
      : cleanPositiveInt(existing?.totalSessions, 500);
    const billingMonths = payload.billingMonths !== undefined
      ? cleanPositiveInt(payload.billingMonths, 60)
      : cleanPositiveInt(existing?.billingMonths, 60);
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
      feeAmount,
      feeBasis,
      feeCycle,
      totalSessions,
      billingMonths,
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
    return { ok: true, item, classes: nextClasses, students, scores, attendance, tuition };
  };

  const deleteClass = (rawId) => {
    const id = cleanStr(rawId, 40);
    if (!id) {
      return { ok: false, error: 'Missing class id.' };
    }
    const { classes, students, scores, attendance, tuition } = getAll();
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

    const nextAttendance = attendance.filter((att) => att.classId !== id);
    const nextTuition = tuition.filter((tu) => tu.classId !== id);
    writeJsonAtomic(classesPath, nextClasses);
    if (studentsChanged) {
      writeJsonAtomic(studentsPath, nextStudents);
    }
    if (scoresChanged) {
      writeJsonAtomic(scoresPath, nextScores);
    }
    if (nextAttendance.length !== attendance.length) {
      writeJsonAtomic(attendancePath, nextAttendance);
    }
    if (nextTuition.length !== tuition.length) {
      writeJsonAtomic(tuitionPath, nextTuition);
    }
    return { ok: true, classes: nextClasses, students: nextStudents, scores: nextScores, attendance: nextAttendance, tuition: nextTuition };
  };

  const saveStudent = (payload = {}) => {
    const { classes, students, scores, attendance, tuition } = getAll();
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
    return { ok: true, item, classes, students: nextStudents, scores, attendance, tuition };
  };

  const deleteStudent = (rawId) => {
    const id = cleanStr(rawId, 40);
    if (!id) {
      return { ok: false, error: 'Missing student id.' };
    }
    const { classes, students, scores, attendance, tuition } = getAll();
    const nextStudents = students.filter((s) => s.id !== id);
    if (nextStudents.length === students.length) {
      return { ok: false, error: 'Student not found.' };
    }
    const nextScores = scores.filter((sc) => sc.studentId !== id);
    const nextAttendance = attendance.filter((att) => att.studentId !== id);
    const nextTuition = tuition.filter((tu) => tu.studentId !== id);
    writeJsonAtomic(studentsPath, nextStudents);
    if (nextScores.length !== scores.length) {
      writeJsonAtomic(scoresPath, nextScores);
    }
    if (nextAttendance.length !== attendance.length) {
      writeJsonAtomic(attendancePath, nextAttendance);
    }
    if (nextTuition.length !== tuition.length) {
      writeJsonAtomic(tuitionPath, nextTuition);
    }
    return { ok: true, classes, students: nextStudents, scores: nextScores, attendance: nextAttendance, tuition: nextTuition };
  };

  const saveScore = (payload = {}) => {
    const { classes, students, scores, attendance, tuition } = getAll();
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
    return { ok: true, item, classes, students, scores: nextScores, attendance, tuition };
  };

  const saveScoresBatch = (payload = {}) => {
    const { classes, students, scores, attendance, tuition } = getAll();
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
    return { ok: true, items: created, classes, students, scores: nextScores, attendance, tuition };
  };

  const deleteScore = (rawId) => {
    const id = cleanStr(rawId, 40);
    if (!id) {
      return { ok: false, error: 'Missing score id.' };
    }
    const { classes, students, scores, attendance, tuition } = getAll();
    const nextScores = scores.filter((sc) => sc.id !== id);
    if (nextScores.length === scores.length) {
      return { ok: false, error: 'Score record not found.' };
    }
    writeJsonAtomic(scoresPath, nextScores);
    return { ok: true, classes, students, scores: nextScores, attendance, tuition };
  };

  const saveAttendance = (payload = {}) => {
    const { classes, students, scores, attendance, tuition } = getAll();
    const validClassIds = new Set(classes.map((c) => c.id));
    const validStudentIds = new Set(students.map((s) => s.id));
    const classId = cleanStr(payload.classId, 40);
    const studentId = cleanStr(payload.studentId, 40);
    if (!classId || !validClassIds.has(classId)) {
      return { ok: false, error: 'Selected class not found.' };
    }
    if (!studentId || !validStudentIds.has(studentId)) {
      return { ok: false, error: 'Please select a valid student.' };
    }

    const date = cleanDate(payload.date) || todayIsoDate();
    const rawAtt = cleanStr(payload.attendance, 24).toLowerCase();
    const rawHw = cleanStr(payload.homework, 24).toLowerCase();
    const attStatus = ATTENDANCE_STATUSES.has(rawAtt) ? rawAtt : 'on_time';
    const hwStatus = HOMEWORK_STATUSES.has(rawHw) ? rawHw : 'on_time';
    const reqId = cleanStr(payload.id, 40);
    let existingIdx = reqId ? attendance.findIndex((a) => a.id === reqId) : -1;
    if (existingIdx < 0) {
      existingIdx = attendance.findIndex((a) => a.classId === classId && a.studentId === studentId && a.date === date);
    }
    const existing = existingIdx >= 0 ? attendance[existingIdx] : null;
    const now = new Date().toISOString();
    const item = {
      id: existing ? existing.id : `att_${crypto.randomBytes(5).toString('hex')}`,
      classId,
      studentId,
      date,
      attendance: attStatus,
      homework: hwStatus,
      note: cleanStr(payload.note, 400),
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };

    const nextAttendance = [...attendance];
    if (existingIdx >= 0) {
      nextAttendance[existingIdx] = item;
    } else {
      nextAttendance.unshift(item);
    }
    writeJsonAtomic(attendancePath, nextAttendance);
    return { ok: true, item, classes, students, scores, attendance: nextAttendance, tuition };
  };

  const saveAttendanceBatch = (payload = {}) => {
    const { classes, students, scores, attendance, tuition } = getAll();
    const validClassIds = new Set(classes.map((c) => c.id));
    const validStudentIds = new Set(students.map((s) => s.id));
    const classId = cleanStr(payload.classId, 40);
    if (!classId || !validClassIds.has(classId)) {
      return { ok: false, error: 'Selected class not found.' };
    }

    const date = cleanDate(payload.date) || todayIsoDate();
    const rawEntries = Array.isArray(payload.entries) ? payload.entries : [];
    const nextAttendance = [...attendance];
    const now = new Date().toISOString();
    const saved = [];

    for (const entry of rawEntries.slice(0, 120)) {
      if (!entry || typeof entry !== 'object') continue;
      const studentId = cleanStr(entry.studentId, 40);
      if (!studentId || !validStudentIds.has(studentId)) continue;
      const rawAtt = cleanStr(entry.attendance, 24).toLowerCase();
      const rawHw = cleanStr(entry.homework, 24).toLowerCase();
      const attStatus = ATTENDANCE_STATUSES.has(rawAtt) ? rawAtt : 'on_time';
      const hwStatus = HOMEWORK_STATUSES.has(rawHw) ? rawHw : 'on_time';
      const existingIdx = nextAttendance.findIndex(
        (a) => a.classId === classId && a.studentId === studentId && a.date === date
      );
      const existing = existingIdx >= 0 ? nextAttendance[existingIdx] : null;
      const item = {
        id: existing ? existing.id : `att_${crypto.randomBytes(5).toString('hex')}`,
        classId,
        studentId,
        date,
        attendance: attStatus,
        homework: hwStatus,
        note: cleanStr(entry.note, 400),
        createdAt: existing?.createdAt || now,
        updatedAt: now
      };
      if (existingIdx >= 0) {
        nextAttendance[existingIdx] = item;
      } else {
        nextAttendance.unshift(item);
      }
      saved.push(item);
    }

    if (saved.length === 0) {
      return { ok: false, error: 'No student attendance records provided.' };
    }
    writeJsonAtomic(attendancePath, nextAttendance);
    return { ok: true, items: saved, classes, students, scores, attendance: nextAttendance, tuition };
  };

  const deleteAttendance = (rawId) => {
    const id = cleanStr(rawId, 40);
    if (!id) {
      return { ok: false, error: 'Missing attendance id.' };
    }
    const { classes, students, scores, attendance, tuition } = getAll();
    const nextAttendance = attendance.filter((a) => a.id !== id);
    if (nextAttendance.length === attendance.length) {
      return { ok: false, error: 'Attendance record not found.' };
    }
    writeJsonAtomic(attendancePath, nextAttendance);
    return { ok: true, classes, students, scores, attendance: nextAttendance, tuition };
  };

  const saveTuitionBatch = (payload = {}) => {
    const data = getAll();
    const classId = cleanStr(payload.classId, 40);
    const cls = data.classes.find(c => c.id === classId);
    if (!cls) return { ok: false, error: 'Selected class not found.' };
    const periodLabel = cleanStr(payload.periodLabel, 80);
    if (!periodLabel) return { ok: false, error: 'Billing period is required.' };
    const unit = computeBillingUnitAmount(cls);
    if (unit.missingField || unit.billAmount <= 0) {
      return { ok: false, error: 'Please complete Total Fee and billing settings in Class Details first.' };
    }
    const amount = unit.billAmount;
    const dueDate = cleanDate(payload.dueDate);
    if (payload.dueDate && !dueDate) return { ok: false, error: 'Invalid due date.' };

    const key = periodKey(periodLabel);
    const billed = new Set(data.tuition
      .filter(row => row.classId === classId && periodKey(row.periodLabel) === key)
      .map(row => row.studentId));
    const members = data.students.filter(s => Array.isArray(s.classIds) && s.classIds.includes(classId));
    const now = new Date().toISOString();
    const items = members.filter(s => !billed.has(s.id)).map(s => {
      const disc = computeStudentDiscounts({
        discounts: data.discounts,
        classId,
        studentId: s.id,
        periodLabel,
        baseAmount: amount,
        totalSessions: cls.totalSessions || 0,
        feeCycle: cls.feeCycle || 'monthly'
      });
      return {
        id: 'tui_' + crypto.randomBytes(5).toString('hex'),
        classId,
        studentId: s.id,
        studentName: s.name,
        periodLabel,
        baseAmount: disc.baseAmount,
        discountAmount: disc.discountAmount,
        discountNote: disc.discountNote,
        amount: disc.netAmount,
        dueDate,
        status: 'unpaid',
        paidDate: '',
        note: '',
        createdAt: now,
        updatedAt: now
      };
    });
    if (items.length) {
      data.tuition = [...items, ...data.tuition];
      writeJsonAtomic(tuitionPath, data.tuition);
    }
    return { ok: true, ...data, created: items.length, skipped: members.length - items.length };
  };

  const saveTuition = (payload = {}) => {
    const { classes, students, scores, attendance, tuition, discounts, refunds } = getAll();
    const cls = classes.find((c) => c.id === cleanStr(payload.classId, 40));
    const classId = cls ? cls.id : '';
    if (!classId) {
      return { ok: false, error: 'Selected class not found.' };
    }
    const studentId = cleanStr(payload.studentId, 40);
    const matchedStu = studentId ? students.find((s) => s.id === studentId) : null;
    const studentName = cleanStr(matchedStu?.name || payload.studentName, 120);
    if (!studentName) {
      return { ok: false, error: 'Student name is required.' };
    }
    const periodLabel = cleanStr(payload.periodLabel, 80);
    if (!periodLabel) {
      return { ok: false, error: 'Billing period is required.' };
    }
    const unit = computeBillingUnitAmount(cls);
    if (unit.missingField || unit.billAmount <= 0) {
      return { ok: false, error: 'Please complete Total Fee and billing settings in Class Details first.' };
    }
    const rawBase = unit.billAmount;
    const rawStatus = cleanStr(payload.status, 24).toLowerCase();
    const status = TUITION_STATUSES.has(rawStatus) ? rawStatus : 'unpaid';
    const dueDate = cleanDate(payload.dueDate);
    const paidDate = status === 'paid' ? (cleanDate(payload.paidDate) || todayIsoDate()) : '';
    const reqId = cleanStr(payload.id, 40);
    const existingIdx = reqId ? tuition.findIndex((t) => t.id === reqId) : -1;
    const existing = existingIdx >= 0 ? tuition[existingIdx] : null;
    const now = new Date().toISOString();

    const disc = payload.skipAutoDiscount
      ? { baseAmount: rawBase, discountAmount: 0, netAmount: rawBase, discountNote: '' }
      : computeStudentDiscounts({
          discounts,
          classId,
          studentId: matchedStu?.id || studentId,
          periodLabel,
          baseAmount: rawBase,
          totalSessions: cls.totalSessions || 0,
          feeCycle: cls.feeCycle || 'monthly'
        });

    const item = {
      id: existing ? existing.id : `tui_${crypto.randomBytes(5).toString('hex')}`,
      classId,
      studentId: matchedStu?.id || studentId,
      studentName,
      periodLabel,
      baseAmount: disc.baseAmount,
      discountAmount: disc.discountAmount,
      discountNote: disc.discountNote,
      amount: disc.netAmount,
      dueDate,
      paidDate,
      status,
      note: cleanStr(payload.note, 400),
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };

    const nextTuition = [...tuition];
    if (existingIdx >= 0) {
      nextTuition[existingIdx] = item;
    } else {
      nextTuition.unshift(item);
    }
    writeJsonAtomic(tuitionPath, nextTuition);
    return { ok: true, item, classes, students, scores, attendance, tuition: nextTuition, discounts, refunds };
  };

  const updateTuitionStatus = (rawId, rawStatus) => {
    const id = cleanStr(rawId, 40);
    if (!id) {
      return { ok: false, error: 'Missing tuition id.' };
    }
    const { classes, students, scores, attendance, tuition } = getAll();
    const idx = tuition.findIndex((t) => t.id === id);
    if (idx < 0) {
      return { ok: false, error: 'Tuition record not found.' };
    }
    const cleanStatus = cleanStr(rawStatus, 24).toLowerCase();
    const nextStatus = TUITION_STATUSES.has(cleanStatus) ? cleanStatus : 'unpaid';
    const existing = tuition[idx];
    const updated = {
      ...existing,
      status: nextStatus,
      paidDate: nextStatus === 'paid' ? (existing.paidDate || todayIsoDate()) : '',
      updatedAt: new Date().toISOString()
    };
    const nextTuition = [...tuition];
    nextTuition[idx] = updated;
    writeJsonAtomic(tuitionPath, nextTuition);
    return { ok: true, item: updated, classes, students, scores, attendance, tuition: nextTuition };
  };

  const deleteTuition = (rawId) => {
    const id = cleanStr(rawId, 40);
    if (!id) {
      return { ok: false, error: 'Missing tuition id.' };
    }
    const { classes, students, scores, attendance, tuition } = getAll();
    const nextTuition = tuition.filter((t) => t.id !== id);
    if (nextTuition.length === tuition.length) {
      return { ok: false, error: 'Tuition record not found.' };
    }
    writeJsonAtomic(tuitionPath, nextTuition);
    return { ok: true, classes, students, scores, attendance, tuition: nextTuition };
  };

  const saveDiscount = (payload = {}) => {
    const { classes, students, scores, attendance, tuition, discounts, refunds } = getAll();
    const classId = cleanStr(payload.classId, 40);
    if (!classId || !classes.some((c) => c.id === classId)) {
      return { ok: false, error: 'Selected class not found.' };
    }
    const rawUnit = cleanStr(payload.unit, 16).toLowerCase();
    const unit = UNIT_SET.has(rawUnit) ? rawUnit : 'amount';
    const rawVal = cleanDecimal(payload.value);
    const value = unit === 'percent' ? Math.min(100, rawVal) : Math.round(rawVal);
    if (value <= 0) {
      return { ok: false, error: 'Discount value must be greater than 0.' };
    }
    const rawMode = cleanStr(payload.recurrenceMode, 24).toLowerCase();
    const recurrenceMode = RECURRENCE_SET.has(rawMode) ? rawMode : 'one_time';
    const recurrenceInterval = Math.max(1, cleanPositiveInt(payload.recurrenceInterval || 1, 200));
    const applyAll = payload.applyAll !== false;
    const validStudentIds = new Set(
      students.filter((s) => Array.isArray(s.classIds) && s.classIds.includes(classId)).map((s) => s.id)
    );
    const studentIds = applyAll
      ? []
      : Array.from(new Set((Array.isArray(payload.studentIds) ? payload.studentIds : []).map((id) => cleanStr(id, 40)).filter((id) => validStudentIds.has(id))));
    if (!applyAll && studentIds.length === 0) {
      return { ok: false, error: 'Select at least one student or apply to all students.' };
    }

    const reqId = cleanStr(payload.id, 40);
    const existingIdx = reqId ? discounts.findIndex((d) => d.id === reqId) : -1;
    const existing = existingIdx >= 0 ? discounts[existingIdx] : null;
    const now = new Date().toISOString();

    const item = {
      id: existing ? existing.id : `dsc_${crypto.randomBytes(5).toString('hex')}`,
      classId,
      unit,
      value,
      recurrenceMode,
      recurrenceInterval,
      applyAll,
      studentIds,
      periodLabel: cleanStr(payload.periodLabel, 80),
      reason: cleanStr(payload.reason, 240),
      active: payload.active !== false,
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };

    const nextDiscounts = [...discounts];
    if (existingIdx >= 0) {
      nextDiscounts[existingIdx] = item;
    } else {
      nextDiscounts.unshift(item);
    }
    writeJsonAtomic(discountsPath, nextDiscounts);
    return { ok: true, item, classes, students, scores, attendance, tuition, discounts: nextDiscounts, refunds };
  };

  const toggleDiscount = (rawId, active) => {
    const id = cleanStr(rawId, 40);
    if (!id) return { ok: false, error: 'Missing discount id.' };
    const { classes, students, scores, attendance, tuition, discounts, refunds } = getAll();
    const idx = discounts.findIndex((d) => d.id === id);
    if (idx < 0) return { ok: false, error: 'Discount not found.' };
    const updated = { ...discounts[idx], active: Boolean(active), updatedAt: new Date().toISOString() };
    const nextDiscounts = [...discounts];
    nextDiscounts[idx] = updated;
    writeJsonAtomic(discountsPath, nextDiscounts);
    return { ok: true, item: updated, classes, students, scores, attendance, tuition, discounts: nextDiscounts, refunds };
  };

  const deleteDiscount = (rawId) => {
    const id = cleanStr(rawId, 40);
    if (!id) return { ok: false, error: 'Missing discount id.' };
    const { classes, students, scores, attendance, tuition, discounts, refunds } = getAll();
    const nextDiscounts = discounts.filter((d) => d.id !== id);
    if (nextDiscounts.length === discounts.length) return { ok: false, error: 'Discount not found.' };
    writeJsonAtomic(discountsPath, nextDiscounts);
    return { ok: true, classes, students, scores, attendance, tuition, discounts: nextDiscounts, refunds };
  };

  const saveRefund = (payload = {}) => {
    const { classes, students, scores, attendance, tuition, discounts, refunds } = getAll();
    const classId = cleanStr(payload.classId, 40);
    if (!classId || !classes.some((c) => c.id === classId)) {
      return { ok: false, error: 'Selected class not found.' };
    }
    const rawUnit = cleanStr(payload.unit, 16).toLowerCase();
    const unit = UNIT_SET.has(rawUnit) ? rawUnit : 'amount';
    const rawVal = cleanDecimal(payload.value);
    const value = unit === 'percent' ? Math.min(100, rawVal) : Math.round(rawVal);
    if (value <= 0) {
      return { ok: false, error: 'Refund value must be greater than 0.' };
    }
    const sessionsCount = cleanPositiveInt(payload.sessionsCount, 200);
    const applyAll = payload.applyAll !== false;
    const validStudentIds = new Set(
      students.filter((s) => Array.isArray(s.classIds) && s.classIds.includes(classId)).map((s) => s.id)
    );
    const studentIds = applyAll
      ? []
      : Array.from(new Set((Array.isArray(payload.studentIds) ? payload.studentIds : []).map((id) => cleanStr(id, 40)).filter((id) => validStudentIds.has(id))));
    if (!applyAll && studentIds.length === 0) {
      return { ok: false, error: 'Select at least one student or apply to all students.' };
    }

    const periodLabel = cleanStr(payload.periodLabel, 80);
    const refundDate = cleanDate(payload.refundDate) || todayIsoDate();
    const reqId = cleanStr(payload.id, 40);
    const existingIdx = reqId ? refunds.findIndex((r) => r.id === reqId) : -1;
    const existing = existingIdx >= 0 ? refunds[existingIdx] : null;
    const now = new Date().toISOString();

    const item = {
      id: existing ? existing.id : `ref_${crypto.randomBytes(5).toString('hex')}`,
      classId,
      unit,
      value,
      sessionsCount,
      applyAll,
      studentIds,
      periodLabel,
      refundDate,
      reason: cleanStr(payload.reason, 240),
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };

    const nextRefunds = [...refunds];
    if (existingIdx >= 0) {
      nextRefunds[existingIdx] = item;
    } else {
      nextRefunds.unshift(item);
    }
    writeJsonAtomic(refundsPath, nextRefunds);
    return { ok: true, item, classes, students, scores, attendance, tuition, discounts, refunds: nextRefunds };
  };

  const deleteRefund = (rawId) => {
    const id = cleanStr(rawId, 40);
    if (!id) return { ok: false, error: 'Missing refund id.' };
    const { classes, students, scores, attendance, tuition, discounts, refunds } = getAll();
    const nextRefunds = refunds.filter((r) => r.id !== id);
    if (nextRefunds.length === refunds.length) return { ok: false, error: 'Refund record not found.' };
    writeJsonAtomic(refundsPath, nextRefunds);
    return { ok: true, classes, students, scores, attendance, tuition, discounts, refunds: nextRefunds };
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
    saveAttendance,
    saveAttendanceBatch,
    deleteAttendance,
    saveTuition,
    saveTuitionBatch,
    updateTuitionStatus,
    deleteTuition,
    saveDiscount,
    toggleDiscount,
    deleteDiscount,
    saveRefund,
    deleteRefund,
    classesPath,
    studentsPath,
    scoresPath,
    attendancePath,
    tuitionPath,
    discountsPath,
    refundsPath
  };
}
