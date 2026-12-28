
const weeklyPanel = document.createElement('div');
weeklyPanel.className = 'card';

document.getElementById('progress').append(weeklyPanel);

let weeklyOffset = 0;

function renderWeekly(){

  const end = new Date(key+'T12:00:00');

  end.setDate(end.getDate()+weeklyOffset*7);

  const dates = [];

  for(let i=6;i>=0;i--){

    const date = new Date(end);
    date.setDate(date.getDate()-i);

    dates.push(localDateKey(date));
  }

  const records = dates.map(date => ({
    date,
    day:data.days[date] || null
  }));

  const average = values => {

    const valid = values.filter(v =>
      v!==null && v!==undefined &&
      Number.isFinite(Number(v))
    ).map(Number);

    return valid.length
      ? valid.reduce((a,b)=>a+b,0)/valid.length
      : null;
  };

  const total = values => {

    const valid = values.filter(v =>
      v!==null && v!==undefined &&
      Number.isFinite(Number(v))
    ).map(Number);

    return valid.length
      ? valid.reduce((a,b)=>a+b,0)
      : null;
  };

  const format = (value,decimals=0) =>
    value===null ? '—' : value.toFixed(decimals);

  const nutritionDays = records.filter(r =>
    r.day && Array.isArray(r.day.food) &&
    r.day.food.length>0
  );

  const calorieDays = records.map(r => {

    if (!r.day || !r.day.food ||
        !r.day.food.length) return null;

    return r.day.food.reduce(
      (sum,f)=>sum+(Number(f.cal)||0),0
    );
  });

  const proteinDays = nutritionDays
    .filter(r => r.day.food.every(f =>
      f.protein!==null &&
      f.protein!==undefined &&
      f.protein!=='' &&
      Number.isFinite(Number(f.protein))
    ))
    .map(r => r.day.food.reduce(
      (sum,f)=>sum+Number(f.protein),0
    ));

  const wellbeing = records.map(r =>
    r.day?.wellbeing || {}
  );

  const avgCal = average(calorieDays);
  const avgProtein = average(proteinDays);

  const avgSleep = average(
    wellbeing.map(w=>w.sleepHours)
  );

  const avgWater = average(
    wellbeing.map(w=>w.water>0?w.water:null)
  );

  const steps = total(
    wellbeing.map(w=>w.steps)
  );

  const walk = total(
    records.map(r=>r.day?.walk>0?r.day.walk:null)
  );

  const weights = data.weights
    .filter(w => dates.includes(w.date) &&
      Number.isFinite(Number(w.weight)) &&
      Number(w.weight)>0)
    .sort((a,b)=>a.date.localeCompare(b.date));

  const weightChange = weights.length>=2
    ? Number(weights[weights.length-1].weight)-
      Number(weights[0].weight)
    : null;

  const weightText = weightChange===null
    ? '—'
    : (weightChange>0?'+':'')+
      weightChange.toFixed(1)+' кг';

  const stats = [
    ['Изменение веса',weightText],
    ['Средние калории',format(avgCal)+' ккал'],
    ['Средний белок',format(avgProtein)+' г'],
    ['Средний сон',format(avgSleep,1)+' ч'],
    ['Всего шагов',format(steps)],
    ['Активность',format(walk)+' мин'],
    ['Средняя вода',
      format(avgWater===null?null:avgWater/1000,2)+' л'],
    ['Дней с питанием',nutritionDays.length+' / 7']
  ];

  const target = Number(data.profile.target)||2250;

  const max = Math.max(
    target*1.15,
    ...calorieDays.map(v=>v||0)
  );

  const goalY = 130-target/max*105;

  weeklyPanel.innerHTML = `

    <h2>Итоги недели</h2>

    <div style="display:flex;
      justify-content:space-between;
      align-items:center;gap:8px">

      <button id="weekPrev">‹</button>

      <span>${dates[0]} — ${dates[6]}</span>

      <button id="weekNext">›</button>

    </div>

    <div style="display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:8px;margin-top:12px">

      ${stats.map(([label,value])=>`

        <div style="background:#30343a;
          padding:12px;border-radius:8px">

          <div style="font-size:12px;opacity:.7">
            ${label}
          </div>

          <strong style="font-size:20px;color:#91d4aa">
            ${value}
          </strong>

        </div>

      `).join('')}

    </div>

    <h3>Калории по дням</h3>

    <svg viewBox="0 0 320 155" style="width:100%">

      <line x1="20" x2="315"
        y1="${goalY}" y2="${goalY}"
        stroke="#888" stroke-dasharray="4 4"/>

      <text x="20" y="${goalY-5}"
        fill="#aaa" font-size="10">
        Цель: ${target}
      </text>

      ${calorieDays.map((value,i)=>{

        const height = value===null
          ? 0 : value/max*105;

        const x = 25+i*41;

        return `

          <rect x="${x}" y="${130-height}"
            width="25" height="${height}"
            rx="3"
            fill="${value>target?'#d9a64e':'#91d4aa'}"/>

          <text x="${x+12.5}" y="148"
            text-anchor="middle"
            font-size="10" fill="#aaa">
            ${dates[i].slice(-2)}
          </text>

          ${value===null?`
            <text x="${x+12.5}" y="125"
              text-anchor="middle"
              fill="#777" font-size="12">—</text>
          `:''}

        `;
      }).join('')}

    </svg>

    <h3>Среднее самочувствие</h3>

    ${wellbeingFields.map(([id,label])=>`

      <p>${label}:
        ${format(average(wellbeing.map(w=>w[id])),1)}
        / 10
      </p>

    `).join('')}

    <p style="opacity:.6;font-size:12px">
      Дней с полными данными белка:
      ${proteinDays.length} из 7.
      Средние рассчитаны по доступным записям.
    </p>
  `;

  document.getElementById('weekPrev').onclick =
    function(){
      weeklyOffset--;
      renderWeekly();
    };

  document.getElementById('weekNext').onclick =
    function(){
      weeklyOffset++;
      renderWeekly();
    };
}

const renderBeforeWeekly = render;

render = function(){
  renderBeforeWeekly();
  renderWeekly();
};

render();
