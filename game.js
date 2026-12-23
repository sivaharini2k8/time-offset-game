
const startBtn = document.getElementById("startBtn");
const game = document.getElementById("game");

let currentLevel = 1;
let score = 0;
let timer = null;
let timeLeft = 0;
let targetTime = 0;
let gameRunning = false;

const levels = {
    1: {
        delay: 3,
        duration: 15,
        title: "Level 1 - Beginner"
    },
    2: {
        delay: 2,
        duration: 12,
        title: "Level 2 - Challenge"
    }
};

startBtn.addEventListener("click", showLevelIntro);

function showLevelIntro() {
    clearInterval(timer);
    game.innerHTML = `
        <h2>TIME OFFSET</h2>
        <h3>${levels[currentLevel].title}</h3>

        <p>Welcome to the Time Offset challenge!</p>

        <p>Observe the countdown and press the button
        when the target time appears.</p>

        <p>Level ${currentLevel} has a ${levels[currentLevel].delay}-second
        offset.</p>

        <button id="playBtn">PLAY</button>
    `;

    document.getElementById("playBtn")
        .addEventListener("click", startGame);
}

function startGame() {
    clearInterval(timer);

    const level = levels[currentLevel];

    timeLeft = level.duration;
    targetTime = level.delay;
    gameRunning = true;

    game.innerHTML = `
        <h2>${level.title}</h2>

        <h3>Time Offset Challenge</h3>

        <p>Press the button when the countdown reaches
        <strong>${targetTime}</strong>.</p>

        <h1 id="timerDisplay">${timeLeft}</h1>

        <p id="message">Get Ready!</p>

        <button id="actionBtn">PRESS NOW</button>

        <p>Score: <span id="scoreDisplay">${score}</span></p>
    `;

    document.getElementById("actionBtn")
        .addEventListener("click", checkAnswer);

    timer = setInterval(function () {
        if (!gameRunning) return;

        timeLeft--;

        document.getElementById("timerDisplay").textContent =
            timeLeft;

        if (timeLeft === targetTime) {
            document.getElementById("message").textContent =
                "NOW! PRESS THE BUTTON!";
        }

        if (timeLeft <= 0) {
            finishGame(false);
        }
    }, 1000);
}

function checkAnswer() {
    if (!gameRunning) return;

    if (timeLeft === targetTime) {
        score += 10;
        finishGame(true);
    } else {
        finishGame(false);
    }
}

function finishGame(won) {
    gameRunning = false;
    clearInterval(timer);

    if (won) {
        game.innerHTML = `
            <h2>LEVEL COMPLETED!</h2>

            <h1>+10 Points</h1>

            <p>Great! You understood the time offset.</p>

            <p>Total Score: ${score}</p>

            ${
                currentLevel === 1
                ? `<button id="nextBtn">NEXT LEVEL</button>`
                : `<h2>YOU COMPLETED THE GAME!</h2>
                   <button id="restartBtn">PLAY AGAIN</button>`
            }
        `;

        if (currentLevel === 1) {
            document.getElementById("nextBtn")
                .addEventListener("click", function () {
                    currentLevel = 2;
                    showLevelIntro();
                });
        } else {
            document.getElementById("restartBtn")
                .addEventListener("click", restartGame);
        }

    } else {
        game.innerHTML = `
            <h2>TRY AGAIN!</h2>

            <p>You missed the correct time.</p>

            <p>Total Score: ${score}</p>

            <button id="retryBtn">RETRY LEVEL</button>
            <button id="restartBtn">RESTART GAME</button>
        `;

        document.getElementById("retryBtn")
            .addEventListener("click", startGame);

        document.getElementById("restartBtn")
            .addEventListener("click", restartGame);
    }
}

function restartGame() {
    currentLevel = 1;
    score = 0;
    showLevelIntro();
}
