
const routines = {

  morning: {
    title:'Утренняя смена',
    schedule:[
      ['05:30','Подъём'],
      ['06:00','Завтрак'],
      ['07:00','Начало работы'],
      ['10:00','Кофе или перекус'],
      ['12:00','Обед'],
      ['14:00','Последний кофе'],
      ['15:00','Конец работы'],
      ['16:30','Прогулка или зал'],
      ['18:30','Ужин'],
      ['21:00','Подготовка ко сну'],
      ['21:30','Сон']
    ]
  },

  evening: {
    title:'Вечерняя смена',
    schedule:[
      ['09:00','Подъём'],
      ['09:30','Завтрак'],
      ['11:00','Прогулка или зал'],
      ['13:00','Обед'],
      ['15:00','Начало работы'],
      ['17:00','Последний кофе'],
      ['19:00','Ужин'],
      ['23:00','Конец работы'],
      ['00:30','Сон']
    ]
  },

  night: {
    title:'Ночная смена',
    schedule:[
      ['15:30','Подъём'],
      ['16:00','Первый приём пищи'],
      ['18:00','Лёгкая прогулка'],
      ['21:00','Основной приём пищи'],
      ['23:00','Начало работы'],
      ['00:00','Последний кофе'],
      ['02:00','Лёгкий приём пищи'],
      ['07:00','Конец работы'],
      ['08:00','Подготовка ко сну'],
      ['08:30','Сон']
    ]
  },

  free: {
    title:'Выходной',
    schedule:[
      ['09:00','Подъём'],
      ['09:30','Завтрак'],
      ['11:00','Прогулка или зал'],
      ['13:30','Обед'],
      ['15:00','Последний кофе'],
      ['16:00','Личные дела'],
      ['19:00','Ужин'],
      ['22:30','Подготовка ко сну'],
      ['23:00','Сон']
    ]
  }
};

const routinePanel = document.createElement('div');
routinePanel.className = 'card';

document.getElementById('today').append(routinePanel);

function renderRoutine(){

  const shift = String(day.shift || '').toLowerCase();

  let type = 'free';

  if (shift.includes('07') ||
      shift.includes('утр')) {

    type = 'morning';

  }

  if (shift.includes('15:00–23') ||
      shift.includes('15-23') ||
      shift.includes('15:00-23') ||
      shift.includes('веч')) {

    type = 'evening';
  }

  if (shift.includes('23:00–07') ||
      shift.includes('23-07') ||
      shift.includes('23:00-07') ||
      shift.includes('ноч')) {

    type = 'night';
  }

  const routine = routines[type];

  if (!day.routineChecks) {
    day.routineChecks = {};
  }

  if (!day.routineChecks[type]) {
    day.routineChecks[type] = {};
  }

  const checks = day.routineChecks[type];

  const done = routine.schedule.filter(
    (_,i) => checks[i]
  ).length;

  routinePanel.innerHTML = `
    <h2>Распорядок дня</h2>

    <p>${routine.title}</p>

    <p>Выполнено: ${done} из ${routine.schedule.length}</p>

    <progress value="${done}"
      max="${routine.schedule.length}"
      style="width:100%">
    </progress>

    <div id="routineRows"></div>

    <p style="opacity:.6;font-size:12px">
      Время ориентировочное.
      Пропущенные пункты не нужно компенсировать.
    </p>
  `;

  const rows = document.getElementById('routineRows');

  routine.schedule.forEach(([time,task],i) => {

    const row = document.createElement('div');

    row.style.cssText =
      'display:flex;align-items:center;gap:12px;'+
      'padding:12px 0;border-bottom:1px solid #41464b';

    row.innerHTML = `
      <input type="checkbox"
        style="width:22px;height:22px"
        ${checks[i]?'checked':''}>

      <strong style="color:#91d4aa;min-width:45px">
        ${time}
      </strong>

      <span style="${checks[i]?
        'text-decoration:line-through;opacity:.5':''}">
        ${task}
      </span>
    `;

    row.querySelector('input').onchange = function(){

      checks[i] = this.checked;

      save();
      renderRoutine();
    };

    rows.append(row);
  });
}

const renderBeforeRoutine = render;

render = function(){
  renderBeforeRoutine();
  renderRoutine();
};

document.getElementById('shift')
  .addEventListener('change',function(){

    day.shift = this.value;

    save();
    renderRoutine();
  });

render();
