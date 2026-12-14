const STORAGE_KEY = 'jadwalku-2027-v1';
const formatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
});
const weekdayFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long', timeZone: 'UTC'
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

function renderFridayRows() {
  document.querySelector('#jumat-count').textContent = `${schedule.fridays.length} Jumat`;
  document.querySelector('#jumat-rows').innerHTML = schedule.fridays.map((item, index) => `
    <tr data-section="fridays" data-index="${index}">
      <td>${formatter.format(new Date(`${item.date}T12:00:00Z`))}</td>
      <td><span class="day-label">Jumat</span></td>
      <td><input class="table-input" type="text" maxlength="24" aria-label="Pasaran, ${formatter.format(new Date(`${item.date}T12:00:00Z`))}" data-field="pasaran" placeholder="Isi pasaran"></td>
      <td><input class="table-input" type="text" maxlength="80" aria-label="Masjid, ${formatter.format(new Date(`${item.date}T12:00:00Z`))}" data-field="masjid" placeholder="Isi nama masjid"></td>
    </tr>`).join('');
  document.querySelectorAll('#jumat-rows tr').forEach((row, index) => {
    row.querySelector('[data-field="pasaran"]').value = schedule.fridays[index].pasaran || '';
    row.querySelector('[data-field="masjid"]').value = schedule.fridays[index].masjid || '';
  });
}

function renderRamadhanRows() {
  document.querySelector('#ramadhan-count').textContent = `${schedule.ramadhan.length} hari`;
  document.querySelector('#ramadhan-rows').innerHTML = schedule.ramadhan.map((item, index) => `
    <tr data-section="ramadhan" data-index="${index}">
      <td><input class="table-input" type="date" aria-label="Tanggal Ramadhan hari ke-${index + 1}" data-field="date" value="${item.date}"></td>
      <td><span class="day-label">${weekdayFormatter.format(new Date(`${item.date}T12:00:00Z`))}</span></td>
      <td><input class="table-input" type="text" maxlength="60" aria-label="Jadwal Subuh hari ke-${index + 1}" data-field="subuh" placeholder="Isi jadwal Subuh"></td>
      <td><input class="table-input" type="text" maxlength="60" aria-label="Jadwal Tarawih hari ke-${index + 1}" data-field="tarawih" placeholder="Isi jadwal Tarawih"></td>
    </tr>`).join('');
  document.querySelectorAll('#ramadhan-rows tr').forEach((row, index) => {
    row.querySelector('[data-field="subuh"]').value = schedule.ramadhan[index].subuh || '';
    row.querySelector('[data-field="tarawih"]').value = schedule.ramadhan[index].tarawih || '';
  });
}

renderFridayRows();
renderRamadhanRows();

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((item) => {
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

document.querySelector('.schedule-card').parentElement.addEventListener('input', (event) => {
  const input = event.target.closest('input[data-field]');
  if (!input) return;
  const row = input.closest('tr[data-section]');
  const item = schedule[row.dataset.section][Number(row.dataset.index)];
  item[input.dataset.field] = input.value;
  if (input.dataset.field === 'date' && input.value) {
    row.querySelector('.day-label').textContent = weekdayFormatter.format(new Date(`${input.value}T12:00:00Z`));
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule));
  document.querySelector('#save-message').textContent = 'Perubahan tersimpan otomatis.';
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch((error) => {
      console.error('Service worker gagal didaftarkan:', error);
      document.querySelector('#save-message').textContent = 'Mode offline tidak tersedia di browser ini.';
    });
  });
}
