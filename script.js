// Get the HTML elements used by the game.
const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

const gameMessage = document.getElementById("gameMessage");
const messageTitle = document.getElementById("messageTitle");
const messageText = document.getElementById("messageText");

// Game board settings.
const tileCount = 20;
const tileSize = canvas.width / tileCount;

// Main game variables.
let snake = [];
let food = {};

let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };

let score = 0;
let gameRunning = false;

let lastMoveTime = 0;
let moveDelay = 130;
let animationId = null;

/**
 * Reset all game values to their starting state.
 */
function resetGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
        { x: 7, y: 10 }
    ];

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };

    score = 0;
    moveDelay = 130;
    lastMoveTime = 0;

    scoreElement.textContent = score;

    createFood();
    drawGame();
}

/**
 * Start a new game.
 */
function startGame() {
    cancelAnimationFrame(animationId);

    resetGame();

    gameRunning = true;
    gameMessage.classList.add("is-hidden");

    startButton.classList.add("hidden");
    restartButton.classList.add("hidden");

    animationId = requestAnimationFrame(gameLoop);
}

/**
 * Main game loop.
 * requestAnimationFrame keeps the drawing smooth.
 */
function gameLoop(currentTime) {
    if (!gameRunning) {
        return;
    }

    if (currentTime - lastMoveTime >= moveDelay) {
        updateGame();
        lastMoveTime = currentTime;
    }

    drawGame();
    animationId = requestAnimationFrame(gameLoop);
}

/**
 * Move the snake and check for collisions or food.
 */
function updateGame() {
    direction = { ...nextDirection };

    const newHead = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    const willEatFood =
        newHead.x === food.x &&
        newHead.y === food.y;

    /*
     * If the snake is not eating, its tail will move away.
     * Therefore, the final tail cell is excluded from collision checking.
     */
    const bodyToCheck = willEatFood
        ? snake
        : snake.slice(0, -1);

    if (
        hitWall(newHead) ||
        hitSnakeBody(newHead, bodyToCheck)
    ) {
        endGame();
        return;
    }

    // Place the new head at the front of the snake.
    snake.unshift(newHead);

    if (willEatFood) {
        score += 10;
        scoreElement.textContent = score;

        // Slightly increase the speed as the score increases.
        moveDelay = Math.max(70, moveDelay - 4);

        createFood();
    } else {
        // Remove the tail when no food has been eaten.
        snake.pop();
    }
}

/**
 * Check if the snake has hit one of the walls.
 */
function hitWall(head) {
    return (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= tileCount ||
        head.y >= tileCount
    );
}

/**
 * Check if the snake has hit its own body.
 */
function hitSnakeBody(head, body) {
    return body.some(segment => {
        return segment.x === head.x && segment.y === head.y;
    });
}

/**
 * Create food in a random empty position.
 */
function createFood() {
    let validPosition = false;

    while (!validPosition) {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };

        validPosition = !snake.some(segment => {
            return segment.x === food.x && segment.y === food.y;
        });
    }
}

/**
 * Stop the game and show the game-over message.
 */
function endGame() {
    gameRunning = false;
    cancelAnimationFrame(animationId);

    messageTitle.textContent = "Game Over";
    messageText.textContent = `Your final score is ${score}. Try again!`;

    gameMessage.classList.remove("is-hidden");
    restartButton.classList.remove("hidden");
}

/**
 * Draw the complete game scene.
 */
function drawGame() {
    drawBoard();
    drawFood();
    drawSnake();
}

/**
 * Draw the board background and grid.
 */
function drawBoard() {
    const backgroundGradient = context.createLinearGradient(
        0,
        0,
        canvas.width,
        canvas.height
    );

    backgroundGradient.addColorStop(0, "#0e2018");
    backgroundGradient.addColorStop(1, "#07100c");

    context.fillStyle = backgroundGradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.strokeStyle = "rgba(255, 255, 255, 0.035)";
    context.lineWidth = 1;

    for (let i = 0; i <= tileCount; i++) {
        const position = i * tileSize;

        context.beginPath();
        context.moveTo(position, 0);
        context.lineTo(position, canvas.height);
        context.stroke();

        context.beginPath();
        context.moveTo(0, position);
        context.lineTo(canvas.width, position);
        context.stroke();
    }
}

/**
 * Draw every snake segment.
 */
function drawSnake() {
    snake.forEach((segment, index) => {
        const padding = index === 0 ? 2 : 3;

        const x = segment.x * tileSize + padding;
        const y = segment.y * tileSize + padding;
        const size = tileSize - padding * 2;

        const gradient = context.createLinearGradient(
            x,
            y,
            x + size,
            y + size
        );

        if (index === 0) {
            gradient.addColorStop(0, "#8affb6");
            gradient.addColorStop(1, "#32d875");
        } else {
            gradient.addColorStop(0, "#56e991");
            gradient.addColorStop(1, "#20ad60");
        }

        context.save();

        context.shadowColor = "rgba(46, 224, 118, 0.4)";
        context.shadowBlur = index === 0 ? 14 : 7;

        context.fillStyle = gradient;
        drawRoundedRectangle(x, y, size, size, 7);
        context.fill();

        context.restore();

        // Add small eyes to the snake's head.
        if (index === 0) {
            drawSnakeEyes(x, y, size);
        }
    });
}

/**
 * Draw the eyes based on the direction the snake is moving.
 */
function drawSnakeEyes(x, y, size) {
    let eyeOne = {};
    let eyeTwo = {};

    if (direction.x === 1) {
        eyeOne = { x: x + size * 0.72, y: y + size * 0.28 };
        eyeTwo = { x: x + size * 0.72, y: y + size * 0.72 };
    } else if (direction.x === -1) {
        eyeOne = { x: x + size * 0.28, y: y + size * 0.28 };
        eyeTwo = { x: x + size * 0.28, y: y + size * 0.72 };
    } else if (direction.y === -1) {
        eyeOne = { x: x + size * 0.28, y: y + size * 0.28 };
        eyeTwo = { x: x + size * 0.72, y: y + size * 0.28 };
    } else {
        eyeOne = { x: x + size * 0.28, y: y + size * 0.72 };
        eyeTwo = { x: x + size * 0.72, y: y + size * 0.72 };
    }

    context.fillStyle = "#092014";

    [eyeOne, eyeTwo].forEach(eye => {
        context.beginPath();
        context.arc(eye.x, eye.y, 2.4, 0, Math.PI * 2);
        context.fill();
    });
}

/**
 * Draw the food as a small apple.
 */
function drawFood() {
    const centerX = food.x * tileSize + tileSize / 2;
    const centerY = food.y * tileSize + tileSize / 2 + 1;

    context.save();

    context.shadowColor = "rgba(255, 74, 74, 0.65)";
    context.shadowBlur = 16;

    // Apple body.
    const appleGradient = context.createRadialGradient(
        centerX - 4,
        centerY - 5,
        2,
        centerX,
        centerY,
        tileSize / 2
    );

    appleGradient.addColorStop(0, "#ff8b8b");
    appleGradient.addColorStop(1, "#ef3340");

    context.fillStyle = appleGradient;
    context.beginPath();
    context.arc(
        centerX,
        centerY,
        tileSize * 0.32,
        0,
        Math.PI * 2
    );
    context.fill();

    context.restore();

    // Apple stem.
    context.strokeStyle = "#70452c";
    context.lineWidth = 2;

    context.beginPath();
    context.moveTo(centerX, centerY - 7);
    context.lineTo(centerX + 1, centerY - 12);
    context.stroke();

    // Apple leaf.
    context.fillStyle = "#6bea87";
    context.beginPath();
    context.ellipse(
        centerX + 5,
        centerY - 10,
        5,
        2.5,
        -0.5,
        0,
        Math.PI * 2
    );
    context.fill();
}

/**
 * Create rounded rectangles for the snake segments.
 */
function drawRoundedRectangle(x, y, width, height, radius) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
}

/**
 * Listen for keyboard arrow controls.
 */
document.addEventListener("keydown", event => {
    const key = event.key;

    if (
        key === "ArrowUp" ||
        key === "ArrowDown" ||
        key === "ArrowLeft" ||
        key === "ArrowRight"
    ) {
        event.preventDefault();
    }

    if (!gameRunning) {
        return;
    }

    if (key === "ArrowUp" && direction.y !== 1) {
        nextDirection = { x: 0, y: -1 };
    }

    if (key === "ArrowDown" && direction.y !== -1) {
        nextDirection = { x: 0, y: 1 };
    }

    if (key === "ArrowLeft" && direction.x !== 1) {
        nextDirection = { x: -1, y: 0 };
    }

    if (key === "ArrowRight" && direction.x !== -1) {
        nextDirection = { x: 1, y: 0 };
    }
});

// Button events.
startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);

// Draw the initial board when the page loads.
resetGame();