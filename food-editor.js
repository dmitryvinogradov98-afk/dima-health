
const foodEditorPanel = document.createElement('div');
foodEditorPanel.className = 'card';

document.getElementById('food').append(foodEditorPanel);

function renderFoodEditor(){

  foodEditorPanel.innerHTML = `
    <h2>Редактирование питания</h2>
    <p>${key}</p>
    <div id="editableFoodList"></div>
  `;

  const list = document.getElementById('editableFoodList');

  if(!day.food.length){

    list.textContent = 'Нет записей за выбранную дату';

    return;
  }

  day.food.forEach((food,index)=>{

    const row = document.createElement('div');

    row.style.cssText =
      'padding:12px 0;border-bottom:1px solid #41464b';

    const name = document.createElement('strong');
    name.textContent = food.name;

    const details = document.createElement('p');

    const show = value => value==null?'—':value;

    details.textContent =
      food.cal+' ккал · Б '+show(food.protein)+
      ' · Ж '+show(food.fat)+
      ' · У '+show(food.carbs);

    const edit = document.createElement('button');
    edit.textContent = 'Редактировать';

    edit.onclick = ()=>openFoodEditor(index);

    row.append(name,details,edit);

    list.append(row);
  });
}

function openFoodEditor(index){

  const food = day.food[index];

  if(!food)return;

  const original = {...food};

  const editingDate = key;

  foodEditorPanel.innerHTML = `
    <h2>Редактирование записи</h2>

    <label>Название</label>
    <input id="editFoodName">

    <label>Множитель порции</label>
    <input id="editPortion" type="number"
      min="0.05" max="20" step="0.05" value="1">

    <button id="editRecalculate">
      Пересчитать порцию
    </button>

    <label>Вес, г</label>
    <input id="editWeight" type="number"
      min="0" step="0.1">

    <label>Калории</label>
    <input id="editCal" type="number"
      min="0" step="0.1">

    <label>Белки, г</label>
    <input id="editProtein" type="number"
      min="0" step="0.1">

    <label>Жиры, г</label>
    <input id="editFat" type="number"
      min="0" step="0.1">

    <label>Углеводы, г</label>
    <input id="editCarbs" type="number"
      min="0" step="0.1">

    <button id="editSave" style="width:100%">
      Сохранить изменения
    </button>

    <button id="editCancel" style="width:100%">
      Отмена
    </button>

    <p id="editStatus"></p>
  `;

  const fields = [
    ['weight','editWeight'],
    ['cal','editCal'],
    ['protein','editProtein'],
    ['fat','editFat'],
    ['carbs','editCarbs']
  ];

  document.getElementById('editFoodName')
    .value = original.name;

  fields.forEach(([field,id])=>{

    document.getElementById(id).value =
      original[field]??'';
  });

  document.getElementById('editRecalculate')
    .onclick = function(){

      const portion = Number(
        document.getElementById('editPortion').value
      );

      if(!Number.isFinite(portion) ||
         portion<=0 || portion>20){

        document.getElementById('editStatus')
          .textContent = 'Проверь размер порции';

        return;
      }

      fields.forEach(([field,id])=>{

        const value = original[field];

        document.getElementById(id).value =
          value==null || value==='' ? '' :
          Math.round(Number(value)*portion*10)/10;
      });
    };

  document.getElementById('editSave')
    .onclick = function(){

      if(key!==editingDate || day.food[index]!==food){

        renderFoodEditor();

        return;
      }

      const name = document
        .getElementById('editFoodName')
        .value.trim();

      const updated = {...original,name};

      const status = document.getElementById('editStatus');

      if(!name){

        status.textContent = 'Укажи название';

        return;
      }

      for(const [field,id] of fields){

        const raw = document.getElementById(id).value;

        const value = raw===''?null:Number(raw);

        if(value!==null &&
          (!Number.isFinite(value)||value<0)){

          status.textContent = 'Проверь значения';

          return;
        }

        updated[field] = value;
      }

      if(updated.cal===null){

        status.textContent = 'Укажи калорийность';

        return;
      }

      day.food[index] = updated;

      save();
      render();
    };

  document.getElementById('editCancel')
    .onclick = renderFoodEditor;

  foodEditorPanel.scrollIntoView({
    behavior:'smooth'
  });
}

const renderBeforeFoodEditor = render;

render = function(){

  renderBeforeFoodEditor();

  renderFoodEditor();
};

render();
