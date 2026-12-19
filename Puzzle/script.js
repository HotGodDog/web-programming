var COLS = 9;
var ROWS = 6;
var TILE = 50;
var TOTAL = COLS * ROWS;
var solved = false;
var topZ = 1;

var board = document.getElementById('board');
var piecesArea = document.getElementById('pieces');
var statusText = document.getElementById('status');

// Перемешивает массив
function shuffle(array) {
  for (var i = array.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var temp = array[i];
    array[i] = array[j];
    array[j] = temp;
  }
  return array;
}

function createGame() {
  board.textContent = '';
  piecesArea.textContent = '';
  board.classList.remove('solved');
  statusText.textContent = 'Перетащите фрагменты на игровое поле';
  solved = false;
  topZ = 1;

  for (var i = 0; i < TOTAL; i++) {
    var slot = document.createElement('div');
    slot.className = 'slot';
    slot.dataset.position = i;
    board.appendChild(slot);
  }

  var numbers = [];
  var positions = [];

  for (var n = 0; n < TOTAL; n++) {
    numbers.push(n);
    positions.push(n);
  }

  shuffle(numbers);
  shuffle(positions);

  for (var p = 0; p < TOTAL; p++) {
    createPiece(numbers[p], positions[p]);
  }
}

// Создаёт фрагмент с нужной частью исходной картинки
function createPiece(number, position) {
  var piece = document.createElement('div');
  var col = number % COLS;
  var row = Math.floor(number / COLS);

  piece.className = 'piece';
  piece.draggable = true;
  piece.tabIndex = 0;
  piece.dataset.piece = number;
  piece.setAttribute('aria-label', 'Фрагмент ' + (number + 1));
  piece.style.backgroundPosition = (-col * TILE) + 'px ' + (-row * TILE) + 'px';

  // Небольшой разброс по левой области
  piece.style.left = ((position % 8) * 55 + 4 + Math.floor(Math.random() * 5)) + 'px';
  piece.style.top = (Math.floor(position / 8) * 55 + 4 + Math.floor(Math.random() * 5)) + 'px';
  piece.style.zIndex = ++topZ;

  piecesArea.appendChild(piece);
}

document.addEventListener('dragstart', function (event) {
  var piece = event.target.closest('.piece');
  if (!piece || solved) {
    return;
  }

  event.dataTransfer.setData('text/plain', piece.dataset.piece);
  event.dataTransfer.effectAllowed = 'move';
  piece.classList.add('dragging');
  piece.style.zIndex = ++topZ;
});

document.addEventListener('dragend', function (event) {
  var piece = event.target.closest('.piece');
  if (piece) {
    piece.classList.remove('dragging');
  }
});

document.addEventListener('dragover', function (event) {
  if (event.target.closest('.slot') || event.target.closest('#pieces')) {
    event.preventDefault();
  }
});

document.addEventListener('drop', function (event) {
  var slot = event.target.closest('.slot');
  var inPiecesArea = event.target.closest('#pieces');

  if (!slot && !inPiecesArea) {
    return;
  }

  event.preventDefault();
  var number = event.dataTransfer.getData('text/plain');
  var piece = document.querySelector('.piece[data-piece="' + number + '"]');
  if (!piece || solved) {
    return;
  }

  if (slot) {
    if (slot.children.length > 0) {
      statusText.textContent = 'Эта клетка уже занята';
      return;
    }

    slot.appendChild(piece);
    piece.style.left = '0px';
    piece.style.top = '0px';
    checkWin();
  } else {
    piecesArea.appendChild(piece);
    piece.style.left = Math.floor(Math.random() * 390) + 'px';
    piece.style.top = Math.floor(Math.random() * 340) + 'px';
    piece.style.zIndex = ++topZ;
    statusText.textContent = 'Фрагмент возвращён в левую область';
  }
});

// Проверяет, все ли фрагменты стоят на своих местах
function checkWin() {
  for (var i = 0; i < TOTAL; i++) {
    var slot = board.children[i];
    var piece = slot.children[0];

    if (!piece || Number(piece.dataset.piece) !== i) {
      statusText.textContent = 'Продолжайте собирать пазл';
      return;
    }
  }

  solved = true;
  board.classList.add('solved');
  statusText.textContent = 'Пазл собран!';

  var pieces = document.querySelectorAll('.piece');
  for (var j = 0; j < pieces.length; j++) {
    pieces[j].draggable = false;
  }
}

document.getElementById('restartButton').addEventListener('click', createGame);

createGame();
