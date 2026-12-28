
const comparisonPanel = document.createElement('div');
comparisonPanel.className = 'card';

comparisonPanel.innerHTML = `
  <h2>Сравнение прогресса</h2>

  <label>Начальная дата</label>
  <input type="date" id="compareStart">

  <label>Дата сравнения</label>
  <input type="date" id="compareEnd">

  <select id="compareView">
    <option value="front">Спереди</option>
    <option value="side">Сбоку</option>
    <option value="back">Сзади</option>
  </select>

  <div id="comparePhotos"></div>
  <div id="compareStats"></div>
`;

document.getElementById('progress')
  .append(comparisonPanel);

let comparisonUrls = [];
let comparisonVersion = 0;

async function renderComparison(){

  const version = ++comparisonVersion;

  const start = document.getElementById('compareStart');
  const end = document.getElementById('compareEnd');
  const view = document.getElementById('compareView').value;

  const photosBox = document.getElementById('comparePhotos');
  const statsBox = document.getElementById('compareStats');

  let photos = [];

  try {

    photos = await photoOperation(
      'readonly',
      store=>store.getAll()
    );

  } catch(e){

    if(version!==comparisonVersion)return;

    photosBox.textContent =
      'Не удалось загрузить фотографии';

    return;
  }

  if(version!==comparisonVersion)return;

  const dates = [...new Set(
    photos.map(p=>p.date)
  )].sort();

  if(!start.value && dates.length){
    start.value = dates[0];
  }

  if(!end.value && dates.length){
    end.value = dates[dates.length-1];
  }

  comparisonUrls.forEach(url=>
    URL.revokeObjectURL(url)
  );

  comparisonUrls = [];

  photosBox.innerHTML = '';
  statsBox.innerHTML = '';

  if(!start.value || !end.value){

    photosBox.textContent =
      'Выбери две даты для сравнения';

    return;
  }

  if(start.value>end.value){

    photosBox.textContent =
      'Начальная дата должна быть раньше конечной';

    return;
  }

  photosBox.style.cssText =
    'display:grid;grid-template-columns:1fr 1fr;'+
    'gap:8px;margin-top:12px';

  [
    ['До',start.value],
    ['После',end.value]
  ].forEach(([label,date])=>{

    const card = document.createElement('div');

    card.style.cssText =
      'background:#30343a;padding:8px;'+
      'border-radius:8px;text-align:center';

    const title = document.createElement('strong');
    title.textContent = label;

    card.append(title);

    const photo = photos.find(p=>
      p.date===date && p.view===view
    );

    if(photo && photo.blob){

      const url = URL.createObjectURL(photo.blob);

      comparisonUrls.push(url);

      const image = document.createElement('img');

      image.src = url;

      image.style.cssText =
        'width:100%;aspect-ratio:3/4;'+
        'object-fit:contain;margin-top:8px;'+
        'border-radius:6px;background:#141619';

      card.append(image);

    } else {

      const empty = document.createElement('p');

      empty.style.cssText =
        'aspect-ratio:3/4;display:flex;'+
        'align-items:center;justify-content:center;'+
        'font-size:12px;opacity:.6';

      empty.textContent = 'Нет фотографии';

      card.append(empty);
    }

    const caption = document.createElement('p');
    caption.textContent = date;
    caption.style.fontSize = '12px';

    card.append(caption);
    photosBox.append(card);
  });

  const measurements = data.measurements || [];

  const first = measurements.find(
    m=>m.date===start.value
  ) || {};

  const last = measurements.find(
    m=>m.date===end.value
  ) || {};

  const firstWeight = data.weights.find(
    w=>w.date===start.value
  ) || {};

  const lastWeight = data.weights.find(
    w=>w.date===end.value
  ) || {};

  const stats = [
    ['Вес',
      firstWeight.weight??firstWeight.value,
      lastWeight.weight??lastWeight.value,'кг'],

    ['Шея',first.neck,last.neck,'см'],
    ['Грудь',first.chest,last.chest,'см'],
    ['Талия',first.waist,last.waist,'см'],
    ['Живот',first.belly,last.belly,'см'],
    ['Бёдра',first.hips,last.hips,'см']
  ];

  statsBox.innerHTML = '<h3>Изменения за период</h3>';

  stats.forEach(([label,a,b,unit])=>{

    const valid = value =>
      value!==null &&
      value!==undefined &&
      value!=='' &&
      Number.isFinite(Number(value)) &&
      Number(value)>0;

    const available = valid(a) && valid(b);

    const diff = available
      ? Number(b)-Number(a)
      : null;

    const row = document.createElement('div');

    row.style.cssText =
      'padding:12px 0;'+
      'border-bottom:1px solid #41464b';

    row.innerHTML = `
      <div style="display:flex;
        justify-content:space-between">

        <strong>${label}</strong>

        <strong style="color:#91d4aa">
          ${diff===null?'—':
            (diff>0?'+':'')+
            diff.toFixed(1)+' '+unit}
        </strong>

      </div>

      <div style="font-size:12px;opacity:.6">
        ${available?
          Number(a).toFixed(1)+' → '+
          Number(b).toFixed(1)+' '+unit:
          'Недостаточно данных'}
      </div>
    `;

    statsBox.append(row);
  });
}

[
  'compareStart',
  'compareEnd',
  'compareView'
].forEach(id=>{

  document.getElementById(id).onchange =
    renderComparison;
});

const renderBeforeComparison = render;

render = function(){
  renderBeforeComparison();
  renderComparison();
};

render();
