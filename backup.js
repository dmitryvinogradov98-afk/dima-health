
const backupPanel = document.createElement('div');
backupPanel.className = 'card';

backupPanel.innerHTML = `
  <h2>Полная резервная копия</h2>

  <p>Дневник, настройки, замеры и фотографии.</p>

  <button id="fullExport" style="width:100%">
    Создать полную копию
  </button>

  <p>Восстановление данных</p>

  <input type="file" id="fullImport"
    accept=".json,application/json">

  <p id="backupStatus"
    style="font-size:13px;opacity:.8"></p>
`;

document.getElementById('profile')
  .append(backupPanel);

function photoToBase64(blob){

  return new Promise((resolve,reject)=>{

    const reader = new FileReader();

    reader.onload = ()=>resolve(reader.result);
    reader.onerror = reject;

    reader.readAsDataURL(blob);
  });
}

function base64ToPhoto(value){

  const parts = value.split(',');
  const mime = parts[0].match(/:(.*?);/)[1];
  const binary = atob(parts[1]);

  const bytes = new Uint8Array(binary.length);

  for(let i=0;i<binary.length;i++){
    bytes[i] = binary.charCodeAt(i);
  }

  return new Blob([bytes],{type:mime});
}

document.getElementById('fullExport').onclick =
async function(){

  const status = document.getElementById('backupStatus');

  this.disabled = true;

  try {

    status.textContent = 'Подготовка копии...';

    const photos = await photoOperation(
      'readonly',
      store=>store.getAll()
    );

    const savedPhotos = [];

    for(let i=0;i<photos.length;i++){

      status.textContent =
        'Обработка фотографий: '+
        (i+1)+' из '+photos.length;

      const p = photos[i];

      savedPhotos.push({
        id:p.id,
        date:p.date,
        view:p.view,
        image:await photoToBase64(p.blob)
      });
    }

    const backup = {
      app:'DIMA Health',
      version:1,
      created:new Date().toISOString(),
      data:JSON.parse(JSON.stringify(data)),
      photos:savedPhotos
    };

    const blob = new Blob(
      [JSON.stringify(backup)],
      {type:'application/json'}
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;

    link.download =
      'DIMA-Health-Full-'+
      localDateKey(new Date())+'.json';

    document.body.append(link);

    link.click();
    link.remove();

    setTimeout(()=>URL.revokeObjectURL(url),60000);

    status.textContent =
      'Копия подготовлена. Фотографий: '+
      savedPhotos.length+
      '. Размер: '+(blob.size/1048576).toFixed(2)+' МБ';

  } catch(e){

    status.textContent =
      'Ошибка создания копии: '+e.message;

  } finally {

    this.disabled = false;
  }
};

document.getElementById('fullImport').onchange =
async function(){

  const file = this.files[0];

  if(!file)return;

  const status = document.getElementById('backupStatus');

  this.disabled = true;

  let oldData = null;
  let oldPhotos = null;
  let changed = false;

  try {

    status.textContent = 'Проверка файла...';

    const backup = JSON.parse(await file.text());

    if(
      backup.app!=='DIMA Health' ||
      backup.version!==1 ||
      !backup.data ||
      !backup.data.profile ||
      !Array.isArray(backup.data.weights) ||
      !backup.data.days ||
      typeof backup.data.days!=='object' ||
      Array.isArray(backup.data.days) ||
      !Array.isArray(backup.photos)
    ){

      throw new Error('Неверный формат копии');
    }

    const restoredPhotos = backup.photos.map(p=>{

      if(
        typeof p.id!=='string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(p.date) ||
        !['front','side','back'].includes(p.view) ||
        typeof p.image!=='string' ||
        !p.image.startsWith('data:image/')
      ){

        throw new Error('Повреждённая фотография');
      }

      return {
        id:p.id,
        date:p.date,
        view:p.view,
        blob:base64ToPhoto(p.image)
      };
    });

    if(!confirm(
      'Заменить текущий дневник и фотографии? '+
      'Сначала необходимо сохранить текущую копию.'
    )){

      status.textContent = 'Восстановление отменено';
      return;
    }

    oldData = JSON.parse(JSON.stringify(data));

    oldPhotos = await photoOperation(
      'readonly',
      store=>store.getAll()
    );

    status.textContent = 'Восстановление...';

    changed = true;

    await photoOperation('readwrite',store=>{

      store.clear();

      restoredPhotos.forEach(p=>store.put(p));
    });

    localStorage.setItem(
      'dimaHealth',
      JSON.stringify(backup.data)
    );

    data = backup.data;

    day = data.days[key] ||
      (data.days[key]=freshDay());

    loadFields();
    render();

    status.textContent =
      'Данные восстановлены. Фотографий: '+
      restoredPhotos.length;

  } catch(e){

    if(changed && oldData && oldPhotos){

      try {

        await photoOperation('readwrite',store=>{

          store.clear();

          oldPhotos.forEach(p=>store.put(p));
        });

        localStorage.setItem(
          'dimaHealth',
          JSON.stringify(oldData)
        );

        data = oldData;

        day = data.days[key] ||
          (data.days[key]=freshDay());

        loadFields();
        render();

        status.textContent =
          'Ошибка. Предыдущие данные восстановлены.';

      } catch(rollbackError){

        status.textContent =
          'Ошибка восстановления и отката. '+
          'Не удаляй резервную копию.';
      }

    } else {

      status.textContent = 'Ошибка: '+e.message;
    }

  } finally {

    this.value = '';
    this.disabled = false;
  }
};
