<?php
    require_once "../api.php";
    session_start();
    $highscore = getHighScore($_SESSION["user_id"])["angrybird"];
    // var_dump($highscore);
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Angry Bird - Niveaux</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            background: linear-gradient(to bottom, #87CEEB 0%, #E0F6FF 100%);
            font-family: Arial, sans-serif;
        }
        
        #gameContainer {
            position: relative;
        }
        
        canvas {
            border: 3px solid #8B4513;
            background: linear-gradient(to bottom, #87CEEB 0%, #90EE90 80%, #8B4513 100%);
            cursor: crosshair;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        
        #info {
            position: absolute;
            top: 10px;
            left: 10px;
            color: white;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
            font-size: 16px;
        }
        
        #controls {
            position: absolute;
            top: 10px;
            right: 10px;
            display: flex;
            gap: 10px;
        }
        
        button {
            padding: 10px 20px;
            background: #FF6347;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            font-weight: bold;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        }
        
        button:hover {
            background: #FF4500;
        }
        
        #nextBtn {
            background: #32CD32;
        }
        
        #nextBtn:hover {
            background: #228B22;
        }
    </style>
</head>
<body>
    <div id="gameContainer">
        <canvas id="gameCanvas" width="800" height="600"></canvas>
        <div id="info">Cliquez et tirez pour lancer!</div>
        <div id="controls">
            <button id="resetBtn">Réinitialiser</button>
            <button id="nextBtn" style="display:none;">Niveau Suivant</button>
        </div>
    </div>

    <script>
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const resetBtn = document.getElementById('resetBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        // Charger l'image de la boule
        const ballImage = new Image();
        ballImage.src = 'assets/images/beboule.png';
        let imageLoaded = false;
        ballImage.onload = () => {
            imageLoaded = true;
        };
        
        // Position initiale de la boule
        const startX = 100;
        const startY = canvas.height - 100;
        
        // Définition des niveaux
        const levels = [
            {
                name: "Niveau 1 - Débutant",
                launches: 5,
                targets: [
                    { x: 600, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 655, y: canvas.height - 250, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 710, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 }
                ],
                coin: { x: 685, y: 500, radius: 15 }
            },
            {
                name: "Niveau 2 - Facile",
                launches: 6,
                targets: [
                    { x: 500, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 560, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 530, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 650, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 710, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 }
                ],
                coin: { x: 530, y: 470, radius: 15 }
            },
            {
                name: "Niveau 3 - Moyen",
                launches: 7,
                targets: [
                    { x: 450, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 510, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 570, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 480, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 540, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 510, y: canvas.height - 350, width: 60, height: 100, health: 5, maxHealth: 5 }
                ],
                coin: { x: 510, y: 380, radius: 15 }
            },
            {
                name: "Niveau 4 - Difficile",
                launches: 8,
                targets: [
                    { x: 400, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 460, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 520, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 580, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 640, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 430, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 490, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 550, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 610, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 }
                ],
                coin: { x: 520, y: 470, radius: 15 }
            },
            {
                name: "Niveau 5 - Expert",
                launches: 10,
                targets: [
                    { x: 350, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 410, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 470, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 530, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 590, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 650, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 380, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 440, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 500, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 560, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 620, y: canvas.height - 250, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 410, y: canvas.height - 350, width: 60, height: 100, health: 5, maxHealth: 5 },
                    { x: 470, y: canvas.height - 350, width: 60, height: 100, health: 5, maxHealth: 5 },
                    { x: 530, y: canvas.height - 350, width: 60, height: 100, health: 5, maxHealth: 5 },
                    { x: 590, y: canvas.height - 350, width: 60, height: 100, health: 5, maxHealth: 5 }
                ],
                coin: { x: 500, y: 380, radius: 15 }
            },
            {
                name: "Niveau 6 - Maître",
                launches: 12,
                targets: [
                    { x: 320, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 380, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 440, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 500, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 560, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 620, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 680, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 740, y: canvas.height - 150, width: 60, height: 100, health: 3, maxHealth: 3 },
                    { x: 350, y: canvas.height - 230, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 410, y: canvas.height - 230, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 470, y: canvas.height - 230, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 530, y: canvas.height - 230, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 590, y: canvas.height - 230, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 650, y: canvas.height - 230, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 710, y: canvas.height - 230, width: 60, height: 100, health: 4, maxHealth: 4 },
                    { x: 370, y: canvas.height - 310, width: 60, height: 100, health: 5, maxHealth: 5 },
                    { x: 430, y: canvas.height - 310, width: 60, height: 100, health: 5, maxHealth: 5 },
                    { x: 490, y: canvas.height - 310, width: 60, height: 100, health: 5, maxHealth: 5 },
                    { x: 550, y: canvas.height - 310, width: 60, height: 100, health: 5, maxHealth: 5 },
                    { x: 610, y: canvas.height - 310, width: 60, height: 100, health: 5, maxHealth: 5 },
                    { x: 670, y: canvas.height - 310, width: 60, height: 100, health: 5, maxHealth: 5 },
                    { x: 450, y: canvas.height - 390, width: 60, height: 100, health: 6, maxHealth: 6 },
                    { x: 510, y: canvas.height - 390, width: 60, height: 100, health: 6, maxHealth: 6 },
                    { x: 570, y: canvas.height - 390, width: 60, height: 100, health: 6, maxHealth: 6 }
                ],
                coin: { x: 495, y: 340, radius: 15 }
            }
        ];
        
        let currentLevel = 0;
        let ball = {
            x: startX,
            y: startY,
            radius: 20,
            vx: 0,
            vy: 0,
            isDragging: false,
            isFlying: false,
            lastHitTarget: null
        };
        
        let targets = [];
        let coin = {};
        let dragStart = { x: 0, y: 0 };
        let mouse = { x: 0, y: 0 };
        let score = 0;
        let totalScore = 0;
        let launches = 0;
        let gameOver = false;
        let victory = false;
        
        // Constantes physiques
        const GRAVITY = 0.5;
        const BOUNCE_DAMPING = 0.6;
        const FRICTION = 0.99;
        const MAX_DRAG_DISTANCE = 100;
        const MIN_IMPACT_SPEED = 3;

        function saveHighscoreToServer(game, score) {
            fetch('ajax_set_highscore.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ game: game, score: score })
            })
            .then(resp => resp.json())
            .then(data => {
                if (data.success) {
                highscore = score; // mettre à jour côté client
                console.log('Highscore saved');
                } else {
                console.warn('Failed to save highscore:', data.error);
                }
            })
            .catch(err => {
                console.error('Network error saving highscore:', err);
            });
        }

        
        function loadLevel(levelIndex) {
            if (levelIndex >= levels.length) {
                // Tous les niveaux terminés
                return;
            }

            let highscore = <?= (int)$highscore ?>;

            if(levelIndex>highscore){
                saveHighscoreToServer('angrybird', levelIndex);
            }
            
            const level = levels[levelIndex];
            currentLevel = levelIndex;
            
            targets = level.targets.map(t => ({
                ...t,
                destroyed: false,
                color: '#8B4513'
            }));
            
            coin = { ...level.coin, collected: false };
            launches = level.launches;
            score = 0;
            gameOver = false;
            victory = false;
            
            ball.x = startX;
            ball.y = startY;
            ball.vx = 0;
            ball.vy = 0;
            ball.isDragging = false;
            ball.isFlying = false;
            ball.lastHitTarget = null;
            
            nextBtn.style.display = 'none';
        }
        
        // Gestion de la souris - permettre le drag en dehors du canvas
        function getMousePos(e) {
            const rect = canvas.getBoundingClientRect();
            return {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            };
        }
        
        canvas.addEventListener('mousedown', (e) => {
            const pos = getMousePos(e);
            
            if (!ball.isFlying && !gameOver && !victory && launches > 0) {
                const dx = pos.x - ball.x;
                const dy = pos.y - ball.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < ball.radius) {
                    ball.isDragging = true;
                    dragStart.x = pos.x;
                    dragStart.y = pos.y;
                }
            }
        });
        
        // Écouter les événements sur tout le document pour permettre le drag en dehors du canvas
        document.addEventListener('mousemove', (e) => {
            if (ball.isDragging) {
                const pos = getMousePos(e);
                mouse.x = pos.x;
                mouse.y = pos.y;
            }
        });
        
        canvas.addEventListener('mousemove', (e) => {
            if (!ball.isDragging) {
                const pos = getMousePos(e);
                mouse.x = pos.x;
                mouse.y = pos.y;
            }
        });
        
        document.addEventListener('mouseup', () => {
            if (ball.isDragging && !gameOver && !victory) {
                let dx = dragStart.x - mouse.x;
                let dy = dragStart.y - mouse.y;
                
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance > MAX_DRAG_DISTANCE) {
                    dx = (dx / distance) * MAX_DRAG_DISTANCE;
                    dy = (dy / distance) * MAX_DRAG_DISTANCE;
                }
                
                ball.vx = dx * 0.2;
                ball.vy = dy * 0.2;
                ball.isDragging = false;
                ball.isFlying = true;
                launches--;
            }
            ball.isDragging = false;
        });
        
        resetBtn.addEventListener('click', () => {
            loadLevel(currentLevel);
        });
        
        nextBtn.addEventListener('click', () => {
            totalScore += score;
            loadLevel(currentLevel + 1);
        });
        
        function update() {
            if (ball.isFlying) {
                ball.vy += GRAVITY;
                ball.vx *= FRICTION;
                ball.x += ball.vx;
                ball.y += ball.vy;
                
                // Vérifier collision avec la pièce
                if (!coin.collected) {
                    const dx = ball.x - coin.x;
                    const dy = ball.y - coin.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < ball.radius + coin.radius) {
                        coin.collected = true;
                        score += 500;
                        victory = true;
                        nextBtn.style.display = currentLevel < levels.length - 1 ? 'block' : 'none';
                    }
                }
                
                // Vérifier collision avec les cibles
                targets.forEach((target, index) => {
                    if (!target.destroyed) {
                        const colliding = ball.x + ball.radius > target.x &&
                            ball.x - ball.radius < target.x + target.width &&
                            ball.y + ball.radius > target.y &&
                            ball.y - ball.radius < target.y + target.height;
                        
                        if (colliding) {
                            const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
                            
                            if (ball.lastHitTarget !== index && speed >= MIN_IMPACT_SPEED) {
                                ball.lastHitTarget = index;
                                target.health = target.health - 1;

                                if (target.health <= 0) {
                                    target.destroyed = true;
                                    score += 100;
                                }
                            }
                            
                            // Empêcher la pénétration
                            const overlapLeft = (ball.x + ball.radius) - target.x;
                            const overlapRight = (target.x + target.width) - (ball.x - ball.radius);
                            const overlapTop = (ball.y + ball.radius) - target.y;
                            const overlapBottom = (target.y + target.height) - (ball.y - ball.radius);
                            
                            const minOverlapX = Math.min(overlapLeft, overlapRight);
                            const minOverlapY = Math.min(overlapTop, overlapBottom);
                            
                            if (minOverlapX < minOverlapY) {
                                if (overlapLeft < overlapRight) {
                                    ball.x = target.x - ball.radius;
                                } else {
                                    ball.x = target.x + target.width + ball.radius;
                                }
                                ball.vx = -ball.vx * 0.5;
                            } else {
                                if (overlapTop < overlapBottom) {
                                    ball.y = target.y - ball.radius;
                                } else {
                                    ball.y = target.y + target.height + ball.radius;
                                }
                                ball.vy = -ball.vy * 0.5;
                            }
                        } else {
                            if (ball.lastHitTarget === index) {
                                ball.lastHitTarget = null;
                            }
                        }
                    }
                });
                
                // Collision avec le sol
                if (ball.y + ball.radius > canvas.height - 50) {
                    ball.y = canvas.height - 50 - ball.radius;
                    ball.vy = -ball.vy * BOUNCE_DAMPING;
                    ball.vx *= FRICTION;
                    
                    if (Math.abs(ball.vy) < 0.5 && Math.abs(ball.vx) < 0.5) {
                        ball.isFlying = false;
                        ball.vy = 0;
                        ball.vx = 0;
                        ball.lastHitTarget = null;
                        
                        if (launches <= 0 && !coin.collected) {
                            gameOver = true;
                        }
                    }
                }
                
                // Collision avec les murs
                if (ball.x - ball.radius < 0) {
                    ball.x = ball.radius;
                    ball.vx = -ball.vx * BOUNCE_DAMPING;
                } else if (ball.x + ball.radius > canvas.width) {
                    ball.x = canvas.width - ball.radius;
                    ball.vx = -ball.vx * BOUNCE_DAMPING;
                }
                
                // Collision avec le plafond
                if (ball.y - ball.radius < 0) {
                    ball.y = ball.radius;
                    ball.vy = -ball.vy * BOUNCE_DAMPING;
                }
            }
        }
        
        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Dessiner le sol
            ctx.fillStyle = '#654321';
            ctx.fillRect(0, canvas.height - 50, canvas.width, 50);
            
            // Dessiner l'herbe
            ctx.fillStyle = '#228B22';
            for (let i = 0; i < canvas.width; i += 10) {
                ctx.fillRect(i, canvas.height - 55, 5, 10);
            }
            
            // Dessiner la pièce
            if (!coin.collected) {
                ctx.beginPath();
                ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
                ctx.fillStyle = '#FFD700';
                ctx.fill();
                ctx.strokeStyle = '#FFA500';
                ctx.lineWidth = 3;
                ctx.stroke();
                
                ctx.fillStyle = '#8B4513';
                ctx.font = 'bold 20px Arial';
                const dollarWidth = ctx.measureText('$').width;
                ctx.fillText('$', coin.x - dollarWidth / 2, coin.y + 7);
            }
            
            // Dessiner la ligne de visée
            if (ball.isDragging) {
                ctx.beginPath();
                ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
                ctx.lineWidth = 3;
                ctx.setLineDash([5, 5]);
                ctx.moveTo(ball.x, ball.y);
                
                let dx = dragStart.x - mouse.x;
                let dy = dragStart.y - mouse.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > MAX_DRAG_DISTANCE) {
                    dx = (dx / distance) * MAX_DRAG_DISTANCE;
                    dy = (dy / distance) * MAX_DRAG_DISTANCE;
                }
                
                ctx.lineTo(ball.x + dx, ball.y + dy);
                ctx.stroke();
                ctx.setLineDash([]);
            }
            
            // Dessiner la boule
            if (imageLoaded) {
                ctx.save();
                ctx.translate(ball.x, ball.y);
                const angle = Math.atan2(ball.vy, ball.vx);
                ctx.rotate(angle);
                ctx.drawImage(ballImage, -ball.radius, -ball.radius, ball.radius * 2, ball.radius * 2);
                ctx.restore();
            } else {
                ctx.beginPath();
                ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
                ctx.fillStyle = '#FF4444';
                ctx.fill();
                ctx.strokeStyle = '#CC0000';
                ctx.lineWidth = 3;
                ctx.stroke();
            }
            
            // Dessiner les cibles
            targets.forEach(target => {
                if (!target.destroyed) {
                    ctx.fillStyle = target.color;
                    ctx.fillRect(target.x, target.y, target.width, target.height);
                    
                    ctx.strokeStyle = '#654321';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(target.x, target.y, target.width, target.height);
                    
                    ctx.strokeStyle = '#5c3317';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(target.x, target.y + target.height / 3);
                    ctx.lineTo(target.x + target.width, target.y + target.height / 3);
                    ctx.moveTo(target.x, target.y + 2 * target.height / 3);
                    ctx.lineTo(target.x + target.width, target.y + 2 * target.height / 3);
                    ctx.stroke();
                    
                    ctx.fillStyle = 'white';
                    ctx.font = 'bold 16px Arial';
                    ctx.strokeStyle = 'black';
                    ctx.lineWidth = 2;
                    const healthText = target.health + '/' + target.maxHealth;
                    const textWidth = ctx.measureText(healthText).width;
                    const textX = target.x + target.width / 2 - textWidth / 2;
                    const textY = target.y + target.height / 2 + 5;
                    ctx.strokeText(healthText, textX, textY);
                    ctx.fillText(healthText, textX, textY);
                }
            });
            
            // Afficher le niveau et les infos
            ctx.fillStyle = 'white';
            ctx.font = 'bold 20px Arial';
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 3;
            ctx.strokeText(levels[currentLevel].name, 10, 30);
            ctx.fillText(levels[currentLevel].name, 10, 30);
            ctx.strokeText('Score: ' + score, 10, 60);
            ctx.fillText('Score: ' + score, 10, 60);
            ctx.strokeText('Total: ' + totalScore, 10, 85);
            ctx.fillText('Total: ' + totalScore, 10, 85);
            ctx.strokeText('Lancers: ' + launches, 10, 110);
            ctx.fillText('Lancers: ' + launches, 10, 110);
            
            // Message de victoire
            if (victory) {
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                ctx.fillStyle = '#FFD700';
                ctx.font = 'bold 60px Arial';
                ctx.strokeStyle = 'black';
                ctx.lineWidth = 5;
                let text = 'VICTOIRE!';
                let textWidth = ctx.measureText(text).width;
                ctx.strokeText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 - 50);
                ctx.fillText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 - 50);
                
                ctx.fillStyle = 'white';
                ctx.font = 'bold 30px Arial';
                text = 'Score: ' + score;
                textWidth = ctx.measureText(text).width;
                ctx.strokeText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 20);
                ctx.fillText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 20);
                
                if (currentLevel < levels.length - 1) {
                    ctx.fillStyle = '#90EE90';
                    ctx.font = 'bold 25px Arial';
                    text = 'Cliquez sur Niveau Suivant';
                    textWidth = ctx.measureText(text).width;
                    ctx.strokeText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 70);
                    ctx.fillText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 70);
                } else {
                    ctx.fillStyle = '#FFD700';
                    ctx.font = 'bold 35px Arial';
                    text = 'TOUS LES NIVEAUX TERMINÉS!';
                    textWidth = ctx.measureText(text).width;
                    ctx.strokeText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 70);
                    ctx.fillText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 70);
                    
                    ctx.fillStyle = 'white';
                    ctx.font = 'bold 25px Arial';
                    text = 'Score Total: ' + (totalScore + score);
                    textWidth = ctx.measureText(text).width;
                    ctx.strokeText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 110);
                    ctx.fillText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 110);
                }
            }
            
            // Message de défaite
            if (gameOver) {
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                ctx.fillStyle = '#FF4444';
                ctx.font = 'bold 60px Arial';
                ctx.strokeStyle = 'black';
                ctx.lineWidth = 5;
                let text = 'DÉFAITE!';
                let textWidth = ctx.measureText(text).width;
                ctx.strokeText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 - 50);
                ctx.fillText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 - 50);
                
                ctx.fillStyle = 'white';
                ctx.font = 'bold 30px Arial';
                text = 'Vous n\'avez pas récupéré la pièce';
                textWidth = ctx.measureText(text).width;
                ctx.strokeText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 20);
                ctx.fillText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 20);
                
                ctx.fillStyle = '#FFD700';
                ctx.font = 'bold 25px Arial';
                text = 'Cliquez sur Réinitialiser';
                textWidth = ctx.measureText(text).width;
                ctx.strokeText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 70);
                ctx.fillText(text, canvas.width / 2 - textWidth / 2, canvas.height / 2 + 70);
            }
        }
        
        function gameLoop() {
            update();
            draw();
            requestAnimationFrame(gameLoop);
        }
        
        // Initialiser le premier niveau
        loadLevel(0);
        gameLoop();
    </script>
</body>
</html>