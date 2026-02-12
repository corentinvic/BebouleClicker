<!DOCTYPE html>
<html lang="fr">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Doodle Jump - Style Angry Birds</title>
  <link rel="stylesheet" href="doodlejump.css">
</head>

<body>
  <div class="game-container">
    <div class="score-board">
      <div class="score-box current-score">Score: <span id="score">0</span></div>
      <div class="score-box high-score">Record: <span id="highScore">0</span></div>
    </div>

    <div class="canvas-wrapper">
      <canvas id="gameCanvas" width="450" height="600"></canvas>

      <div id="gameOverScreen" class="game-over-screen">
        <div class="game-over-content">
          <h2>Game Over!</h2>
          <button class="restart-btn" onclick="restartGame()">Rejouer 🎮</button>
        </div>
      </div>
    </div>
  </div>
  <script src= "doodlejump.js"> 
</body>
</html>