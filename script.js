// Game Constants
const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;
const MIN_SPEED = 60;

// Game State
let snake = [];
let food = { x: 0, y: 0 };
let direction = 'RIGHT';
let directionBuffer = 'RIGHT';
let score = 0;
let highScore = 0;
let gameInterval = null;
let currentSpeed = INITIAL_SPEED;
let isGameRunning = false;

// Touch Gesture State
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;
const MIN_SWIPE_DISTANCE = 30; // Minimum pixels to register as a swipe

// DOM Elements
const boardEl = document.getElementById('game-board');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const commentaryEl = document.getElementById('commentary-text');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const dpadBtns = document.querySelectorAll('.dpad-btn');

// Pre-generated Comments (20 lines)
const comments = {
    lowScore: [
        "墙壁好吃吗？要不要给你加点孜然？",
        "这种操作，我奶奶来都比你强！",
        "这就结束了？我甚至还没开始热身。",
        "眼科挂号请出门左转，不谢。",
        "键盘上撒把米，鸡都啄得比你高。",
        "一定是键盘的问题，对吧？",
        "你是来搞笑的吗？这可是贪吃蛇！",
        "撞墙一时爽，一直撞墙一直爽？",
        "别灰心，下次试试睁开眼睛玩。",
        "不但手滑，眼神看来也不太好使。"
    ],
    highScore: [
        "咬到自己尾巴的感觉如何？嘎嘣脆？",
        "贪心不足蛇吞象，吞不下去咬自己。",
        "手速很快，但是脑子好像没跟上。",
        "离满分就差亿点点，继续加油！",
        "这波操作，我愿称之为人体描边大师。",
        "再接再厉，虽然离大神还有段距离。",
        "有点东西，但东西不多。",
        "虽然输了，但这姿势摔得挺帅。",
        "可以啊，这反应速度快赶上蜗牛了。",
        "就这？我以为你要通关了呢。"
    ]
};

// Initialization
function init() {
    createGrid();
    loadHighScore();

    // Event Listeners
    document.addEventListener('keydown', handleKeyInput);
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', startGame);

    dpadBtns.forEach(btn => {
        btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            const dir = btn.getAttribute('data-key');
            changeDirection(dir);
        });
    });

    // Touch Gesture Listeners
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
}

function createGrid() {
    boardEl.innerHTML = '';
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        boardEl.appendChild(cell);
    }
}

function loadHighScore() {
    /* 
       We could use localStorage here if we wanted to be really "smart",
       but to strictly match the React version which had local state, 
       we'll just initialize to 0. Unless user refreshes page.
       Let's add localStorage for better UX. 
    */
    const saved = localStorage.getItem('snakeHighScore');
    if (saved) {
        highScore = parseInt(saved, 10);
        highScoreEl.textContent = highScore;
    }
}

function startGame() {
    // Reset State
    snake = [{ x: 10, y: 10 }];
    direction = 'RIGHT';
    directionBuffer = 'RIGHT';
    score = 0;
    currentSpeed = INITIAL_SPEED;
    isGameRunning = true;

    // Refresh Grid (clean slate)
    createGrid(); // Simple way to clear classes

    spawnFood();
    updateScore();

    // UI
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');

    // Loop
    if (gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, currentSpeed);
}

function gameLoop() {
    moveSnake();
    render();
}

function moveSnake() {
    const head = { ...snake[0] };
    const currentDir = directionBuffer;

    switch (currentDir) {
        case 'UP': head.y -= 1; break;
        case 'DOWN': head.y += 1; break;
        case 'LEFT': head.x -= 1; break;
        case 'RIGHT': head.x += 1; break;
    }

    // Wall Collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        handleGameOver('WALL');
        return;
    }

    // Self Collision
    if (snake.some(s => s.x === head.x && s.y === head.y)) {
        handleGameOver('SELF');
        return;
    }

    snake.unshift(head); // Add new head

    // Check Food
    if (head.x === food.x && head.y === food.y) {
        score++;
        updateScore();
        increaseSpeed();
        spawnFood();
        // Don't pop tail
    } else {
        snake.pop(); // Remove tail
    }

    direction = currentDir;
}

function spawnFood() {
    let newFood;
    while (true) {
        newFood = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
        // Ensure not on snake
        if (!snake.some(s => s.x === newFood.x && s.y === newFood.y)) {
            break;
        }
    }
    food = newFood;
}

function increaseSpeed() {
    if (currentSpeed > MIN_SPEED) {
        currentSpeed = Math.max(MIN_SPEED, currentSpeed - SPEED_INCREMENT);
        clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, currentSpeed);
    }
}

function updateScore() {
    scoreEl.textContent = score;
    if (score > highScore) {
        highScore = score;
        highScoreEl.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
    }
}

function render() {
    // We could optimize this by only updating changed cells, but for 400 cells,
    // iterating and clearing/setting classes is fast enough on modern browsers.
    // Optimization: querySelectorAll('.cell') is static if we don't recreate grid.
    const cells = boardEl.children;

    // Clear all distinctive classes first
    // Note: This is an O(N) operation every frame.
    // A more optimized approach is to clear only the previous snake/food, 
    // but full clear guarantees sync state.
    for (let i = 0; i < cells.length; i++) {
        cells[i].className = 'cell';
        cells[i].innerHTML = ''; // Remove eyes
    }

    // Draw Food
    const foodIdx = food.y * GRID_SIZE + food.x;
    if (cells[foodIdx]) {
        cells[foodIdx].classList.add('food-container');
        const foodDiv = document.createElement('div');
        foodDiv.className = 'food';
        cells[foodIdx].appendChild(foodDiv);
    }

    // Draw Snake
    snake.forEach((segment, index) => {
        const idx = segment.y * GRID_SIZE + segment.x;
        if (cells[idx]) {
            if (index === 0) {
                // Head
                cells[idx].classList.add('snake-head');
                addEyes(cells[idx]);
            } else {
                // Body
                cells[idx].classList.add('snake-body');
            }
        }
    });
}

function addEyes(headCell) {
    const eye1 = document.createElement('div');
    const eye2 = document.createElement('div');
    eye1.className = 'eye';
    eye2.className = 'eye';

    // Position based on direction
    if (direction === 'UP') {
        eye1.style.top = '20%'; eye1.style.left = '20%';
        eye2.style.top = '20%'; eye2.style.right = '20%';
    } else if (direction === 'DOWN') {
        eye1.style.bottom = '20%'; eye1.style.left = '20%';
        eye2.style.bottom = '20%'; eye2.style.right = '20%';
    } else if (direction === 'LEFT') {
        eye1.style.top = '20%'; eye1.style.left = '20%';
        eye2.style.bottom = '20%'; eye2.style.left = '20%';
    } else { // RIGHT
        eye1.style.top = '20%'; eye1.style.right = '20%';
        eye2.style.bottom = '20%'; eye2.style.right = '20%';
    }

    headCell.appendChild(eye1);
    headCell.appendChild(eye2);
}

function handleKeyInput(e) {
    // If game not running, Space/Enter starts it
    if (!isGameRunning) {
        if (e.code === 'Space' || e.code === 'Enter') {
            startGame();
        }
        return;
    }

    switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': changeDirection('UP'); break;
        case 'ArrowDown': case 's': case 'S': changeDirection('DOWN'); break;
        case 'ArrowLeft': case 'a': case 'A': changeDirection('LEFT'); break;
        case 'ArrowRight': case 'd': case 'D': changeDirection('RIGHT'); break;
    }
}

function changeDirection(newDir) {
    if (!isGameRunning) return;

    // Prevent 180 degree turns
    const opp = {
        'UP': 'DOWN',
        'DOWN': 'UP',
        'LEFT': 'RIGHT',
        'RIGHT': 'LEFT'
    };

    if (direction !== opp[newDir]) {
        directionBuffer = newDir;
    }
}

function handleGameOver(cause) {
    isGameRunning = false;
    clearInterval(gameInterval);

    const comment = generateComment(score, cause);
    commentaryEl.textContent = `"${comment}"`;

    gameOverScreen.classList.remove('hidden');
}

function generateComment(finalScore, cause) {
    if (finalScore < 5 || cause === 'WALL') {
        const idx = Math.floor(Math.random() * comments.lowScore.length);
        return comments.lowScore[idx];
    } else {
        const idx = Math.floor(Math.random() * comments.highScore.length);
        return comments.highScore[idx];
    }
}

// Touch Gesture Handlers
function handleTouchStart(e) {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
}

function handleTouchEnd(e) {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipeGesture();
}

function handleSwipeGesture() {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);

    // Check if swipe distance is sufficient
    if (absDeltaX < MIN_SWIPE_DISTANCE && absDeltaY < MIN_SWIPE_DISTANCE) {
        return; // Not a swipe, ignore
    }

    // Determine primary direction (horizontal or vertical)
    if (absDeltaX > absDeltaY) {
        // Horizontal swipe
        if (deltaX > 0) {
            changeDirection('RIGHT');
        } else {
            changeDirection('LEFT');
        }
    } else {
        // Vertical swipe
        if (deltaY > 0) {
            changeDirection('DOWN');
        } else {
            changeDirection('UP');
        }
    }
}

// Start - Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', init);
