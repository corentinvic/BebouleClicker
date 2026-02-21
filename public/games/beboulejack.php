<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Blackjack - Beboule</title>
    <link rel="stylesheet" href="beboulejack.css">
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
    <script src="beboulejack.js"> </script>
</body>
</html>