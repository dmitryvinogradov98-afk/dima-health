
const weightPanel = document.createElement('div');
weightPanel.className = 'card';

const progressPage = document.getElementById('progress');

progressPage.insertBefore(
  weightPanel,
  progressPage.children[1] || null
);

function renderWeightChart(){

  const weights = data.weights
    .map(w => ({
      date: w.date,
      weight: Number(w.weight)
    }))
    .filter(w => Number.isFinite(w.weight) && w.weight > 0)
    .sort((a,b) => String(a.date).localeCompare(String(b.date)));

  if (!weights.length) {
    weightPanel.innerHTML = `
      <h2>Динамика веса</h2>
      <p>Добавь первое взвешивание.</p>
    `;
    return;
  }

  const first = weights[0].weight;
  const last = weights[weights.length-1].weight;
  const goal = Number(data.profile.goal) || 80;

  const lost = first-last;
  const remaining = Math.max(0,last-goal);

  const percent = first > goal
    ? Math.max(0,Math.min(100,
        lost/(first-goal)*100))
    : 0;

  const values = weights.map(w => w.weight);

  const min = Math.min(...values,goal)-2;
  const max = Math.max(...values,goal)+2;

  const points = values.map((value,i) => {
    const x = values.length === 1
      ? 160
      : 25+i*275/(values.length-1);

    const y = 15+(max-value)/(max-min)*145;

    return [x,y];
  });

  const line = points.map(p => p.join(',')).join(' ');

  const goalY = 15+(max-goal)/(max-min)*145;

  weightPanel.innerHTML = `
    <h2>Динамика веса</h2>

    <div style="font-size:36px;color:#91d4aa">
      ${last.toFixed(1)} кг
    </div>

    <p>Начальный вес: ${first.toFixed(1)} кг</p>
    <p>Изменение: ${(-lost).toFixed(1)} кг</p>
    <p>До цели: ${remaining.toFixed(1)} кг</p>

    <progress value="${percent}" max="100"
      style="width:100%"></progress>

    <p>Цель достигнута на ${percent.toFixed(1)}%</p>

    <svg viewBox="0 0 320 180"
      style="width:100%;margin-top:12px">

      <line x1="20" x2="305"
        y1="${goalY}" y2="${goalY}"
        stroke="#777" stroke-dasharray="5 5"/>

      <text x="25" y="${goalY-5}"
        fill="#aaa" font-size="10">
        Цель: ${goal} кг
      </text>

      <polyline points="${line}"
        fill="none" stroke="#91d4aa"
        stroke-width="2.5"/>

      ${points.map(([x,y]) =>
        `<circle cx="${x}" cy="${y}"
          r="3" fill="#91d4aa"/>`
      ).join('')}

    </svg>

    <p style="opacity:.6">
      Взвешиваний: ${weights.length}
    </p>
  `;
}

const renderBeforeWeightChart = render;

render = function(){
  renderBeforeWeightChart();
  renderWeightChart();
};

render();
