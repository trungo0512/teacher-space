const hcmDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
export const tuitionToday = () => hcmDate.format(new Date());
export const periodKey = (label) => String(label || '').normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();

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
