var SIZE = 12;
var MINE_COUNT = 20;
var cells = [];
var started = false;
var gameOver = false;
var openedCount = 0;
var cursor = 0;

var board = document.getElementById('board');
var statusText = document.getElementById('status');
var mineCounter = document.getElementById('mineCounter');

// Создаёт пустое поле и кнопки ячеек
function createBoard() {
  board.textContent = '';
  cells = [];
  started = false;
  gameOver = false;
  openedCount = 0;
  cursor = 0;
  board.classList.remove('finished');
  statusText.textContent = 'Сделайте первый ход';

  for (var i = 0; i < SIZE * SIZE; i++) {
    var element = document.createElement('button');
    element.type = 'button';
    element.className = 'cell';
    element.tabIndex = -1;
    element.dataset.index = i;
    board.appendChild(element);

    cells.push({
      mine: false,
      open: false,
      flag: false,
      count: 0,
      element: element
    });
  }

  render();
}

// Возвращает индексы соседних ячеек
function getNeighbors(index) {
  var result = [];
  var row = Math.floor(index / SIZE);
  var col = index % SIZE;

  for (var dr = -1; dr <= 1; dr++) {
    for (var dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) {
        continue;
      }

      var newRow = row + dr;
      var newCol = col + dc;
      if (newRow >= 0 && newRow < SIZE && newCol >= 0 && newCol < SIZE) {
        result.push(newRow * SIZE + newCol);
      }
    }
  }

  return result;
}

// Формирует координаты хода для detail события
function getMoveDetail(index) {
  return {
    index: index,
    row: Math.floor(index / SIZE),
    col: index % SIZE
  };
}

// Отправляет событие первого или очередного хода
function makeMove(index) {
  var cell = cells[index];
  if (gameOver || cell.open || cell.flag) {
    return;
  }

  var eventName = started ? 'mine.step' : 'mine.start';
  document.dispatchEvent(new CustomEvent(eventName, {
    detail: getMoveDetail(index)
  }));
}

// Расставляет мины после первого хода, не задевая выбранную область
function placeMines(firstIndex) {
  var allowed = [];
  var safe = getNeighbors(firstIndex);
  safe.push(firstIndex);

  for (var i = 0; i < cells.length; i++) {
    if (safe.indexOf(i) === -1) {
      allowed.push(i);
    }
  }

  for (var m = 0; m < MINE_COUNT; m++) {
    var randomIndex = Math.floor(Math.random() * allowed.length);
    var cellIndex = allowed.splice(randomIndex, 1)[0];
    cells[cellIndex].mine = true;
  }

  for (var j = 0; j < cells.length; j++) {
    var neighbors = getNeighbors(j);
    var count = 0;

    for (var k = 0; k < neighbors.length; k++) {
      if (cells[neighbors[k]].mine) {
        count++;
      }
    }
    cells[j].count = count;
  }

  started = true;
  statusText.textContent = 'Идёт игра';
}

// Открывает ячейку и пустую область вокруг неё
function openCell(index) {
  var cell = cells[index];
  if (gameOver || cell.open || cell.flag) {
    return;
  }

  if (cell.mine) {
    cell.open = true;
    var detail = getMoveDetail(index);
    detail.result = 'lose';
    document.dispatchEvent(new CustomEvent('mine.end', { detail: detail }));
    return;
  }

  var stack = [index];

  while (stack.length > 0) {
    var current = stack.pop();
    var currentCell = cells[current];

    if (currentCell.open || currentCell.flag || currentCell.mine) {
      continue;
    }

    currentCell.open = true;
    openedCount++;

    if (currentCell.count === 0) {
      var neighbors = getNeighbors(current);
      for (var i = 0; i < neighbors.length; i++) {
        var next = cells[neighbors[i]];
        if (!next.open && !next.flag && !next.mine) {
          stack.push(neighbors[i]);
        }
      }
    }
  }

  render();
  checkWin();
}

// Ставит или убирает флажок
function toggleFlag(index) {
  var cell = cells[index];
  if (gameOver || cell.open) {
    return;
  }

  cell.flag = !cell.flag;
  render();
}

function checkWin() {
  if (openedCount === SIZE * SIZE - MINE_COUNT) {
    document.dispatchEvent(new CustomEvent('mine.end', {
      detail: { result: 'win' }
    }));
  }
}

// Обновляет содержимое и подсветку ячеек
function render() {
  var flags = 0;

  for (var i = 0; i < cells.length; i++) {
    var cell = cells[i];
    var element = cell.element;
    element.className = 'cell';
    element.textContent = '';

    if (cell.open) {
      element.classList.add('open');

      if (cell.mine) {
        element.classList.add('mine');
        element.textContent = '●';
        element.setAttribute('aria-label', 'Мина');
      } else if (cell.count > 0) {
        element.textContent = cell.count;
        element.classList.add('n' + cell.count);
        element.setAttribute('aria-label', 'Открыто, рядом мин: ' + cell.count);
      } else {
        element.setAttribute('aria-label', 'Открытая пустая ячейка');
      }
    } else if (cell.flag) {
      element.classList.add('flag');
      element.textContent = '⚑';
      element.setAttribute('aria-label', 'Ячейка отмечена флажком');
      flags++;
    } else {
      element.setAttribute('aria-label', 'Закрытая ячейка');
    }

    if (cell.exploded) {
      element.classList.add('exploded');
    }

    if (i === cursor) {
      element.classList.add('cursor');
    }
  }

  mineCounter.textContent = 'Мин: ' + MINE_COUNT + ' | Флажков: ' + flags;
}

// Обработчик mine.start: расставляет мины и выполняет первый ход
document.addEventListener('mine.start', function (event) {
  var index = event.detail.index;
  placeMines(index);
  openCell(index);
});

// Обработчик mine.step: выполняет очередной ход
document.addEventListener('mine.step', function (event) {
  openCell(event.detail.index);
});

// Обработчик mine.end: завершает игру с переданным результатом
document.addEventListener('mine.end', function (event) {
  var result = event.detail.result;
  gameOver = true;
  board.classList.add('finished');

  if (result === 'lose') {
    statusText.textContent = 'Вы проиграли. Попробуйте ещё раз!';

    for (var i = 0; i < cells.length; i++) {
      if (cells[i].mine) {
        cells[i].open = true;
      }
    }
    cells[event.detail.index].exploded = true;
  } else {
    statusText.textContent = 'Победа! Все безопасные ячейки открыты.';
  }

  render();
});

board.addEventListener('click', function (event) {
  var element = event.target.closest('.cell');
  if (!element) {
    return;
  }

  cursor = Number(element.dataset.index);
  board.focus();
  makeMove(cursor);
});

board.addEventListener('contextmenu', function (event) {
  var element = event.target.closest('.cell');
  if (!element) {
    return;
  }

  event.preventDefault();
  cursor = Number(element.dataset.index);
  board.focus();
  toggleFlag(cursor);
});

// Управление игрой с клавиатуры
board.addEventListener('keydown', function (event) {
  var row = Math.floor(cursor / SIZE);
  var col = cursor % SIZE;
  var action = false;

  if (event.key === 'ArrowLeft' && col > 0) {
    cursor--;
    action = true;
  } else if (event.key === 'ArrowRight' && col < SIZE - 1) {
    cursor++;
    action = true;
  } else if (event.key === 'ArrowUp' && row > 0) {
    cursor -= SIZE;
    action = true;
  } else if (event.key === 'ArrowDown' && row < SIZE - 1) {
    cursor += SIZE;
    action = true;
  } else if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();

    if (event.ctrlKey) {
      toggleFlag(cursor);
    } else {
      makeMove(cursor);
    }
    return;
  }

  if (action) {
    event.preventDefault();
    render();
  }
});

document.getElementById('restartButton').addEventListener('click', function () {
  createBoard();
  board.focus();
});

createBoard();
