const STORAGE_KEY = 'jadwalku-2027-v1';
const formatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
});

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(date, amount) {
  const result = new Date(`${date}T12:00:00Z`);
  result.setUTCDate(result.getUTCDate() + amount);
  return result;
}

function createInitialData() {
  const fridays = [];
  for (let date = new Date('2027-01-01T12:00:00Z'); date.getUTCFullYear() === 2027; date.setUTCDate(date.getUTCDate() + 1)) {
    if (date.getUTCDay() === 5) fridays.push({ date: isoDate(date), pasaran: '', masjid: '' });
  }
  const ramadhan = Array.from({ length: 30 }, (_, index) => ({
    date: isoDate(addDays('2027-02-08', index)), subuh: '', tarawih: ''
  }));
  return { fridays, ramadhan };
}

const initialData = createInitialData();
const storedData = localStorage.getItem(STORAGE_KEY);
const schedule = storedData ? { ...initialData, ...JSON.parse(storedData) } : initialData;

const weekdayFormatter = new Intl.DateTimeFormat('id-ID', { weekday: 'long', timeZone: 'UTC' });
const monthFormatter = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const PASARAN = ['Pon', 'Kliwon', 'Pahing', 'Wage', 'Legi'];

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function todayIso() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function rowClass(date) {
  const today = todayIso();
  if (date < today) return 'past';
  return date === today ? 'today' : '';
}

function dayClass(date) {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  return day === 5 ? 'jumat' : day === 0 ? 'minggu' : '';
}

function dayNumber(isoValue) {
  return isoValue.slice(8, 10);
}

function buildRows(items, renderRow, columns = 3) {
  let currentMonth = '';
  return items.map((item, index) => {
    const month = item.date.slice(0, 7);
    let separator = '';
    if (month !== currentMonth) {
      currentMonth = month;
      const label = monthFormatter.format(new Date(`${item.date}T12:00:00Z`));
      separator = `<tr class="month-row"><th colspan="${columns}" scope="colgroup">${label}</th></tr>`;
    }
    return separator + renderRow(item, index);
  }).join('');
}

function renderFridayRows() {
  document.querySelector('#jumat-rows').innerHTML = buildRows(schedule.fridays, (item, index) => {
    const label = formatter.format(new Date(`${item.date}T12:00:00Z`));
    return `
    <tr class="${rowClass(item.date)}" data-section="fridays" data-index="${index}">
      <td><span class="date-chip">${dayNumber(item.date)}</span></td>
      <td><span class="pasaran-tag">${PASARAN[index % PASARAN.length]}</span></td>
      <td><input class="table-input" type="text" maxlength="80" aria-label="Masjid, ${label}" data-field="masjid" placeholder="Isi nama masjid" value="${escapeAttr(item.masjid || '')}"></td>
    </tr>`;
  });
}

function renderRamadhanRows() {
  document.querySelector('#ramadhan-rows').innerHTML = buildRows(schedule.ramadhan, (item, index) => `
    <tr class="${rowClass(item.date)}" data-section="ramadhan" data-index="${index}">
      <td><span class="date-chip">${dayNumber(item.date)}</span></td>
      <td><span class="day-name ${dayClass(item.date)}">${weekdayFormatter.format(new Date(`${item.date}T12:00:00Z`))}</span></td>
      <td><input class="table-input" type="text" maxlength="60" aria-label="Jadwal Subuh, ${formatter.format(new Date(`${item.date}T12:00:00Z`))}" data-field="subuh" placeholder="Isi Subuh" value="${escapeAttr(item.subuh || '')}"></td>
      <td><input class="table-input" type="text" maxlength="60" aria-label="Jadwal Tarawih, ${formatter.format(new Date(`${item.date}T12:00:00Z`))}" data-field="tarawih" placeholder="Isi Tarawih" value="${escapeAttr(item.tarawih || '')}"></td>
    </tr>`, 4);
}

renderFridayRows();
renderRamadhanRows();

document.querySelectorAll('.nav-icon[data-page]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-icon[data-page]').forEach((item) => {
      const selected = item === tab;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    document.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
      panel.hidden = panel.id !== tab.getAttribute('aria-controls');
    });
  });
});

document.querySelector('main').addEventListener('input', (event) => {
  const input = event.target.closest('input[data-field]');
  if (!input) return;
  const row = input.closest('tr[data-section]');
  const item = schedule[row.dataset.section][Number(row.dataset.index)];
  item[input.dataset.field] = input.value;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule));
});

const IO_CONFIG = {
  jumat: {
    section: 'fridays', title: 'Jumat', fields: ['masjid'], header: 'Tanggal|Pasaran|Masjid',
    help: 'Satu baris per Jumat: Tanggal|Pasaran|Masjid. Tanggal berformat TTTT-BB-HH. Kolom Pasaran diabaikan saat impor.',
    row: (item, index) => [item.date, PASARAN[index % PASARAN.length], item.masjid || ''],
    apply: (item, parts) => { item.masjid = parts.slice(2).join('/').trim().slice(0, 80); }
  },
  ramadhan: {
    section: 'ramadhan', title: 'Ramadhan', fields: ['subuh', 'tarawih'], header: 'Tanggal|Subuh|Tarawih',
    help: 'Satu baris per hari: Tanggal|Subuh|Tarawih. Tanggal berformat TTTT-BB-HH.',
    row: (item) => [item.date, item.subuh || '', item.tarawih || ''],
    apply: (item, parts) => { item.subuh = (parts[1] || '').trim().slice(0, 60); item.tarawih = parts.slice(2).join('/').trim().slice(0, 60); }
  }
};

const ioDialog = document.querySelector('#io-dialog');
const ioText = document.querySelector('#io-text');
const ioStatus = document.querySelector('#io-status');
let ioCurrent = null;

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule)); } catch (e) {}
}

function exportText(config) {
  const clean = (value) => String(value).replace(/\|/g, '/').replace(/[\r\n]+/g, ' ');
  const lines = schedule[config.section].map((item, index) => config.row(item, index).map(clean).join('|'));
  return [config.header, ...lines].join('\n');
}

function openIo(mode, target) {
  ioCurrent = IO_CONFIG[target];
  document.querySelector('#io-title').textContent = `${mode === 'export' ? 'Ekspor' : 'Impor'} Jadwalku ${ioCurrent.title}`;
  document.querySelector('#io-help').textContent = ioCurrent.help;
  ioStatus.textContent = '';
  document.querySelector('#io-copy').hidden = mode !== 'export';
  document.querySelector('#io-apply').hidden = mode !== 'import';
  document.querySelector('#io-file-label').hidden = mode !== 'import';
  ioText.readOnly = mode === 'export';
  ioText.value = mode === 'export' ? exportText(ioCurrent) : '';
  ioText.placeholder = mode === 'import' ? `${ioCurrent.header}\n2027-01-01|...` : '';
  ioDialog.showModal();
  if (mode === 'export') ioText.select();
}

function importText(text, config) {
  const items = schedule[config.section];
  let updated = 0;
  let skipped = 0;
  text.split(/\r?\n/).forEach((line) => {
    if (!line.trim()) return;
    const parts = line.split('|');
    const date = parts[0].trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { if (date.toLowerCase() !== 'tanggal') skipped += 1; return; }
    const item = items.find((entry) => entry.date === date);
    if (!item) { skipped += 1; return; }
    config.apply(item, parts);
    updated += 1;
  });
  return { updated, skipped };
}

document.querySelectorAll('[data-io]').forEach((button) => {
  button.addEventListener('click', () => {
    const active = document.querySelector('.nav-icon[data-page].active');
    openIo(button.dataset.io, active ? active.dataset.page : 'jumat');
  });
});

document.querySelector('#io-copy').addEventListener('click', async () => {
  ioText.select();
  try { await navigator.clipboard.writeText(ioText.value); ioStatus.textContent = 'Tersalin.'; }
  catch (e) { ioStatus.textContent = 'Teks sudah terpilih, salin manual.'; }
});

document.querySelector('#io-apply').addEventListener('click', () => {
  const { updated, skipped } = importText(ioText.value, ioCurrent);
  if (updated) {
    persist();
    renderFridayRows();
    renderRamadhanRows();
  }
  ioStatus.textContent = `${updated} baris diperbarui${skipped ? `, ${skipped} baris dilewati` : ''}.`;
});

document.querySelector('#io-file').addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => { ioText.value = String(reader.result); ioStatus.textContent = `File ${file.name} dimuat. Tekan Terapkan.`; };
  reader.readAsText(file);
  event.target.value = '';
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch((error) => {
      console.error('Service worker gagal didaftarkan:', error);
    });
  });
}
