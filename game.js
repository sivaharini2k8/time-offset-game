
const startBtn = document.getElementById("startBtn");
const game = document.getElementById("game");

startBtn.addEventListener("click", function () {

    game.innerHTML = `
        <h2>Level 1</h2>

        <p>Welcome to Time Offset!</p>

        <p>Control objects operating at different time delays.</p>

        <button id="playBtn">PLAY</button>
    `;

    document.getElementById("playBtn").addEventListener("click", function () {

        game.innerHTML = `
            <h2>Get Ready!</h2>

            <p>Your first Time Offset challenge is coming soon.</p>

            <button onclick="location.reload()">RESTART</button>
        `;

    });

});
