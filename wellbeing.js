
const wellbeingPanel = document.createElement('div');
wellbeingPanel.className = 'card';

document.getElementById('activity').append(wellbeingPanel);

const wellbeingFields = [
  ['energy','Энергия'],
  ['hunger','Голод'],
  ['stress','Стресс'],
  ['bloating','Вздутие'],
  ['swelling','Отёчность']
];

function wellbeingState(){

  if (!day.wellbeing) {
    day.wellbeing = {
      water:0,
      steps:null,
      sleepHours:null,
      energy:null,
      hunger:null,
      stress:null,
      bloating:null,
      swelling:null
    };
  }

  return day.wellbeing;
}

function renderWellbeing(){

  const state = wellbeingState();

  const target = Number(data.profile.waterTarget)||2500;

  const water = Number(state.water)||0;

  const percent = Math.min(100,water/target*100);

  wellbeingPanel.innerHTML = `
    <h2>Самочувствие</h2>

    <h3>Вода</h3>

    <div style="font-size:30px;color:#6294d4">
      ${(water/1000).toFixed(2)} л
    </div>

    <p>Ориентир: ${(target/1000).toFixed(2)} л</p>

    <progress value="${percent}" max="100"
      style="width:100%">
    </progress>

    <div id="waterButtons"
      style="display:flex;gap:6px;margin:12px 0">

      <button data-water="250">+250 мл</button>
      <button data-water="500">+500 мл</button>
      <button data-water="750">+750 мл</button>

    </div>

    <button id="waterUndo">−250 мл</button>

    <p>Изменить дневной ориентир, мл</p>

    <input id="waterTarget" type="number"
      min="500" max="5000" step="250"
      value="${target}">

    <h3>Активность и сон</h3>

    <label>Шаги за день</label>

    <input id="wellSteps" type="number"
      min="0" max="100000"
      value="${state.steps??''}">

    <label>Продолжительность сна, часов</label>

    <input id="wellSleep" type="number"
      min="0" max="24" step="0.5"
      value="${state.sleepHours??''}">

    <h3>Физическое состояние</h3>

    <p style="font-size:12px;opacity:.7">
      0 — отсутствие симптома или энергии.
      10 — максимальная интенсивность.
    </p>

    ${wellbeingFields.map(([id,label]) => `

      <div style="padding:12px 0;
        border-bottom:1px solid #41464b">

        <div style="display:flex;
          justify-content:space-between">

          <strong>${label}</strong>

          <span id="wellValue_${id}">
            ${state[id]??'Не указано'}
          </span>

        </div>

        <input type="range"
          id="well_${id}"
          min="0" max="10" step="1"
          value="${state[id]??5}"
          style="width:100%">

        <button id="wellClear_${id}"
          style="font-size:12px">
          Сбросить
        </button>

      </div>

    `).join('')}
  `;

  wellbeingPanel.querySelectorAll('[data-water]')
    .forEach(button => {

      button.onclick = function(){

        state.water += Number(button.dataset.water);

        save();
        renderWellbeing();
      };
    });

  document.getElementById('waterUndo').onclick =
    function(){

      state.water = Math.max(0,state.water-250);

      save();
      renderWellbeing();
    };

  document.getElementById('waterTarget').onchange =
    function(){

      const value = Number(this.value);

      if (value>=500 && value<=5000) {
        data.profile.waterTarget = value;
        save();
      }

      renderWellbeing();
    };

  document.getElementById('wellSteps').onchange =
    function(){

      state.steps = this.value==='' ? null :
        Math.min(100000,Math.max(0,Number(this.value)||0));

      save();
    };

  document.getElementById('wellSleep').onchange =
    function(){

      state.sleepHours = this.value==='' ? null :
        Math.min(24,Math.max(0,Number(this.value)||0));

      save();
    };

  wellbeingFields.forEach(([id]) => {

    const slider = document.getElementById('well_'+id);

    slider.oninput = function(){

      state[id] = Number(this.value);

      document.getElementById('wellValue_'+id)
        .textContent = this.value;

      save();
    };

    document.getElementById('wellClear_'+id).onclick =
      function(){

        state[id] = null;

        save();
        renderWellbeing();
      };
  });
}

const renderBeforeWellbeing = render;

render = function(){
  renderBeforeWellbeing();
  renderWellbeing();
};

render();
