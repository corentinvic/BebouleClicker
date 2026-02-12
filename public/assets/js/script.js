document.addEventListener("DOMContentLoaded", () => {

    // ######################## Cinématique intro ########################
    const jeuPrincipal = document.getElementById("jeuPrincipal");
    const premierChargement = jeuPrincipal.dataset.premierChargement === "1";

    if (premierChargement) {
        const videoIntro = document.getElementById("videoIntro");
        const sceneIntro = document.getElementById("sceneIntro");
        const chaise = document.getElementById("ChaiseIntro");
        const texteDialogue = document.getElementById("texteDialogue");

        const dialoguesIntro = [
            "Ce dessin est étrange...",
            "Je sens quelque chose de bizarre émaner cette chaise..."
        ];

        videoIntro.addEventListener("ended", () => {
            videoIntro.style.display = "none";
            sceneIntro.style.display = "block";

            dialoguesIntro.forEach(txt => {
                const div = document.createElement("div");
                div.classList.add("dialog");
                div.textContent = txt;
                texteDialogue.appendChild(div);
            });
        });

        chaise.addEventListener("click", () => {
            document.getElementById("cinematiqueIntro").style.display = "none";
            jeuPrincipal.style.display = "block";
        });
        jeuPrincipal.style.display = "none";
    }

     const dialoguesIntroJeu = [
         "Je revis ! C'est toi qui m'a réveillé ?",
         "Enchanté, je suis beboule, le dieu des peluches oublié de tous",
         "Tu m'as l'air d'être très fort en clique",
         "Prépare-toi, je te fais l'honneur d'être la personne qui me sauvera",
         "Clique ! Créer des peluches à mon effigie afin que le monde se souvienne de moi..."
     ];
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
        rankingBtn: { modalId: "rankingModal", phpFile: "popups/ranking.php" }
    };

    const upgradesBtns = ['upgradesBtn', 'prestigeBtn', 'mefianceBtn'];
    const upgradesModalIds = upgradesBtns.map(b => popups[b].modalId);

    // Fonction pour fermer uniquement les modals d'améliorations
    function closeOtherUpgrades(exceptId = null) {
        upgradesModalIds.forEach(mid => {
            if (mid === exceptId) return;
            const m = document.getElementById(mid);
            if (m) m.style.display = "none";
        });
    }

    // Fermeture de tous les modals
    function closeAllPopUps() {
        const upgradeModals = ["upgradesModal", "prestigeModal", "mefianceModal"];

        Object.values(popups).forEach(popup => {
            const modal = document.getElementById(popup.modalId);
            if (!modal) return;

            //ne pas fermer les modals d'améliorations
            if (upgradeModals.includes(popup.modalId)) return;

            modal.style.display = "none";
        });

        document.body.style.overflow = ""; // réactive le scroll
    }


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
                document.body.style.overflow = "hidden";

                //l'ouverture d'un menu d'amelioration ferme les autres
                if (upgradesBtns.includes(buttonId)) {
                    closeOtherUpgrades(popup.modalId);
                }

                //############# Ameliorations ###################
                setupUpgradeButton(modal, 'baseUpgradesPerClicBtn', LS_KEYS.base);
                setupUpgradeButton(modal, 'prestigeUpgradesPerClicBtn', LS_KEYS.prestige);
                setupUpgradeButton(modal, 'mefianceUpgradesPerClicBtn', LS_KEYS.mefiance);


                // Réattache les événements close pour le contenu chargé dynamiquement
                modal.querySelectorAll(".close").forEach(btn => {
                    btn.addEventListener("click", (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        // si modal d'amélioration : fermer seulement ce modal
                        if (upgradesModalIds.includes(popup.modalId)) {
                            modal.style.display = "none";
                            // si plus aucun modal ouvert, restaurer scroll
                            const stillOpen = Object.values(popups).some(p => {
                                const m = document.getElementById(p.modalId);
                                return m && m.style.display === 'block';
                            });
                            if (!stillOpen) document.body.style.overflow = "";
                        } else {
                            closeAllPopUps();
                        }
                    });
                });
            })
            .catch(err => console.error("Erreur chargement popup :", err));
    }

    // Attache les événements click pour chaque bouton
    Object.keys(popups).forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                openPopup(btnId);
            });
        }
    });

    // Fermeture en cliquant en dehors des popups
    window.addEventListener("click", e => {
        let clickedNonSpecialBackdrop = false;
        Object.values(popups).forEach(popup => {
            const modal = document.getElementById(popup.modalId);
            if (modal && e.target === modal) {
                if (!upgradesModalIds.includes(popup.modalId)) {
                    clickedNonSpecialBackdrop = true;
                }
            }
        });

        if (clickedNonSpecialBackdrop) closeAllPopUps();
    });



    // ######################## DIALOGUES ########################
    const conteneurDialogues = document.getElementById("dialogContainer");
    const listeDialogues = document.getElementById("dialogList");
    let dialogueQueue = [];
    let dialoguePlaying = false;

    // Fonction pour ajouter un dialogue
    function ajouterDialogue(texte) {
        const bloc = document.createElement("div");
        bloc.classList.add("dialog");
        bloc.textContent = texte;
        listeDialogues.appendChild(bloc);

        conteneurDialogues.scrollTop = conteneurDialogues.scrollHeight;
    }


    const dialogueEvenement = {
        event_start: [
            "Oh non...",
            "Je le sens...",
            "Jaloux...",
            "Il arrive !"
        ]
    };

    const dialogueEvent450 = [
        "Quoi ?",
        "Mon cousin est là pour nous aider !",
        "Vite ! Clique !"
    ];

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

    function playDialogueQueue() {
        if (dialoguePlaying || dialogueQueue.length === 0) return;

        dialoguePlaying = true;
        const dialogues = dialogueQueue.shift();

        let index = 0;

        function afficherSuivant() {
            ajouterDialogue(dialogues[index]);
            index++;

            if (index < dialogues.length) {
                setTimeout(afficherSuivant, 3000);
            } else {
                // Fin de ce palier
                setTimeout(() => {
                    dialoguePlaying = false;
                    playDialogueQueue(); // lance le suivant s’il existe
                }, 3000);
            }
        }

        afficherSuivant();
    }
    // Vérifie si on doit déclencher un palier

    let dialogueEnCours = false;

    function vérifierDialogue(totalPeluches) {
        const paliers = Object.keys(dialoguesParPalier).map(Number).sort((a, b) => a - b);

        for (const palier of paliers) {
            if (totalPeluches >= palier && !paliersDéjàDéclenchés.has(palier)) {
                paliersDéjàDéclenchés.add(palier);
                dialogueQueue.push([...dialoguesParPalier[palier]]);
            }
        }

        playDialogueQueue();
    }

    //############# Evenement ###################
    let eventUnlocked = false;
    let eventRunning = false;
    let event450Unlocked = false;
    let event450Running = false;
    let event450Clicks = 0;
    let headsClicked = 0;
    let clickMultiplier = 1;

    /* ---- 1er évènement ---- */
    function checkEventUnlock() {
        if (counter >= 350 && !eventUnlocked) {
            eventUnlocked = true;
            setTimeout(() => {
                jouerDialogueAvecDelai(dialogueEvenement.event_start);
            }, 50);
            const delay = dialogueEvenement.event_start.length * 3000;
            setTimeout(() => {
                startGifEvent();
            }, delay);
        }
    }


    function startGifEvent() {
        if (eventRunning) return;
        eventRunning = true;

        const gifDiv = document.createElement("div");
        gifDiv.id = "eventGifJaloux";
        document.body.appendChild(gifDiv);

        const gif = document.createElement("img");
        gif.src = "assets/images/Evenement/Thanoux_coming.gif";
        gif.alt = "gif event";
        gifDiv.appendChild(gif);

        gifDiv.style.display = "flex";

        const duration = 6000; // 6 secondes avant la pluie de têtes
        setTimeout(() => {
            gifDiv.remove();
            startFallingHeads();
        }, duration);
    }

    function startFallingHeads() {
        headsClicked = 0;
        const eventDuration = 6000;
        const spawnRate = 300;

        const interval = setInterval(spawnHead, spawnRate);

        setTimeout(() => {
            clearInterval(interval);
            endEvent();
        }, eventDuration);
    }

    function spawnHead() {
        const head = document.createElement("img");
        head.src = "assets/images/Evenement/Jaloux.png";
        head.classList.add("falling-head");
        head.style.left = Math.random() * 90 + "vw"; // spawn aléatoire des têtes
        head.draggable = false; // pour enlever le drag sur les têtes 

        // Vitessee aléatoire pour chaque tête
        const speed = 2 + Math.random() * 3;
        head.style.transition = `top ${speed}s linear`;
        document.body.appendChild(head);

        setTimeout(() => {
            head.style.top = "110vh";
        }, 50);

        head.addEventListener("click", () => {
            if (head.dataset.clicked)
                return;
            head.dataset.clicked = '1';
            headsClicked++;
            head.remove();
        })

        // Retire automatiquement la tête
        setTimeout(() => {
            if (!head.dataset.clicked) {
                head.dataset.clicked = "1";
                head.remove();
            }
        }, speed * 1000 + 200);
    }

    function endEvent() {
        const needed = 12; // nombre de têtes à cliquer pour bonus
        console.log("Nombre de tête cliqué: ", headsClicked);
        if (headsClicked >= needed) {
            activateBonus();
            ajouterDialogue("Bien joué! Vous avez repousser Jaloux ! X2 sur les cliques pendant 12 secondes !")
        }
        else {
            ajouterDialogue("Vous êtes nul! Incapable de Cliquer, j'ai du repousser Jaloux moi-même.")
        }
        eventRunning = false;
    }

    function activateBonus() {
        clickMultiplier = 2;
        console.log("Bonus x2 activé !");
        setTimeout(() => {
            clickMultiplier = 1;
            console.log("Bonus x2 terminé !");
        }, 12000); // 12s bonus
    }


    /* ---- 2ème évènement ---- */
    function checkEvent450() {
        if (counter >= 450 && !event450Unlocked) {
            event450Unlocked = true;

            jouerDialogueAvecDelai(dialogueEvent450);

            const delay = dialogueEvent450.length * 3000;
            setTimeout(startEvent450, delay);
        }
    }

    function startEvent450() {
        if (event450Running) return;
        event450Running = true;
        event450Clicks = 0;

        const beboule = document.getElementById("clickableBeboule");
        const rect = beboule.getBoundingClientRect();

        const img = document.createElement("img");
        img.id = "event450Img";
        img.src = "assets/images/Evenement/Cousin_de_beboule";
        img.draggable = false;

        // position à gauche de Beboule
        img.style.top = rect.top + window.scrollY + "px";
        img.style.left = (rect.left + window.scrollX - 150) + "px";

        document.body.appendChild(img);

        img.addEventListener("click", () => {
            event450Clicks++;
        });

        setTimeout(() => {
            endEvent450();
        }, 12000);
    }

    function endEvent450() {
        const img = document.getElementById("event450Img");
        if (img)
            img.remove();
        if (event450Clicks >= 50) {
            counter += 120;
            cptPeluches.textContent = "nb peluches : " + counter;
            ajouterDialogue("Incroyable ! +120 peluches Beboules !");
        } else {
            ajouterDialogue("Raté… Mon cousin s'en va, il est deçu de vous... et moi aussi.");
        }

        event450Running = false;
    }

    /* ---- 3eme évènement ---- */

    const Evenement3Personnage = [
        {
            id: "Noah", name: "Noah", img: "assets/images/Evenement/Noah.png"
        },
        {
            id: "Corentin", name: "Corentin", img: "assets/images/Evenement/Corentin.png"
        },
        {
            id: "Florian", name: "Florian", img: "assets/images/Evenement/Florian.png"
        },
        {
            id: "Ichak", name: "Ichak", img: "assets/images/Evenement/Ichak.png"
        },
    ];

    const DialogueEvenement3 = {
        intro: [
            "Le quatrième mur s'effondre",
            "Les créateurs du jeu entre en scène",
            "Je crois bien qu'ils vont s'affronter !",
            "Vite, faisons un choix ! Qui va gagner?"
        ],
        win: [
            "Bien joué! On voit que tu t'y connais en paris !",
            "+1200 peluches grâce à toi !"
        ],
        lose: [
            "Ce n'était pas le bon choix...",
            "On dirait bien que les paris ne sont pas fait pour toi...",
            "Tu me déçois...",
        ]
    };

    let Evenement3EnCours = false;
    let PersonnageChoisie = null;
    let Evenement3Débloqué = false;

    function Check3emeEvent() {
        if (counter >= 600 && !Evenement3Débloqué) {
            Evenement3Débloqué = true;
            Evenement3Commence();
        }
    }

    function Evenement3Commence() {
        if (Evenement3EnCours)
            return;
        Evenement3EnCours = true;

        jouerDialogueAvecDelai(DialogueEvenement3.intro);

        const delay = DialogueEvenement3.intro.length * 3000;
        setTimeout(choixChampion, delay);
    }

    function choixChampion() {
        const container = document.createElement('div');
        container.id = "Evenement3Container";
        document.body.appendChild(container);

        Evenement3Personnage.forEach(perso => {
            const img = document.createElement('img');
            img.src = perso.img;
            img.classList.add("choix");
            img.draggable = false;

            img.addEventListener("click", () => {
                PersonnageChoisie = perso;
                container.remove();
                FinEvenement();
            });

            container.appendChild(img);
        });
    }

    function FinEvenement() {
        const gagnant = Evenement3Personnage[
            Math.floor(Math.random() * Evenement3Personnage.length)
        ];

        if (gagnant.id === PersonnageChoisie.id) {
            ajouterDialogue(`${gagnant.name} à acquis le pouvoir du 12`);
            jouerDialogueAvecDelai(DialogueEvenement3.win);
            counter += 1200;
            cptPeluches.textContent = "nb peluches : " + counter;
        } else {
            ajouterDialogue(`${gagnant.name} à acquis le pouvoir du 12`);
            jouerDialogueAvecDelai(DialogueEvenement3.lose);
        }

        Evenement3EnCours = false;
    }

    /* ---- Gestion aléatoire des évènements ---- */
    const evenementsAleatoires = [
        {
            id: "event1",
            estDebloque: () => eventUnlocked,
            estEnCours: () => eventRunning,
            lancer: startGifEvent
        },
        {
            id: "event2",
            estDebloque: () => event450Unlocked,
            estEnCours: () => event450Running,
            lancer: startEvent450
        },
        {
            id: "event3",
            estDebloque: () => Evenement3Débloqué,
            estEnCours: () => Evenement3EnCours,
            lancer: Evenement3Commence
        }
    ];

    function LancerEvenementAleatoire() {

        const delaiMinimum = 120000;
        const delaiMaximum = 300000;

        const delai = delaiMinimum + Math.random() * (delaiMaximum - delaiMinimum);

        setTimeout(() => {

            const evenementActif = evenementsAleatoires.some(e => e.estEnCours());
            if (!evenementActif) {
                const evenementsDisponibles = evenementsAleatoires.filter(e => e.estDebloque());
                if (evenementsDisponibles.length > 0) {
                    if (Math.random() <= 0.4) {
                        const evenementChoisi = evenementsDisponibles[Math.floor(Math.random() * evenementsDisponibles.length)];
                        evenementChoisi.lancer();
                    }
                }
            }
            LancerEvenementAleatoire();

        }, delai);
    }

    LancerEvenementAleatoire();


    //############# Clic sur beboule ############
    const clickableBeboule = document.getElementById("clickableBeboule");
    const cptPeluches = document.getElementById("cptPeluches");
    let counter = parseInt(cptPeluches.textContent.split(":")[1]);
    if (isNaN(counter)) { //securite si y'a du texte autre que des nombres dans le compteur
        counter = 0;
    }
    vérifierDialogue(counter);
    checkEventUnlock();
    checkEvent450();
    Check3emeEvent();

    clickableBeboule.addEventListener("click", () => {
        counter += clickMultiplier;
        cptPeluches.textContent = "nb peluches : " + counter;
        clickableBeboule.blur();
        vérifierDialogue(counter);
        checkEventUnlock();
        checkEvent450();
        Check3emeEvent();
    });



    //############# Espace ou entrée pour incrémenter ###################
    let spacePressed = false, enterPressed = false;

    document.addEventListener("keydown", e => {
        if (e.key === " " && !spacePressed) {
            spacePressed = true;
            counter += clickMultiplier;
            cptPeluches.textContent = "nb peluches : " + counter;
            vérifierDialogue(counter);
            checkEventUnlock();
            checkEvent450();
            Check3emeEvent();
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
            counter += clickMultiplier;
            cptPeluches.textContent = "nb peluches : " + counter;
            vérifierDialogue(counter)
            checkEventUnlock();
            checkEvent450();
            Check3emeEvent();
        }
    });
    document.addEventListener("keyup", e => {
        if (e.key === " ") spacePressed = false;
        if (e.key === "Enter") enterPressed = false;
    });




    const upgradesMult = [1, 10, 100, 500, -1]; // -1 = MAX
    const LS_KEYS = {
        base: 'upgrades.baseMult',
        prestige: 'upgrades.prestigeMult',
        mefiance: 'upgrades.mefianceMult'
    };

    function readIndexFromLS(key, fallback = 0) {
        const v = localStorage.getItem(key);
        const n = v === null ? fallback : parseInt(v, 10);
        return (Number.isInteger(n) && n >= 0 && n < upgradesMult.length) ? n : fallback;
    }
    function writeIndexToLS(key, idx) {
        localStorage.setItem(key, String(idx));
    }

    function setupUpgradeButton(modal, btnId, lsKey) {
        const btn = modal.querySelector('#' + btnId);
        if (!btn) return;

        if (btn.dataset.upgradeInit === "1") {
            // déjà initialisé (évite double-attachement)
            const idxExisting = readIndexFromLS(lsKey, 0);
            btn.dataset.multIndex = String(idxExisting);
            const vExisting = upgradesMult[idxExisting] === -1 ? 'ma' : upgradesMult[idxExisting];
            btn.textContent = "Achat d'améliorations : " + vExisting + "x";
            return;
        }

        let idx = readIndexFromLS(lsKey, 0);
        btn.dataset.multIndex = String(idx);

        const updateText = () => {
            const val = upgradesMult[idx] === -1 ? 'ma' : upgradesMult[idx];
            btn.textContent = "Achat d'améliorations : " + val + "x";
        };

        updateText();

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            idx = (idx + 1) % upgradesMult.length;
            btn.dataset.multIndex = String(idx);
            writeIndexToLS(lsKey, idx);
            updateText();
        });

        btn.dataset.upgradeInit = "1";
    }
});


// ############## Password show/hide #####################
try {
    const togglePwd = document.getElementById("togglePwd");
    const pwdTxt = document.getElementById("passwordTxt");

    togglePwd.addEventListener("click", () => {
        if (pwdTxt.getAttribute("type") === "text") {
            pwdTxt.setAttribute("type", "password");
            togglePwd.classList.remove("fa-eye");
            togglePwd.classList.add("fa-eye-slash");
        }
        else {
            pwdTxt.setAttribute("type", "text");
            togglePwd.classList.remove("fa-eye-slash");
            togglePwd.classList.add("fa-eye");
        }
    });

} catch (error) {

}


// ############## Easter eggs #####################
(function(){
    const sequence = [
      "ArrowUp","ArrowUp",
      "ArrowDown","ArrowDown",
      "ArrowLeft","ArrowRight",
      "ArrowLeft","ArrowRight",
      "b","a","Enter"
    ];
    let idx = 0;
  
    function profilModalVisible() {
      const modal = document.getElementById('profilModal');
      if (!modal) return false;
      return window.getComputedStyle(modal).display !== 'none';
    }
  
    function resetIndex() { idx = 0; }
  
    window.addEventListener('keydown', (e) => {
      if (!profilModalVisible()) { resetIndex(); return; }
  
      const key = e.key;
      if (key === sequence[idx]) {
        idx++;
        if (idx === sequence.length) {
          idx = 0;
          onKonami(); // <- à remplir par toi
        }
      } else {
        idx = (key === sequence[0]) ? 1 : 0;
      }
    }, false);
  
    // fonction vide à remplacer par ton comportement
    window.onKonami = function() {
      localStorage.setItem("douze", "konami");
    };
  })();
  
