
// PHASE 13 - COMBO SCORE SYSTEM + ALL PREVIOUS FEATURES

// SOUND SYSTEM

const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

const audioContext = new AudioContextClass();
let soundEnabled = true;

function playSound(frequency, duration = 0.15, type = "sine") {
    if (!soundEnabled) return;

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.15, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function clickSound() {
    playSound(500, 0.1);
}

function countdownSound() {
    playSound(700, 0.2);
}

function successSound() {
    playSound(600, 0.15);
    setTimeout(() => playSound(800, 0.2), 150);
    setTimeout(() => playSound(1000, 0.3), 300);
}

function errorSound() {
    playSound(250, 0.3, "triangle");
}


// SOUND ON / OFF

function attachSoundToggle() {
    const soundBtn = document.getElementById("soundBtn");

    if (!soundBtn) return;

    soundBtn.textContent =
        soundEnabled ? "SOUND ON" : "SOUND OFF";

    soundBtn.addEventListener("click", function () {
        soundEnabled = !soundEnabled;

        soundBtn.textContent =
            soundEnabled ? "SOUND ON" : "SOUND OFF";

        if (soundEnabled) clickSound();
    });
}


// GAME ELEMENTS

const startBtn = document.getElementById("startBtn");
const game = document.getElementById("game");

let currentLevel = 1;
let score = 0;

let bestScore =
    Number(localStorage.getItem("timeOffsetBestScore")) || 0;

let timer = null;
let countdownTimer = null;

let timeLeft = 0;
let targetTime = 0;

let gameRunning = false;
let gamePaused = false;
let gameSessionActive = false;


// PHASE 13 - COMBO VARIABLES

const totalRounds = 3;

let roundNumber = 1;
let combo = 0;
let lastRoundPoints = 10;


// ONLY TWO LEVELS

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


// PHASE 9 - STATISTICS SYSTEM

function loadStatistics() {
    const savedStats = localStorage.getItem("timeOffsetStats");

    if (savedStats) {
        try {
            const parsedStats = JSON.parse(savedStats);

            return {
                totalGames: Number(parsedStats.totalGames) || 0,
                levelsCompleted: Number(parsedStats.levelsCompleted) || 0,
                totalAttempts: Number(parsedStats.totalAttempts) || 0
            };
        } catch (error) {
            console.warn("Statistics data could not be loaded.");
        }
    }

    return {
        totalGames: 0,
        levelsCompleted: 0,
        totalAttempts: 0
    };
}

let statistics = loadStatistics();

function saveStatistics() {
    localStorage.setItem(
        "timeOffsetStats",
        JSON.stringify(statistics)
    );
}

function getWinRate() {
    if (statistics.totalAttempts === 0) return 0;

    return Math.round(
        (statistics.levelsCompleted / statistics.totalAttempts) * 100
    );
}

function showStatistics() {
    return `
        <div class="statistics-panel">
            <h3>GAME STATISTICS</h3>

            <p>Total Games Played:
                <strong>${statistics.totalGames}</strong>
            </p>

            <p>Levels Completed:
                <strong>${statistics.levelsCompleted}</strong>
            </p>

            <p>Total Attempts:
                <strong>${statistics.totalAttempts}</strong>
            </p>

            <p>Win Rate:
                <strong>${getWinRate()}%</strong>
            </p>
        </div>
    `;
}


// START BUTTON

startBtn.addEventListener("click", showLevelIntro);


// LEVEL INTRO

function showLevelIntro() {
    clearInterval(timer);
    clearInterval(countdownTimer);

    gameRunning = false;
    gamePaused = false;

    roundNumber = 1;
    combo = 0;

    game.innerHTML = `
        <div class="screen-animation">

            <h2>TIME OFFSET</h2>
            <h3>${levels[currentLevel].title}</h3>

            <p>Welcome to the Time Offset challenge!</p>

            <p>Press the button when the countdown reaches
                <strong>${levels[currentLevel].delay}</strong> seconds.
            </p>

            <p>Complete ${totalRounds} rounds to finish this level!</p>

            <h3>Best Score: ${bestScore}</h3>

            ${showStatistics()}

            <button id="soundBtn">SOUND ON</button>
            <button id="playBtn">PLAY</button>

        </div>
    `;

    attachSoundToggle();

    document.getElementById("playBtn")
        .addEventListener("click", startCountdown);
}


// COUNTDOWN

function startCountdown() {
    clearInterval(countdownTimer);

    if (!gameSessionActive) {
        statistics.totalGames++;
        saveStatistics();
        gameSessionActive = true;
    }

    gameRunning = false;
    gamePaused = false;

    let count = 3;

    game.innerHTML = `
        <div class="screen-animation">

            <h2>GET READY!</h2>
            <h1 id="readyCount" class="pulse">${count}</h1>

            <p>Prepare for the challenge...</p>

            <button id="soundBtn">SOUND ON</button>

        </div>
    `;

    attachSoundToggle();
    countdownSound();

    countdownTimer = setInterval(function () {
        count--;

        const display = document.getElementById("readyCount");

        if (!display) {
            clearInterval(countdownTimer);
            return;
        }

        if (count > 0) {
            display.textContent = count;
            countdownSound();

            display.classList.remove("pulse");
            void display.offsetWidth;
            display.classList.add("pulse");

        } else {
            clearInterval(countdownTimer);
            startGame();
        }

    }, 1000);
}


// PHASE 12 - UPDATE PROGRESS BAR

function updateProgressBar() {
    const progressBar = document.getElementById("progressBar");

    if (!progressBar) return;

    const totalTime = levels[currentLevel].duration;

    const percentage = Math.max(
        0,
        Math.min(100, (timeLeft / totalTime) * 100)
    );

    progressBar.style.width = percentage + "%";
}


// PHASE 13 - UPDATE COMBO DISPLAY

function updateComboDisplay() {
    const comboDisplay = document.getElementById("comboDisplay");

    if (comboDisplay) {
        comboDisplay.textContent = combo;
    }
}


// START GAME

function startGame() {
    clearInterval(timer);

    const level = levels[currentLevel];

    timeLeft = level.duration;
    targetTime = level.delay;

    gameRunning = true;
    gamePaused = false;

    countdownSound();

    game.innerHTML = `
        <div class="screen-animation">

            <h2>${level.title}</h2>
            <h3>TIME OFFSET CHALLENGE</h3>

            <p>
                Press when the countdown reaches
                <strong>${targetTime}</strong>.
            </p>

            <h3 id="roundDisplay">
                ROUND ${roundNumber} / ${totalRounds}
            </h3>

            <h1 id="timerDisplay" class="timer-glow">
                ${timeLeft}
            </h1>

            <div class="progress-container">
                <div id="progressBar" class="progress-bar"></div>
            </div>

            <h3>
                COMBO:
                <span id="comboDisplay">${combo}</span>
            </h3>

            <p id="message">Watch carefully!</p>

            <button id="actionBtn">PRESS NOW</button>
            <button id="pauseBtn">PAUSE</button>
            <button id="soundBtn">SOUND ON</button>

            <p>
                Score:
                <span id="scoreDisplay">${score}</span>
            </p>

            <p>
                Best Score:
                <span id="bestScoreDisplay">${bestScore}</span>
            </p>

        </div>
    `;

    updateProgressBar();

    document.getElementById("actionBtn")
        .addEventListener("click", checkAnswer);

    document.getElementById("pauseBtn")
        .addEventListener("click", togglePause);

    attachSoundToggle();

    startGameTimer();
}


// GAME TIMER

function startGameTimer() {
    clearInterval(timer);

    timer = setInterval(function () {

        if (!gameRunning || gamePaused) return;

        timeLeft--;

        const display = document.getElementById("timerDisplay");

        if (display) {
            display.textContent = timeLeft;

            display.classList.remove("pulse");
            void display.offsetWidth;
            display.classList.add("pulse");
        }

        updateProgressBar();

        if (timeLeft === targetTime) {
            const message = document.getElementById("message");

            if (message) {
                message.textContent = "NOW! PRESS THE BUTTON!";
                message.classList.add("highlight");
            }
        }

        if (timeLeft <= 0) {
            errorSound();
            finishGame(false);
        }

    }, 1000);
}


// PAUSE & RESUME

function togglePause() {
    if (!gameRunning) return;

    const pauseBtn = document.getElementById("pauseBtn");
    const actionBtn = document.getElementById("actionBtn");
    const message = document.getElementById("message");

    if (!gamePaused) {
        gamePaused = true;

        clearInterval(timer);

        message.textContent = "GAME PAUSED!";
        pauseBtn.textContent = "RESUME";
        actionBtn.disabled = true;

        clickSound();

    } else {
        gamePaused = false;

        message.textContent =
            timeLeft <= targetTime
                ? "NOW! PRESS THE BUTTON!"
                : "Watch carefully!";

        pauseBtn.textContent = "PAUSE";
        actionBtn.disabled = false;

        clickSound();

        startGameTimer();
    }
}


// CHECK ANSWER

function checkAnswer() {
    if (!gameRunning || gamePaused) return;

    clickSound();

    if (timeLeft === targetTime) {
        handleRoundSuccess();
    } else {
        errorSound();
        finishGame(false);
    }
}


// PHASE 13 - COMBO SCORE SYSTEM

function handleRoundSuccess() {
    clearInterval(timer);

    combo++;

    lastRoundPoints = 10 + (combo - 1) * 5;
    score += lastRoundPoints;

    successSound();

    // ALL THREE ROUNDS COMPLETED

    if (roundNumber === totalRounds) {
        finishGame(true);
        return;
    }

    // MOVE TO NEXT ROUND

    roundNumber++;

    timeLeft = levels[currentLevel].duration;

    const timerDisplay = document.getElementById("timerDisplay");
    const roundDisplay = document.getElementById("roundDisplay");
    const scoreDisplay = document.getElementById("scoreDisplay");
    const message = document.getElementById("message");

    if (timerDisplay) {
        timerDisplay.textContent = timeLeft;
    }

    if (roundDisplay) {
        roundDisplay.textContent =
            `ROUND ${roundNumber} / ${totalRounds}`;
    }

    if (scoreDisplay) {
        scoreDisplay.textContent = score;
    }

    if (message) {
        message.textContent =
            `GREAT! +${lastRoundPoints} POINTS! COMBO x${combo}`;
        message.classList.remove("highlight");
    }

    updateComboDisplay();
    updateProgressBar();

    startGameTimer();
}


// UPDATE BEST SCORE

function updateBestScore() {
    if (score > bestScore) {
        bestScore = score;

        localStorage.setItem(
            "timeOffsetBestScore",
            bestScore
        );
    }
}


// FINISH GAME

function finishGame(won) {
    if (!gameRunning) return;

    gameRunning = false;
    gamePaused = false;

    clearInterval(timer);

    statistics.totalAttempts++;

    if (won) {
        statistics.levelsCompleted++;
    } else {
        combo = 0;
    }

    saveStatistics();
    updateBestScore();

    if (won) {

        game.innerHTML = `
            <div class="screen-animation">

                <h2 class="success-text">LEVEL COMPLETED!</h2>

                <h1 class="score-animation">
                    +${lastRoundPoints}
                </h1>

                <h3>COMBO BONUS: ${combo}x</h3>

                <p>Excellent timing!</p>
                <p>Total Score: ${score}</p>
                <p>Best Score: ${bestScore}</p>

                ${showStatistics()}

                <button id="soundBtn">SOUND ON</button>

                ${
                    currentLevel === 1
                        ? `<button id="nextBtn">NEXT LEVEL</button>`
                        : `
                            <h2>YOU COMPLETED THE GAME!</h2>
                            <button id="restartBtn">PLAY AGAIN</button>
                        `
                }

            </div>
        `;

        attachSoundToggle();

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

                <h3>COMBO RESET!</h3>

                <p>Total Score: ${score}</p>
                <p>Best Score: ${bestScore}</p>

                ${showStatistics()}

                <button id="soundBtn">SOUND ON</button>
                <button id="retryBtn">RETRY LEVEL</button>
                <button id="restartBtn">RESTART GAME</button>

            </div>
        `;

        attachSoundToggle();

        document.getElementById("retryBtn")
            .addEventListener("click", retryLevel);

        document.getElementById("restartBtn")
            .addEventListener("click", restartGame);
    }
}


// RETRY LEVEL

function retryLevel() {
    roundNumber = 1;
    combo = 0;
    lastRoundPoints = 10;

    startCountdown();
}


// RESTART GAME

function restartGame() {
    clearInterval(timer);
    clearInterval(countdownTimer);

    currentLevel = 1;
    score = 0;

    roundNumber = 1;
    combo = 0;
    lastRoundPoints = 10;

    gameRunning = false;
    gamePaused = false;
    gameSessionActive = false;

    showLevelIntro();
}


// PHASE 11 - COMPLETE KEYBOARD CONTROLS

document.addEventListener("keydown", function (event) {

    if (event.repeat) return;

    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
    ) return;

    const key = event.key.toLowerCase();

    // SPACE / ENTER - PRESS NOW

    if (event.code === "Space" || event.code === "Enter") {
        if (gameRunning && !gamePaused) {
            event.preventDefault();
            checkAnswer();
        }
    }

    // P - PAUSE / RESUME

    if (key === "p") {
        if (gameRunning) {
            togglePause();
        }
    }

    // ESCAPE - PAUSE

    if (event.key === "Escape") {
        if (gameRunning && !gamePaused) {
            togglePause();
        }
    }

    // R - RESTART GAME

    if (key === "r") {
        if (gameRunning || gamePaused) {
            restartGame();
        } else {
            const restartBtn = document.getElementById("restartBtn");

            if (restartBtn) restartBtn.click();
        }
    }

    // T - RETRY LEVEL

    if (key === "t") {
        const retryBtn = document.getElementById("retryBtn");

        if (retryBtn) retryBtn.click();
    }

    // M - SOUND ON / OFF

    if (key === "m") {
        const soundBtn = document.getElementById("soundBtn");

        if (soundBtn) soundBtn.click();
    }

    // N - NEXT LEVEL

    if (key === "n") {
        const nextBtn = document.getElementById("nextBtn");

        if (nextBtn) nextBtn.click();
    }

});
