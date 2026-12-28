
const interfaceStyle = document.createElement('style');

interfaceStyle.textContent = `

  body {
    -webkit-tap-highlight-color: transparent;
  }

  input, select, textarea {
    font-size: 16px !important;
    max-width: 100%;
    box-sizing: border-box;
  }

  button {
    min-height: 42px;
    touch-action: manipulation;
  }

  .card {
    overflow-wrap: anywhere;
  }

  .page {
    padding-bottom: 110px;
  }

  nav {
    padding-bottom: calc(
      8px + env(safe-area-inset-bottom)
    );
  }

  nav button {
    min-width: 0;
    font-size: 11px;
    padding: 8px 3px;
  }

  .dima-collapse {
    margin-bottom: 12px;
    border-radius: 12px;
    background: #22262b;
    overflow: hidden;
  }

  .dima-collapse > summary {
    padding: 16px;
    cursor: pointer;
    font-size: 16px;
    font-weight: 600;
    list-style: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .dima-collapse > summary::-webkit-details-marker {
    display: none;
  }

  .dima-collapse > summary::after {
    content: '+';
    color: #91d4aa;
    font-size: 22px;
  }

  .dima-collapse[open] > summary::after {
    content: '−';
  }

  .dima-collapse > .card {
    margin: 0;
    border-radius: 0;
  }

  .dima-collapse > .card > h2:first-child {
    display: none;
  }

`;

document.head.append(interfaceStyle);

function collapsePanel(panel,title,id,defaultOpen=false){

  if(!panel || panel.closest('.dima-collapse'))return;

  const details = document.createElement('details');

  details.className = 'dima-collapse';

  const summary = document.createElement('summary');

  summary.textContent = title;

  details.append(summary);

  let saved = null;

  try {

    saved = localStorage.getItem('dimaUI_'+id);

  } catch(e){}

  details.open = saved===null
    ? defaultOpen
    : saved==='true';

  panel.before(details);

  details.append(panel);

  details.addEventListener('toggle',()=>{

    try {

      localStorage.setItem(
        'dimaUI_'+id,
        String(details.open)
      );

    } catch(e){}
  });
}

collapsePanel(
  routinePanel,'Распорядок дня','routine',true
);

collapsePanel(
  calculatorPanel,'Калькулятор продуктов','calculator'
);

collapsePanel(
  productsPanel,'Мои продукты','products'
);

collapsePanel(
  recipeTable,'КБЖУ рецептов','recipes'
);

collapsePanel(
  foodEditorPanel,'Редактирование питания','editor'
);

collapsePanel(
  wellbeingPanel,'Самочувствие','wellbeing',true
);

collapsePanel(
  measurementsPanelSafe(),'Замеры тела','measurements'
);

collapsePanel(
  photoPanel,'Фотодневник','photos'
);

collapsePanel(
  comparisonPanel,'Сравнение фотографий','comparison'
);

collapsePanel(
  weeklyPanel,'Итоги недели','weekly',true
);

collapsePanel(
  backupPanel,'Резервное копирование','backup'
);

function measurementsPanelSafe(){

  return typeof measurementPanel!=='undefined'
    ? measurementPanel : null;
}

function openParentPanel(element){

  const parent = element.closest('.dima-collapse');

  if(parent)parent.open = true;
}

document.addEventListener('click',function(event){

  const button = event.target.closest('button');

  if(!button)return;

  if(
    productsPanel.contains(button) &&
    button.textContent.trim()==='Выбрать'
  ){

    openParentPanel(calculatorPanel);
  }

},true);
