export const STATUSES = { present: 'Был', absent: 'Не был', late: 'Опоздал', excused: 'Уважительная' };

// Возвращает текст ошибки или пустую строку
export function checkName(name, students, ownId) {
  if (!name) return 'Введите имя.';
  if (!/^\p{L}[\p{L} '-]{1,59}$/u.test(name)) return 'Имя: от 2 до 60 букв, можно пробел и дефис.';
  const taken = students.some(s => s.id !== ownId && s.name.toLowerCase() === name.toLowerCase());
  return taken ? 'Такой студент уже есть.' : '';
}

// Процент: был и опоздал считаются посещением, уважительная не учитывается
export function percent(id, lessons) {
  const marks = Object.values(lessons).map(l => l[id]).filter(m => m && m !== 'excused');
  if (!marks.length) return '—';
  const attended = marks.filter(m => m !== 'absent').length;
  return Math.round((attended / marks.length) * 100) + '%';
}

export function toCsv({ students, lessons }) {
  const dates = Object.keys(lessons).sort();
  const rows = [['Студент', ...dates, 'Посещаемость']];
  for (const s of students) {
    rows.push([s.name, ...dates.map(d => STATUSES[lessons[d][s.id]] || ''), percent(s.id, lessons)]);
  }
  return rows.map(r => r.join(';')).join('\n');
}
