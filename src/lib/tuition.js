const hcmDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
export const tuitionToday = () => hcmDate.format(new Date());
export const periodKey = (label) => String(label || '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();

export const ADJUSTMENT_UNITS = ['amount', 'percent'];
export const DISCOUNT_RECURRENCE_MODES = ['one_time', 'every_course', 'every_month', 'every_session'];
export const FEE_BASIS_OPTIONS = ['month', 'course'];

export function resolveClassFeeBasis(cls) {
  if (cls?.feeBasis === 'course' || cls?.feeBasis === 'month') return cls.feeBasis;
  return cls?.feeCycle === 'course' ? 'course' : 'month';
}

export function suggestBillingMonths(startDateIso, endDateIso) {
  if (!startDateIso || !endDateIso) return 0;
  const s = new Date(`${startDateIso}T00:00:00`);
  const e = new Date(`${endDateIso}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return 0;
  const days = Math.round((e.getTime() - s.getTime()) / 86400000) + 1;
  return Math.max(1, Math.round(days / 30));
}

export function computeBillingUnitAmount(cls) {
  const totalFee = Math.max(0, Math.round(Number(cls?.feeAmount) || 0));
  const feeBasis = resolveClassFeeBasis(cls);
  const feeCycle = feeBasis === 'month'
    ? 'monthly'
    : (['course', 'monthly', 'session'].includes(cls?.feeCycle) ? cls.feeCycle : 'course');
  const totalSessions = Math.max(0, Math.round(Number(cls?.totalSessions) || 0));
  const billingMonths = Math.max(0, Math.round(Number(cls?.billingMonths) || 0));
  const sessionPrice = totalFee > 0 && totalSessions > 0 ? totalFee / totalSessions : 0;

  if (totalFee <= 0) {
    return {
      totalFee: 0,
      feeBasis,
      feeCycle,
      totalSessions,
      billingMonths,
      billAmount: 0,
      sessionPrice: 0,
      missingField: 'feeAmount',
      warningKey: 'clsNeedTotalFee'
    };
  }

  if (feeBasis === 'month') {
    return {
      totalFee,
      feeBasis,
      feeCycle: 'monthly',
      totalSessions,
      billingMonths,
      billAmount: totalFee,
      sessionPrice,
      missingField: '',
      warningKey: ''
    };
  }

  if (feeCycle === 'session') {
    if (totalSessions <= 0) {
      return {
        totalFee,
        feeBasis,
        feeCycle,
        totalSessions,
        billingMonths,
        billAmount: 0,
        sessionPrice: 0,
        missingField: 'totalSessions',
        warningKey: 'clsNeedTotalSessions'
      };
    }
    return {
      totalFee,
      feeBasis,
      feeCycle,
      totalSessions,
      billingMonths,
      billAmount: Math.round(sessionPrice),
      sessionPrice,
      missingField: '',
      warningKey: ''
    };
  }

  if (feeCycle === 'monthly') {
    if (billingMonths <= 0) {
      return {
        totalFee,
        feeBasis,
        feeCycle,
        totalSessions,
        billingMonths,
        billAmount: 0,
        sessionPrice,
        missingField: 'billingMonths',
        warningKey: 'clsNeedBillingMonths'
      };
    }
    return {
      totalFee,
      feeBasis,
      feeCycle,
      totalSessions,
      billingMonths,
      billAmount: Math.round(totalFee / billingMonths),
      sessionPrice,
      missingField: '',
      warningKey: ''
    };
  }

  return {
    totalFee,
    feeBasis,
    feeCycle: 'course',
    totalSessions,
    billingMonths,
    billAmount: totalFee,
    sessionPrice,
    missingField: '',
    warningKey: ''
  };
}

export function tuitionStatus(row, today = tuitionToday()) {
  if (row.status === 'paid') return 'paid';
  return row.status === 'overdue' || (row.dueDate && row.dueDate < today) ? 'overdue' : 'unpaid';
}

export function tuitionGroups(classes, tuition, today = tuitionToday()) {
  const byId = new Map(classes.map(c => [c.id, c]));
  const groups = new Map();
  for (const row of tuition) {
    const cls = byId.get(row.classId);
    if (!cls || !row.dueDate || row.status === 'paid') continue;
    const key = JSON.stringify([cls.id, periodKey(row.periodLabel), row.dueDate]);
    if (!groups.has(key)) {
      groups.set(key, {
        classId: cls.id, classCode: cls.code, className: cls.name,
        periodLabel: row.periodLabel, dueDate: row.dueDate,
        students: new Set(), totalAmount: 0, overdue: false
      });
    }
    const group = groups.get(key);
    group.students.add(row.studentId || row.studentName || row.id);
    group.totalAmount += Number(row.amount) || 0;
    if (tuitionStatus(row, today) === 'overdue') group.overdue = true;
  }
  return Array.from(groups.values(), ({ students, ...group }) => ({ ...group, studentCount: students.size }))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function computeDiscountForStudent({
  discount,
  baseAmount = 0,
  totalSessions = 0,
  feeCycle = 'monthly'
} = {}) {
  const base = Math.max(0, Number(baseAmount) || 0);
  const sessions = Math.max(0, Math.round(Number(totalSessions) || 0));
  const unit = discount?.unit === 'percent' ? 'percent' : 'amount';
  const rawVal = Math.max(0, Number(discount?.value) || 0);
  const val = unit === 'percent' ? Math.min(100, rawVal) : rawVal;
  const mode = DISCOUNT_RECURRENCE_MODES.includes(discount?.recurrenceMode)
    ? discount.recurrenceMode
    : 'one_time';
  const interval = Math.max(1, Math.round(Number(discount?.recurrenceInterval) || 1));

  if (mode === 'every_session') {
    if (sessions <= 0) {
      return {
        amount: 0,
        appliedCount: 0,
        missingSessions: true,
        warningKey: 'clsNeedTotalSessions'
      };
    }
    const appliedCount = Math.floor(sessions / interval);
    let rawDiscount = 0;
    if (unit === 'percent') {
      const sessionPrice = feeCycle === 'session' ? base : base / sessions;
      rawDiscount = sessionPrice * (val / 100) * appliedCount;
    } else {
      rawDiscount = val * appliedCount;
    }
    const amount = Math.max(0, Math.min(base, Math.round(rawDiscount)));
    return { amount, appliedCount, missingSessions: false, warningKey: '' };
  }

  let rawDiscount = 0;
  if (unit === 'percent') {
    rawDiscount = base * (val / 100);
  } else {
    rawDiscount = val;
  }
  const amount = Math.max(0, Math.min(base, Math.round(rawDiscount)));
  return { amount, appliedCount: 1, missingSessions: false, warningKey: '' };
}

export function doesAdjustmentApplyToStudent(rule, studentId) {
  if (!rule) return false;
  if (rule.applyAll) return true;
  if (!studentId) return false;
  return Array.isArray(rule.studentIds) && rule.studentIds.includes(studentId);
}

export function computeStudentDiscounts({
  discounts = [],
  classId = '',
  studentId = '',
  periodLabel = '',
  baseAmount = 0,
  totalSessions = 0,
  feeCycle = 'monthly'
} = {}) {
  const base = Math.max(0, Number(baseAmount) || 0);
  const pKey = periodKey(periodLabel);
  let totalDiscount = 0;
  let missingSessions = false;
  const applied = [];

  for (const disc of discounts) {
    if (!disc || disc.active === false) continue;
    if (classId && disc.classId !== classId) continue;
    if (!doesAdjustmentApplyToStudent(disc, studentId)) continue;
    if (disc.recurrenceMode === 'one_time' && disc.periodLabel && pKey && periodKey(disc.periodLabel) !== pKey) {
      continue;
    }
    const res = computeDiscountForStudent({
      discount: disc,
      baseAmount: base,
      totalSessions,
      feeCycle
    });
    if (res.missingSessions) {
      missingSessions = true;
    }
    if (res.amount > 0) {
      totalDiscount += res.amount;
      applied.push({
        id: disc.id,
        amount: res.amount,
        reason: disc.reason || ''
      });
    }
  }

  const clampedDiscount = Math.min(base, Math.round(totalDiscount));
  const netAmount = Math.max(0, base - clampedDiscount);
  const noteParts = applied.map((a) => a.reason).filter(Boolean);

  return {
    baseAmount: base,
    discountAmount: clampedDiscount,
    netAmount,
    missingSessions,
    applied,
    discountNote: noteParts.join('; ')
  };
}

export function computeRefundForStudent({
  refund,
  paidOrBaseAmount = 0,
  totalSessions = 0,
  feeCycle = 'monthly'
} = {}) {
  const base = Math.max(0, Number(paidOrBaseAmount) || 0);
  const sessions = Math.max(0, Math.round(Number(totalSessions) || 0));
  const refundSessions = Math.max(0, Number(refund?.sessionsCount) || 0);
  const unit = refund?.unit === 'percent' ? 'percent' : 'amount';
  const rawVal = Math.max(0, Number(refund?.value) || 0);
  const val = unit === 'percent' ? Math.min(100, rawVal) : rawVal;

  if (refundSessions > 0) {
    if (feeCycle !== 'session' && sessions <= 0) {
      return {
        amount: 0,
        missingSessions: true,
        warningKey: 'clsNeedTotalSessions'
      };
    }
    let rawRefund = 0;
    if (unit === 'percent') {
      const sessionPrice = feeCycle === 'session' ? base : base / sessions;
      rawRefund = sessionPrice * (val / 100) * refundSessions;
    } else {
      rawRefund = val * refundSessions;
    }
    return {
      amount: Math.max(0, Math.round(rawRefund)),
      missingSessions: false,
      warningKey: ''
    };
  }

  let rawRefund = 0;
  if (unit === 'percent') {
    rawRefund = base * (val / 100);
  } else {
    rawRefund = val;
  }
  return {
    amount: Math.max(0, Math.round(rawRefund)),
    missingSessions: false,
    warningKey: ''
  };
}

export function computeRefundTotalForClass({
  refund,
  cls,
  classStudents = [],
  classTuition = []
} = {}) {
  const targetStudents = refund?.applyAll
    ? classStudents
    : classStudents.filter((st) => Array.isArray(refund?.studentIds) && refund.studentIds.includes(st.id));

  const pKey = periodKey(refund?.periodLabel);
  let totalAmount = 0;
  let missingSessions = false;

  if (targetStudents.length === 0) {
    const fallbackRes = computeRefundForStudent({
      refund,
      paidOrBaseAmount: Number(cls?.feeAmount) || 0,
      totalSessions: Number(cls?.totalSessions) || 0,
      feeCycle: cls?.feeCycle || 'monthly'
    });
    return {
      totalAmount: fallbackRes.amount,
      studentCount: 0,
      perStudentAmount: fallbackRes.amount,
      missingSessions: fallbackRes.missingSessions
    };
  }

  for (const st of targetStudents) {
    const matchedBill = classTuition.find(
      (row) => row.studentId === st.id && (!pKey || periodKey(row.periodLabel) === pKey)
    );
    const refBase = matchedBill ? Number(matchedBill.amount) || 0 : Number(cls?.feeAmount) || 0;
    const res = computeRefundForStudent({
      refund,
      paidOrBaseAmount: refBase,
      totalSessions: Number(cls?.totalSessions) || 0,
      feeCycle: cls?.feeCycle || 'monthly'
    });
    if (res.missingSessions) missingSessions = true;
    totalAmount += res.amount;
  }

  return {
    totalAmount: Math.round(totalAmount),
    studentCount: targetStudents.length,
    perStudentAmount: targetStudents.length > 0 ? Math.round(totalAmount / targetStudents.length) : 0,
    missingSessions
  };
}

export function computeClassTuitionSummary({
  cls,
  classStudents = [],
  tuition = [],
  discounts = [],
  refunds = [],
  periodFilter = ''
} = {}) {
  const pFilterKey = periodKey(periodFilter);
  const classTuitionAll = tuition.filter((r) => r.classId === cls?.id);
  const filteredTuition = pFilterKey
    ? classTuitionAll.filter((r) => periodKey(r.periodLabel) === pFilterKey)
    : classTuitionAll;

  const classDiscounts = discounts.filter((d) => d.classId === cls?.id && d.active !== false);
  const classRefundsAll = refunds.filter((r) => r.classId === cls?.id);
  const filteredRefunds = pFilterKey
    ? classRefundsAll.filter((r) => periodKey(r.periodLabel) === pFilterKey)
    : classRefundsAll;

  let baseTotal = 0;
  let discountTotal = 0;
  let expectedTotal = 0;
  let collectedTotal = 0;
  let unpaidTotal = 0;

  for (const row of filteredTuition) {
    const amt = Math.max(0, Number(row.amount) || 0);
    const disc = Math.max(0, Number(row.discountAmount) || 0);
    const base = row.baseAmount !== undefined && row.baseAmount !== null
      ? Math.max(amt, Number(row.baseAmount) || 0)
      : amt + disc;
    baseTotal += base;
    discountTotal += disc;
    expectedTotal += amt;
    if (row.status === 'paid') {
      collectedTotal += amt;
    } else {
      unpaidTotal += amt;
    }
  }

  let missingSessions = false;
  let plannedDiscountPerCycle = 0;
  for (const st of classStudents) {
    const est = computeStudentDiscounts({
      discounts: classDiscounts,
      classId: cls?.id || '',
      studentId: st.id,
      periodLabel: periodFilter,
      baseAmount: Number(cls?.feeAmount) || 0,
      totalSessions: Number(cls?.totalSessions) || 0,
      feeCycle: cls?.feeCycle || 'monthly'
    });
    if (est.missingSessions) missingSessions = true;
    plannedDiscountPerCycle += est.discountAmount;
  }

  let refundedTotal = 0;
  for (const ref of filteredRefunds) {
    const calc = computeRefundTotalForClass({
      refund: ref,
      cls,
      classStudents,
      classTuition: classTuitionAll
    });
    if (calc.missingSessions) missingSessions = true;
    refundedTotal += calc.totalAmount;
  }

  const netRevenue = collectedTotal - refundedTotal;

  const periodSet = new Map();
  for (const row of classTuitionAll) {
    const k = periodKey(row.periodLabel);
    if (k && !periodSet.has(k)) periodSet.set(k, row.periodLabel.trim());
  }
  for (const ref of classRefundsAll) {
    const k = periodKey(ref.periodLabel);
    if (k && !periodSet.has(k)) periodSet.set(k, ref.periodLabel.trim());
  }

  return {
    baseTotal: Math.round(baseTotal),
    discountTotal: Math.round(discountTotal),
    plannedDiscountPerCycle: Math.round(plannedDiscountPerCycle),
    expectedTotal: Math.round(expectedTotal),
    collectedTotal: Math.round(collectedTotal),
    unpaidTotal: Math.round(unpaidTotal),
    refundedTotal: Math.round(refundedTotal),
    netRevenue: Math.round(netRevenue),
    missingSessions,
    periods: Array.from(periodSet.values()),
    filteredTuition,
    filteredRefunds,
    classDiscounts
  };
}
