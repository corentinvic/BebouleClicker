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