
// TIME OFFSET GAME
// PHASE 20 - FINAL GAME POLISH
// ALL 20 PHASES COMPLETED
// EXACTLY TWO LEVELS

// ======================================
// SOUND SYSTEM
// ======================================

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

function recordSound() {
    playSound(700, 0.15);
    setTimeout(() => playSound(900, 0.15), 150);
    setTimeout(() => playSound(1100, 0.25), 300);
}


// ======================================
// SOUND TOGGLE
// ======================================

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


// ======================================
// GAME ELEMENTS
// ======================================

const startBtn = document.getElementById("startBtn");
const game = document.getElementById("game");

let currentLevel = 1;
let score = 0;

let timer = null;
let countdownTimer = null;

let timeLeft = 0;
let targetTime = 0;

let gameRunning = false;
let gamePaused = false;
let gameSessionActive = false;


// ======================================
// EXACTLY TWO LEVELS
// ======================================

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


// ======================================
// LEVEL-WISE BEST SCORES
// ======================================

let levelBestScores = {
    1: Number(localStorage.getItem("timeOffsetLevel1BestScore")) || 0,
    2: Number(localStorage.getItem("timeOffsetLevel2BestScore")) || 0
};

let bestScore =
    Number(localStorage.getItem("timeOffsetBestScore")) || 0;

let newRecordAchieved = false;

function getCurrentLevelBestScore() {
    return levelBestScores[currentLevel];
}

function updateBestScore() {
    newRecordAchieved = false;

    if (score > levelBestScores[currentLevel]) {
        levelBestScores[currentLevel] = score;
        newRecordAchieved = true;

        localStorage.setItem(
            `timeOffsetLevel${currentLevel}BestScore`,
            levelBestScores[currentLevel]
        );

        recordSound();
    }

    if (score > bestScore) {
        bestScore = score;

        localStorage.setItem(
            "timeOffsetBestScore",
            bestScore
        );
    }
}


// ======================================
// COMBO SYSTEM
// ======================================

const totalRounds = 3;

let roundNumber = 1;
let combo = 0;
let lastRoundPoints = 10;


// ======================================
// STATISTICS SYSTEM
// ======================================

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


// ======================================
// ACHIEVEMENT SYSTEM
// ======================================

const achievementList = {
    firstWin: {
        name: "First Win",
        description: "Complete your first round",
        icon: "🏆"
    },

    comboMaster: {
        name: "Combo Master",
        description: "Complete 3 consecutive rounds",
        icon: "🔥"
    },

    levelOneChampion: {
        name: "Level 1 Champion",
        description: "Complete Level 1",
        icon: "🥇"
    },

    timeOffsetMaster: {
        name: "Time Offset Master",
        description: "Complete both levels",
        icon: "👑"
    }
};

function loadAchievements() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("timeOffsetAchievements")
        );

        return saved && typeof saved === "object" ? saved : {};

    } catch (error) {
        return {};
    }
}

let achievements = loadAchievements();

function unlockAchievement(id) {
    if (!achievementList[id] || achievements[id]) return;

    achievements[id] = true;

    localStorage.setItem(
        "timeOffsetAchievements",
        JSON.stringify(achievements)
    );

    console.log(
        "Achievement unlocked:",
        achievementList[id].name
    );
}

function showAchievements() {
    return `
        <div class="statistics-panel">
            <h3>🏅 ACHIEVEMENTS</h3>

            ${Object.entries(achievementList).map(([id, item]) => `
                <p>
                    ${item.icon}
                    <strong>${item.name}</strong>
                    ${achievements[id] ? " - UNLOCKED ✓" : " - LOCKED"}
                </p>
            `).join("")}
        </div>
    `;
}


// ======================================
// LEVEL BEST SCORES
// ======================================

function showLevelBestScores() {
    return `
        <div class="statistics-panel">
            <h3>🏆 LEVEL BEST SCORES</h3>

            <p>Level 1 Best:
                <strong>${levelBestScores[1]}</strong>
            </p>

            <p>Level 2 Best:
                <strong>${levelBestScores[2]}</strong>
            </p>

            <p>Overall Best:
                <strong>${bestScore}</strong>
            </p>
        </div>
    `;
}


// ======================================
// PHASE 20 - HOW TO PLAY
// ======================================

function showHowToPlay() {
    clearInterval(timer);
    clearInterval(countdownTimer);
    clearTimeout(countdownTimer);

    gameRunning = false;
    gamePaused = false;

    game.innerHTML = `
        <div class="screen-animation">

            <h2>📖 HOW TO PLAY</h2>

            <h3>WELCOME TO TIME OFFSET!</h3>

            <p>
                Your goal is to press the button
                at exactly the correct countdown time.
            </p>

            <div class="statistics-panel">
                <h3>🎮 GAME RULES</h3>

                <p>1. Watch the countdown carefully.</p>
                <p>2. Wait until the target time appears.</p>
                <p>3. Press NOW at the correct moment.</p>
                <p>4. Complete all 3 rounds in each level.</p>
                <p>5. Earn points and build your combo.</p>
            </div>

            <div class="statistics-panel">
                <h3>⭐ SCORING SYSTEM</h3>

                <p>First successful round: 10 points</p>
                <p>Second consecutive round: 15 points</p>
                <p>Third consecutive round: 20 points</p>
                <p>Incorrect timing: Attempt ends.</p>
            </div>

            <div class="statistics-panel">
                <h3>⌨️ KEYBOARD CONTROLS</h3>

                <p>SPACE / ENTER - Press Now</p>
                <p>P - Pause / Resume</p>
                <p>ESC - Pause</p>
                <p>R - Restart Game</p>
                <p>T - Retry Level</p>
                <p>M - Sound ON / OFF</p>
                <p>N - Next Level</p>
            </div>

            <div class="statistics-panel">
                <h3>🏁 TWO LEVELS</h3>

                <p>Level 1 - Beginner: 3 seconds target</p>
                <p>Level 2 - Challenge: 2 seconds target</p>
            </div>

            <button id="backBtn">BACK TO MENU</button>

            <button id="soundBtn">SOUND ON</button>

        </div>
    `;

    document.getElementById("backBtn")
        .addEventListener("click", showWelcomeScreen);

    attachSoundToggle();
}


// ======================================
// PHASE 20 - WELCOME SCREEN
// ======================================

function showWelcomeScreen() {
    clearInterval(timer);
    clearInterval(countdownTimer);
    clearTimeout(countdownTimer);

    gameRunning = false;
    gamePaused = false;

    game.innerHTML = `
        <div class="screen-animation">

            <h1>⏱️ TIME OFFSET</h1>

            <h2>MASTER YOUR TIMING!</h2>

            <p>
                Test your timing skills.
                Complete challenges and earn achievements.
            </p>

            <div class="statistics-panel">
                <h3>GAME FEATURES</h3>

                <p>🎯 Two challenging levels</p>
                <p>🔥 Combo scoring system</p>
                <p>🏆 Achievements and records</p>
                <p>📊 Game statistics</p>
                <p>🎵 Sound effects</p>
            </div>

            ${showLevelBestScores()}

            <button id="howToBtn">HOW TO PLAY</button>

            <button id="menuPlayBtn">PLAY GAME</button>

            <button id="soundBtn">SOUND ON</button>

        </div>
    `;

    document.getElementById("howToBtn")
        .addEventListener("click", showHowToPlay);

    document.getElementById("menuPlayBtn")
        .addEventListener("click", showLevelIntro);

    attachSoundToggle();
}


// ======================================
// LEVEL INTRO
// ======================================

function showLevelIntro() {
    clearInterval(timer);
    clearInterval(countdownTimer);
    clearTimeout(countdownTimer);

    gameRunning = false;
    gamePaused = false;

    roundNumber = 1;
    combo = 0;

    game.innerHTML = `
        <div class="screen-animation">

            <h2>TIME OFFSET</h2>

            <h3>${levels[currentLevel].title}</h3>

            <p>Welcome to the Time Offset challenge!</p>

            <p>
                Observe the countdown and press the button
                when the target time appears.
            </p>

            <p>
                Target time:
                <strong>${levels[currentLevel].delay}</strong> seconds
            </p>

            <h3>
                Level ${currentLevel} Best:
                ${getCurrentLevelBestScore()}
            </h3>

            ${showLevelBestScores()}

            ${showStatistics()}

            ${showAchievements()}

            <button id="soundBtn">SOUND ON</button>

            <button id="playBtn">PLAY</button>

            <button id="menuBtn">MAIN MENU</button>

        </div>
    `;

    attachSoundToggle();

    document.getElementById("playBtn")
        .addEventListener("click", startCountdown);

    document.getElementById("menuBtn")
        .addEventListener("click", showWelcomeScreen);
}


// ======================================
// ENHANCED COUNTDOWN
// ======================================

function startCountdown() {
    clearInterval(countdownTimer);
    clearTimeout(countdownTimer);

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

        display.classList.remove("pulse");
        void display.offsetWidth;
        display.classList.add("pulse");

        if (count > 0) {
            display.textContent = count;
            countdownSound();

        } else {
            clearInterval(countdownTimer);

            display.textContent = "GO!";
            playSound(1000, 0.3);

            countdownTimer = setTimeout(function () {
                startGame();
            }, 600);
        }

    }, 1000);
}


// ======================================
// PROGRESS BAR
// ======================================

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


// ======================================
// START GAME
// ======================================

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
                Round:
                <strong id="roundDisplay">
                    ${roundNumber} / ${totalRounds}
                </strong>
            </p>

            <p>
                Press when the countdown reaches
                <strong>${targetTime}</strong>.
            </p>

            <h1 id="timerDisplay" class="timer-glow">
                ${timeLeft}
            </h1>

            <div class="progress-container">
                <div id="progressBar" class="progress-bar"></div>
            </div>

            <p id="message">Watch carefully!</p>

            <p>
                Combo:
                <strong id="comboDisplay">${combo}</strong>
            </p>

            <button id="actionBtn">PRESS NOW</button>

            <button id="pauseBtn">PAUSE</button>

            <button id="soundBtn">SOUND ON</button>

            <p>
                Score:
                <span id="scoreDisplay">${score}</span>
            </p>

            <p>
                Level ${currentLevel} Best:
                <span id="bestScoreDisplay">
                    ${getCurrentLevelBestScore()}
                </span>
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


// ======================================
// GAME TIMER
// ======================================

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


// ======================================
// PAUSE & RESUME
// ======================================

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


// ======================================
// CHECK ANSWER
// ======================================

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


// ======================================
// ROUND SUCCESS & COMBO
// ======================================

function handleRoundSuccess() {
    combo++;

    lastRoundPoints = 10 + (combo - 1) * 5;

    score += lastRoundPoints;

    successSound();

    unlockAchievement("firstWin");

    if (combo >= 3) {
        unlockAchievement("comboMaster");
    }

    if (roundNumber === totalRounds) {
        finishGame(true);
        return;
    }

    roundNumber++;

    timeLeft = levels[currentLevel].duration;
    targetTime = levels[currentLevel].delay;

    const roundDisplay = document.getElementById("roundDisplay");
    const timerDisplay = document.getElementById("timerDisplay");
    const scoreDisplay = document.getElementById("scoreDisplay");
    const comboDisplay = document.getElementById("comboDisplay");
    const message = document.getElementById("message");

    if (roundDisplay) {
        roundDisplay.textContent =
            `${roundNumber} / ${totalRounds}`;
    }

    if (timerDisplay) {
        timerDisplay.textContent = timeLeft;
    }

    if (scoreDisplay) {
        scoreDisplay.textContent = score;
    }

    if (comboDisplay) {
        comboDisplay.textContent = combo;
    }

    if (message) {
        message.textContent = "Excellent! Next round!";
        message.classList.remove("highlight");
    }

    updateProgressBar();
    startGameTimer();
}


// ======================================
// RECORD CELEBRATION
// ======================================

function showRecordCelebration() {
    if (!newRecordAchieved) return "";

    return `
        <div class="record-celebration">

            <h2 class="new-record">
                🎉 NEW LEVEL ${currentLevel} RECORD!
            </h2>

            <div class="record-badge">
                🏆 RECORD BREAKER
            </div>

            <p class="best-score-highlight">
                LEVEL ${currentLevel} BEST:
                ${getCurrentLevelBestScore()}
            </p>

        </div>
    `;
}


// ======================================
// FINAL COMPLETION DASHBOARD
// ======================================

function showCompletionSummary() {
    const unlockedCount = Object.keys(achievements)
        .filter(id => achievements[id] === true).length;

    const totalAchievements =
        Object.keys(achievementList).length;

    return `
        <div class="statistics-panel">

            <h2>🏆 FINAL GAME SUMMARY</h2>

            <h3>🎯 TOTAL SCORE</h3>

            <h1 class="score-animation">${score}</h1>

            <h3>📊 LEVEL-WISE BEST SCORES</h3>

            <p>Level 1:
                <strong>${levelBestScores[1]}</strong>
            </p>

            <p>Level 2:
                <strong>${levelBestScores[2]}</strong>
            </p>

            <p>Overall Best:
                <strong>${bestScore}</strong>
            </p>

            <h3>📈 YOUR PERFORMANCE</h3>

            <p>Games Played:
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

            <h3>🏅 ACHIEVEMENTS</h3>

            <p>
                Unlocked:
                <strong>${unlockedCount} / ${totalAchievements}</strong>
            </p>

            <p>Congratulations! You completed both levels!</p>

        </div>
    `;
}


// ======================================
// FINISH GAME
// ======================================

function finishGame(won) {
    if (!gameRunning) return;

    gameRunning = false;
    gamePaused = false;

    clearInterval(timer);

    statistics.totalAttempts++;

    if (won) {
        statistics.levelsCompleted++;
    }

    saveStatistics();

    updateBestScore();

    if (won && currentLevel === 1) {
        unlockAchievement("levelOneChampion");
    }

    if (won && currentLevel === 2) {
        unlockAchievement("timeOffsetMaster");
    }

    if (won) {
        game.innerHTML = `
            <div class="screen-animation">

                <h2 class="success-text">
                    LEVEL COMPLETED!
                </h2>

                ${showRecordCelebration()}

                <h1 class="score-animation">
                    +${lastRoundPoints}
                </h1>

                <p>Excellent timing!</p>

                <p>Total Score: ${score}</p>

                <p>
                    Level ${currentLevel} Best Score:
                    <strong>${getCurrentLevelBestScore()}</strong>
                </p>

                ${showLevelBestScores()}

                ${showStatistics()}

                ${showAchievements()}

                <button id="soundBtn">SOUND ON</button>

                ${
                    currentLevel === 1
                    ? `<button id="nextBtn">NEXT LEVEL</button>`
                    : `
                        <h2>🎉 YOU COMPLETED THE GAME!</h2>

                        ${showCompletionSummary()}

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

                    roundNumber = 1;
                    combo = 0;

                    showLevelIntro();
                });

        } else {
            document.getElementById("restartBtn")
                .addEventListener("click", restartGame);
        }

    } else {
        combo = 0;

        game.innerHTML = `
            <div class="screen-animation">

                <h2 class="error-text">TRY AGAIN!</h2>

                ${showRecordCelebration()}

                <p>You missed the correct time.</p>

                <p>Round: ${roundNumber} / ${totalRounds}</p>

                <p>Total Score: ${score}</p>

                <p>
                    Level ${currentLevel} Best Score:
                    <strong>${getCurrentLevelBestScore()}</strong>
                </p>

                ${showLevelBestScores()}

                ${showStatistics()}

                ${showAchievements()}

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


// ======================================
// RETRY LEVEL
// ======================================

function retryLevel() {
    clearInterval(timer);
    clearInterval(countdownTimer);
    clearTimeout(countdownTimer);

    roundNumber = 1;
    combo = 0;

    startCountdown();
}


// ======================================
// RESTART GAME
// ======================================

function restartGame() {
    clearInterval(timer);
    clearInterval(countdownTimer);
    clearTimeout(countdownTimer);

    currentLevel = 1;
    score = 0;

    roundNumber = 1;
    combo = 0;

    lastRoundPoints = 10;

    gameRunning = false;
    gamePaused = false;

    gameSessionActive = false;

    showWelcomeScreen();
}


// ======================================
// KEYBOARD CONTROLS
// ======================================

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

    if (key === "p" && gameRunning) {
        togglePause();
    }

    // ESCAPE - PAUSE

    if (event.key === "Escape" && gameRunning && !gamePaused) {
        togglePause();
    }

    // R - RESTART

    if (key === "r") {
        if (gameRunning || gamePaused) {
            restartGame();
        } else {
            const restartBtn =
                document.getElementById("restartBtn");

            if (restartBtn) restartBtn.click();
        }
    }

    // T - RETRY

    if (key === "t") {
        const retryBtn = document.getElementById("retryBtn");

        if (retryBtn) retryBtn.click();
    }

    // M - SOUND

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


// ======================================
// INITIALIZE GAME
// ======================================

if (startBtn) {
    startBtn.addEventListener("click", showWelcomeScreen);
} else {
    showWelcomeScreen();
}
