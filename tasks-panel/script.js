var tasks = [
  { id: 1, text: 'Разобрать работу с DOM', done: false, priority: true },
  { id: 2, text: 'Сделать таблицу умножения', done: true, priority: false },
  { id: 3, text: 'Проверить вёрстку страницы', done: false, priority: false },
  { id: 4, text: 'Отправить задание преподавателю', done: false, priority: true },
  { id: 5, text: 'Сохранить файлы проекта', done: true, priority: false },
  { id: 6, text: 'Повторить обработчики событий', done: false, priority: false }
];

var nextId = 7;
var editId = null;
var taskList = document.getElementById('taskList');
var taskCard = document.getElementById('taskCard');
var taskForm = document.getElementById('taskForm');
var taskText = document.getElementById('taskText');
var taskPriority = document.getElementById('taskPriority');
var errorText = document.getElementById('errorText');

// Выводит все задачи на страницу
function renderTasks() {
  taskList.textContent = '';

  for (var i = 0; i < tasks.length; i++) {
    var task = tasks[i];
    var item = document.createElement('li');
    item.className = 'task';

    var checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.className = 'done-checkbox';
    checkbox.dataset.id = task.id;
    checkbox.setAttribute('aria-label', 'Отметить задачу выполненной');

    var text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;
    if (task.done) {
      text.classList.add('completed');
    }

    item.appendChild(checkbox);
    item.appendChild(text);

    if (task.priority) {
      var priority = document.createElement('span');
      priority.className = 'priority';
      priority.textContent = 'Важная';
      item.appendChild(priority);
    }

    var editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'edit-button';
    editButton.dataset.id = task.id;
    editButton.textContent = 'Редактировать';

    var deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.dataset.id = task.id;
    deleteButton.textContent = 'Удалить';

    item.appendChild(editButton);
    item.appendChild(deleteButton);
    taskList.appendChild(item);
  }
}

// Открывает пустую карточку или заполняет её данными задачи
function openCard(id) {
  editId = id;
  errorText.hidden = true;

  if (id === null) {
    taskForm.reset();
  } else {
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].id === id) {
        taskText.value = tasks[i].text;
        taskPriority.checked = tasks[i].priority;
        break;
      }
    }
  }

  taskCard.hidden = false;
  taskText.focus();
}

function closeCard() {
  taskCard.hidden = true;
  taskForm.reset();
  editId = null;
  errorText.hidden = true;
}

document.getElementById('createButton').addEventListener('click', function () {
  openCard(null);
});

document.getElementById('cancelButton').addEventListener('click', closeCard);

// Добавляет новую задачу или сохраняет изменения
taskForm.addEventListener('submit', function (event) {
  event.preventDefault();
  var text = taskText.value.trim();

  if (text === '') {
    errorText.hidden = false;
    taskText.focus();
    return;
  }

  if (editId === null) {
    tasks.push({
      id: nextId,
      text: text,
      done: false,
      priority: taskPriority.checked
    });
    nextId++;
  } else {
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].id === editId) {
        tasks[i].text = text;
        tasks[i].priority = taskPriority.checked;
        break;
      }
    }
  }

  renderTasks();
  closeCard();
});

taskList.addEventListener('click', function (event) {
  var button = event.target.closest('button');
  if (!button) {
    return;
  }

  var id = Number(button.dataset.id);

  if (button.classList.contains('edit-button')) {
    openCard(id);
  }

  if (button.classList.contains('delete-button')) {
    if (!confirm('Удалить задачу?')) {
      return;
    }

    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].id === id) {
        tasks.splice(i, 1);
        break;
      }
    }
    renderTasks();
  }
});

// Меняет состояние задачи по флажку
taskList.addEventListener('change', function (event) {
  if (!event.target.classList.contains('done-checkbox')) {
    return;
  }

  var id = Number(event.target.dataset.id);
  for (var i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      tasks[i].done = event.target.checked;
      break;
    }
  }
  renderTasks();
});

renderTasks();
