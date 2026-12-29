const library = document.querySelector('#books');
const switches = document.querySelectorAll('[data-view]');
const viewKey = 'interactive-learning:view';
function switchView(view) {
  library.classList.toggle('list', view === 'list');
  for (const btn of switches) btn.setAttribute('aria-pressed', btn.dataset.view === view);
}
for (const btn of switches) {
  btn.onclick = () => {
    switchView(btn.dataset.view);
    try { localStorage.setItem(viewKey, btn.dataset.view); } catch {}
  };
}
try { if (localStorage.getItem(viewKey) === 'list') switchView('list'); } catch {}
document.querySelector('#help').onclick = () => document.querySelector('dialog').showModal();

// Each reader owns its progress. Only read the card counts shared by this origin.
const books = [
  ['impro','impro.rehearsal.v1','已掌握精读卡',566,
    s => Array.isArray(s.passed) ? new Set(s.passed).size : 0],
  ['music','score-walk:v1','已答对精学卡',795,
    s => s.passed.filter(id => /^\d+-\d+\.\d+$/.test(id)).length],
  ['desire','desire.study.v1','已读精读卡',1408,
    s => s.seen.filter(id => /^\d/.test(id)).length],
  ['politics','lasswell-1936.study.v1','已练知识卡',2405,
    s => Object.entries(s.track).filter(([k,v]) => k.includes('/a/') && [1,2,3].includes(v)).length],
];
function updateProgress() {
  if (location.protocol === 'file:') return;
  for (const [book,key,label,total,count] of books) {
    const el = document.querySelector('.' + book + ' .progress');
    el.hidden = true;
    try {
      const state = JSON.parse(localStorage.getItem(key));
      const n = state && count(state);
      if (n > 0 && n <= total) {
        el.textContent = label + ' ' + n + ' / ' + total;
        el.hidden = false;
      }
    } catch { /* Missing or incompatible records are left for the reader to handle. */ }
  }
}
window.addEventListener('pageshow', updateProgress);
window.addEventListener('storage', updateProgress);
const findBook = document.querySelector('#find-book');
const titles = Array.from(library.querySelectorAll('.book'));
function findBooks() {
  const q = findBook.value.trim().toLowerCase().replace(/[，,\s]/g, '');
  for (const el of titles) {
    el.hidden = !(el.textContent + (el.dataset.tags || '')).toLowerCase().replace(/[，,\s]/g, '').includes(q);
  }
  document.querySelector('#no-books').hidden = titles.some(el => !el.hidden);
}
findBook.addEventListener('input', findBooks);
document.querySelector('#clear-filter').onclick = () => {
  findBook.value = '';
  findBooks();
  findBook.focus();
};
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !document.querySelector('dialog').open) {
    e.preventDefault();
    findBook.focus();
    findBook.select();
  }
});
window.addEventListener('pageshow', findBooks);

const editions = {"thinking": 519, "evolution": 600, "defense": 282, "boasting": 353};
for (const [name, total] of Object.entries(editions)) {
  books.push([name, 'library.' + name + '.v1', '已掌握精读卡', total,
    state => Array.isArray(state.passed) ? new Set(state.passed).size : 0]);
}

for (const [name,key,total] of [['songwriting-harmony','h',350],['songwriting-melody','m',303],['listening','c',190]]) {
  books.push([name, 'workshop.' + key + '.v1', '已掌握精读卡', total,
    state => Array.isArray(state.passed) ? new Set(state.passed).size : 0]);
}
