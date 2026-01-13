<!DOCTYPE html>
<html lang="fr">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Doodle Jump - Style Angry Birds</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Arial', sans-serif;
      background: #aee5a4;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
    }

    .game-container {
      border: 4px solid #716A44;
      background: #BDB175;
      border-radius: 30px;
      padding: 40px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      max-width: 550px;
    }

    h1 {
      font-size: 3rem;
      text-align: center;
      background: linear-gradient(to right, #FF6B6B, #FF85A1);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 10px;
    }

    .subtitle {
      text-align: center;
      color: #666;
      margin-bottom: 20px;
      font-size: 1.1rem;
    }

    .score-board {
      display: flex;
      justify-content: space-between;
      margin-bottom: 20px;
    }

    .score-box {
      padding: 12px 24px;
      border-radius: 25px;
      color: white;
      font-weight: bold;
      font-size: 1.2rem;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    }

    .current-score {
      background: #aee5a4;
    }

    .high-score {
      background: #aee5a4;
    }

    #gameCanvas {
      border: 4px solid #716A44;
      border-radius: 15px;
      background: #87CEEB;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
      display: block;
    }

    .game-over-screen {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      display: none;
      justify-content: center;
      align-items: center;
      border-radius: 15px;
    }

    .game-over-screen.show {
      display: flex;
    }

    .game-over-content {
      background: #BDB175;
      padding: 40px;
      border-radius: 20px;
      text-align: center;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
    }

    .game-over-content h2 {
      color: #aee5a4;
      font-size: 2.5rem;
      margin-bottom: 20px;
    }

    .game-over-content .final-score {
      font-size: 1.5rem;
      margin: 10px 0;
    }

    .restart-btn {
      background: #aee5a4;
      color: white;
      border: none;
      padding: 15px 40px;
      font-size: 1.3rem;
      border-radius: 25px;
      cursor: pointer;
      font-weight: bold;
      margin-top: 20px;
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .restart-btn:hover {
      transform: scale(1.05);
      box-shadow: 0 7px 20px rgba(0, 0, 0, 0.3);
    }

    .restart-btn:active {
      transform: scale(0.98);
    }

    .canvas-wrapper {
      position: relative;
    }
  </style>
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

  <script>
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('score');
    const highScoreEl = document.getElementById('highScore');
    const gameOverScreen = document.getElementById('gameOverScreen');

    // Charger l'image de la balle
    const ballImage = new Image();
    ballImage.src = '../assets/images/icons/games-icons/doodlejump.png';
    let imageLoaded = false;
    ballImage.onload = () => {
      imageLoaded = true;
    };

    let game = {
      player: {
        x: 200,
        y: 400,
        width: 60,
        height: 60,
        velocityY: 0,
        velocityX: 0,
        direction: 'right'
      },
      platforms: [],
      cameraY: 0,
      keys: {},
      gravity: 0.4,
      jumpPower: -12,
      moveSpeed: 5,
      score: 0,
      highScore: 0,
      gameOver: false,
      animationId: null
    };

    // Initialiser les plateformes
    function initPlatforms() {
      game.platforms = [];
      for (let i = 0; i < 8; i++) {
        game.platforms.push({
          x: Math.random() * (canvas.width - 80),
          y: i * 80 + 100,
          width: 80,
          height: 15,
          type: Math.random() > 0.8 ? 'moving' : 'static',
          direction: Math.random() > 0.5 ? 1 : -1
        });
      }
    }

    // Dessiner le fond avec nuages
    function drawBackground() {
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#87CEEB');
      gradient.addColorStop(1, '#E0F6FF');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Dessiner le personnage (style Angry Birds)
    function drawPlayer() {
      const p = game.player;
      const drawY = p.y - game.cameraY;

      if (imageLoaded) {
        ctx.save();
        if (p.direction === 'left') {
          ctx.translate(p.x + p.width / 2, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(ballImage, -p.width / 2, drawY, p.width, p.height);
        } else {
          ctx.drawImage(ballImage, p.x, drawY, p.width, p.height);
        }
        ctx.restore();
      } else {
        // Dessiner une balle simple en attendant le chargement
        ctx.save();
        ctx.translate(p.x + p.width / 2, drawY + p.height / 2);

        // Balle principale avec dégradé radial
        const gradient = ctx.createRadialGradient(-10, -10, 5, 0, 0, p.width / 2);
        gradient.addColorStop(0, '#FF9999');
        gradient.addColorStop(0.4, '#FF6B6B');
        gradient.addColorStop(1, '#CC4444');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, p.width / 2, 0, Math.PI * 2);
        ctx.fill();

        // Contour épais
        ctx.strokeStyle = '#AA3333';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Reflet lumineux pour effet 3D brillant
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(-12, -12, 10, 0, Math.PI * 2);
        ctx.fill();

        // Petit reflet secondaire
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(8, 8, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    // Dessiner les plateformes (style cartoon coloré)
    function drawPlatforms() {
      game.platforms.forEach(platform => {
        const drawY = platform.y - game.cameraY;

        // Plateforme principale
        const gradient = ctx.createLinearGradient(platform.x, drawY, platform.x, drawY + platform.height);

        if (platform.type === 'moving') {
          gradient.addColorStop(0, '#4ECDC4');
          gradient.addColorStop(1, '#44A8A0');
        } else {
          gradient.addColorStop(0, '#95E1D3');
          gradient.addColorStop(1, '#7BC9BA');
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(platform.x, drawY, platform.width, platform.height);

        // Bordure
        ctx.strokeStyle = platform.type === 'moving' ? '#3AAFA9' : '#6BB7AA';
        ctx.lineWidth = 2;
        ctx.strokeRect(platform.x, drawY, platform.width, platform.height);

        // Décoration
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(platform.x + 5, drawY + 3, platform.width - 10, 4);
      });
    }

    // Mettre à jour le jeu
    function updateGame() {
      const p = game.player;

      // Mouvement horizontal
      if (game.keys['ArrowLeft'] || game.keys['a'] || game.keys['A']) {
        p.velocityX = -game.moveSpeed;
      } else if (game.keys['ArrowRight'] || game.keys['d'] || game.keys['D']) {
        p.velocityX = game.moveSpeed;
      } else {
        p.velocityX *= 0.8;
      }

      p.x += p.velocityX;

      // Téléportation sur les côtés
      if (p.x > canvas.width) p.x = 0;
      if (p.x < -p.width) p.x = canvas.width;

      // Gravité
      p.velocityY += game.gravity;
      p.y += p.velocityY;

      // Collision avec plateformes (seulement en descendant)
      if (p.velocityY > 0) {
        game.platforms.forEach(platform => {
          if (p.x + p.width > platform.x &&
            p.x < platform.x + platform.width &&
            p.y + p.height > platform.y &&
            p.y + p.height < platform.y + platform.height + 10 &&
            p.velocityY > 0) {
            p.velocityY = game.jumpPower;
          }
        });
      }

      // Déplacer la caméra
      if (p.y < canvas.height / 2 + game.cameraY) {
        const diff = canvas.height / 2 + game.cameraY - p.y;
        game.cameraY -= diff;

        const currentScore = Math.floor(-game.cameraY / 10);
        if (currentScore > game.score) {
          game.score = currentScore;
          scoreEl.textContent = game.score;
        }
      }

      // Déplacer plateformes mobiles
      game.platforms.forEach(platform => {
        if (platform.type === 'moving') {
          platform.x += platform.direction * 2;
          if (platform.x < 0 || platform.x > canvas.width - platform.width) {
            platform.direction *= -1;
          }
        }
      });

      // Générer nouvelles plateformes
      const lowestPlatform = Math.min(...game.platforms.map(p => p.y));
      if (lowestPlatform > game.cameraY - 100) {
        game.platforms.push({
          x: Math.random() * (canvas.width - 80),
          y: lowestPlatform - 80,
          width: 80,
          height: 15,
          type: Math.random() > 0.7 ? 'moving' : 'static',
          direction: Math.random() > 0.5 ? 1 : -1
        });
      }

      // Supprimer plateformes hors écran
      game.platforms = game.platforms.filter(p => p.y < game.cameraY + canvas.height + 100);

      // Game Over
      if (p.y > game.cameraY + canvas.height) {
        game.gameOver = true;
        if (game.score > game.highScore) {
          game.highScore = game.score;
          highScoreEl.textContent = game.highScore;
        }
        gameOverScreen.classList.add('show');
        return false;
      }

      return true;
    }

    // Boucle de jeu
    function gameLoop() {
      if (game.gameOver) return;

      const continueGame = updateGame();
      if (!continueGame) return;

      drawBackground();
      drawPlatforms();
      drawPlayer();

      game.animationId = requestAnimationFrame(gameLoop);
    }

    // Redémarrer le jeu
    function restartGame() {
      game.player = {
        x: 200,
        y: 400,
        width: 60,
        height: 60,
        velocityY: 0,
        velocityX: 0
      };
      game.cameraY = 0;
      game.score = 0;
      game.gameOver = false;
      scoreEl.textContent = 0;
      gameOverScreen.classList.remove('show');
      initPlatforms();
      gameLoop();
    }

    // Gestion des touches
    window.addEventListener('keydown', (e) => {
      game.keys[e.key] = true;
      if (e.key === ' ') e.preventDefault();

      if (e.key === 'ArrowLeft') game.player.direction = 'left';
      if (e.key === 'ArrowRight') game.player.direction = 'right';
    });

    window.addEventListener('keyup', (e) => {
      game.keys[e.key] = false;
    });

    // Démarrer le jeu
    initPlatforms();
    gameLoop();
  </script>
</body>

</html>