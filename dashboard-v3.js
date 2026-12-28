
const dashboardV3 = document.createElement('div');

dashboardV3.id = 'dashboardV3';

document.getElementById('today')
  .prepend(dashboardV3);

function renderDashboardV3(){

  const weights = [...data.weights].sort(
    (a,b)=>a.date.localeCompare(b.date)
  );

  const latest = weights[weights.length-1];

  const weight = Number(
    latest?.weight??latest?.value
  );

  const goal = Number(data.profile.goal)||80;

  const target = Number(data.profile.target)||2250;

  const food = day.food || [];

  const sum = field => food.reduce(
    (total,f)=>total+(Number(f[field])||0),0
  );

  const calories = sum('cal');

  const wellbeing = day.wellbeing || {};

  const percent = Math.min(
    100,Math.max(0,calories/target*100)
  );

  const waterTarget =
    Number(data.profile.waterTarget)||2500;

  const metrics = [

    ['Шаги',wellbeing.steps??'—','#83e69b','steps'],

    ['Вода',
      ((wellbeing.water||0)/1000).toFixed(2)+' л',
      '#70b9ff','water'],

    ['Сон',
      wellbeing.sleepHours==null?'—':
      wellbeing.sleepHours+' ч',
      '#a78bfa','sleep'],

    ['Энергия',
      wellbeing.energy==null?'—':
      wellbeing.energy+'/10',
      '#f4cb69','energy']
  ];

  const icons = {

    steps:'<path d="M4 17h16v3H4z M4 17l3-10 5 5 8 3v2"/>',

    water:'<path d="M12 3C8 9 5 12 5 16a7 7 0 0014 0c0-4-3-7-7-13z"/>',

    sleep:'<path d="M20 15A9 9 0 019 4a9 9 0 1011 11z"/>',

    energy:'<path d="M13 2L5 14h6l-1 8 9-12h-7z"/>'
  };

  dashboardV3.innerHTML = `

    <div style="display:flex;
      justify-content:space-between;
      align-items:center;margin:10px 0 16px">

      <div>

        <div style="font-size:25px;font-weight:800">
          DIMA <span style="color:#83e69b">
          Health 3.0</span>
        </div>

        <div id="v3Greeting"
          style="color:#9c9eb2;font-size:13px">
        </div>

      </div>

      <button id="v3Profile"
        style="font-size:20px">⚙</button>

    </div>

    <div class="card dima-glow"
      style="background:radial-gradient(
        ellipse at center,#49305f,#1c1e2b
      )!important">

      <div style="display:grid;
        grid-template-columns:1fr 1.4fr 1fr;
        align-items:center;text-align:center;gap:4px">

        <div>

          <small>Текущий вес</small>

          <div style="font-size:26px;
            font-weight:750;color:#83e69b">

            ${Number.isFinite(weight)?
              weight.toFixed(1):'—'}

          </div>

          <small>Цель: ${goal} кг</small>

        </div>

        <div id="v3Avatar"
          style="min-height:180px;
          display:flex;align-items:center;
          justify-content:center">

          <svg viewBox="0 0 100 180"
            style="width:100%;max-width:130px">

            <circle cx="50" cy="27" r="22"
              fill="#a78bfa" opacity=".8"/>

            <path d="M27 55 Q50 45 73 55
              L90 115 L72 120 L68 87
              L68 170 L53 170 L50 120
              L47 170 L32 170 L32 87
              L28 120 L10 115 Z"
              fill="#a78bfa" opacity=".5"/>

          </svg>

        </div>

        <div>

          <small>Без алкоголя</small>

          <div id="v3AlcoholDays"
            style="font-size:28px;
            font-weight:750;color:#a78bfa">

            —

          </div>

          <small>дней подряд</small>

        </div>

      </div>

      <div style="margin-top:12px;
        background:#30263f;padding:12px;
        border-radius:12px">

        <div style="display:flex;
          justify-content:space-between">

          <strong id="v3Level">Уровень 1</strong>

          <span id="v3XP">0 / 100 XP</span>

        </div>

        <progress id="v3XPBar"
          value="0" max="100"
          style="width:100%;margin-top:8px">
        </progress>

      </div>

    </div>

    <div class="card">

      <h2>Питание сегодня</h2>

      <div style="display:flex;
        align-items:center;gap:12px">

        <div style="flex:1">

          <div style="font-size:25px;font-weight:750">
            ${Math.round(calories)}
          </div>

          <small>из ${target} ккал</small>

          <p style="color:#83e69b">

            ${calories<=target?
              'Осталось: '+Math.round(target-calories):
              'Выше ориентира: '+Math.round(calories-target)}

            ккал

          </p>

        </div>

        <svg viewBox="0 0 100 100"
          style="width:95px">

          <circle cx="50" cy="50" r="41"
            fill="none" stroke="#36384c"
            stroke-width="8"/>

          <circle cx="50" cy="50" r="41"
            fill="none" stroke="#83e69b"
            stroke-width="8"
            stroke-linecap="round"
            stroke-dasharray="${percent*2.576} 257.6"
            transform="rotate(-90 50 50)"/>

          <text x="50" y="56"
            text-anchor="middle" fill="#ffffff"
            font-size="21">

            ${Math.round(percent)}%

          </text>

        </svg>

      </div>

      <div style="display:grid;
        grid-template-columns:repeat(3,1fr);
        gap:8px">

        ${[
          ['Белки',sum('protein'),150,'#70b9ff'],
          ['Жиры',sum('fat'),70,'#f4cb69'],
          ['Углеводы',sum('carbs'),
            Math.max(0,Math.round((target-1230)/4)),
            '#83e69b']
        ].map(([label,value,max,color])=>`

          <div>

            <small>${label}</small>

            <div style="font-size:13px">
              ${Math.round(value)} / ${max} г
            </div>

            <div style="height:5px;
              background:#36384c;border-radius:8px;
              margin-top:6px">

              <div style="height:5px;
                border-radius:8px;background:${color};
                width:${max>0?
                  Math.min(100,value/max*100):0}%">
              </div>

            </div>

          </div>

        `).join('')}

      </div>

      <p id="v3MacroWarning"
        style="font-size:11px;color:#9c9eb2">
      </p>

    </div>

    <div style="display:grid;
      grid-template-columns:repeat(4,minmax(0,1fr));
      gap:6px;margin-bottom:12px">

      ${metrics.map(([label,value,color,id])=>`

        <div class="card"
          style="text-align:center;padding:10px 3px;
          margin:0">

          <svg viewBox="0 0 24 24"
            style="width:25px;height:25px"
            fill="${color}">

            ${icons[id]}

          </svg>

          <div style="font-size:11px;color:#9c9eb2">
            ${label}
          </div>

          <strong style="font-size:13px">
            ${value}
          </strong>

        </div>

      `).join('')}

    </div>

    <button id="v3AddFood"
      class="dima-primary"
      style="width:100%;margin-bottom:14px">

      + Добавить питание

    </button>
  `;

  document.getElementById('v3Greeting')
    .textContent =
      (data.profile.name||'Мой дневник')+' · '+key;

  const incomplete = food.some(f=>
    ['protein','fat','carbs'].some(field=>
      f[field]==null ||
      f[field]==='' ||
      !Number.isFinite(Number(f[field]))
    )
  );

  document.getElementById('v3MacroWarning')
    .textContent = incomplete?
      'КБЖУ некоторых продуктов не указаны.':'';

  document.getElementById('v3Profile').onclick =
    ()=>show('profile',
      document.querySelector('nav button:last-child'));

  document.getElementById('v3AddFood').onclick =
    ()=>show('food',
      document.querySelectorAll('nav button')[1]);
}

const renderBeforeDashboardV3 = render;

render = function(){

  renderBeforeDashboardV3();

  renderDashboardV3();
};

render();
