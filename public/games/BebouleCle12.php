<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Beboule Clé 12 - Beboule</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Arial', sans-serif;
            background: linear-gradient(135deg, #2d5016 0%, #1a3009 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            color: #fff;
        }

        .game-container {
            background: rgba(0, 0, 0, 0.6);
            border-radius: 20px;
            padding: 30px;
            max-width: 900px;
            width: 95%;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
            border: 3px solid #aae5a4;
        }

        .header {
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: center;
            text-align: center;
            margin-bottom: 30px;
            gap: 20px;
        }

        .logo {
            width: 80px;
            height: 80px;
            filter: drop-shadow(0 4px 8px rgba(255, 255, 255, 1));
        }

        h1 {
            color: #aae5a4;
            font-size: 2.5em;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
        }

        .mode-selection {
            display: flex;
            gap: 20px;
            justify-content: center;
            margin-bottom: 30px;
        }

        .mode-btn {
            background: #aae5a4;
            color: #1a3009;
            border: none;
            padding: 15px 30px;
            font-size: 1.1em;
            font-weight: bold;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.3s;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
        }

        .mode-btn:hover {
            background: #c5f5bf;
            transform: translateY(-2px);
            box-shadow: 0 6px 8px rgba(0, 0, 0, 0.4);
        }

        .mode-btn.active {
            background: #c5f5bf;
            box-shadow: 0 0 20px #aae5a4;
        }

        .game-board {
            display: flex;
            justify-content: space-around;
            align-items: center;
            margin: 40px 0;
            gap: 20px;
        }

        .player-section {
            flex: 1;
            text-align: center;
        }

        .vs {
            font-size: 2em;
            color: #aae5a4;
            font-weight: bold;
        }

        .choice-display {
            width: 150px;
            height: 150px;
            margin: 20px auto;
            background: rgba(170, 229, 164, 0.2);
            border: 3px solid #aae5a4;
            border-radius: 50%;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 5em;
            transition: all 0.3s;
        }

        .choice-display img {
            width: 80px;
            height: 80px;
            filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.5));
        }

        .choice-display.winner {
            background: rgba(170, 229, 164, 0.4);
            box-shadow: 0 0 30px #aae5a4;
            transform: scale(1.1);
        }

        .player-label {
            color: #aae5a4;
            font-size: 1.3em;
            margin-bottom: 10px;
            font-weight: bold;
        }

        .choices {
            display: flex;
            gap: 20px;
            justify-content: center;
            margin: 30px 0;
        }

        .choice-btn {
            width: 120px;
            height: 120px;
            background: #aae5a4;
            border: none;
            border-radius: 20px;
            font-size: 4em;
            cursor: pointer;
            transition: all 0.3s;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
            display: flex;
            justify-content: center;
            align-items: center;
            position: relative;
        }

        .choice-btn img {
            width: 60px;
            height: 60px;
        }

        .choice-btn:hover:not(:disabled) {
            background: #c5f5bf;
            transform: translateY(-5px) scale(1.05);
            box-shadow: 0 8px 12px rgba(0, 0, 0, 0.4);
        }

        .choice-btn:disabled {
            background: #555;
            cursor: not-allowed;
            transform: none;
            opacity: 0.5;
        }

        .message {
            text-align: center;
            font-size: 1.8em;
            color: #aae5a4;
            margin: 30px 0;
            min-height: 50px;
            font-weight: bold;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
        }

        .controls {
            display: flex;
            gap: 15px;
            justify-content: center;
            flex-wrap: wrap;
            margin: 20px 0;
        }

        button.control-btn {
            background: #aae5a4;
            color: #1a3009;
            border: none;
            padding: 15px 30px;
            font-size: 1.1em;
            font-weight: bold;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.3s;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
        }

        button.control-btn:hover {
            background: #c5f5bf;
            transform: translateY(-2px);
            box-shadow: 0 6px 8px rgba(0, 0, 0, 0.4);
        }

        .shake {
            animation: shake 0.5s;
        }

        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-10px) rotate(-5deg); }
            75% { transform: translateX(10px) rotate(5deg); }
        }

        .rules {
            display: flex;
            flex-direction: row;
            background: rgba(170, 229, 164, 0.1);
            border: 2px solid #aae5a4;
            border-radius: 10px;
            padding: 15px;
            margin-top: 20px;
            font-size: 0.9em;
            line-height: 1.6;
        }

        .rules h3 {
            color: #aae5a4;
        }

        .rules .rule-item {
            display: flex;
            align-items: center;
            gap: 10px;
            margin: 5px 0;
        }

        .rules img {
            width: 25px;
            height: 25px;
            vertical-align: middle;
        }

        .two-player-section {
            display: none;
        }

        .two-player-section.active {
            display: block;
        }

        .player-choices {
            display: flex;
            justify-content: space-around;
            gap: 40px;
            margin: 30px 0;
        }

        .player-choice-area {
            flex: 1;
            text-align: center;
        }

        .player-choice-area h3 {
            color: #aae5a4;
            margin-bottom: 20px;
            font-size: 1.4em;
        }

        .hidden-choice {
            background: #555;
            color: #999;
        }

    </style>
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

    <script>
        let isPlaying = false;
        let currentMode = 'solo';
        let player1ChoiceMulti = null;
        let player2ChoiceMulti = null;

        const choices = {
            beboule: '<img src="../assets/images/icons/beboule.png" alt="Beboule" style="width: 80px; height: 80px;">',
            cle: '🔑',
            douze: '12'
        };

        const choiceNames = {
            beboule: 'Beboule',
            cle: 'Clé',
            douze: '12'
        };

        function setMode(mode) {
            currentMode = mode;
            
            // Update button styles
            document.getElementById('mode-solo').classList.remove('active');
            document.getElementById('mode-multi').classList.remove('active');
            
            if (mode === 'solo') {
                document.getElementById('mode-solo').classList.add('active');
                document.getElementById('solo-game').style.display = 'block';
                document.getElementById('multi-game').classList.remove('active');
            } else {
                document.getElementById('mode-multi').classList.add('active');
                document.getElementById('solo-game').style.display = 'none';
                document.getElementById('multi-game').classList.add('active');
                resetMulti();
            }
        }

        function getComputerChoice() {
            const options = ['beboule', 'cle', 'douze'];
            return options[Math.floor(Math.random() * options.length)];
        }

        function determineWinner(choice1, choice2) {
            if (choice1 === choice2) {
                return 'tie';
            }

            // Beboule bat Clé
            // Clé bat 12
            // 12 bat Beboule
            if (
                (choice1 === 'beboule' && choice2 === 'cle') ||
                (choice1 === 'cle' && choice2 === 'douze') ||
                (choice1 === 'douze' && choice2 === 'beboule')
            ) {
                return 'player1';
            }

            return 'player2';
        }

        function disableButtonsSolo() {
            document.getElementById('btn-beboule-solo').disabled = true;
            document.getElementById('btn-cle-solo').disabled = true;
            document.getElementById('btn-douze-solo').disabled = true;
        }

        function enableButtonsSolo() {
            document.getElementById('btn-beboule-solo').disabled = false;
            document.getElementById('btn-cle-solo').disabled = false;
            document.getElementById('btn-douze-solo').disabled = false;
        }

        async function playSolo(playerChoice) {
            if (isPlaying) return;
            
            isPlaying = true;
            disableButtonsSolo();

            const playerChoiceDiv = document.getElementById('player-choice-solo');
            const computerChoiceDiv = document.getElementById('computer-choice');
            const messageDiv = document.getElementById('message-solo');

            // Animation de suspense
            messageDiv.textContent = '🎲 L\'ordinateur réfléchit...';
            computerChoiceDiv.textContent = '?';
            computerChoiceDiv.classList.add('shake');

            await sleep(300);
            computerChoiceDiv.classList.remove('shake');
            await sleep(200);
            computerChoiceDiv.classList.add('shake');
            await sleep(300);
            computerChoiceDiv.classList.remove('shake');
            await sleep(200);
            computerChoiceDiv.classList.add('shake');
            await sleep(300);
            computerChoiceDiv.classList.remove('shake');

            // Afficher les choix
            const computerChoice = getComputerChoice();
            playerChoiceDiv.innerHTML = choices[playerChoice];
            computerChoiceDiv.innerHTML = choices[computerChoice];

            await sleep(500);

            // Déterminer le gagnant
            const result = determineWinner(playerChoice, computerChoice);

            // Retirer les classes winner précédentes
            playerChoiceDiv.classList.remove('winner');
            computerChoiceDiv.classList.remove('winner');

            if (result === 'player1') {
                playerChoiceDiv.classList.add('winner');
                messageDiv.textContent = `🎉 Vous gagnez ! ${choiceNames[playerChoice]} bat ${choiceNames[computerChoice]} !`;
            } else if (result === 'player2') {
                computerChoiceDiv.classList.add('winner');
                messageDiv.textContent = `😔 Vous perdez ! ${choiceNames[computerChoice]} bat ${choiceNames[playerChoice]} !`;
            } else {
                messageDiv.textContent = `🤝 Égalité ! Vous avez tous les deux choisi ${choiceNames[playerChoice]} !`;
            }

            await sleep(2500);

            // Réinitialiser pour le prochain tour
            playerChoiceDiv.textContent = '?';
            computerChoiceDiv.textContent = '?';
            playerChoiceDiv.classList.remove('winner');
            computerChoiceDiv.classList.remove('winner');
            messageDiv.textContent = 'Choisissez votre coup ! 👇';

            enableButtonsSolo();
            isPlaying = false;
        }

        function playMulti(player, choice) {
            if (player === 1) {
                player1ChoiceMulti = choice;
                
                // Désactiver les boutons du joueur 1
                document.getElementById('btn-beboule-p1').disabled = true;
                document.getElementById('btn-cle-p1').disabled = true;
                document.getElementById('btn-douze-p1').disabled = true;
                
                // Activer les boutons du joueur 2
                document.getElementById('btn-beboule-p2').disabled = false;
                document.getElementById('btn-cle-p2').disabled = false;
                document.getElementById('btn-douze-p2').disabled = false;
                
                // Masquer le choix du joueur 1
                document.getElementById('player1-choice').textContent = '🔒';
                document.getElementById('player1-choice').classList.add('hidden-choice');
                
                document.getElementById('message-multi').textContent = 'Joueur 2, à vous de jouer ! 👇';
            } else if (player === 2) {
                player2ChoiceMulti = choice;
                
                // Désactiver tous les boutons
                document.getElementById('btn-beboule-p2').disabled = true;
                document.getElementById('btn-cle-p2').disabled = true;
                document.getElementById('btn-douze-p2').disabled = true;
                
                // Révéler les résultats
                revealResults();
            }
        }

        async function revealResults() {
            const player1ChoiceDiv = document.getElementById('player1-choice');
            const player2ChoiceDiv = document.getElementById('player2-choice');
            const messageDiv = document.getElementById('message-multi');

            messageDiv.textContent = '🎲 Révélation des choix...';
            
            await sleep(1000);

            // Afficher les choix
            player1ChoiceDiv.innerHTML = choices[player1ChoiceMulti];
            player1ChoiceDiv.classList.remove('hidden-choice');
            player2ChoiceDiv.innerHTML = choices[player2ChoiceMulti];

            await sleep(500);

            // Déterminer le gagnant
            const result = determineWinner(player1ChoiceMulti, player2ChoiceMulti);

            // Retirer les classes winner précédentes
            player1ChoiceDiv.classList.remove('winner');
            player2ChoiceDiv.classList.remove('winner');

            if (result === 'player1') {
                player1ChoiceDiv.classList.add('winner');
                messageDiv.textContent = `🎉 Joueur 1 gagne ! ${choiceNames[player1ChoiceMulti]} bat ${choiceNames[player2ChoiceMulti]} !`;
            } else if (result === 'player2') {
                player2ChoiceDiv.classList.add('winner');
                messageDiv.textContent = `🎉 Joueur 2 gagne ! ${choiceNames[player2ChoiceMulti]} bat ${choiceNames[player1ChoiceMulti]} !`;
            } else {
                messageDiv.textContent = `🤝 Égalité ! Vous avez tous les deux choisi ${choiceNames[player1ChoiceMulti]} !`;
            }
        }

        function resetMulti() {
            player1ChoiceMulti = null;
            player2ChoiceMulti = null;
            
            document.getElementById('player1-choice').textContent = '?';
            document.getElementById('player2-choice').textContent = '?';
            document.getElementById('player1-choice').classList.remove('winner', 'hidden-choice');
            document.getElementById('player2-choice').classList.remove('winner');
            
            // Activer uniquement les boutons du joueur 1
            document.getElementById('btn-beboule-p1').disabled = false;
            document.getElementById('btn-cle-p1').disabled = false;
            document.getElementById('btn-douze-p1').disabled = false;
            
            // Désactiver les boutons du joueur 2
            document.getElementById('btn-beboule-p2').disabled = true;
            document.getElementById('btn-cle-p2').disabled = true;
            document.getElementById('btn-douze-p2').disabled = true;
            
            document.getElementById('message-multi').textContent = 'Joueur 1, choisissez votre coup ! 👇';
        }

        function sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }
    </script>
</body>
</html>