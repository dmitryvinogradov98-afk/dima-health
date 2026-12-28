
const xpPanel = document.createElement('div');

xpPanel.className = 'card';

characterPage.appendChild(xpPanel);

const xpRanks = [

  [1,'Начало пути'],
  [5,'Новые привычки'],
  [10,'Дисциплина'],
  [20,'Устойчивость'],
  [30,'Самоконтроль'],
  [50,'Мастер привычек'],
  [75,'Опытный атлет'],
  [100,'Легенда']

];

function xpState(){

  if(!data.xp){

    data.xp = {
      earned:{}
    };

  }

  return data.xp;
}

function calculateXP(){

  const state = xpState();

  const today = localDateKey(new Date());

  function award(id,points){

    if(!state.earned[id]){

      state.earned[id] = points;

    }

  }

  for(const [date,record]
    of Object.entries(data.days)){

    if(date>today) continue;

    const w = record.wellbeing||{};

    if(record.food?.length){

      award(date+'-food',20);

    }

    if(Number(record.walk)>=15){

      award(date+'-walk',20);

    }

    if(w.steps!=null &&
      Number(w.steps)>0){

      award(date+'-steps',10);

    }

    if(Number(w.water)>0){

      award(date+'-water',10);

    }

    if(w.sleepHours!=null &&
      Number(w.sleepHours)>0){

      award(date+'-sleep',10);

    }

    const routine = Object.values(
      record.routineChecks||{}
    );

    const completed = Math.min(
      10,
      Math.max(0,...routine.map(r=>
        Object.values(r).filter(Boolean).length
      ))
    );

    for(let i=0;i<completed;i++){

      award(date+'-routine-'+i,5);

    }

  }

  data.weights.forEach(w=>{

    if(w.date<=today){

      award(w.date+'-weight',10);

    }

  });

  const alcohol = alcoholState();

  const periods = [...alcohol.history];

  if(alcohol.lastDrink){

    periods.push({
      start:alcohol.lastDrink,
      end:new Date().toISOString()
    });

  }

  periods.forEach(period=>{

    const start = new Date(period.start);

    const end = new Date(period.end);

    if(!Number.isFinite(start.getTime()) ||
      !Number.isFinite(end.getTime())) return;

    const date = new Date(start);

    date.setHours(0,0,0,0);

    if(date<start){

      date.setDate(date.getDate()+1);

    }

    for(let i=0;i<36500;i++){

      const next = new Date(date);

      next.setDate(next.getDate()+1);

      if(next>end || next>new Date()) break;

      award(localDateKey(date)+'-alcohol',25);

      date.setDate(date.getDate()+1);

    }

  });

  const total = Object.values(state.earned)
    .reduce((sum,n)=>sum+(Number(n)||0),0);

  const level = Math.floor(total/100)+1;

  const rank = [...xpRanks].reverse()
    .find(r=>level>=r[0])[1];

  const todayXP = Object.entries(state.earned)
    .filter(([id])=>id.startsWith(today+'-'))
    .reduce((sum,[id,n])=>sum+Number(n),0);

  return {
    total,
    level,
    rank,
    current:total%100,
    todayXP
  };
}

function renderXP(){

  const stats = calculateXP();

  save();

  const level = document.getElementById('v3Level');

  const xp = document.getElementById('v3XP');

  const bar = document.getElementById('v3XPBar');

  if(level){

    level.textContent = 'Уровень '+stats.level;

  }

  if(xp){

    xp.textContent = stats.current+' / 100 XP';

  }

  if(bar){

    bar.value = stats.current;

  }

  xpPanel.innerHTML = `

    <h2>Мой уровень</h2>

    <div style="text-align:center;
      padding:20px;
      border-radius:18px;
      background:radial-gradient(
        ellipse,#49305f,#242637
      )">

      <small>${stats.rank}</small>

      <div style="font-size:52px;
        font-weight:800;color:#a78bfa">

        ${stats.level}

      </div>

      <div>Уровень персонажа</div>

      <progress max="100"
        value="${stats.current}"
        style="width:100%;margin-top:15px">

      </progress>

      <p>${stats.current} / 100 XP</p>

    </div>

    <div style="display:grid;
      grid-template-columns:1fr 1fr;
      gap:10px;margin-top:12px">

      <div style="background:#141622;
        padding:14px;border-radius:12px">

        <small>Всего опыта</small>

        <div style="font-size:24px;
          color:#a78bfa">

          ${stats.total} XP

        </div>

      </div>

      <div style="background:#141622;
        padding:14px;border-radius:12px">

        <small>Получено сегодня</small>

        <div style="font-size:24px;
          color:#83e69b">

          +${stats.todayXP} XP

        </div>

      </div>

    </div>

    <h3>Ранги персонажа</h3>

    ${xpRanks.map(([n,name])=>`

      <div style="display:flex;
        justify-content:space-between;
        padding:12px 0;
        border-bottom:1px solid #36384c;
        color:${stats.level>=n?
          '#83e69b':'#9c9eb2'}">

        <span>${name}</span>

        <span>Ур. ${n}</span>

      </div>

    `).join('')}

  `;

  characterPage.appendChild(xpPanel);

}

const renderBeforeXP = render;

render = function(){

  renderBeforeXP();

  renderXP();

};

render();
