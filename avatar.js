
const avatarStages = [
  107,105,100,95,90,85,80
];

function avatarState(){

  if(!data.avatar){

    data.avatar = {
      images:{}
    };

  }

  return data.avatar;
}

function avatarAverageWeight(){

  const today = new Date();

  today.setHours(23,59,59,999);

  const start = new Date(today);

  start.setDate(start.getDate()-6);
  start.setHours(0,0,0,0);

  const records = data.weights.filter(w=>{

    const date = new Date(w.date+'T12:00:00');

    return date>=start && date<=today;

  }).map(w=>Number(w.weight??w.value))
    .filter(w=>Number.isFinite(w)&&w>0);

  if(!records.length) return null;

  return records.reduce(
    (sum,w)=>sum+w,0
  )/records.length;
}

function avatarCurrentStage(){

  const weight = avatarAverageWeight();

  if(weight===null) return 107;

  let stage = 107;

  for(const threshold of avatarStages){

    if(weight<=threshold){

      stage = threshold;

    }

  }

  return stage;
}

function renderAvatar(){

  const state = avatarState();

  const stage = avatarCurrentStage();

  const target =
    document.getElementById('v3Avatar');

  if(!target) return;

  const image = state.images[stage] ||
    state.images[107];

  if(!image) return;

  target.innerHTML = '';

  const img = document.createElement('img');

  img.src = image;

  img.alt = 'Мой персонаж';

  img.style.cssText = `
    width:100%;
    height:220px;
    object-fit:contain;
    filter:drop-shadow(
      0 0 15px rgba(167,139,250,.35)
    );
  `;

  target.appendChild(img);

  target.onclick = ()=>{

    show('character',
      document.getElementById('characterNav'));

  };

}

const characterPage =
  document.createElement('section');

characterPage.id = 'character';

characterPage.className = 'page';

document.getElementById('profile')
  .before(characterPage);

const characterNav =
  document.createElement('button');

characterNav.id = 'characterNav';

characterNav.textContent = 'Герой';

characterNav.onclick = ()=>{

  show('character',characterNav);

};

const characterNavigation =
  document.querySelector('nav');

characterNavigation.insertBefore(
  characterNav,
  characterNavigation.lastElementChild
);

async function compressAvatar(file){

  const url = URL.createObjectURL(file);

  try{

    const img = new Image();

    await new Promise((resolve,reject)=>{

      img.onload = resolve;
      img.onerror = reject;
      img.src = url;

    });

    const scale = Math.min(
      1,720/Math.max(img.width,img.height)
    );

    const canvas =
      document.createElement('canvas');

    canvas.width = Math.round(img.width*scale);
    canvas.height = Math.round(img.height*scale);

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#21192d';

    ctx.fillRect(
      0,0,canvas.width,canvas.height
    );

    ctx.drawImage(
      img,0,0,canvas.width,canvas.height
    );

    return canvas.toDataURL('image/jpeg',.82);

  }finally{

    URL.revokeObjectURL(url);

  }
}

function renderCharacter(){

  const state = avatarState();

  const stage = avatarCurrentStage();

  const weight = avatarAverageWeight();

  characterPage.innerHTML = `

    <h1>Мой персонаж</h1>

    <div class="card dima-glow"
      style="text-align:center;
      background:radial-gradient(
        ellipse,#49305f,#1c1e2b
      )!important">

      <div id="characterPreview"
        style="min-height:280px;
        display:flex;align-items:center;
        justify-content:center">

      </div>

      <h2>Стадия ${
        avatarStages.indexOf(stage)+1
      } из 7</h2>

      <p>Средний вес за 7 дней:
        ${weight===null?
          'Нет данных':weight.toFixed(1)+' кг'}
      </p>

    </div>

    <div class="card">

      <h2>Эволюция персонажа</h2>

      <div id="avatarEvolution"
        style="display:grid;
        grid-template-columns:repeat(4,1fr);
        gap:8px">

      </div>

      <p style="font-size:12px;color:#9c9eb2">

        Стадия определяется по среднему весу
        за последние 7 дней.

      </p>

    </div>

    <div class="card">

      <h2>Настройка персонажа</h2>

      <label>Весовая стадия</label>

      <select id="avatarStageSelect"
        style="width:100%;margin:8px 0">

        ${avatarStages.map(w=>`
          <option value="${w}">${w} кг</option>
        `).join('')}

      </select>

      <input id="avatarUpload"
        type="file" accept="image/*"
        style="width:100%;box-sizing:border-box">

      <p id="avatarStatus"
        style="font-size:13px;color:#83e69b">
      </p>

      <small>

        Изображения хранятся на устройстве
        и входят в резервную копию.

      </small>

    </div>

  `;

  const preview =
    document.getElementById('characterPreview');

  const source = state.images[stage] ||
    state.images[107];

  if(source){

    const img = document.createElement('img');

    img.src = source;

    img.style.cssText =
      'width:100%;height:330px;object-fit:contain';

    preview.appendChild(img);

  }else{

    preview.textContent =
      'Изображение ещё не загружено';

  }

  const evolution =
    document.getElementById('avatarEvolution');

  avatarStages.forEach(w=>{

    const cell = document.createElement('div');

    cell.style.cssText = `
      text-align:center;
      background:#141622;
      padding:6px;
      border-radius:12px;
      border:1px solid ${
        w===stage?'#83e69b':'#36384c'
      };
    `;

    if(state.images[w]){

      const img = document.createElement('img');

      img.src = state.images[w];

      img.style.cssText =
        'width:100%;height:100px;object-fit:contain';

      cell.appendChild(img);

    }else{

      const placeholder =
        document.createElement('div');

      placeholder.style.cssText =
        'height:100px;display:grid;place-items:center';

      placeholder.textContent = '—';

      cell.appendChild(placeholder);

    }

    const label = document.createElement('small');

    label.textContent = w+' кг';

    cell.appendChild(label);

    evolution.appendChild(cell);

  });

  document.getElementById('avatarUpload')
    .onchange = async event=>{

      const file = event.target.files[0];

      if(!file) return;

      const selected =
        document.getElementById(
          'avatarStageSelect'
        ).value;

      const previous = state.images[selected];

      try{

        state.images[selected] =
          await compressAvatar(file);

        localStorage.setItem(
          'dimaHealth',JSON.stringify(data)
        );

        render();

        document.getElementById('avatarStatus')
          .textContent = 'Персонаж сохранён.';

      }catch(e){

        if(previous){

          state.images[selected] = previous;

        }else{

          delete state.images[selected];

        }

        alert('Не удалось сохранить изображение.');

      }

    };

}

const renderBeforeAvatar = render;

render = function(){

  renderBeforeAvatar();

  renderAvatar();

  renderCharacter();

};

render();
