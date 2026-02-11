const animals = [
  { id: 'cat', name: '小猫咪', emoji: '🐱' },
  { id: 'dog', name: '小狗狗', emoji: '🐶' },
  { id: 'rabbit', name: '小兔兔', emoji: '🐰' },
  { id: 'hamster', name: '小仓鼠', emoji: '🐹' },
  { id: 'fox', name: '小狐狸', emoji: '🦊' },
  { id: 'bear', name: '小熊', emoji: '🐻' },
  { id: 'panda', name: '熊猫', emoji: '🐼' },
  { id: 'koala', name: '考拉', emoji: '🐨' },
  { id: 'bird', name: '小鸟', emoji: '🐦' },
  { id: 'owl', name: '猫头鹰', emoji: '🦉' },
  { id: 'penguin', name: '小企鹅', emoji: '🐧' },
  { id: 'duck', name: '小鸭子', emoji: '🦆' },
  { id: 'frog', name: '小青蛙', emoji: '🐸' },
  { id: 'hedgehog', name: '小刺猬', emoji: '🦔' },
  { id: 'mouse', name: '小老鼠', emoji: '🐭' },
  { id: 'pig', name: '小猪', emoji: '🐷' },
  { id: 'cow', name: '小牛', emoji: '🐮' },
  { id: 'sheep', name: '小羊', emoji: '🐑' },
];

let selectedIds = new Set();

function renderCards() {
  const grid = document.getElementById('animalsGrid');
  grid.innerHTML = animals
    .map(
      (a) => `
    <div class="animal-card" data-id="${a.id}" role="button" tabindex="0">
      <span class="animal-emoji">${a.emoji}</span>
      <span class="animal-name">${a.name}</span>
    </div>
  `
    )
    .join('');

  grid.querySelectorAll('.animal-card').forEach((card) => {
    card.addEventListener('click', () => toggleSelect(card.dataset.id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleSelect(card.dataset.id);
      }
    });
  });
}

function toggleSelect(id) {
  if (selectedIds.has(id)) {
    selectedIds.delete(id);
  } else {
    selectedIds.add(id);
  }
  updateSelectionUI();
}

function updateSelectionUI() {
  document.querySelectorAll('.animal-card').forEach((card) => {
    card.classList.toggle('selected', selectedIds.has(card.dataset.id));
  });

  const display = document.getElementById('selectedDisplay');
  if (selectedIds.size === 0) {
    display.innerHTML = '<p class="placeholder">还没有选中任何小动物哦</p>';
    return;
  }

  const selected = animals.filter((a) => selectedIds.has(a.id));
  display.innerHTML = selected
    .map(
      (a) =>
        `<span class="selected-item"><span class="emoji">${a.emoji}</span>${a.name}</span>`
    )
    .join('');
}

// ========== 趣味小游戏 ==========

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ----- 猜动物 -----
const GUESS_MAX_LIVES = 3;
let guessScore = 0;
let guessLives = GUESS_MAX_LIVES;
let currentGuessAnimal = null;
let guessGameOver = false;

function pickRandomAnimals(count, excludeId) {
  const pool = animals.filter((a) => a.id !== excludeId);
  return shuffle(pool).slice(0, count);
}

function updateGuessLivesUI() {
  document.getElementById('guessLives').textContent = guessLives;
}

function startGuessRound() {
  if (guessGameOver) return;
  currentGuessAnimal = animals[Math.floor(Math.random() * animals.length)];
  const options = [currentGuessAnimal, ...pickRandomAnimals(3, currentGuessAnimal.id)];
  const optionsShuffled = shuffle(options);

  document.getElementById('guessEmoji').textContent = currentGuessAnimal.emoji;
  const optsEl = document.getElementById('guessOptions');
  optsEl.innerHTML = optionsShuffled
    .map(
      (a) =>
        `<button type="button" class="guess-option" data-id="${a.id}">${a.name}</button>`
    )
    .join('');

  optsEl.querySelectorAll('.guess-option').forEach((btn) => {
    btn.addEventListener('click', onGuessOptionClick);
  });
  document.getElementById('guessNext').setAttribute('disabled', '');
}

function onGuessOptionClick(e) {
  const btn = e.target;
  if (btn.classList.contains('correct') || btn.classList.contains('wrong')) return;
  if (guessGameOver) return;
  const id = btn.dataset.id;
  const correct = id === currentGuessAnimal.id;
  btn.classList.add(correct ? 'correct' : 'wrong');
  if (correct) {
    guessScore += 10;
    document.getElementById('guessScore').textContent = guessScore;
    document.getElementById('guessOptions').querySelectorAll('.guess-option').forEach((b) => {
      b.removeEventListener('click', onGuessOptionClick);
      if (b.dataset.id !== id) b.classList.add('wrong');
    });
    document.getElementById('guessNext').removeAttribute('disabled');
  } else {
    guessLives -= 1;
    updateGuessLivesUI();
    if (guessLives <= 0) {
      guessGameOver = true;
      document.getElementById('guessOptions').querySelectorAll('.guess-option').forEach((b) => {
        b.removeEventListener('click', onGuessOptionClick);
      });
      setTimeout(() => {
        if (confirm(`机会用完啦～ 最终得分：${guessScore}。再玩一次？`)) initGuessGame();
      }, 500);
    }
  }
}

function initGuessGame() {
  guessScore = 0;
  guessLives = GUESS_MAX_LIVES;
  guessGameOver = false;
  document.getElementById('guessScore').textContent = '0';
  updateGuessLivesUI();
  startGuessRound();
}

document.getElementById('guessNext').addEventListener('click', () => {
  if (guessGameOver) return;
  if (document.getElementById('guessNext').hasAttribute('disabled')) return;
  startGuessRound();
});

// ----- 记忆翻牌 -----
const MEMORY_PAIRS = 8;
const MEMORY_MAX_LIVES = 5;
let memoryMoves = 0;
let memoryLives = MEMORY_MAX_LIVES;
let flippedCards = [];
let matchedPairs = 0;
let memoryGameOver = false;

function buildMemoryDeck() {
  const picked = shuffle(animals).slice(0, MEMORY_PAIRS);
  const deck = [...picked, ...picked].map((a, i) => ({ ...a, key: `${a.id}-${i}` }));
  return shuffle(deck);
}

function updateMemoryLivesUI() {
  document.getElementById('memoryLives').textContent = memoryLives;
}

function renderMemoryBoard() {
  const deck = buildMemoryDeck();
  const board = document.getElementById('memoryBoard');
  board.innerHTML = deck
    .map(
      (a) => `
    <div class="memory-card" data-key="${a.key}" data-id="${a.id}">
      <span class="card-back">🐾</span>
      <span class="card-front">${a.emoji}</span>
    </div>
  `
    )
    .join('');

  board.querySelectorAll('.memory-card').forEach((card) => {
    card.addEventListener('click', onMemoryCardClick);
  });
}

function onMemoryCardClick(e) {
  const card = e.currentTarget;
  if (memoryGameOver) return;
  if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
  if (flippedCards.length === 2) return;

  card.classList.add('flipped');
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    memoryMoves += 1;
    document.getElementById('memoryMoves').textContent = memoryMoves;
    const [a, b] = flippedCards;
    if (a.dataset.id === b.dataset.id) {
      a.classList.add('matched');
      b.classList.add('matched');
      matchedPairs += 1;
      flippedCards = [];
      if (matchedPairs === MEMORY_PAIRS) {
        setTimeout(() => {
          if (confirm('🎉 太棒啦！全部配对成功～ 再来一局？')) memoryRestart();
        }, 400);
      }
    } else {
      memoryLives -= 1;
      updateMemoryLivesUI();
      if (memoryLives <= 0) {
        memoryGameOver = true;
        setTimeout(() => {
          if (confirm('机会用完啦～ 再来一局？')) memoryRestart();
        }, 600);
      }
      setTimeout(() => {
        a.classList.remove('flipped');
        b.classList.remove('flipped');
        flippedCards = [];
      }, 600);
    }
  }
}

function memoryRestart() {
  flippedCards = [];
  matchedPairs = 0;
  memoryMoves = 0;
  memoryLives = MEMORY_MAX_LIVES;
  memoryGameOver = false;
  document.getElementById('memoryMoves').textContent = '0';
  updateMemoryLivesUI();
  renderMemoryBoard();
}

document.getElementById('memoryRestart').addEventListener('click', memoryRestart);

// ----- 点一点（地狱：多目标+炸弹同屏，每次点击后全部换位且必含 1～2 个目标） -----
const TAP_DURATION = 10;
const TAP_BOMB_PENALTY = 10;
const TAP_WRONG_PENALTY = 10;
const TAP_BUBBLE_COUNT = 6;
let tapScore = 0;
let tapTimerId = null;
let tapTargetAnimal = null;

function getTapRandomPosition(container) {
  const pad = 20;
  const w = Math.max(0, (container && container.offsetWidth) ? container.offsetWidth - 88 : 232);
  const h = Math.max(0, (container && container.offsetHeight) ? container.offsetHeight - 88 : 72);
  return {
    left: pad + Math.random() * w + 'px',
    top: pad + Math.random() * h + 'px',
  };
}

function createTapBubbleAt(container, type, emoji, pos) {
  const bubble = document.createElement('div');
  bubble.className = 'tap-bubble' + (type === 'bomb' ? ' tap-bomb' : '');
  bubble.dataset.type = type;
  bubble.textContent = emoji;
  bubble.style.left = pos.left;
  bubble.style.top = pos.top;
  bubble.addEventListener('click', onTapBubbleClick);
  container.appendChild(bubble);
}

// 每次刷新：全部换新位置，且必含 1 或 2 个目标动物
function refreshTapBubbles() {
  if (!tapTargetAnimal) return;
  const container = document.getElementById('tapTarget');
  container.innerHTML = '';
  const targetCount = Math.random() < 0.5 ? 1 : 2;
  const rest = TAP_BUBBLE_COUNT - targetCount;
  const others = animals.filter((a) => a.id !== tapTargetAnimal.id);
  const list = [];
  for (let i = 0; i < targetCount; i++) list.push({ type: 'target', emoji: tapTargetAnimal.emoji });
  for (let i = 0; i < rest; i++) {
    const r = Math.random();
    if (r < 0.5) list.push({ type: 'bomb', emoji: '💣' });
    else list.push({ type: 'other', emoji: others[Math.floor(Math.random() * others.length)].emoji });
  }
  shuffle(list).forEach(({ type, emoji }) => {
    const pos = getTapRandomPosition(container);
    createTapBubbleAt(container, type, emoji, pos);
  });
}

function onTapBubbleClick(e) {
  if (!tapTimerId) return;
  const bubble = e.currentTarget;
  const type = bubble.dataset.type;
  bubble.removeEventListener('click', onTapBubbleClick);
  bubble.remove();
  if (type === 'target') {
    tapScore += 10;
  } else {
    // 没点到目标：点青蛙、刺猬、炸弹等任何非目标都扣分，分数可扣成负数
    const penalty = type === 'bomb' ? TAP_BOMB_PENALTY : TAP_WRONG_PENALTY;
    tapScore -= penalty;
  }
  document.getElementById('tapScore').textContent = tapScore;
  refreshTapBubbles();
}

function runTapTimer() {
  let left = TAP_DURATION;
  document.getElementById('tapTimer').textContent = left;
  tapTimerId = setInterval(() => {
    left -= 1;
    document.getElementById('tapTimer').textContent = left;
    if (left <= 0) {
      clearInterval(tapTimerId);
      tapTimerId = null;
      const container = document.getElementById('tapTarget');
      container.innerHTML = '时间到啦～';
      document.getElementById('tapStart').textContent = '再来一局';
      document.getElementById('tapStart').removeAttribute('disabled');
    }
  }, 1000);
}

function startTapGame() {
  const btn = document.getElementById('tapStart');
  btn.setAttribute('disabled', '');
  btn.textContent = '游戏中...';
  tapScore = 0;
  tapTargetAnimal = animals[Math.floor(Math.random() * animals.length)];
  document.getElementById('tapScore').textContent = '0';
  document.getElementById('tapTimer').textContent = TAP_DURATION;
  document.getElementById('tapGoal').innerHTML = '只点 <span>' + tapTargetAnimal.emoji + ' ' + tapTargetAnimal.name + '</span> +10，没点到目标（点错动物或💣）都 -' + TAP_WRONG_PENALTY + '～';

  refreshTapBubbles();
  runTapTimer();
}

document.getElementById('tapStart').addEventListener('click', () => {
  if (tapTimerId) return;
  startTapGame();
});

// ----- 找不同（超级地狱：400 格子里找唯一 1 个不同） -----
const FIND_MAX_LIVES = 3;
const FIND_GRID_SIZE = 400;
const FIND_GRID_COLS = 20;
// 黄脸/表情找不同专用
const FIND_FACE_EMOJIS = [
  '😄', '😀', '😊', '😆', '🥳', '😎', '🤩', '😇', '🤗', '😜', '😝', '🤑',
  '😂', '🤣', '😅', '😁', '🙂', '😉', '😌', '😏', '🥲', '😬', '🤥', '😶',
  '😐', '😑', '😒', '🙄', '😬', '🤤', '😴', '😪', '🤐', '🥴', '😵', '🤢',
];
let findScore = 0;
let findLives = FIND_MAX_LIVES;
let findDifferentIndex = -1;
let findGameOver = false;
let findMode = 'animal'; // 'animal' | 'face'

function updateFindLivesUI() {
  document.getElementById('findLives').textContent = findLives;
}

function startFindRound() {
  if (findGameOver) return;
  let sameItem, differentItem;
  if (findMode === 'face') {
    const sameIdx = Math.floor(Math.random() * FIND_FACE_EMOJIS.length);
    let diffIdx = Math.floor(Math.random() * FIND_FACE_EMOJIS.length);
    while (diffIdx === sameIdx) diffIdx = Math.floor(Math.random() * FIND_FACE_EMOJIS.length);
    sameItem = { emoji: FIND_FACE_EMOJIS[sameIdx] };
    differentItem = { emoji: FIND_FACE_EMOJIS[diffIdx] };
  } else {
    const sameAnimal = animals[Math.floor(Math.random() * animals.length)];
    const otherPool = animals.filter((a) => a.id !== sameAnimal.id);
    sameItem = sameAnimal;
    differentItem = otherPool[Math.floor(Math.random() * otherPool.length)];
  }
  const cells = Array(FIND_GRID_SIZE).fill(sameItem);
  findDifferentIndex = Math.floor(Math.random() * FIND_GRID_SIZE);
  cells[findDifferentIndex] = differentItem;

  const grid = document.getElementById('findGrid');
  grid.innerHTML = cells
    .map(
      (a, i) =>
        `<div class="find-cell" data-index="${i}">${a.emoji}</div>`
    )
    .join('');

  grid.querySelectorAll('.find-cell').forEach((el) => {
    el.addEventListener('click', onFindCellClick);
  });
  document.getElementById('findNext').setAttribute('disabled', '');
}

function onFindCellClick(e) {
  const cell = e.currentTarget;
  if (cell.classList.contains('correct') || cell.classList.contains('wrong')) return;
  if (findGameOver) return;
  const index = parseInt(cell.dataset.index, 10);
  const correct = index === findDifferentIndex;
  cell.classList.add(correct ? 'correct' : 'wrong');
  document.getElementById('findGrid').querySelectorAll('.find-cell').forEach((c) => {
    c.removeEventListener('click', onFindCellClick);
  });
  if (correct) {
    findScore += 10;
    document.getElementById('findScore').textContent = findScore;
    document.getElementById('findNext').removeAttribute('disabled');
  } else {
    findLives -= 1;
    updateFindLivesUI();
    document.querySelector(`.find-cell[data-index="${findDifferentIndex}"]`).classList.add('correct');
    if (findLives <= 0) {
      findGameOver = true;
      setTimeout(() => {
        if (confirm(`机会用完啦～ 最终得分：${findScore}。再玩一次？`)) initFindGame();
      }, 500);
    } else {
      document.getElementById('findNext').removeAttribute('disabled');
    }
  }
}

function initFindGame() {
  findScore = 0;
  findLives = FIND_MAX_LIVES;
  findGameOver = false;
  document.getElementById('findScore').textContent = '0';
  updateFindLivesUI();
  startFindRound();
}

document.getElementById('findNext').addEventListener('click', () => {
  if (findGameOver) return;
  if (document.getElementById('findNext').hasAttribute('disabled')) return;
  startFindRound();
});

document.querySelectorAll('.find-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    findMode = btn.dataset.mode;
    document.querySelectorAll('.find-mode-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    if (findGameOver) initFindGame();
    else startFindRound();
  });
});

// ----- 游戏 Tab 切换 -----
document.querySelectorAll('.game-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const game = tab.dataset.game;
    document.querySelectorAll('.game-tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.game-panel').forEach((p) => p.classList.remove('active'));
    tab.classList.add('active');
    if (game === 'guess') {
      document.getElementById('gameGuess').classList.add('active');
      initGuessGame();
    } else if (game === 'memory') {
      document.getElementById('gameMemory').classList.add('active');
      memoryRestart();
    } else if (game === 'tap') {
      document.getElementById('gameTap').classList.add('active');
      if (!tapTimerId) {
        document.getElementById('tapTarget').innerHTML = '点「开始游戏」开始吧～';
        document.getElementById('tapGoal').textContent = '';
        document.getElementById('tapScore').textContent = '0';
        document.getElementById('tapTimer').textContent = TAP_DURATION;
        document.getElementById('tapStart').textContent = '开始游戏';
        document.getElementById('tapStart').removeAttribute('disabled');
      }
    } else if (game === 'find') {
      document.getElementById('gameFind').classList.add('active');
      initFindGame();
    }
  });
});

// 初始化
renderCards();
document.getElementById('gameGuess').classList.add('active');
initGuessGame();
