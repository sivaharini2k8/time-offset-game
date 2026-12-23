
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
    gameRunning = false;

    game.innerHTML = `
        <div class="screen-animation">
            <h2>TIME OFFSET</h2>
            <h3>${levels[currentLevel].title}</h3>

            <p>Welcome to the Time Offset challenge!</p>

            <p>Observe the countdown and press the button
            when the target time appears.</p>

            <p>Target time: <strong>${levels[currentLevel].delay}</strong> seconds</p>

            <button id="playBtn">PLAY</button>
        </div>
    `;

    document.getElementById("playBtn")
        .addEventListener("click", startCountdown);
}

function startCountdown() {
    let count = 3;

    game.innerHTML = `
        <h2>GET READY!</h2>
        <h1 id="readyCount" class="pulse">${count}</h1>
        <p>Prepare for the challenge...</p>
    `;

    const countdown = setInterval(function () {
        count--;

        const display = document.getElementById("readyCount");

        if (!display) {
            clearInterval(countdown);
            return;
        }

        if (count > 0) {
            display.textContent = count;
            display.classList.remove("pulse");
            void display.offsetWidth;
            display.classList.add("pulse");
        } else {
            clearInterval(countdown);
            startGame();
        }
    }, 1000);
}

function startGame() {
    clearInterval(timer);

    const level = levels[currentLevel];

    timeLeft = level.duration;
    targetTime = level.delay;
    gameRunning = true;

    game.innerHTML = `
        <div class="screen-animation">
            <h2>${level.title}</h2>

            <h3>TIME OFFSET CHALLENGE</h3>

            <p>Press when the countdown reaches
            <strong>${targetTime}</strong>.</p>

            <h1 id="timerDisplay" class="timer-glow">${timeLeft}</h1>

            <p id="message">Watch carefully!</p>

            <button id="actionBtn">PRESS NOW</button>

            <p>Score: <span id="scoreDisplay">${score}</span></p>
        </div>
    `;

    document.getElementById("actionBtn")
        .addEventListener("click", checkAnswer);

    timer = setInterval(function () {
        if (!gameRunning) return;

        timeLeft--;

        const display = document.getElementById("timerDisplay");

        if (display) {
            display.textContent = timeLeft;
            display.classList.remove("pulse");
            void display.offsetWidth;
            display.classList.add("pulse");
        }

        if (timeLeft === targetTime) {
            document.getElementById("message").textContent =
                "NOW! PRESS THE BUTTON!";
            document.getElementById("message").classList.add("highlight");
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
            <div class="screen-animation">
                <h2 class="success-text">LEVEL COMPLETED!</h2>

                <h1 class="score-animation">+10</h1>

                <p>Excellent timing!</p>

                <p>Total Score: ${score}</p>

                ${
                    currentLevel === 1
                    ? `<button id="nextBtn">NEXT LEVEL</button>`
                    : `<h2>YOU COMPLETED THE GAME!</h2>
                       <button id="restartBtn">PLAY AGAIN</button>`
                }
            </div>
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
            <div class="screen-animation">
                <h2 class="error-text">TRY AGAIN!</h2>

                <p>You missed the correct time.</p>

                <p>Total Score: ${score}</p>

                <button id="retryBtn">RETRY LEVEL</button>
                <button id="restartBtn">RESTART GAME</button>
            </div>
        `;

        document.getElementById("retryBtn")
            .addEventListener("click", startCountdown);

        document.getElementById("restartBtn")
            .addEventListener("click", restartGame);
    }
}

function restartGame() {
    clearInterval(timer);
    currentLevel = 1;
    score = 0;
    showLevelIntro();
}
