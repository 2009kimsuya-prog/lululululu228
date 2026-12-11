import { load, save } from './storage.js';
import { STATUSES, checkName, percent, toCsv } from './logic.js';

const data = load();
const $ = id => document.getElementById(id);
const today = new Date().toLocaleDateString('sv-SE'); // формат ГГГГ-ММ-ДД
$('date').value = $('date').max = today;

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function showError(text) {
  $('message').textContent = text;
}

function validDate() {
  const date = $('date').value;
  return date && date <= today ? date : '';
}

function update() {
  save(data);
  render();
}

function studentRow(student) {
  const date = validDate();
  const name = element('input', { value: student.name, ariaLabel: 'Имя студента' });
  name.onchange = () => {
    const value = name.value.trim();
    const error = checkName(value, data.students, student.id);
    showError(error);
    if (!error) student.name = value;
    update();
  };

  const mark = element('select', { disabled: !date, ariaLabel: 'Отметка' }, new Option('не отмечен', ''));
  for (const [key, label] of Object.entries(STATUSES)) mark.add(new Option(label, key));
  mark.value = data.lessons[date]?.[student.id] || '';
  mark.onchange = () => {
    const lesson = (data.lessons[date] ||= {});
    if (mark.value) lesson[student.id] = mark.value;
    else delete lesson[student.id];
    if (!Object.keys(lesson).length) delete data.lessons[date];
    update();
  };

  const remove = element('button', { textContent: 'Удалить' });
  remove.onclick = () => {
    if (!confirm(`Удалить: ${student.name}?`)) return;
    data.students = data.students.filter(s => s.id !== student.id);
    for (const [day, lesson] of Object.entries(data.lessons)) {
      delete lesson[student.id];
      if (!Object.keys(lesson).length) delete data.lessons[day];
    }
    update();
  };

  const cells = [name, mark, percent(student.id, data.lessons), remove];
  return element('tr', {}, ...cells.map(c => element('td', {}, c)));
}

function render() {
  $('students').replaceChildren(...data.students.map(studentRow));
  const dates = Object.keys(data.lessons).sort().reverse();
  $('history').replaceChildren(...dates.map(date => element('button', {
    textContent: date,
    onclick: () => { $('date').value = date; render(); },
  })));
  if (!dates.length) $('history').textContent = 'Отметьте студентов, и занятие появится здесь.';
}

$('add-form').onsubmit = event => {
  event.preventDefault();
  const name = $('name').value.trim();
  const error = checkName(name, data.students);
  showError(error);
  if (error) return;
  data.students.push({ id: crypto.randomUUID(), name });
  $('name').value = '';
  update();
};

$('date').onchange = () => {
  showError(validDate() ? '' : 'Выберите дату не позже сегодняшней.');
  render();
};

$('export').onclick = () => {
  if (!Object.keys(data.lessons).length) return showError('Нет данных для экспорта.');
  const blob = new Blob(['\uFEFF' + toCsv(data)], { type: 'text/csv' });
  const link = element('a', { href: URL.createObjectURL(blob), download: 'attendance.csv' });
  link.click();
  URL.revokeObjectURL(link.href);
};

render();
