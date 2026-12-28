
const recipeFatEstimates = {
  b1:25,
  b2:21,
  b3:25,
  b4:25,
  b5:30,

  m1:18,
  m2:29,
  m3:24,
  m4:32,
  m5:30,
  m6:29,
  m7:33,
  m8:28,
  m9:21,

  s1:8,
  s2:12,
  s3:8
};

nutrition.recipes.forEach(recipe=>{

  const fat = recipeFatEstimates[recipe.id];

  if(fat===undefined)return;

  recipe.fat = fat;

  recipe.carbs = Math.max(
    0,
    Math.round(
      (recipe.kcal-recipe.protein*4-fat*9)/4
    )
  );

  recipe.estimatedMacros = true;
});

function updateRecipeMacros(){

  let changed = false;

  Object.values(data.days).forEach(record=>{

    if(!Array.isArray(record.food))return;

    record.food.forEach(food=>{

      if(!food.mealId)return;

      if(food.fat!=null && food.carbs!=null)return;

      const date = food.mealId.slice(0,10);

      const index = Number(
        food.mealId.slice(11)
      );

      const recipeId = nutrition.menu[date]?.[index];

      const recipe = nutrition.recipes.find(
        r=>r.id===recipeId
      );

      if(!recipe || !recipe.kcal)return;

      const portion = Number(food.cal)/recipe.kcal;

      if(!Number.isFinite(portion) || portion<=0)return;

      const round = value =>
        Math.round(value*10)/10;

      if(food.protein==null){
        food.protein = round(recipe.protein*portion);
      }

      if(food.fat==null){
        food.fat = round(recipe.fat*portion);
      }

      if(food.carbs==null){
        food.carbs = round(recipe.carbs*portion);
      }

      food.estimatedMacros = true;

      changed = true;
    });
  });

  if(changed)save();
}

const recipeTable = document.createElement('div');

recipeTable.className = 'card';

document.getElementById('food').append(recipeTable);

function renderRecipeMacros(){

  recipeTable.innerHTML = `
    <h2>КБЖУ рецептов</h2>

    <p style="font-size:12px;opacity:.7">
      Предварительные значения на одну порцию.
      Жиры оценены, углеводы рассчитаны
      из энергетического баланса.
    </p>

    ${nutrition.recipes.map(r=>`

      <div style="padding:12px 0;
        border-bottom:1px solid #41464b">

        <strong>${r.name}</strong>

        <p style="color:#91d4aa">
          ≈ ${r.kcal} ккал
        </p>

        <div style="display:grid;
          grid-template-columns:repeat(3,1fr);
          gap:6px">

          <span>Б: ${r.protein} г</span>
          <span>Ж: ${r.fat} г</span>
          <span>У: ${r.carbs} г</span>

        </div>

      </div>

    `).join('')}
  `;
}

const renderBeforeRecipeMacros = render;

render = function(){

  updateRecipeMacros();

  renderBeforeRecipeMacros();

  renderRecipeMacros();
};

render();
