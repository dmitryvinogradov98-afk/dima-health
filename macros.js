
const macroPanel = document.createElement('div');
macroPanel.className = 'card';

const macroToday = document.getElementById('today');

macroToday.insertBefore(
  macroPanel,
  macroToday.children[2] || null
);

function renderMacros(){

  const target = Number(data.profile.target) || 2250;

  const proteinTarget = 150;
  const fatTarget = 70;

  const carbTarget = Math.max(0,
    Math.round(
      (target-proteinTarget*4-fatTarget*9)/4
    )
  );

  const totals = day.food.reduce((sum,item) => {

    sum.cal += Number(item.cal)||0;
    sum.protein += Number(item.protein)||0;
    sum.fat += Number(item.fat)||0;
    sum.carbs += Number(item.carbs)||0;

    return sum;

  },{cal:0,protein:0,fat:0,carbs:0});

  const incomplete = day.food.filter(item =>
    ['protein','fat','carbs'].some(field =>
      item[field] == null ||
      item[field] === '' ||
      !Number.isFinite(Number(item[field]))
    )
  ).length;

  const rows = [
    ['Калории',totals.cal,target,'ккал','#91d4aa'],
    ['Белки',totals.protein,proteinTarget,'г','#6294d4'],
    ['Жиры',totals.fat,fatTarget,'г','#d9a64e'],
    ['Углеводы',totals.carbs,carbTarget,'г','#91d4aa']
  ];

  macroPanel.innerHTML = `
    <h2>КБЖУ за день</h2>

    ${rows.map(([name,value,goal,unit,color]) => {

      const percent = goal>0
        ? Math.min(100,value/goal*100)
        : 0;

      return `
        <div style="margin:15px 0">

          <div style="display:flex;
            justify-content:space-between">

            <strong>${name}</strong>

            <span>
              ${Math.round(value)} /
              ${goal} ${unit}
            </span>

          </div>

          <div style="height:7px;
            background:#41464b;
            border-radius:8px;
            margin-top:7px;
            overflow:hidden">

            <div style="height:100%;
              width:${percent}%;
              background:${color};
              border-radius:8px">
            </div>

          </div>

        </div>
      `;

    }).join('')}

    ${incomplete ? `
      <p style="opacity:.65;font-size:12px">
        Неполные данные КБЖУ:
        ${incomplete} записей.
        Итоговые значения могут быть занижены.
      </p>
    ` : ''}
  `;
}

const renderBeforeMacros = render;

render = function(){
  renderBeforeMacros();
  renderMacros();
};

render();
