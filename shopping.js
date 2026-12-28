
const shoppingItems = [
  ['Мясо, рыба и яйца', [
    ['Куриное филе', '1,2 кг'],
    ['Фарш', '600 г'],
    ['Яйца', '15 шт.'],
    ['Тунец', '260 г без жидкости'],
    ['Наггетсы', '400 г'],
    ['Пельмени', '250 г']
  ]],
  ['Молочные продукты', [
    ['Молоко', '2 л'],
    ['Творог 5%', '500 г'],
    ['Сыр', '250 г'],
    ['Сметана', '200 г'],
    ['Йогурт', '100 г'],
    ['Сливочное масло', '200 г']
  ]],
  ['Крупы и хлеб', [
    ['Fazer Pilngraudu', '600–800 г'],
    ['Рис', '270 г'],
    ['Макароны', '180 г'],
    ['Овсянка', '140 г'],
    ['Картофель', '2,5 кг']
  ]],
  ['Овощи и фрукты', [
    ['Помидоры', '600 г'],
    ['Огурцы', '600 г'],
    ['Листовой салат', '200 г'],
    ['Капуста', '1 кг'],
    ['Морковь', '500 г'],
    ['Замороженные овощи', '1,5 кг'],
    ['Бананы', '1 кг'],
    ['Яблоки', '150 г'],
    ['Замороженные ягоды', '200 г']
  ]],
  ['Консервы и соусы', [
    ['Heinz Beans', '600 г'],
    ['Кукуруза', '500 г без жидкости'],
    ['Томатный соус', '200 г'],
    ['Кетчуп', '40 г'],
    ['Майонез', '40 г'],
    ['Соус Цезарь', '30 г']
  ]],
  ['Проверить запасы дома', [
    ['Протеин', '150 г'],
    ['Арахисовая паста', '30 г'],
    ['Орехи', '40 г'],
    ['Растительное масло', '110 г']
  ]]
];

function shoppingState(){
  if (!data.shopping) {
    data.shopping = {
      budget: 70,
      items: {}
    };
  }
  return data.shopping;
}

const shoppingPanel = document.createElement('div');
shoppingPanel.className = 'card';
shoppingPanel.id = 'shoppingPanel';

document.getElementById('food').append(shoppingPanel);

function renderShopping(){
  const state = shoppingState();

  let spent = 0;
  let bought = 0;
  let total = 0;

  shoppingItems.forEach(([category, items]) => {
    items.forEach(([name]) => {
      total++;
      const item = state.items[name] || {};
      if (item.checked) {
        bought++;
        spent += Number(item.price) || 0;
      }
    });
  });

  shoppingPanel.innerHTML = `
    <h2>Покупки</h2>
    <p>2–9 января 2027</p>
    <label>Бюджет (€)</label>
    <input id="shoppingBudget" type="number"
      min="0" step="0.01" value="${state.budget}">
    <h2>${spent.toFixed(2)} € / ${state.budget} €</h2>
    <p>Остаток: ${(state.budget-spent).toFixed(2)} €</p>
    <p>Отмечено: ${bought} из ${total}</p>
    <progress value="${bought}" max="${total}"
      style="width:100%"></progress>
    <div id="shoppingRows"></div>
  `;

  document.getElementById('shoppingBudget')
    .onchange = function(){
      state.budget = Math.max(0, Number(this.value)||0);
      save();
      renderShopping();
    };

  const rows = document.getElementById('shoppingRows');

  shoppingItems.forEach(([category, items]) => {
    const heading = document.createElement('h3');
    heading.textContent = category;
    rows.append(heading);

    items.forEach(([name, quantity]) => {
      const item = state.items[name] ||
        (state.items[name] = {checked:false, price:0});

      const row = document.createElement('div');

      row.style.cssText =
        'padding:12px 0;border-bottom:1px solid #41464b';

      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px">
          <input type="checkbox"
            style="width:22px;height:22px"
            ${item.checked?'checked':''}>
          <div style="flex:1">
            <strong>${name}</strong>
            <div style="opacity:.65">${quantity}</div>
          </div>
          <input type="number" min="0" step="0.01"
            placeholder="€"
            value="${item.price || ''}"
            style="width:75px">
        </div>
      `;

      const inputs = row.querySelectorAll('input');

      inputs[0].onchange = function(){
        item.checked = this.checked;
        save();
        renderShopping();
      };

      inputs[1].onchange = function(){
        item.price = Math.max(0, Number(this.value)||0);
        save();
        renderShopping();
      };

      rows.append(row);
    });
  });
}

const renderBeforeShopping = render;

render = function(){
  renderBeforeShopping();
  renderShopping();
};

render();

const shoppingPage = document.createElement('section');

shoppingPage.id = 'shopping';
shoppingPage.className = 'page';

const shoppingTitle = document.createElement('h1');
shoppingTitle.textContent = 'Покупки';

shoppingPage.append(shoppingTitle);

document.getElementById('food')
  .after(shoppingPage);

shoppingPage.append(shoppingPanel);

const shoppingNav = document.createElement('button');

shoppingNav.textContent = 'Покупки';

shoppingNav.onclick = function(){
  show('shopping', this);
};

const bottomNav = document.querySelector('nav');

if (bottomNav) {
  bottomNav.insertBefore(
    shoppingNav,
    bottomNav.children[2]
  );
}
