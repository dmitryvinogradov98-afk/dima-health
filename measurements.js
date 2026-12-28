
const measurementFields = [
  ['neck', 'Шея'],
  ['chest', 'Грудь'],
  ['waist', 'Талия'],
  ['belly', 'Живот'],
  ['hips', 'Бёдра']
];

const measurementPanel = document.createElement('div');
measurementPanel.className = 'card';

measurementPanel.innerHTML = `
  <h2>Замеры тела</h2>
  <p>Все значения в сантиметрах</p>
  <label>Дата замеров</label>
  <input type="date" id="measurementDate">

  ${measurementFields.map(([id,label]) => `
    <label>${label}</label>
    <input type="number" id="measure_${id}"
      min="1" max="300" step="0.1"
      placeholder="см">
  `).join('')}

  <button id="saveMeasurements"
    style="width:100%;margin-top:12px">
    Сохранить замеры
  </button>

  <p id="measurementStatus"></p>

  <h3>Изменения</h3>
  <div id="measurementSummary"></div>

  <h3>История замеров</h3>
  <div id="measurementHistory"></div>
`;

document.getElementById('progress')
  .append(measurementPanel);

document.getElementById('measurementDate').value =
  localDateKey(new Date());

function renderMeasurements(){

  if (!Array.isArray(data.measurements)) {
    data.measurements = [];
  }

  const records = [...data.measurements]
    .sort((a,b) => a.date.localeCompare(b.date));

  const summary =
    document.getElementById('measurementSummary');

  const history =
    document.getElementById('measurementHistory');

  if (!records.length) {
    summary.textContent = 'Пока нет замеров';
    history.innerHTML = '';
    return;
  }

  summary.innerHTML = measurementFields
    .map(([id,label]) => {

      const valid = records.filter(r =>
        Number(r[id]) > 0);

      if (!valid.length) return '';

      const first = Number(valid[0][id]);
      const last = Number(valid[valid.length-1][id]);
      const diff = last-first;

      return `
        <div style="padding:10px 0;
          border-bottom:1px solid #41464b">
          <strong>${label}: ${last.toFixed(1)} см</strong>
          <div style="opacity:.65">
            Начало: ${first.toFixed(1)} см
          </div>
          <div>
            Изменение:
            ${diff>0?'+':''}${diff.toFixed(1)} см
          </div>
        </div>
      `;
    }).join('');

  history.innerHTML = '';

  [...records].reverse().forEach(record => {

    const entry = document.createElement('div');

    entry.style.cssText =
      'padding:12px 0;border-bottom:1px solid #41464b';

    const dateTitle = document.createElement('strong');
    dateTitle.textContent = record.date;
    entry.append(dateTitle);

    measurementFields.forEach(([id,label]) => {
      if (record[id]) {
        const line = document.createElement('div');
        line.textContent = label+': '+record[id]+' см';
        entry.append(line);
      }
    });

    const remove = document.createElement('button');
    remove.textContent = 'Удалить';
    remove.onclick = function(){
      if (!confirm('Удалить эти замеры?')) return;

      data.measurements = data.measurements
        .filter(r => r.date !== record.date);

      save();
      renderMeasurements();
    };

    entry.append(remove);
    history.append(entry);
  });
}

document.getElementById('saveMeasurements')
  .onclick = function(){

    const date =
      document.getElementById('measurementDate').value;

    const status =
      document.getElementById('measurementStatus');

    if (!date) {
      status.textContent = 'Выбери дату';
      return;
    }

    const record = {date};
    let count = 0;

    for (const [id,label] of measurementFields) {

      const value = Number(
        document.getElementById('measure_'+id).value
      );

      if (!value) continue;

      if (value<1 || value>300) {
        status.textContent = 'Проверь значение: '+label;
        return;
      }

      record[id] = value;
      count++;
    }

    if (!count) {
      status.textContent = 'Введи хотя бы один замер';
      return;
    }

    if (!Array.isArray(data.measurements)) {
      data.measurements = [];
    }

    const existing = data.measurements
      .find(r => r.date === date);

    if (existing) {
      Object.assign(existing,record);
    } else {
      data.measurements.push(record);
    }

    save();
    renderMeasurements();

    status.textContent = 'Замеры сохранены';
};

const renderBeforeMeasurements = render;

render = function(){
  renderBeforeMeasurements();
  renderMeasurements();
};

render();
