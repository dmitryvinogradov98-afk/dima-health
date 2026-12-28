
const calendarPanel = document.createElement('div');
calendarPanel.className = 'card';

calendarPanel.innerHTML = `
  <h2>Дата дневника</h2>
  <div style="display:flex;gap:8px;align-items:center">
    <button id="prevDay">‹</button>
    <input type="date" id="diaryDate"
      style="flex:1;min-width:0">
    <button id="nextDay">›</button>
  </div>
  <button id="returnToday"
    style="width:100%;margin-top:8px">
    Вернуться к сегодняшнему дню
  </button>
`;

const todayPage = document.getElementById('today');

todayPage.insertBefore(
  calendarPanel,
  todayPage.children[1] || null
);

function localDateKey(date){
  return date.getFullYear() + '-' +
    String(date.getMonth()+1).padStart(2,'0') + '-' +
    String(date.getDate()).padStart(2,'0');
}

function selectDiaryDate(selected){
  if (!selected) return;

  key = selected;

  day = data.days[key] ||
    (data.days[key] = freshDay());

  document.getElementById('diaryDate').value = key;

  const menuInput = document.getElementById('menuDate');

  if (menuInput) {
    menuInput.value = key;
  }

  loadFields();
  render();
}

function moveDiaryDate(amount){
  const date = new Date(key + 'T12:00:00');
  date.setDate(date.getDate() + amount);
  selectDiaryDate(localDateKey(date));
}

document.getElementById('diaryDate').onchange =
  function(){
    selectDiaryDate(this.value);
  };

document.getElementById('prevDay').onclick =
  () => moveDiaryDate(-1);

document.getElementById('nextDay').onclick =
  () => moveDiaryDate(1);

document.getElementById('returnToday').onclick =
  () => selectDiaryDate(localDateKey(new Date()));

const menuDateInput = document.getElementById('menuDate');

if (menuDateInput) {
  menuDateInput.removeAttribute('min');
  menuDateInput.removeAttribute('max');

  menuDateInput.onchange = function(){
    selectDiaryDate(this.value);
  };
}

const renderBeforeCalendar = render;

render = function(){
  renderBeforeCalendar();

  const date = new Date(key + 'T12:00:00');

  document.getElementById('date').textContent =
    date.toLocaleDateString('ru-RU', {
      weekday:'long',
      day:'numeric',
      month:'long',
      year:'numeric'
    });

  document.getElementById('diaryDate').value = key;
};

selectDiaryDate(key);
