
const calculatorPanel = document.createElement('div');
calculatorPanel.className = 'card';

calculatorPanel.innerHTML = `
  <h2>Калькулятор продукта</h2>

  <label>Название продукта</label>
  <input id="calcName" placeholder="Например, творог">

  <label>Вес порции, г</label>
  <input id="calcWeight" type="number"
    min="1" step="1" value="100">

  <h3>Данные на 100 г</h3>

  <label>Калории, ккал</label>
  <input id="calcCal" type="number"
    min="0" step="0.1">

  <label>Белки, г</label>
  <input id="calcProtein" type="number"
    min="0" step="0.1">

  <label>Жиры, г</label>
  <input id="calcFat" type="number"
    min="0" step="0.1">

  <label>Углеводы, г</label>
  <input id="calcCarbs" type="number"
    min="0" step="0.1">

  <h3>Итого за порцию</h3>
  <div id="calcResult"></div>

  <button id="calcAdd"
    style="width:100%;margin-top:12px">
    Добавить в дневник
  </button>

  <p id="calcStatus"></p>
`;

document.getElementById('food').append(calculatorPanel);

function readCalculator(){

  const read = id => {
    const value = document.getElementById(id).value;
    return value.trim()==='' ? null : Number(value);
  };

  const weight = read('calcWeight');
  const factor = (weight||0)/100;

  const scale = value =>
    value===null ? null :
    Math.round(value*factor*10)/10;

  return {
    name: document.getElementById('calcName').value.trim(),
    weight,
    cal: scale(read('calcCal')),
    protein: scale(read('calcProtein')),
    fat: scale(read('calcFat')),
    carbs: scale(read('calcCarbs'))
  };
}

function renderCalculator(){

  const item = readCalculator();

  const display = value =>
    value===null ? '—' : value;

  document.getElementById('calcResult').innerHTML = `
    <p>Калории: ${display(item.cal)} ккал</p>
    <p>Белки: ${display(item.protein)} г</p>
    <p>Жиры: ${display(item.fat)} г</p>
    <p>Углеводы: ${display(item.carbs)} г</p>
  `;
}

calculatorPanel.querySelectorAll('input')
  .forEach(input => {
    input.addEventListener('input',renderCalculator);
  });

document.getElementById('calcAdd').onclick =
function(){

  const item = readCalculator();

  const status =
    document.getElementById('calcStatus');

  if (!item.name ||
      !Number.isFinite(item.weight) ||
      item.weight<=0 ||
      item.cal===null ||
      !Number.isFinite(item.cal) ||
      item.cal<0) {

    status.textContent =
      'Проверь название, вес и калорийность';
    return;
  }

  const macros = [item.protein,item.fat,item.carbs];

  if (macros.some(v =>
    v!==null && (!Number.isFinite(v)||v<0)
  )) {
    status.textContent = 'Проверь данные КБЖУ';
    return;
  }

  day.food.push({
    name: item.name+' ('+item.weight+' г)',
    weight: item.weight,
    cal: item.cal,
    protein: item.protein,
    fat: item.fat,
    carbs: item.carbs
  });

  save();
  render();

  status.textContent =
    'Продукт добавлен в дневник за '+key;
};

renderCalculator();
