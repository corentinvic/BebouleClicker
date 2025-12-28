<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Blackjack - Beboule</title>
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

        .headerbj {
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: center;
            text-align: center;
            margin-bottom: 30px;
        }

        .logo {
            width: 80px;
            height: 80px;
            margin-bottom: 10px;
            filter: drop-shadow(0 4px 8px rgba(255, 255, 255, 1));
        }

        h1 {
            color: #aae5a4;
            font-size: 2.5em;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
        }

        .game-board {
            margin: 30px 0;
        }

        .player-section {
            background: rgba(170, 229, 164, 0.1);
            border: 2px solid #aae5a4;
            border-radius: 15px;
            padding: 20px;
            margin-bottom: 20px;
        }

        .player-title {
            color: #aae5a4;
            font-size: 1.3em;
            margin-bottom: 15px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .score {
            background: #aae5a4;
            color: #1a3009;
            padding: 5px 15px;
            border-radius: 20px;
            font-weight: bold;
        }

        .cards {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            min-height: 100px;
            align-items: center;
        }

        .card {
            width: 70px;
            height: 100px;
            background: white;
            border-radius: 8px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            font-size: 1.5em;
            font-weight: bold;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
            transition: transform 0.3s;
            color: #000;
        }

        .card:hover {
            transform: translateY(-5px);
        }

        .card img {
            width: 30px;
            height: 30px;
            margin-top: 5px;
        }

        .rules {
            background: rgba(170, 229, 164, 0.1);
            border: 2px solid #aae5a4;
            border-radius: 10px;
            padding: 15px;
            margin-bottom: 20px;
            font-size: 0.9em;
            line-height: 1.6;
        }

        .rules h3 {
            color: #aae5a4;
            margin-bottom: 10px;
        }

        .card-back {
            background: linear-gradient(135deg, #aae5a4 0%, #7ab874 100%);
            color: #1a3009;
            font-size: 2em;
        }

        .controls {
            display: flex;
            gap: 15px;
            justify-content: center;
            flex-wrap: wrap;
            margin: 20px 0;
        }

        button {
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

        button:hover {
            background: #c5f5bf;
            transform: translateY(-2px);
            box-shadow: 0 6px 8px rgba(0, 0, 0, 0.4);
        }

        button:disabled {
            background: #555;
            color: #999;
            cursor: not-allowed;
            transform: none;
        }

        .message {
            text-align: center;
            font-size: 1.5em;
            color: #aae5a4;
            margin: 20px 0;
            min-height: 40px;
            font-weight: bold;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
        }


    </style>
</head>
<body>
    <div class="game-container">
        <div class="headerbj">
            <img src="../assets/images/icons/beboule.png" alt="Beboule" class="logo" onerror="this.style.display='none'" id="logo-img">
            <h1>Blackjack</h1>
            <img src="../assets/images/icons/beboule.png" alt="Beboule" class="logo" onerror="this.style.display='none'" id="logo-img">
        </div>

        <div class="game-board">
            <div class="player-section">
                <div class="player-title">
                    <span>🎩 Croupier</span>
                    <span class="score" id="dealer-score">0</span>
                </div>
                <div class="cards" id="dealer-cards"></div>
            </div>

            <div class="player-section">
                <div class="player-title">
                    <span>🎮 Joueur</span>
                    <span class="score" id="player-score">0</span>
                </div>
                <div class="cards" id="player-cards"></div>
            </div>
        </div>

        <div class="message" id="message"></div>

        <div class="controls">
            <button id="deal-btn" onclick="dealInitialCards()">Distribuer les cartes</button>
            <button id="hit-btn" onclick="hit()" disabled>Tirer une carte</button>
            <button id="stand-btn" onclick="stand()" disabled>Rester</button>
            <button id="new-game-btn" onclick="newGame()" style="display:none">Nouvelle partie</button>
        </div>
    </div>

    <script>
        let deck = [];
        let playerHand = [];
        let dealerHand = [];
        let gameOver = false;
        let gameStarted = false;

        const suits = [
            { name: 'pique', img: '../assets/images/icons/carte/bebouletrefle.png' },
            { name: 'coeur', img: '../assets/images/icons/carte/beboulecoeur.png' },
            { name: 'carreau', img: '../assets/images/icons/carte/beboulecarreau.png' },
            { name: 'trefle', img: '../assets/images/icons/carte/beboulepique.png' }
        ];
        const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

        function createDeck() {
            deck = [];
            for (let suit of suits) {
                for (let value of values) {
                    deck.push({ suit: suit.name, suitImg: suit.img, value });
                }
            }
            deck.sort(() => Math.random() - 0.5);
        }

        function getCardValue(card) {
            if (card.value === 'A') return 11;
            if (['J', 'Q', 'K'].includes(card.value)) return 10;
            return parseInt(card.value);
        }

        function calculateScore(hand) {
            let score = 0;
            let aces = 0;

            for (let card of hand) {
                score += getCardValue(card);
                if (card.value === 'A') aces++;
            }

            while (score > 21 && aces > 0) {
                score -= 10;
                aces--;
            }

            return score;
        }

        function displayCard(card, isHidden = false) {
            const cardDiv = document.createElement('div');
            cardDiv.className = 'card';
            
            if (isHidden) {
                cardDiv.className += ' card-back';
                cardDiv.textContent = '?';
            } else {
                const img = document.createElement('img');
                img.src = card.suitImg;
                img.alt = card.suit;
                img.onerror = function() {
                    this.style.display = 'none';
                };
                cardDiv.innerHTML = `${card.value}<br>`;
                cardDiv.appendChild(img);
            }
            
            return cardDiv;
        }

        function updateDisplay() {
            const dealerCardsDiv = document.getElementById('dealer-cards');
            const playerCardsDiv = document.getElementById('player-cards');
            
            dealerCardsDiv.innerHTML = '';
            playerCardsDiv.innerHTML = '';

            dealerHand.forEach((card, index) => {
                // La première carte (index 0) est cachée SEULEMENT si le jeu a commencé ET n'est pas terminé
                const shouldHide = (index === 0) && gameStarted && !gameOver;
                dealerCardsDiv.appendChild(displayCard(card, shouldHide));
            });

            playerHand.forEach(card => {
                playerCardsDiv.appendChild(displayCard(card));
            });

            // Afficher le score du croupier seulement si le jeu est terminé
            const dealerScore = gameOver ? calculateScore(dealerHand) : '?';
            document.getElementById('dealer-score').textContent = dealerScore;
            document.getElementById('player-score').textContent = calculateScore(playerHand);
        }

        function hit() {
            if (gameOver || !gameStarted) return;
            
            playerHand.push(deck.pop());
            updateDisplay();

            const playerScore = calculateScore(playerHand);
            if (playerScore > 21) {
                gameOver = true;
                updateDisplay();
                endGame('💥 Vous avez dépassé 21 ! Vous perdez !');
            } else if (playerScore === 21) {
                stand();
            }
        }

        async function dealInitialCards() {
            document.getElementById('deal-btn').disabled = true;
            document.getElementById('message').textContent = '🎴 Distribution des cartes...';
            
            // Carte 1 joueur
            playerHand.push(deck.pop());
            updateDisplay();
            await sleep(500);
            
            // Carte 1 croupier (cachée dès maintenant)
            dealerHand.push(deck.pop());
            gameStarted = true; // On active gameStarted dès la première carte du croupier
            updateDisplay();
            await sleep(500);
            
            // Carte 2 joueur
            playerHand.push(deck.pop());
            updateDisplay();
            await sleep(500);
            
            // Carte 2 croupier
            dealerHand.push(deck.pop());
            updateDisplay();
            await sleep(500);
            
            document.getElementById('hit-btn').disabled = false;
            document.getElementById('stand-btn').disabled = false;
            document.getElementById('message').textContent = 'À vous de jouer ! 🎮';

            const playerScore = calculateScore(playerHand);
            if (playerScore === 21) {
                gameOver = true;
                updateDisplay();
                await sleep(500);
                endGame('🎉 Blackjack ! Vous gagnez automatiquement !');
            }
        }

        function sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }

        function stand() {
            if (gameOver || !gameStarted) return;
            
            document.getElementById('hit-btn').disabled = true;
            document.getElementById('stand-btn').disabled = true;
            
            gameOver = true;
            updateDisplay();
            
            while (calculateScore(dealerHand) < 17) {
                dealerHand.push(deck.pop());
            }

            const playerScore = calculateScore(playerHand);
            const dealerScore = calculateScore(dealerHand);

            updateDisplay();

            if (dealerScore > 21) {
                endGame('🎉 Le croupier a dépassé 21 ! Vous gagnez !');
            } else if (playerScore > dealerScore) {
                endGame('🎉 Vous gagnez !');
            } else if (playerScore < dealerScore) {
                endGame('😔 Le croupier gagne !');
            } else {
                endGame('🤝 Égalité !');
            }
        }

        function endGame(message) {
            gameOver = true;
            gameStarted = false;
            document.getElementById('message').textContent = message;
            document.getElementById('hit-btn').disabled = true;
            document.getElementById('stand-btn').disabled = true;
            document.getElementById('deal-btn').style.display = 'none';
            document.getElementById('new-game-btn').style.display = 'inline-block';
        }

        function newGame() {
            createDeck();
            playerHand = [];
            dealerHand = [];
            gameOver = false;
            gameStarted = false;

            document.getElementById('message').textContent = 'Cliquez sur "Distribuer les cartes" pour commencer ! 🎴';
            document.getElementById('hit-btn').disabled = true;
            document.getElementById('stand-btn').disabled = true;
            document.getElementById('deal-btn').disabled = false;
            document.getElementById('deal-btn').style.display = 'inline-block';
            document.getElementById('new-game-btn').style.display = 'none';

            updateDisplay();
        }

        createDeck();
        document.getElementById('message').textContent = 'Cliquez sur "Distribuer les cartes" pour commencer ! 🎴';
    </script>
</body>
</html>