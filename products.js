
const productsPanel = document.createElement('div');
productsPanel.className = 'card';

productsPanel.innerHTML = `
  <h2>Мои продукты</h2>

  <input id="productSearch"
    placeholder="Поиск продукта">

  <p id="productsCount"></p>

  <div id="productsList"></div>
`;

calculatorPanel.before(productsPanel);

const saveProductButton = document.createElement('button');

saveProductButton.textContent = 'Сохранить в мои продукты';

saveProductButton.style.cssText =
  'width:100%;margin-top:8px';

document.getElementById('calcAdd')
  .after(saveProductButton);

function getProducts(){

  if (!Array.isArray(data.products)) {
    data.products = [];
  }

  return data.products;
}

saveProductButton.onclick = function(){

  const name = document.getElementById('calcName')
    .value.trim();

  const read = id => {

    const value = document.getElementById(id).value;

    return value.trim()==='' ? null : Number(value);
  };

  const product = {
    name,
    cal: read('calcCal'),
    protein: read('calcProtein'),
    fat: read('calcFat'),
    carbs: read('calcCarbs')
  };

  const status = document.getElementById('calcStatus');

  if (!name || product.cal===null) {
    status.textContent =
      'Введи название и калорийность';
    return;
  }

  if ([product.cal,product.protein,
       product.fat,product.carbs].some(v =>
       v!==null && (!Number.isFinite(v)||v<0))) {

    status.textContent = 'Проверь значения КБЖУ';
    return;
  }

  const products = getProducts();

  const existing = products.findIndex(p =>
    p.name.toLowerCase()===name.toLowerCase()
  );

  if (existing>=0) {

    if (!confirm('Обновить сохранённый продукт?')) return;

    products[existing] = product;

  } else {

    products.push(product);
  }

  save();
  renderProducts();

  status.textContent = 'Продукт сохранён';
};

function renderProducts(){

  const products = getProducts();

  const query = document.getElementById('productSearch')
    .value.trim().toLowerCase();

  const list = document.getElementById('productsList');

  document.getElementById('productsCount').textContent =
    'Сохранено продуктов: '+products.length;

  list.innerHTML = '';

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(query)
  ).sort((a,b) => a.name.localeCompare(b.name));

  if (!filtered.length) {

    list.textContent = products.length
      ? 'Ничего не найдено'
      : 'Пока нет сохранённых продуктов';

    return;
  }

  filtered.forEach(product => {

    const row = document.createElement('div');

    row.style.cssText =
      'padding:12px 0;border-bottom:1px solid #41464b';

    const name = document.createElement('strong');
    name.textContent = product.name;

    const details = document.createElement('p');

    details.style.cssText =
      'font-size:12px;opacity:.7';

    const show = v => v==null ? '—' : v;

    details.textContent =
      'На 100 г: '+product.cal+' ккал · Б '+
      show(product.protein)+' · Ж '+
      show(product.fat)+' · У '+
      show(product.carbs);

    const use = document.createElement('button');

    use.textContent = 'Выбрать';

    use.onclick = function(){

      document.getElementById('calcName').value =
        product.name;

      document.getElementById('calcCal').value =
        product.cal;

      document.getElementById('calcProtein').value =
        product.protein ?? '';

      document.getElementById('calcFat').value =
        product.fat ?? '';

      document.getElementById('calcCarbs').value =
        product.carbs ?? '';

      document.getElementById('calcWeight').value = 100;

      renderCalculator();

      calculatorPanel.scrollIntoView({
        behavior:'smooth'
      });
    };

    const remove = document.createElement('button');

    remove.textContent = 'Удалить';

    remove.onclick = function(){

      if (!confirm('Удалить продукт из базы?')) return;

      data.products = getProducts()
        .filter(p => p.name!==product.name);

      save();
      renderProducts();
    };

    row.append(name,details,use,remove);
    list.append(row);
  });
}

document.getElementById('productSearch')
  .oninput = renderProducts;

const renderBeforeProducts = render;

render = function(){
  renderBeforeProducts();
  renderProducts();
};

render();
