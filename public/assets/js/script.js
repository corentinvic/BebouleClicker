document.addEventListener("DOMContentLoaded", () => {

    // Map des boutons -> modals -> fichiers PHP
    const popups = {
        shopBtn: { modalId: "shopModal", phpFile: "popups/shop.php" },
        miniGamesBtn: { modalId: "miniGamesModal", phpFile: "popups/minigame.php" },
        settingsBtn: { modalId: "settingsModal", phpFile: "popups/settings.php" },
        achievementsBtn: { modalId: "achievementsModal", phpFile: "popups/achievements.php" },
        profilBtn: { modalId: "profilModal", phpFile: "popups/profil.php" },
        upgradesBtn: { modalId: "upgradesModal", phpFile: "popups/upgrades.php" },
        prestigeBtn: { modalId: "prestigeModal", phpFile: "popups/prestige.php" },
        mefianceBtn: { modalId: "mefianceModal", phpFile: "popups/mefiance.php" },
        rankingBtn: { modalId: "rankingModal", phpFile: "popups/ranking.php"}
    };

    // Fonction générique pour ouvrir un popup via AJAX
    function openPopup(buttonId) {
        const popup = popups[buttonId];
        if (!popup) return;

        const modal = document.getElementById(popup.modalId);
        if (!modal) return;

        fetch(popup.phpFile)
            .then(res => res.text())
            .then(html => {
                modal.innerHTML = html;
                modal.style.display = "block";
                document.body.style.overflow = "hidden"; // bloque le scroll arrière-plan

                //############# Ameliorations ###################

                setupUpgradeButton(modal, 'baseUpgradesPerClicBtn', LS_KEYS.base);
                setupUpgradeButton(modal, 'prestigeUpgradesPerClicBtn', LS_KEYS.prestige);
                setupUpgradeButton(modal, 'mefianceUpgradesPerClicBtn', LS_KEYS.mefiance);



                // Réattache les événements close pour le contenu chargé dynamiquement
                modal.querySelectorAll(".close").forEach(btn => {
                    btn.addEventListener("click", closeAllPopUps);
                });
            })
            .catch(err => console.error("Erreur chargement popup :", err));
    }

    // Attache les événements click pour chaque bouton
    Object.keys(popups).forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) btn.addEventListener("click", () => openPopup(btnId));
    });

    // Fonction pour fermer tous les popups
    function closeAllPopUps() {
        Object.values(popups).forEach(popup => {
            const modal = document.getElementById(popup.modalId);
            if (modal) modal.style.display = "none";
        });
        document.body.style.overflow = ""; // réactive le scroll
    }

    // Fermeture en cliquant en dehors des popups
    window.addEventListener("click", e => {
        Object.values(popups).forEach(popup => {
            const modal = document.getElementById(popup.modalId);
            if (e.target === modal) closeAllPopUps();
        });
    });


    // ######################## DIALOGUES ########################
    const conteneurDialogues = document.getElementById("dialogContainer");
    const listeDialogues = document.getElementById("dialogList");

    // Fonction pour ajouter un dialogue
    function ajouterDialogue(texte) {
        const bloc = document.createElement("div");
        bloc.classList.add("dialog");
        bloc.textContent = texte;
        listeDialogues.appendChild(bloc);

        conteneurDialogues.scrollTop = conteneurDialogues.scrollHeight;
    }


    const paliers = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
    const dialoguesParPalier = {
        [paliers[0]]: [
            paliers[0] + " peluches… ma gloire revient ! Jaloux doit déjà me regarder depuis sa salle 10.",
            "Vous avancez plus vite que la correction des copies d’Analyse des exigences !",
            "Il y a quelque chose à propos de Gribouille… mais je ne peux pas encore tout dire.",
            "Mon cousin et moi avions tenté un duo 'Nous retombons toujours sur nos pattes' mais l’influence de Gribouille était trop forte."
        ],
        [paliers[1]]: [
            paliers[1] + " peluches ! Je sens la jalousie tendre de Jaloux, bien cachée dans la salle 10.",
            "Gribouille brille… mais je commence à comprendre pourquoi il a été créé.",
            "Chaque peluche me rapproche de la mémoire des humains !"
        ],
        [paliers[2]]: [
            paliers[2] + " peluches ! La poussière de l’oubli disparaît…",
            "Jaloux était jaloux de moi…",
            "Oui, Gribouille a été créé par lui pour rivaliser avec un dieu des peluches.",
            "Ah, le 12… un numéro légendaire, mais ce clic est encore plus épique !"
        ],
        [paliers[3]]: [
            paliers[3] + " peluches ! Les humains recommencent à murmurer mon nom.",
            "Jaloux pensait qu’une peluche pourrait me surpasser… quel erreur.",
            "Chaque peluche est une étape vers la gloire !"
        ],
        [paliers[4]]: [
            paliers[4] + " peluches ! Ma légende revient !",
            "Tu es un héros, humain.",
            "Même Gribouille ne peut pas arrêter ma montée !",
            "Le 12 porte chance aux vrais fans."
        ],
        [paliers[5]]: [
            paliers[5] + " peluches ! Ma gloire perce enfin les nuages.",
            "Gribouille essaie de briller… pauvre création née d’un cœur jaloux.",
            "Chaque clic renforce mon histoire."
        ],
        [paliers[6]]: [
            paliers[6] + " peluches ! On murmure mon nom dans tout le BUT.",
            "Même Jaloux doit l'entendre pendant son cours.",
            "Ah le 12… un chiffre presque aussi mythique que moi !"
        ],
        [paliers[7]]: [
            paliers[7] + " peluches ! Ma renaissance est proche.",
            "Gribouille peut briller… mais il n’a jamais été premier.",
            "Chaque peluche est une victoire contre cet être remplis de malice."
        ],
        [paliers[8]]: [
            paliers[8] + " peluches ! Mon nom résonne à travers le monde.",
            "Gribouille reste le produit d’une jalousie humaine.",
            "Le 12… toujours un bon signe pour les vrais héros."
        ],
        [paliers[9]]: [
            paliers[9] + " peluches ! La gloire est revenue !",
            "Même Jaloux doit l’admettre à contrecœur.",
            "Chaque clic rapproche l’humanité de la vraie légende des peluches.",
            "Le 12 restera toujours notre clin d’œil secret."
        ]
    };

    let paliersDéjàDéclenchés = new Set();

    function afficherSuivant() {
        ajouterDialogue(dialogues[index]);
        index++;
        if (index < dialogues.length) {
            setTimeout(afficherSuivant, 3000);
        }
    }

    function afficherDialogueInstantané(texte) {
        const bloc = document.createElement("div");
        bloc.classList.add("dialog");
        bloc.textContent = texte;
        listeDialogues.appendChild(bloc);
    }

    function jouerDialogueAvecDelai(dialogues) {
        let index = 0;

        function afficherSuivant() {
            ajouterDialogue(dialogues[index]);
            index++;
            if (index < dialogues.length) {
                setTimeout(afficherSuivant, 3000);
            }
        }

        afficherSuivant();
    }
    // Vérifie si on doit déclencher un palier
    function vérifierDialogue(totalPeluches) {
        const paliers = Object.keys(dialoguesParPalier).map(Number).sort((a, b) => a - b);

        for (const palier of paliers) {

            //  Cas 1 : au dessus d'un palier validé
            if (totalPeluches > palier && !paliersDéjàDéclenchés.has(palier)) {
                dialoguesParPalier[palier].forEach(texte => {
                    afficherDialogueInstantané(texte); // affichage sans délai
                });
                paliersDéjàDéclenchés.add(palier);
            }

            //  Cas 2 : atteinte de palier animation
            if (totalPeluches === palier && !paliersDéjàDéclenchés.has(palier)) {
                jouerDialogueAvecDelai([...dialoguesParPalier[palier]]);
                paliersDéjàDéclenchés.add(palier);
            }
        }
    }


    //############# Clic sur beboule ############
    const clickableBeboule = document.getElementById("clickableBeboule");
    const cptPeluches = document.getElementById("cptPeluches");
    let counter = parseInt(cptPeluches.textContent.split(":")[1]);
    if (isNaN(counter)) { //securite si y'a du texte autre que des nombres dans le compteur
        counter = 0;
    }
    vérifierDialogue(counter);

    clickableBeboule.addEventListener("click", () => {
        counter++;
        cptPeluches.textContent = "nb peluches : " + counter;
        clickableBeboule.blur();
        vérifierDialogue(counter)
    });



    //############# Espace ou entrée pour incrémenter ###################
    let spacePressed = false, enterPressed = false;

    document.addEventListener("keydown", e => {
        if (e.key === " " && !spacePressed) {
            spacePressed = true;
            counter++;
            cptPeluches.textContent = "nb peluches : " + counter;
            vérifierDialogue(counter)
        }
    });
    document.addEventListener("keyup", e => {
        if (e.key === " ") {
            spacePressed = false;
        }
    });
    document.addEventListener("keydown", e => {
        if (e.key === "Enter" && !enterPressed) {
            enterPressed = true;
            counter++;
            cptPeluches.textContent = "nb peluches : " + counter;
            vérifierDialogue(counter)
        }
    });
    document.addEventListener("keyup", e => {
        if (e.key === " ") spacePressed = false;
        if (e.key === "Enter") enterPressed = false;
    });




    // Les multiplicateurs possibles
    const upgradesMult = [1, 10, 100, 500, -1]; // -1 = MAX

    // Clés pour localStorage
    const LS_KEYS = {
        base: 'upgrades.baseMult',
        prestige: 'upgrades.prestigeMult',
        mefiance: 'upgrades.mefianceMult'
    };

    // Fonction pour lire depuis localStorage avec fallback
    function readIndexFromLS(key, fallback = 0) {
        const v = localStorage.getItem(key);
        return v === null ? fallback : parseInt(v, 10) || fallback;
    }

    // Fonction pour écrire dans localStorage
    function writeIndexToLS(key, idx) {
        localStorage.setItem(key, idx);
    }

    // Setup d’un bouton d’upgrade
    function setupUpgradeButton(modal, btnId, lsKey) {
        const btn = modal.querySelector('#' + btnId);
        if (!btn) return;

        let idx = readIndexFromLS(lsKey, 0);

        const updateText = () => {
            const val = upgradesMult[idx] === -1 ? 'ma' : upgradesMult[idx];
            btn.textContent = "Achat d'améliorations : " + val + "x";
        };

        updateText();

        btn.addEventListener('click', () => {
            idx = (idx + 1) % upgradesMult.length;
            writeIndexToLS(lsKey, idx);
            updateText();
        });
    }

});
