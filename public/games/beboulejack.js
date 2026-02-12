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
