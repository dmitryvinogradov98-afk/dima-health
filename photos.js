
const photoViews = [
  ['front','Спереди'],
  ['side','Сбоку'],
  ['back','Сзади']
];

const photoDatabase = new Promise((resolve,reject) => {

  const request = indexedDB.open('DimaHealthPhotos',1);

  request.onupgradeneeded = function(){
    const db = request.result;

    if (!db.objectStoreNames.contains('photos')) {
      db.createObjectStore('photos',{keyPath:'id'});
    }
  };

  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function photoOperation(mode,operation){

  const db = await photoDatabase;

  return new Promise((resolve,reject) => {

    const transaction = db.transaction('photos',mode);
    const store = transaction.objectStore('photos');
    const request = operation(store);

    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

const photoPanel = document.createElement('div');
photoPanel.className = 'card';

photoPanel.innerHTML = `
  <h2>Фотодневник</h2>
  <p>Фотографии тела по датам</p>

  <input type="date" id="photoDate">

  <div id="photoGrid"
    style="display:grid;
    grid-template-columns:repeat(3,minmax(0,1fr));
    gap:8px;margin-top:12px">
  </div>

  <p id="photoStatus"></p>

  <h3>История фотографий</h3>
  <div id="photoHistory"></div>
`;

document.getElementById('progress').append(photoPanel);

document.getElementById('photoDate').value =
  localDateKey(new Date());

let photoURLs = [];
let photoRenderVersion = 0;

async function renderPhotos(){

  const version = ++photoRenderVersion;

  const date = document.getElementById('photoDate').value;
  const grid = document.getElementById('photoGrid');
  const status = document.getElementById('photoStatus');

  try {

    const records = await photoOperation(
      'readonly',store => store.getAll()
    );

    if (version !== photoRenderVersion) return;

    photoURLs.forEach(url => URL.revokeObjectURL(url));
    photoURLs = [];

    grid.innerHTML = '';

    photoViews.forEach(([view,label]) => {

      const id = date+'_'+view;

      const record = records.find(r => r.id === id);

      const card = document.createElement('div');

      card.style.cssText =
        'min-width:0;text-align:center';

      const title = document.createElement('p');
      title.textContent = label;
      card.append(title);

      const preview = document.createElement('div');

      preview.style.cssText =
        'aspect-ratio:3/4;background:#30343a;'+
        'border-radius:8px;overflow:hidden;'+
        'display:flex;align-items:center;'+
        'justify-content:center';

      if (record) {

        const url = URL.createObjectURL(record.blob);
        photoURLs.push(url);

        const image = document.createElement('img');
        image.src = url;
        image.style.cssText =
          'width:100%;height:100%;object-fit:contain';

        preview.append(image);

      } else {
        preview.textContent = 'Нет фото';
      }

      card.append(preview);

      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.style.display = 'none';

      const add = document.createElement('button');
      add.textContent = record ? 'Заменить' : 'Добавить';
      add.style.cssText =
        'width:100%;font-size:12px;margin-top:8px';

      add.onclick = () => input.click();

      input.onchange = async function(){

        const file = input.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
          status.textContent = 'Выбери изображение';
          return;
        }

        try {

          await photoOperation('readwrite',store =>
            store.put({
              id,date,view,blob:file
            })
          );

          await renderPhotos();

          status.textContent = 'Фото сохранено';

        } catch(error) {
          status.textContent = 'Не удалось сохранить фото';
        }
      };

      card.append(input,add);

      if (record) {

        const remove = document.createElement('button');
        remove.textContent = 'Удалить';
        remove.style.cssText =
          'width:100%;font-size:12px;margin-top:5px';

        remove.onclick = async function(){

          if (!confirm('Удалить фотографию?')) return;

          try {
            await photoOperation(
              'readwrite',store => store.delete(id)
            );

            await renderPhotos();

          } catch(error) {
            status.textContent = 'Ошибка удаления';
          }
        };

        card.append(remove);
      }

      grid.append(card);
    });

    const history = document.getElementById('photoHistory');

    history.innerHTML = '';

    const dates = [...new Set(
      records.map(r => r.date)
    )].sort().reverse();

    if (!dates.length) {
      history.textContent = 'Пока нет фотографий';
    }

    dates.forEach(savedDate => {

      const button = document.createElement('button');

      const count = records.filter(
        r => r.date === savedDate
      ).length;

      button.textContent = savedDate+' — '+count+'/3 фото';

      button.style.cssText =
        'width:100%;margin-bottom:6px';

      button.onclick = function(){
        document.getElementById('photoDate').value =
          savedDate;

        renderPhotos();
      };

      history.append(button);
    });

  } catch(error) {
    status.textContent = 'Хранилище фотографий недоступно';
  }
}

document.getElementById('photoDate').onchange = renderPhotos;

renderPhotos();
