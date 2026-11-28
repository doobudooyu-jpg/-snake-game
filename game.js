const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

const BLOCK = 20;
const GRID_WIDTH = canvas.width / BLOCK;
const GRID_HEIGHT = canvas.height / BLOCK;

// Инициализация змейки
let snake = [{x: Math.floor(GRID_WIDTH / 2), y: GRID_HEIGHT - 3}];
let direction = {x: 1, y: 0};
let food = {x: Math.floor(Math.random() * GRID_WIDTH), y: Math.floor(Math.random() * GRID_HEIGHT)};
let score = 0;

// Инициализация тетриса
let tetrisBlocks = [];
let fallingPiece = {
    blocks: [{x: 0, y: 0}, {x: 1, y: 0}, {x: 0, y: 1}, {x: 1, y: 1}],
    x: Math.floor(GRID_WIDTH / 2),
    y: 0,
    color: '#4169E1'
};
let fallTimer = 0;
const FALL_SPEED = 15;

function setDirection(dir) {
    if (dir === 'up' && direction.y === 0) direction = {x: 0, y: -1};
    if (dir === 'down' && direction.y === 0) direction = {x: 0, y: 1};
    if (dir === 'left' && direction.x === 0) direction = {x: -1, y: 0};
    if (dir === 'right' && direction.x === 0) direction = {x: 1, y: 0};
}

// Управление с клавиатуры
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') setDirection('up');
    if (e.key === 'ArrowDown') setDirection('down');
    if (e.key === 'ArrowLeft') setDirection('left');
    if (e.key === 'ArrowRight') setDirection('right');
});

// Свайпы для телефона
let touchStartX = 0;
let touchStartY = 0;
canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, {passive: true});

canvas.addEventListener('touchend', (e) => {
    let touchEndX = e.changedTouches[0].clientX;
    let touchEndY = e.changedTouches[0].clientY;
    let dx = touchEndX - touchStartX;
    let dy = touchEndY - touchStartY;
    
    if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0) setDirection('right');
        else setDirection('left');
    } else {
        if (dy > 0) setDirection('down');
        else setDirection('up');
    }
}, {passive: true});

function update() {
    // Логика Тетриса
    fallTimer++;
    if (fallTimer >= FALL_SPEED) {
        fallTimer = 0;
        let canFall = true;
        for (let b of fallingPiece.blocks) {
            let newY = fallingPiece.y + b.y + 1;
            if (newY >= GRID_HEIGHT || tetrisBlocks.some(tb => tb.x === fallingPiece.x + b.x && tb.y === newY)) {
                canFall = false;
                break;
            }
        }

        if (canFall) {
            fallingPiece.y++;
        } else {
            for (let b of fallingPiece.blocks) {
                tetrisBlocks.push({x: fallingPiece.x + b.x, y: fallingPiece.y + b.y});
            }
            fallingPiece = {
                blocks: [{x: 0, y: 0}, {x: 1, y: 0}, {x: 0, y: 1}, {x: 1, y: 1}],
                x: Math.floor(Math.random() * (GRID_WIDTH - 1)),
                y: 0,
                color: ['#4169E1', '#FFD700', '#FF00FF'][Math.floor(Math.random() * 3)]
            };
        }
    }

    // Логика Змейки
    let head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};

    if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT ||
        snake.some(s => s.x === head.x && s.y === head.y) ||
        tetrisBlocks.some(tb => tb.x === head.x && tb.y === head.y)) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreElement.innerText = `Счёт: ${score}`;
        do {
            food = {x: Math.floor(Math.random() * GRID_WIDTH), y: Math.floor(Math.random() * GRID_HEIGHT)};
        } while (tetrisBlocks.some(tb => tb.x === food.x && tb.y === food.y) || snake.some(s => s.x === food.x && s.y === food.y));
    } else {
        snake.pop();
    }
}

function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#111';
    for(let i=0; i<canvas.width; i+=BLOCK) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    }
    for(let i=0; i<canvas.height; i+=BLOCK) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
    }

    ctx.fillStyle = '#666';
    tetrisBlocks.forEach(b => ctx.fillRect(b.x * BLOCK, b.y * BLOCK, BLOCK, BLOCK));

    ctx.fillStyle = fallingPiece.color;
    fallingPiece.blocks.forEach(b => ctx.fillRect((fallingPiece.x + b.x) * BLOCK, (fallingPiece.y + b.y) * BLOCK, BLOCK, BLOCK));

    ctx.fillStyle = '#FF0000';
    ctx.fillRect(food.x * BLOCK, food.y * BLOCK, BLOCK, BLOCK);

    ctx.fillStyle = '#00FF00';
    snake.forEach(s => ctx.fillRect(s.x * BLOCK, s.y * BLOCK, BLOCK, BLOCK));
}

let gameLoop;
function startGame() {
    gameLoop = setInterval(() => {
        update();
        draw();
    }, 100);
}

function gameOver() {
    clearInterval(gameLoop);
    alert(`Игра окончена! Ваш счёт: ${score}`);
    location.reload();
}

startGame();