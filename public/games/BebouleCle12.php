<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Beboule Clé 12 - Beboule</title>
    <link rel="stylesheet" href="bebouleCle12.css">
</head>
<body>
    <div class="game-container">
        <div class="header">
            <img src="../assets/images/icons/beboule.png" alt="Beboule" class="logo" onerror="this.style.display='none'">
            <h1>Beboule Clé 12</h1>
            <img src="../assets/images/icons/beboule.png" alt="Beboule" class="logo" onerror="this.style.display='none'">
        </div>

        <div class="mode-selection">
            <button class="mode-btn active" onclick="setMode('solo')" id="mode-solo">🤖 Vs Ordinateur</button>
            <button class="mode-btn" onclick="setMode('multi')" id="mode-multi">👥 2 Joueurs</button>
        </div>

        <!-- Mode Solo -->
        <div id="solo-game" class="solo-section">
            <div class="game-board">
                <div class="player-section">
                    <div class="player-label">🎮 Votre choix</div>
                    <div class="choice-display" id="player-choice-solo">?</div>
                </div>
                <div class="vs">VS</div>
                <div class="player-section">
                    <div class="player-label">🤖 Ordinateur</div>
                    <div class="choice-display" id="computer-choice">?</div>
                </div>
            </div>

            <div class="message" id="message-solo">Choisissez votre coup ! 👇</div>

            <div class="choices">
                <button class="choice-btn" onclick="playSolo('beboule')" id="btn-beboule-solo">
                    <img src="../assets/images/icons/beboule.png" alt="Beboule" onerror="this.textContent='🌟'">
                </button>
                <button class="choice-btn" onclick="playSolo('cle')" id="btn-cle-solo">🔑</button>
                <button class="choice-btn" onclick="playSolo('douze')" id="btn-douze-solo">12</button>
            </div>
        </div>

        <!-- Mode 2 Joueurs -->
        <div id="multi-game" class="two-player-section">
            <div class="game-board">
                <div class="player-section">
                    <div class="player-label">🎮 Joueur 1</div>
                    <div class="choice-display" id="player1-choice">?</div>
                </div>
                <div class="vs">VS</div>
                <div class="player-section">
                    <div class="player-label">🎮 Joueur 2</div>
                    <div class="choice-display" id="player2-choice">?</div>
                </div>
            </div>

            <div class="message" id="message-multi">Joueur 1, choisissez votre coup ! 👇</div>

            <div class="player-choices">
                <div class="player-choice-area" id="player1-area">
                    <h3>Joueur 1</h3>
                    <div class="choices">
                        <button class="choice-btn" onclick="playMulti(1, 'beboule')" id="btn-beboule-p1">
                            <img src="../assets/images/icons/beboule.png" alt="Beboule" onerror="this.textContent='🌟'">
                        </button>
                        <button class="choice-btn" onclick="playMulti(1, 'cle')" id="btn-cle-p1">🔑</button>
                        <button class="choice-btn" onclick="playMulti(1, 'douze')" id="btn-douze-p1">12</button>
                    </div>
                </div>

                <div class="player-choice-area" id="player2-area">
                    <h3>Joueur 2</h3>
                    <div class="choices">
                        <button class="choice-btn" onclick="playMulti(2, 'beboule')" id="btn-beboule-p2" disabled>
                            <img src="../assets/images/icons/beboule.png" alt="Beboule" onerror="this.textContent='🌟'">
                        </button>
                        <button class="choice-btn" onclick="playMulti(2, 'cle')" id="btn-cle-p2" disabled>🔑</button>
                        <button class="choice-btn" onclick="playMulti(2, 'douze')" id="btn-douze-p2" disabled>12</button>
                    </div>
                </div>
            </div>

            <div class="controls">
                <button class="control-btn" onclick="resetMulti()">🔄 Nouvelle partie</button>
            </div>
        </div>

        <div class="rules">
            <div class="rule-item">
                <h3>📋 Règles du jeu : </h3>
                <pre>     </pre>
            </div>
            <div class="rule-item">
                <img src="../assets/images/icons/beboule.png" alt="Beboule" onerror="this.textContent='🌟'">
                bat 🔑
                <strong><pre>     ||     </pre></strong>
            </div>
            <div class="rule-item">
                🔑 bat <strong>12</strong>
                <strong><pre>     ||     </pre></strong>
            </div>
            <div class="rule-item">
                <strong>12</strong> bat
                <img src="../assets/images/icons/beboule.png" alt="Beboule" onerror="this.textContent='🌟'">
            </div>
        </div>
    </div>
    <script src="BebouleCle12.js"> </script>
</body>
</html>