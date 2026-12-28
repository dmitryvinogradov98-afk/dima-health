
const alcoholPanel = document.createElement('div');

alcoholPanel.className = 'card';
alcoholPanel.id = 'alcoholPanel';

document.getElementById('today')
  .appendChild(alcoholPanel);

function alcoholState(){

  if(!data.alcohol){

    data.alcohol = {
      lastDrink:null,
      weeklyCost:0,
      history:[],
      record:0
    };

  }

  return data.alcohol;
}

function alcoholStats(){

  const state = alcoholState();

  const start = new Date(state.lastDrink).getTime();

  const elapsed = state.lastDrink &&
    Number.isFinite(start)
    ? Math.max(0,Date.now()-start)
    : 0;

  const hours = Math.floor(elapsed/3600000);
  const days = Math.floor(hours/24);

  return {
    days,
    hours,
    remainingHours:hours%24,
    record:Math.max(state.record||0,days),
    savings:elapsed/604800000*
      (Number(state.weeklyCost)||0)
  };
}

function alcoholDateValue(date){

  const d = new Date(date);

  const pad = n=>String(n).padStart(2,'0');

  return d.getFullYear()+'-'+
    pad(d.getMonth()+1)+'-'+
    pad(d.getDate())+'T'+
    pad(d.getHours())+':'+
    pad(d.getMinutes());
}

function renderAlcohol(){

  const state = alcoholState();
  const stats = alcoholStats();

  const milestones = [
    3,7,14,21,30,60,90,180,365
  ];

  const next = milestones.find(
    n=>n>stats.days
  );

  alcoholPanel.innerHTML = `

    <h2>Моя трезвость</h2>

    <div style="text-align:center;
      padding:24px 10px;
      background:radial-gradient(
        ellipse,#49305f,#242637
      );border-radius:18px">

      <small>Текущая серия</small>

      <div id="alcoholLiveDays"
        style="font-size:52px;font-weight:800;
        color:#83e69b">

        ${state.lastDrink?stats.days:'—'}

      </div>

      <div>полных дней без алкоголя</div>

      <p id="alcoholLiveHours"
        style="color:#a78bfa">

        ${state.lastDrink?
          stats.hours+' часов':'Дата не установлена'}

      </p>

    </div>

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:10px;margin:12px 0">

      <div style="background:#141622;
        padding:14px;border-radius:12px">

        <small>Личный рекорд</small>

        <div id="alcoholRecord"
          style="font-size:24px;color:#f4cb69">

          ${stats.record} дн.

        </div>

      </div>

      <div style="background:#141622;
        padding:14px;border-radius:12px">

        <small>Экономия за серию</small>

        <div id="alcoholSavings"
          style="font-size:24px;color:#83e69b">

          ${stats.savings.toFixed(2)} €

        </div>

      </div>

    </div>

    <h3>Следующее достижение</h3>

    <div id="alcoholNext">

      ${next?
        next+' дней без алкоголя':
        'Все основные рубежи пройдены'}

    </div>

    <progress id="alcoholProgress"
      max="${next||365}"
      value="${Math.min(stats.days,next||365)}"
      style="width:100%;margin:10px 0">
    </progress>

    <small id="alcoholRemaining">

      ${next?'Осталось '+(next-stats.days)+' дн.':''}

    </small>

    <h3>Дата последнего употребления</h3>

    <input id="alcoholStart"
      type="datetime-local"
      style="width:100%;box-sizing:border-box">

    <button id="alcoholSaveStart"
      class="dima-primary"
      style="width:100%;margin-top:8px">

      Сохранить дату

    </button>

    <h3>Обычные расходы на алкоголь</h3>

    <input id="alcoholWeeklyCost"
      type="number" min="0" step="0.01"
      placeholder="Евро в неделю"
      style="width:100%;box-sizing:border-box">

    <button id="alcoholSaveCost"
      style="width:100%;margin-top:8px">

      Сохранить расходы

    </button>

    <p style="font-size:12px;color:#9c9eb2">

      Экономия рассчитывается приблизительно
      на основе указанных недельных расходов.

    </p>

    <button id="alcoholReset"
      style="width:100%;margin-top:12px;
      color:#e7a0a0">

      Зарегистрировать употребление сейчас

    </button>

    <p style="font-size:12px;color:#9c9eb2">

      Начнётся новая серия.
      Предыдущий рекорд и история сохранятся.

    </p>

  `;

  const startInput =
    document.getElementById('alcoholStart');

  startInput.max = alcoholDateValue(new Date());

  startInput.value = alcoholDateValue(
    state.lastDrink||new Date()
  );

  document.getElementById('alcoholWeeklyCost')
    .value = state.weeklyCost||'';

  document.getElementById('alcoholSaveStart')
    .onclick = ()=>{

      const value = new Date(startInput.value);

      if(!Number.isFinite(value.getTime()) ||
        value.getTime()>Date.now()){

        alert('Укажи корректную дату.');
        return;

      }

      if(state.lastDrink &&
        !confirm('Изменить дату начала серии?')){

        return;

      }

      state.lastDrink = value.toISOString();

      save();
      render();

    };

  document.getElementById('alcoholSaveCost')
    .onclick = ()=>{

      const value = Number(
        document.getElementById(
          'alcoholWeeklyCost'
        ).value
      );

      if(!Number.isFinite(value)||value<0){

        alert('Укажи корректную сумму.');
        return;

      }

      state.weeklyCost = value;

      save();
      render();

    };

  document.getElementById('alcoholReset')
    .onclick = ()=>{

      if(!confirm(
        'Зарегистрировать употребление сейчас?'
      )) return;

      const previous = alcoholStats();

      const timestamp = new Date().toISOString();

      state.record = previous.record;

      if(state.lastDrink){

        state.history.push({

          start:state.lastDrink,
          end:timestamp,
          days:previous.days,
          hours:previous.hours

        });

      }

      state.lastDrink = timestamp;

      save();
      render();

    };

  updateAlcoholClock();
}

function updateAlcoholClock(){

  const state = alcoholState();
  const stats = alcoholStats();

  const setText = (id,value)=>{

    const el = document.getElementById(id);

    if(el) el.textContent = value;

  };

  setText('v3AlcoholDays',
    state.lastDrink?stats.days:'—');

  setText('alcoholLiveDays',
    state.lastDrink?stats.days:'—');

  setText('alcoholLiveHours',
    state.lastDrink?
      stats.hours+' часов':
      'Дата не установлена');

  setText('alcoholSavings',
    stats.savings.toFixed(2)+' €');

  setText('alcoholRecord',
    stats.record+' дн.');

  const next = [
    3,7,14,21,30,60,90,180,365
  ].find(n=>n>stats.days);

  setText('alcoholNext',
    next?next+' дней без алкоголя':
    'Все основные рубежи пройдены');

  setText('alcoholRemaining',
    next?'Осталось '+(next-stats.days)+' дн.':'');

  const progress =
    document.getElementById('alcoholProgress');

  if(progress){

    progress.max = next||365;
    progress.value = Math.min(stats.days,next||365);

  }
}

const renderBeforeAlcohol = render;

render = function(){

  renderBeforeAlcohol();
  renderAlcohol();

};

setInterval(updateAlcoholClock,1000);

document.addEventListener(
  'visibilitychange',updateAlcoholClock
);

render();
