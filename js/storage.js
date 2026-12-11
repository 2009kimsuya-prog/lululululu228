const KEY = 'attendance';

export function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { students: [], lessons: {} };
  } catch {
    return { students: [], lessons: {} };
  }
}

export function save(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}
