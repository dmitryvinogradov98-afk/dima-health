
const alcoholCalendarPanel =
  document.createElement('div');

alcoholCalendarPanel.className = 'card';

alcoholPanel.after(alcoholCalendarPanel);

let alcoholMonth = new Date();

alcoholMonth.setDate(1);

function alcoholDayStatus(date){

  const state = alcoholState();

  const start = new Date(date);

  start.setHours(0,0,0,0);

  const end = new Date(start);

  end.setDate(end.getDate()+1);

  const now = new Date();

  if(start>now) return 'future';

  const periods = [...state.history];

  if(state.lastDrink){

    periods.push({
      start:state.lastDrink,
      end:now.toISOString()
    });

  }

  for(const period of periods){

    const a = new Date(period.start);
    const b = new Date(period.end);

    if((a>=start && a<end) ||
      (b>=start && b<end &&
      period.end!==periods[
        periods.length-1
      ].end)){

      return 'drink';

    }

  }

  for(const period of state.history){

    const b = new Date(period.end);

    if(b>=start && b<end){

      return 'drink';

    }

  }

  for(const period of periods){

    const a = new Date(period.start);
    const b = new Date(period.end);

    if(a<=start && b>=end){

      return 'free';

    }

    if(a<=start && b>=now &&
      start<=now && now<end){

      return 'current';

    }

  }

  return 'unknown';
}

function renderAlcoholCalendar(){

  const state = alcoholState();

  const year = alcoholMonth.getFullYear();
  const month = alcoholMonth.getMonth();

  const first = new Date(year,month,1);

  const offset = (first.getDay()+6)%7;

  const count = new Date(
    year,month+1,0
  ).getDate();

  let cells = '';

  let free = 0;
  let drinks = 0;

  const colors = {
    free:'#28543b',
    drink:'#633743',
    unknown:'#282a3a',
    future:'#191b26',
    current:'#4a3867'
  };

  const textColors = {
    free:'#83e69b',
    drink:'#f2a0a0',
    unknown:'#9c9eb2',
    future:'#55576a',
    current:'#c4b0ff'
  };

  for(let i=0;i<offset;i++){

    cells += '<div></div>';

  }

  for(let n=1;n<=count;n++){

    const date = new Date(year,month,n);

    const status = alcoholDayStatus(date);

    if(status==='free') free++;

    if(status==='drink') drinks++;

    cells += `

      <div style="
        aspect-ratio:1;
        display:flex;
        align-items:center;
        justify-content:center;
        background:${colors[status]};
        color:${textColors[status]};
        border-radius:9px;
        font-weight:650">

        ${n}

      </div>

    `;

  }

  const totalDays = state.history.reduce(
    (sum,p)=>sum+(Number(p.days)||0),0
  )+alcoholStats().days;

  alcoholCalendarPanel.innerHTML = `

    <h2>Календарь трезвости</h2>

    <div style="display:flex;
      align-items:center;
      justify-content:space-between;
      margin-bottom:16px">

      <button id="alcoholPrevMonth">‹</button>

      <strong>

        ${first.toLocaleDateString('ru-RU',{
          month:'long',year:'numeric'
        })}

      </strong>

      <button id="alcoholNextMonth">›</button>

    </div>

    <div style="display:grid;
      grid-template-columns:repeat(7,1fr);
      gap:5px;text-align:center">

      ${['Пн','Вт','Ср','Чт','Пт','Сб','Вс']
        .map(d=>'<small>'+d+'</small>').join('')}

      ${cells}

    </div>

    <div style="font-size:12px;
      margin:14px 0;line-height:1.9">

      <span style="color:#83e69b">
        ● Без алкоголя
      </span>

      &nbsp;

      <span style="color:#f2a0a0">
        ● Употребление
      </span>

      <br>

      <span style="color:#c4b0ff">
        ● Текущий день
      </span>

      &nbsp;

      <span style="color:#9c9eb2">
        ● Нет данных
      </span>

    </div>

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:10px">

      <div style="background:#141622;
        padding:12px;border-radius:12px">

        <small>Трезвых дней за месяц</small>

        <div style="font-size:25px;
          color:#83e69b">

          ${free}

        </div>

      </div>

      <div style="background:#141622;
        padding:12px;border-radius:12px">

        <small>Дней употребления</small>

        <div style="font-size:25px;
          color:#f2a0a0">

          ${drinks}

        </div>

      </div>

    </div>

    <div style="margin:14px 0;
      padding:15px;background:#30263f;
      border-radius:12px">

      <small>Суммарная длительность серий</small>

      <div style="font-size:30px;
        font-weight:750;color:#a78bfa">

        ${totalDays} дн.

      </div>

    </div>

    <h3>История завершённых серий</h3>

    <div id="alcoholHistoryList"></div>

  `;

  const historyList =
    document.getElementById('alcoholHistoryList');

  if(!state.history.length){

    historyList.textContent =
      'Завершённых серий пока нет.';

  }

  [...state.history].reverse().forEach(p=>{

    const row = document.createElement('div');

    row.style.cssText =
      'padding:12px 0;border-bottom:1px solid #36384c';

    const title = document.createElement('strong');

    title.textContent = p.days+' дн.';

    const dates = document.createElement('div');

    dates.style.cssText =
      'font-size:12px;color:#9c9eb2';

    dates.textContent =
      new Date(p.start).toLocaleDateString('ru-RU')+
      ' — '+
      new Date(p.end).toLocaleDateString('ru-RU');

    row.append(title,dates);

    historyList.appendChild(row);

  });

  document.getElementById('alcoholPrevMonth')
    .onclick = ()=>{

      alcoholMonth.setMonth(
        alcoholMonth.getMonth()-1
      );

      renderAlcoholCalendar();

    };

  document.getElementById('alcoholNextMonth')
    .onclick = ()=>{

      alcoholMonth.setMonth(
        alcoholMonth.getMonth()+1
      );

      renderAlcoholCalendar();

    };

}

const renderBeforeAlcoholCalendar = render;

render = function(){

  renderBeforeAlcoholCalendar();

  renderAlcoholCalendar();

};

render();
