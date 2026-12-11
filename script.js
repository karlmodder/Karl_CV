// ===== Portfolio interactions =====
document.documentElement.classList.add('js');

// ===== Storm atmosphere: full-screen rain and occasional lightning =====
(function () {
  const canvas = document.getElementById('weatherCanvas');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let drops = [];
  let bolt = null;
  let animationFrame = null;
  let lightningTimer = null;
  let lastFrame = 0;

  function makeDrop() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      length: 7 + Math.random() * 15,
      speed: 2.4 + Math.random() * 5.5,
      opacity: 0.08 + Math.random() * 0.17
    };
  }

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(width * pixelRatio);
    canvas.height = Math.floor(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const dropCount = Math.max(45, Math.min(170, Math.round(width * height / 12000)));
    drops = Array.from({ length: dropCount }, makeDrop);
  }

  function makeBranch(start, direction, reach) {
    const points = [{ x: start.x, y: start.y }];
    let x = start.x;
    let y = start.y;
    for (let step = 0; step < 4; step += 1) {
      x += direction * (reach * (0.12 + Math.random() * 0.13));
      y += reach * (0.13 + Math.random() * 0.14);
      points.push({ x, y });
    }
    return points;
  }

  function makeBolt() {
    const x0 = width * (0.13 + Math.random() * 0.74);
    const targetY = height * (0.43 + Math.random() * 0.38);
    const steps = 9 + Math.floor(Math.random() * 4);
    const points = [{ x: x0, y: -8 }];
    const branches = [];
    let x = x0;
    let y = -8;
    for (let index = 1; index <= steps; index += 1) {
      y = -8 + (targetY + 8) * (index / steps);
      x += (Math.random() - 0.5) * Math.max(18, width * 0.055);
      const point = { x, y };
      points.push(point);
      if (index > 2 && index < steps - 1 && Math.random() > 0.55) {
        branches.push(makeBranch(point, Math.random() > 0.5 ? 1 : -1, width * 0.12));
      }
    }
    return { points, branches, created: performance.now() };
  }

  function scheduleLightning(delay) {
    lightningTimer = window.setTimeout(() => {
      if (!document.hidden) bolt = makeBolt();
      scheduleLightning(7000 + Math.random() * 11000);
    }, delay);
  }

  function drawPath(points, alpha, thickness) {
    if (points.length < 2) return;
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    for (let index = 1; index < points.length; index += 1) {
      context.lineTo(points[index].x, points[index].y);
    }
    context.strokeStyle = `rgba(221, 240, 255, ${alpha})`;
    context.lineWidth = thickness;
    context.stroke();
  }

  function drawLightning(now) {
    if (!bolt) return;
    const age = now - bolt.created;
    if (age > 340) {
      bolt = null;
      return;
    }

    let flash = 0;
    if (age < 38) flash = 0.09;
    else if (age > 60 && age < 92) flash = 0.035;
    else if (age > 118 && age < 153) flash = 0.065;
    if (flash) {
      context.fillStyle = `rgba(189, 215, 246, ${flash})`;
      context.fillRect(0, 0, width, height);
    }

    const glow = age < 155 ? 1 : 0.5;
    context.save();
    context.shadowColor = '#cfeaff';
    context.shadowBlur = 18;
    drawPath(bolt.points, 0.82 * glow, 2.1);
    bolt.branches.forEach(branch => drawPath(branch, 0.51 * glow, 1.25));
    context.shadowBlur = 2;
    drawPath(bolt.points, 0.98 * glow, 1.1);
    context.restore();
  }

  function animate(now) {
    animationFrame = window.requestAnimationFrame(animate);
    const frameScale = lastFrame ? Math.min((now - lastFrame) / 16.67, 2) : 1;
    lastFrame = now;
    context.clearRect(0, 0, width, height);
    context.lineWidth = 0.8;
    context.lineCap = 'round';

    drops.forEach(drop => {
      context.beginPath();
      context.moveTo(drop.x, drop.y);
      context.lineTo(drop.x - 2.4, drop.y + drop.length);
      context.strokeStyle = `rgba(183, 211, 236, ${drop.opacity})`;
      context.stroke();
      drop.x -= 0.65 * frameScale;
      drop.y += drop.speed * frameScale;
      if (drop.y > height + drop.length) {
        drop.x = Math.random() * width;
        drop.y = -drop.length;
      }
    });

    drawLightning(now);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });
  scheduleLightning(1800 + Math.random() * 2300);
  animationFrame = window.requestAnimationFrame(animate);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.cancelAnimationFrame(animationFrame);
      window.clearTimeout(lightningTimer);
    } else {
      lastFrame = 0;
      animationFrame = window.requestAnimationFrame(animate);
      scheduleLightning(1500 + Math.random() * 3000);
    }
  });
})();

const toggle = document.getElementById('navToggle');
const menu = document.getElementById('navMenu');
const navLinks = menu ? [...menu.querySelectorAll('a')] : [];

function setMenu(open) {
  if (!toggle || !menu) return;
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

if (toggle && menu) {
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setMenu(false);
  });
}

const sections = document.querySelectorAll('main section[id]');
const linkFor = id => menu?.querySelector(`a[href="#${id}"]`);

if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.remove('active'));
      linkFor(entry.target.id)?.classList.add('active');
    });
  }, { rootMargin: '-38% 0px -56% 0px' });
  sections.forEach(section => navObserver.observe(section));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal, .project-card').forEach(element => revealObserver.observe(element));
} else {
  document.querySelectorAll('.reveal, .project-card').forEach(element => element.classList.add('visible'));
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// ===== Snake: keyboard, swipe, and direction pad =====
(function () {
  const board = document.getElementById('snakeBoard');
  if (!board) return;
  const game = document.getElementById('snakeGame');

  const columns = 24;
  const rows = 16;
  const cellCount = columns * rows;
  const scoreOutput = document.getElementById('scoreValue');
  const bestOutput = document.getElementById('bestScore');
  const status = document.getElementById('gameStatus');
  const message = document.getElementById('gameMessage');
  const overlay = document.getElementById('gameOverlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayCopy = document.getElementById('overlayCopy');
  const startButton = document.getElementById('startGame');
  const pauseButton = document.getElementById('pauseGame');
  const restartButton = document.getElementById('restartGame');
  const directionButtons = document.querySelectorAll('[data-direction]');

  const cells = [];
  const cellFragment = document.createDocumentFragment();
  for (let index = 0; index < cellCount; index += 1) {
    const cell = document.createElement('span');
    cell.className = 'snake-cell';
    cell.setAttribute('aria-hidden', 'true');
    cells.push(cell);
    cellFragment.append(cell);
  }
  board.append(cellFragment);

  const vectors = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  const startX = Math.floor(columns / 2);
  const startY = Math.floor(rows / 2);
  let snake;
  let direction;
  let queuedDirection;
  let food;
  let score = 0;
  let best = 0;
  let gameState = 'ready';
  let gameLoop = null;
  let swipeStart = null;

  try {
    best = Number(window.localStorage.getItem('karl-portfolio-snake-best')) || 0;
  } catch (_) {
    best = 0;
  }
  bestOutput.textContent = String(best);

  function announce(text) {
    status.textContent = text;
  }

  function render() {
    cells.forEach(cell => cell.classList.remove('is-snake', 'is-head', 'is-food'));
    snake.forEach((part, index) => {
      const cell = cells[part.y * columns + part.x];
      cell.classList.add('is-snake');
      if (index === 0) cell.classList.add('is-head');
    });
    if (food) cells[food.y * columns + food.x].classList.add('is-food');
    scoreOutput.textContent = String(score);

    const stateLabels = {
      ready: 'ready to play',
      running: 'in progress',
      paused: 'paused',
      over: 'game over',
      won: 'board filled'
    };
    board.setAttribute('aria-label', `Snake game ${stateLabels[gameState]}. Score ${score}.`);
  }

  function placeFood() {
    const occupied = new Set(snake.map(part => part.y * columns + part.x));
    const empty = [];
    for (let index = 0; index < cellCount; index += 1) {
      if (!occupied.has(index)) empty.push(index);
    }
    if (empty.length === 0) return null;
    const selected = empty[Math.floor(Math.random() * empty.length)];
    return { x: selected % columns, y: Math.floor(selected / columns) };
  }

  function setOverlay(title, copy, hidden = false) {
    overlayTitle.textContent = title;
    overlayCopy.textContent = copy;
    overlay.hidden = hidden;
  }

  function updateControls() {
    const running = gameState === 'running';
    pauseButton.disabled = gameState !== 'running' && gameState !== 'paused';
    pauseButton.setAttribute('aria-label', gameState === 'paused' ? 'Resume game' : 'Pause game');
    pauseButton.title = gameState === 'paused' ? 'Resume game' : 'Pause game';
    pauseButton.querySelector('span').textContent = gameState === 'paused' ? '▶' : 'Ⅱ';
    startButton.disabled = running;

    if (gameState === 'ready') startButton.innerHTML = 'Start game <span aria-hidden="true">→</span>';
    else if (gameState === 'running') startButton.innerHTML = 'Playing <span aria-hidden="true">· · ·</span>';
    else if (gameState === 'paused') startButton.innerHTML = 'Resume <span aria-hidden="true">→</span>';
    else startButton.innerHTML = 'Play again <span aria-hidden="true">↻</span>';
  }

  function setState(state) {
    gameState = state;
    updateControls();
    render();
  }

  function resetGame() {
    window.clearInterval(gameLoop);
    gameLoop = null;
    score = 0;
    direction = vectors.right;
    queuedDirection = null;
    snake = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY }
    ];
    food = placeFood();
    setState('ready');
    message.textContent = 'Ready when you are';
    setOverlay('Ready to play?', 'Collect apples. Avoid the walls.');
    announce('Snake game is ready. Use Start game to play.');
  }

  function updateBest() {
    if (score <= best) return;
    best = score;
    bestOutput.textContent = String(best);
    try {
      window.localStorage.setItem('karl-portfolio-snake-best', String(best));
    } catch (_) {
      // The game remains playable when storage is disabled.
    }
  }

  function stopGame(state, title, copy, announcement) {
    window.clearInterval(gameLoop);
    gameLoop = null;
    setState(state);
    message.textContent = title;
    setOverlay(title, copy);
    announce(announcement);
  }

  function tick() {
    direction = queuedDirection || direction;
    queuedDirection = null;
    const head = snake[0];
    const next = { x: head.x + direction.x, y: head.y + direction.y };
    const eating = food && next.x === food.x && next.y === food.y;
    const bodyToCheck = eating ? snake : snake.slice(0, -1);
    const hitWall = next.x < 0 || next.x >= columns || next.y < 0 || next.y >= rows;
    const hitSelf = bodyToCheck.some(part => part.x === next.x && part.y === next.y);

    if (hitWall || hitSelf) {
      stopGame('over', 'Game over', `You scored ${score}. Give it another go.`, `Game over. Your score is ${score}.`);
      return;
    }

    snake.unshift(next);
    if (eating) {
      score += 1;
      updateBest();
      food = placeFood();
      render();
      message.textContent = `Nice! Score ${score}`;
      announce(`Apple collected. Score ${score}.`);
      if (!food) {
        stopGame('won', 'Board complete!', `Incredible. Final score: ${score}.`, `You filled the board and won with a score of ${score}.`);
        return;
      }
      window.clearInterval(gameLoop);
      gameLoop = window.setInterval(tick, Math.max(72, 145 - score * 3));
      return;
    }

    snake.pop();
    render();
  }

  function beginGame() {
    if (gameState === 'running') return;
    if (gameState === 'paused') {
      setState('running');
      setOverlay('', '', true);
      message.textContent = 'Back in the game';
      announce('Game resumed.');
    } else {
      resetGame();
      setState('running');
      setOverlay('', '', true);
      message.textContent = 'Collect the apples';
      announce('Game started. Use arrow keys or W A S D to steer.');
    }
    board.focus({ preventScroll: true });
    gameLoop = window.setInterval(tick, Math.max(72, 145 - score * 3));
  }

  function pauseGame() {
    if (gameState === 'running') {
      window.clearInterval(gameLoop);
      gameLoop = null;
      setState('paused');
      message.textContent = 'Game paused';
      setOverlay('Paused', 'Take a breath, then continue.');
      announce('Game paused.');
    } else if (gameState === 'paused') {
      beginGame();
    }
  }

  function steer(name) {
    const desired = vectors[name];
    if (!desired || gameState !== 'running') return;
    const current = queuedDirection || direction;
    if (desired.x === -current.x && desired.y === -current.y) return;
    queuedDirection = desired;
  }

  startButton.addEventListener('click', beginGame);
  pauseButton.addEventListener('click', pauseGame);
  restartButton.addEventListener('click', () => {
    resetGame();
    beginGame();
  });
  directionButtons.forEach(button => button.addEventListener('click', () => steer(button.dataset.direction)));

  const keyDirections = {
    ArrowUp: 'up', w: 'up', W: 'up',
    ArrowDown: 'down', s: 'down', S: 'down',
    ArrowLeft: 'left', a: 'left', A: 'left',
    ArrowRight: 'right', d: 'right', D: 'right'
  };

  document.addEventListener('keydown', event => {
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const bounds = game.getBoundingClientRect();
    const gameVisible = bounds.bottom > 0 && bounds.top < window.innerHeight;
    if (!gameVisible || !game.contains(document.activeElement)) return;

    if (keyDirections[event.key] && gameState === 'running') {
      event.preventDefault();
      steer(keyDirections[event.key]);
    } else if (event.code === 'Space' && !target.closest('button') && (gameState === 'running' || gameState === 'paused')) {
      event.preventDefault();
      pauseGame();
    } else if ((event.key === 'r' || event.key === 'R') && !target.closest('button') && gameState !== 'ready') {
      resetGame();
      beginGame();
    }
  });

  board.addEventListener('pointerdown', event => {
    swipeStart = { x: event.clientX, y: event.clientY };
  });
  board.addEventListener('pointerup', event => {
    if (!swipeStart || gameState !== 'running') return;
    const deltaX = event.clientX - swipeStart.x;
    const deltaY = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 16) return;
    if (Math.abs(deltaX) > Math.abs(deltaY)) steer(deltaX > 0 ? 'right' : 'left');
    else steer(deltaY > 0 ? 'down' : 'up');
  });
  board.addEventListener('pointercancel', () => { swipeStart = null; });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && gameState === 'running') pauseGame();
  });

  resetGame();
})();

// ===== Calculator =====
(function () {
  const calc = document.getElementById('calc');
  if (!calc) return;
  const display = calc.querySelector('.calc-display');
  const history = calc.querySelector('.calc-history');
  const symbols = { '+': '+', '-': '\u2212', '*': '\u00d7', '/': '\u00f7' };
  let current = '0';
  let previous = null;
  let operator = null;
  let fresh = false;

  function show() {
    display.textContent = current;
    history.textContent = previous !== null ? `${previous} ${symbols[operator]}` : '';
  }

  function calculate(a, b, op) {
    a = Number.parseFloat(a);
    b = Number.parseFloat(b);
    let result;
    if (op === '+') result = a + b;
    else if (op === '-') result = a - b;
    else if (op === '*') result = a * b;
    else result = b === 0 ? Number.NaN : a / b;
    return Number.isFinite(result) ? String(Number.parseFloat(result.toPrecision(12))) : 'Error';
  }

  function press(key) {
    if (current === 'Error') {
      current = '0';
      previous = null;
      operator = null;
      fresh = false;
    }

    if (/^\d$/.test(key)) {
      if (fresh) { current = key; fresh = false; }
      else if (current.length < 12) current = current === '0' ? key : current + key;
    } else if (key === '.') {
      if (fresh) { current = '0.'; fresh = false; }
      else if (!current.includes('.')) current += '.';
    } else if (key === 'C') {
      current = '0'; previous = null; operator = null; fresh = false;
    } else if (key === 'back') {
      current = !fresh && current.length > 1 ? current.slice(0, -1) : '0';
    } else if (key === '=') {
      if (operator !== null) {
        current = calculate(previous, current, operator);
        previous = null; operator = null; fresh = true;
      }
    } else if (symbols[key]) {
      if (operator !== null && fresh) operator = key;
      else {
        if (operator !== null) current = calculate(previous, current, operator);
        if (current === 'Error') { previous = null; operator = null; fresh = true; }
        else { previous = current; operator = key; fresh = true; }
      }
    }
    show();
  }

  calc.addEventListener('click', event => {
    const button = event.target.closest('button[data-key]');
    if (button) press(button.dataset.key);
  });

  calc.addEventListener('keydown', event => {
    if (event.target.closest('button') && (event.key === 'Enter' || event.key === ' ')) return;
    let key = event.key;
    if (key === 'Enter') key = '=';
    if (key === 'Backspace') key = 'back';
    if (key === 'Escape') key = 'C';
    if (/^[0-9.+\-*/=]$/.test(key) || key === 'back' || key === 'C') {
      event.preventDefault();
      press(key);
    }
  });
})();
