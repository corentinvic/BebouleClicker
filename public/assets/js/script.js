document.addEventListener("DOMContentLoaded", () => {



  // Map des boutons -> modals -> fichiers PHP
  const popups = {
    shopBtn: { modalId: "shopModal", phpFile: "popups/shop.php" },
    miniGamesBtn: { modalId: "miniGamesModal", phpFile: "popups/minigame.php" },
    settingsBtn: { modalId: "settingsModal", phpFile: "popups/settings.php" },
    achievementsBtn: {
      modalId: "achievementsModal",
      phpFile: "popups/achievements.php",
    },
    profilBtn: { modalId: "profilModal", phpFile: "popups/profil.php" },
    upgradesBtn: { modalId: "upgradesModal", phpFile: "popups/upgrades.php" },
    prestigeBtn: { modalId: "prestigeModal", phpFile: "popups/prestige.php" },
    mefianceBtn: { modalId: "mefianceModal", phpFile: "popups/mefiance.php" },
    rankingBtn: { modalId: "rankingModal", phpFile: "popups/ranking.php" },
  };

  const upgradesBtns = ["upgradesBtn", "prestigeBtn", "mefianceBtn"];
  const upgradesModalIds = upgradesBtns.map((b) => popups[b].modalId);

  const upgradesMult = [1, 10, 100, 500, -1]; // -1 = MAX

  // Fonction pour fermer uniquement les modals d'améliorations
  function closeOtherUpgrades(exceptId = null) {
    upgradesModalIds.forEach((mid) => {
      if (mid === exceptId) return;
      const m = document.getElementById(mid);
      if (m) m.style.display = "none";
    });
  }

  // Fermeture de tous les modals
  function closeAllPopUps() {
    const upgradeModals = ["upgradesModal", "prestigeModal", "mefianceModal"];

    Object.values(popups).forEach((popup) => {
      const modal = document.getElementById(popup.modalId);
      if (!modal) return;

      //ne pas fermer les modals d'améliorations
      if (upgradeModals.includes(popup.modalId)) return;

      modal.style.display = "none";
    });
  }

  // Fonction générique pour ouvrir un popup via AJAX
  function openPopup(buttonId) {
    const popup = popups[buttonId];
    if (!popup) return;

    const modal = document.getElementById(popup.modalId);
    if (!modal) return;

    // VÉRIFICATION AVANT LE FETCH pour les modals d'amélioration
    if (upgradesBtns.includes(buttonId)) {
      const isAlreadyOpen = modal.style.display === "block";

      if (isAlreadyOpen) {
        // Si déjà ouvert → on le ferme
        modal.style.display = "none";
        document.body.style.overflow = "";
        return; // On arrête ici, pas de fetch
      }

      // Sinon → on ferme les autres avant de charger
      closeOtherUpgrades(popup.modalId);
    }

    fetch(popup.phpFile)
      .then((res) => res.text())
      .then((html) => {
        modal.innerHTML = html;
        modal.style.display = "block";
        document.body.style.overflow = "hidden";

        // ############# AMÉLIORATIONS ###################
        if (upgradesBtns.includes(buttonId)) {
          setupUpgradeButton(modal, "baseUpgradesPerClicBtn", LS_KEYS.base);
          setupUpgradeButton(modal, "prestigeUpgradesPerClicBtn", LS_KEYS.prestige);
          setupUpgradeButton(modal, "mefianceUpgradesPerClicBtn", LS_KEYS.mefiance);

          const buyUpgradeBtns = document.querySelectorAll(".buy-upgrade-btn");
          const baseUpgradesPerClicBtn = document.getElementById("baseUpgradesPerClicBtn");

          buyUpgradeBtns.forEach(btn => {
            btn.addEventListener("click", () => {
              const id = parseInt(btn.dataset.id, 10);
              const lvlTxt = document.getElementById("upgradeLvl-" + id);
              const priceTxt = document.getElementById("price-" + id);

              // Récupération niveau actuel depuis le texte affiché
              let lvl = parseInt(lvlTxt.textContent, 10);

              // Récupération du multiplicateur d'achat
              let multText = baseUpgradesPerClicBtn.textContent
                .split(":")[1]
                .replace("x", "")
                .trim();

              let nbPeluches = parseInt(localStorage.getItem("nbPeluches"), 10) || 0;
              const upgrades = JSON.parse(localStorage.getItem("upgrades")) || [];
              const upgrade = upgrades.find(u => u.ID_Amelioration === id);

              if (!upgrade) return;

              // Cas multiplicateur MAX
              if (multText === "max") {
                let totalCost = 0;
                let buyCount = 0;
                let tempLvl = lvl;

                // Calcule combien on peut acheter
                while (true) {
                  const nextPrice = upgrade.Cout_base + upgrade.Cout_mult * tempLvl;
                  if (totalCost + nextPrice > nbPeluches) break;

                  totalCost += nextPrice;
                  buyCount++;
                  tempLvl++;
                }

                if (buyCount === 0) {
                  btn.style.backgroundColor = "red";
                  playSound("assets/sounds/pou_nah.mp3");
                  setTimeout(() => btn.style.backgroundColor = "", 200);
                  return;
                }

                // Application de l'achat
                lvl += buyCount;
                nbPeluches -= totalCost;

                btn.style.backgroundColor = "green";
                playSound("assets/sounds/click.mp3");
                setTimeout(() => btn.style.backgroundColor = "", 200);
              }
              // Cas multiplicateur normal (1, 10, 100, 500)
              else {
                const mult = parseInt(multText, 10);
                let totalCost = 0;

                // Calcule le coût total pour acheter 'mult' niveaux
                for (let i = 0; i < mult; i++) {
                  totalCost += upgrade.Cout_base + upgrade.Cout_mult * (lvl + i);
                }

                if (nbPeluches < totalCost) {
                  btn.style.backgroundColor = "red";
                  playSound("assets/sounds/pou_nah.mp3");
                  setTimeout(() => btn.style.backgroundColor = "", 200);
                  return;
                }

                // Application de l'achat
                lvl += mult;
                nbPeluches -= totalCost;

                btn.style.backgroundColor = "green";
                playSound("assets/sounds/click.mp3");
                setTimeout(() => btn.style.backgroundColor = "", 200);
              }

              // Sauvegardes
              setNbPeluches(nbPeluches);
              lvlTxt.textContent = lvl;

              // Recalcul des prix selon le multiplicateur actuel
              const currentMult = baseUpgradesPerClicBtn.textContent
                .split(":")[1]
                .replace("x", "")
                .trim();
              updatePrices(currentMult);

              btn.blur();
            });
          });
        }


        // ############# SETTINGS ###################
        if (buttonId === "settingsBtn") {
          const muteBtn = document.querySelector(".volumeBtn");

          if (muteBtn) {
            updateMuteUI();

            muteBtn.addEventListener("click", () => {
              setMute(!isMuted());
              updateMuteUI();
              updateMusicState();
            });
          }
        }

        // ############# CODE COMMUN À TOUS LES MODALS ###################
        // Réattache les événements close pour le contenu chargé dynamiquement
        modal.querySelectorAll(".close").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            // si modal d'amélioration : fermer seulement ce modal
            if (upgradesModalIds.includes(popup.modalId)) {
              modal.style.display = "none";
              // si plus aucun modal ouvert, restaurer scroll
              const stillOpen = Object.values(popups).some((p) => {
                const m = document.getElementById(p.modalId);
                return m && m.style.display === "block";
              });
              if (!stillOpen) document.body.style.overflow = "";
            } else {
              closeAllPopUps();
            }
            btn.blur();
          });
        });
      })
      .catch((err) => console.error("Erreur chargement popup :", err));
  }

  function updatePrices(mult) {
    const upgrades = JSON.parse(localStorage.getItem("upgrades")) || [];

    upgrades.forEach(upgrade => {
      const id = upgrade.ID_Amelioration;
      const priceTxt = document.getElementById("price-" + id);
      const lvlTxt = document.getElementById("upgradeLvl-" + id);

      if (!priceTxt || !lvlTxt) return;

      const currentLvl = parseInt(lvlTxt.textContent, 10);

      if (mult === "max") {
        // Affiche le prix du prochain niveau
        const nextPrice = upgrade.Cout_base + upgrade.Cout_mult * currentLvl;
        priceTxt.textContent = nextPrice + " (max)";
      } else {
        const multInt = parseInt(mult, 10);
        let totalCost = 0;

        // Calcule le coût total pour acheter 'mult' niveaux
        for (let i = 0; i < multInt; i++) {
          totalCost += upgrade.Cout_base + upgrade.Cout_mult * (currentLvl + i);
        }

        priceTxt.textContent = totalCost;
      }

      priceTxt.dataset.base = upgrade.Cout_base + upgrade.Cout_mult * currentLvl;
    });
  }

  function onNbPeluchesChange(value) {
    document.getElementById("cptPeluches").textContent = "nb peluches : " + value;
  }


  // Attache les événements click pour chaque bouton
  Object.keys(popups).forEach((btnId) => {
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
  window.addEventListener("click", (e) => {
    let clickedNonSpecialBackdrop = false;
    Object.values(popups).forEach((popup) => {
      const modal = document.getElementById(popup.modalId);
      if (modal && e.target === modal) {
        if (!upgradesModalIds.includes(popup.modalId)) {
          clickedNonSpecialBackdrop = true;
        }
      }
    });

    if (clickedNonSpecialBackdrop) closeAllPopUps();
  });



  // ###########################################################
  // ######################## PARAMETRES #######################
  // ###########################################################

  //############## Mute/unmute ##############
  const LS_MUTE_KEY = "settings.mute";

  if (localStorage.getItem(LS_MUTE_KEY) === null) {
    setMute(false);
  }
  const bgMusic = new Audio("assets/sounds/Whistlestop_Rails.mp3");
  bgMusic.loop = true;

  function isMuted() {
    return localStorage.getItem(LS_MUTE_KEY) === "true";
  }

  function setMute(value) {
    localStorage.setItem(LS_MUTE_KEY, value);
  }

  function playSound(src, volume = 1) {
    if (isMuted()) return;

    const audio = new Audio(src);
    audio.volume = volume;
    audio.play();
  }

  function updateMuteUI() {
    const muteBtnImg = document.querySelector(".volumeBtn").querySelector("img");
    if (!muteBtnImg) return;

    muteBtnImg.setAttribute("src", isMuted() ? "assets/images/icons/sound0-icon.png" : "assets/images/icons/sound2-icon.png");
  }

  function updateMusicState() {
    bgMusic.volume = getVolume();

    if (isMuted()) {
      bgMusic.pause();
    } else {
      bgMusic.play().catch(() => {
        // autoplay bloqué tant que l'user n'a pas cliqué
      });
    }
  }

  function getVolume() {
    return parseFloat(localStorage.getItem("settings.volume")) || 1;
  }

  document.addEventListener("click", () => {
    updateMusicState();
  }, { once: true });








  // ###########################################################
  // ######################## DIALOGUES ########################
  // ###########################################################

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

  const dialogueEvenement = {
    event_start: ["Je le sens...", "Jaloux...", "Il arrive !"],
  };
  const paliers = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
  const dialoguesParPalier = {
    [paliers[0]]: [
      paliers[0] +
      " peluches… ma gloire revient ! Jaloux doit déjà me regarder depuis sa salle 10.",
      "Vous avancez plus vite que la correction des copies d’Analyse des exigences !",
      "Il y a quelque chose à propos de Gribouille… mais je ne peux pas encore tout dire.",
      "Mon cousin et moi avions tenté un duo 'Nous retombons toujours sur nos pattes' mais l’influence de Gribouille était trop forte.",
    ],
    [paliers[1]]: [
      paliers[1] +
      " peluches ! Je sens la jalousie tendre de Jaloux, bien cachée dans la salle 10.",
      "Gribouille brille… mais je commence à comprendre pourquoi il a été créé.",
      "Chaque peluche me rapproche de la mémoire des humains !",
    ],
    [paliers[2]]: [
      paliers[2] + " peluches ! La poussière de l’oubli disparaît…",
      "Jaloux était jaloux de moi…",
      "Oui, Gribouille a été créé par lui pour rivaliser avec un dieu des peluches.",
      "Ah, le 12… un numéro légendaire, mais ce clic est encore plus épique !",
    ],
    [paliers[3]]: [
      paliers[3] + " peluches ! Les humains recommencent à murmurer mon nom.",
      "Jaloux pensait qu’une peluche pourrait me surpasser… quel erreur.",
      "Chaque peluche est une étape vers la gloire !",
    ],
    [paliers[4]]: [
      paliers[4] + " peluches ! Ma légende revient !",
      "Tu es un héros, humain.",
      "Même Gribouille ne peut pas arrêter ma montée !",
      "Le 12 porte chance aux vrais fans.",
    ],
    [paliers[5]]: [
      paliers[5] + " peluches ! Ma gloire perce enfin les nuages.",
      "Gribouille essaie de briller… pauvre création née d’un cœur jaloux.",
      "Chaque clic renforce mon histoire.",
    ],
    [paliers[6]]: [
      paliers[6] + " peluches ! On murmure mon nom dans tout le BUT.",
      "Même Jaloux doit l'entendre pendant son cours.",
      "Ah le 12… un chiffre presque aussi mythique que moi !",
    ],
    [paliers[7]]: [
      paliers[7] + " peluches ! Ma renaissance est proche.",
      "Gribouille peut briller… mais il n’a jamais été premier.",
      "Chaque peluche est une victoire contre cet être remplis de malice.",
    ],
    [paliers[8]]: [
      paliers[8] + " peluches ! Mon nom résonne à travers le monde.",
      "Gribouille reste le produit d’une jalousie humaine.",
      "Le 12… toujours un bon signe pour les vrais héros.",
    ],
    [paliers[9]]: [
      paliers[9] + " peluches ! La gloire est revenue !",
      "Même Jaloux doit l’admettre à contrecœur.",
      "Chaque clic rapproche l’humanité de la vraie légende des peluches.",
      "Le 12 restera toujours notre clin d’œil secret.",
    ],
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

  let dialogueEnCours = false;

  function vérifierDialogue(totalPeluches) {
    const paliers = Object.keys(dialoguesParPalier)
      .map(Number)
      .sort((a, b) => a - b);

    for (const palier of paliers) {
      //  Cas 1 : au dessus d'un palier validé
      if (totalPeluches > palier && !paliersDéjàDéclenchés.has(palier)) {
        dialoguesParPalier[palier].forEach((texte) => {
          afficherDialogueInstantané(texte); // affichage sans délai
        });
        paliersDéjàDéclenchés.add(palier);
      }

      //  Cas 2 : atteinte de palier animation
      if (totalPeluches === palier && !paliersDéjàDéclenchés.has(palier)) {
        if (!dialogueEnCours) {
          dialogueEnCours = true;
          jouerDialogueAvecDelai([...dialoguesParPalier[palier]]);
          setTimeout(() => {
            dialogueEnCours = false;
          }, dialoguesParPalier[palier].length * 3000);
          paliersDéjàDéclenchés.add(palier);
        }
      }
    }
  }

  //############# Evenement ###################
  let eventUnlocked = false;
  let eventRunning = false;
  let headsClicked = 0;
  let clickMultiplier = localStorage.getItem("clickMult") || 1;

  /* ---- Déclenchement du dialogue à 350 ---- */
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
    const eventDuration = 6000; // durée de l'event
    const spawnRate = 300; // intervalle entre les têtes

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
    head.style.left = Math.random() * 90 + "vw"; // position aléatoire de spawn des têtes

    // Vitesse aléatoire ()
    const speed = 2 + Math.random() * 3;
    head.style.transition = `top ${speed}s linear`;
    document.body.appendChild(head);

    setTimeout(() => {
      head.style.top = "110vh";
    }, 50);

    // Clique sur la tête
    const removeHead = () => {
      if (!head.dataset.clicked) {
        headsClicked++;
        head.dataset.clicked = "1";
        head.remove();
      }
    };
    head.addEventListener("mousedown", removeHead);
    head.addEventListener("touchstart", removeHead);

    // Retire automatiquement la tête
    setTimeout(() => head.remove(), speed * 1000 + 200);
  }

  function endEvent() {
    const needed = 12; // nombre de têtes à cliquer pour bonus
    if (headsClicked >= needed) activateBonus();
    eventRunning = false;
  }

  function activateBonus() {
    clickMultiplier = 2;
    setTimeout(() => (clickMultiplier = 1), 12000); // 12s bonus
  }




  //###########################################
  //############# Clic sur beboule ############
  //###########################################

  const clickableBeboule = document.getElementById("clickableBeboule");
  let counter = parseInt(localStorage.getItem("nbPeluches"));

  if (isNaN(counter)) {
    //securite si y'a du texte autre que des nombres dans le compteur
    counter = 0;
  }
  vérifierDialogue(counter);
  checkEventUnlock();
  cptPeluches.textContent = "nb peluches : " + counter;

  clickableBeboule.addEventListener("click", () => {
    counter = parseInt(localStorage.getItem("nbPeluches")) + clickMultiplier;
    //counter += clickMultiplier;
    setNbPeluches(counter);
    clickableBeboule.blur();
    vérifierDialogue(counter);
    checkEventUnlock();
  });

  //############# Espace ou entrée pour incrémenter ###################
  let spacePressed = false,
    enterPressed = false;

  document.addEventListener("keydown", (e) => {
    if (e.key === " " && !spacePressed) {
      spacePressed = true;
      counter = parseInt(localStorage.getItem("nbPeluches")) + clickMultiplier;
      //counter += clickMultiplier;
      setNbPeluches(counter);
      vérifierDialogue(counter);
      checkEventUnlock();
    }
  });
  document.addEventListener("keyup", (e) => {
    if (e.key === " ") {
      spacePressed = false;
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !enterPressed) {
      enterPressed = true;
      counter = parseInt(localStorage.getItem("nbPeluches")) + clickMultiplier;
      //counter += clickMultiplier;
      setNbPeluches(counter);
      vérifierDialogue(counter);
    }
  });
  document.addEventListener("keyup", (e) => {
    if (e.key === " ") spacePressed = false;
    if (e.key === "Enter") enterPressed = false;
  });

  //multiplicateur d'améliorations
  const LS_KEYS = {
    base: "upgrades.baseMult",
    prestige: "upgrades.prestigeMult",
    mefiance: "upgrades.mefianceMult",
  };

  function readIndexFromLS(key, fallback = 0) {
    const v = localStorage.getItem(key);
    const n = v === null ? fallback : parseInt(v, 10);
    return Number.isInteger(n) && n >= 0 && n < upgradesMult.length
      ? n
      : fallback;
  }
  function writeIndexToLS(key, idx) {
    localStorage.setItem(key, String(idx));
  }

  function setupUpgradeButton(modal, btnId, lsKey) {
    const btn = modal.querySelector("#" + btnId);
    if (!btn) return;

    if (btn.dataset.upgradeInit === "1") {
      // déjà initialisé (évite double-attachement)
      const idxExisting = readIndexFromLS(lsKey, 0);
      btn.dataset.multIndex = String(idxExisting);
      const vExisting =
        upgradesMult[idxExisting] === -1 ? "ma" : upgradesMult[idxExisting];
      btn.textContent = "Achat d'améliorations : " + vExisting + "x";
      return;
    }

    let idx = readIndexFromLS(lsKey, 0);
    btn.dataset.multIndex = String(idx);

    const updateText = () => {
      const val = upgradesMult[idx] === -1 ? "ma" : upgradesMult[idx];
      btn.textContent = "Achat d'améliorations : " + val + "x";
      updatePrices(val);
    };

    updateText();

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      idx = (idx + 1) % upgradesMult.length;
      btn.dataset.multIndex = String(idx);
      writeIndexToLS(lsKey, idx);
      updateText();
      btn.blur();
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
    } else {
      pwdTxt.setAttribute("type", "text");
      togglePwd.classList.remove("fa-eye-slash");
      togglePwd.classList.add("fa-eye");
    }
  });
} catch (error) { }

function cleanLegacyStorage() {
  localStorage.removeItem("Peluche");
}

document.addEventListener("DOMContentLoaded", () => {
  cleanLegacyStorage();
});


/* =========================
   SCRIPT.JS COMPLET (MODIFIÉ)
   Seules les modifications pour nbPeluches sont appliquées
========================= */

document.addEventListener("DOMContentLoaded", () => {

  // --- TON CODE EXISTANT POUR POPUPS, UPGRADES, DIALOGUES, EVENTS ---
  /* ... tout ton code original pour modals, dialogues, clics, upgrades ... */

  // ###########################################
  // ############# Clic sur beboule ############
  // ###########################################

  const clickableBeboule = document.getElementById("clickableBeboule");
  let counter = parseInt(localStorage.getItem("nbPeluches"));

  if (isNaN(counter)) counter = 0;
  vérifierDialogue(counter);
  checkEventUnlock();
  cptPeluches.textContent = "nb peluches : " + counter;

  clickableBeboule.addEventListener("click", () => {
    counter = parseInt(localStorage.getItem("nbPeluches")) + clickMultiplier;
    setNbPeluches(counter);
    clickableBeboule.blur();
    vérifierDialogue(counter);
    checkEventUnlock();
  });

  // ############# Espace ou entrée pour incrémenter ###################
  let spacePressed = false, enterPressed = false;
  document.addEventListener("keydown", (e) => {
    if (e.key === " " && !spacePressed) {
      spacePressed = true;
      counter = parseInt(localStorage.getItem("nbPeluches")) + clickMultiplier;
      setNbPeluches(counter);
      vérifierDialogue(counter);
      checkEventUnlock();
    }
    if (e.key === "Enter" && !enterPressed) {
      enterPressed = true;
      counter = parseInt(localStorage.getItem("nbPeluches")) + clickMultiplier;
      setNbPeluches(counter);
      vérifierDialogue(counter);
    }
  });
  document.addEventListener("keyup", (e) => {
    if (e.key === " ") spacePressed = false;
    if (e.key === "Enter") enterPressed = false;
  });

  // ######################## LOCAL STORAGE API ########################
  function getRessources() {
    return JSON.parse(localStorage.getItem("ressources") || "{}");
  }

  function saveRessources(ressources) {
    localStorage.setItem("ressources", JSON.stringify(ressources));
  }

  function setNbPeluches(value) {
    const ressources = getRessources();
    ressources.nbPeluches = value;
    saveRessources(ressources);
    onNbPeluchesChange(value);
  }

  function onNbPeluchesChange(value) {
    document.getElementById("cptPeluches").textContent = "nb peluches : " + value;
  }

  // Nettoyage des anciennes clés legacy
  function cleanLegacyStorage() {
    localStorage.removeItem("Peluche");
    // On laisse nbPeluches intact
  }

  cleanLegacyStorage(); // au chargement

  // ######################## MAPPING SERVEUR → FRONT ########################
  function mapKeyFromServer(key) {
    switch(key) {
      case "Peluche": return "nbPeluches";
      case "Prestige": return "prestige";
      case "Méfiance": return "mefiance";
      default: return key;
    }
  }

  // ######################## WEBSOCKET ########################
  const ws = new WebSocket("ws://localhost:8081");

  ws.onopen = () => {
    console.log("Connecté au WebSocket");
    ws.send(JSON.stringify({ action: "identify", user_id: USER_ID }));
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    const ressources = getRessources();

    switch (data.type) {

      case "sync_all":
        const ressourcesToSave = {};
        Object.entries(data.resources).forEach(([key, value]) => {
          const mappedKey = mapKeyFromServer(key);
          ressourcesToSave[mappedKey] = value;
        });
        saveRessources(ressourcesToSave);
        cleanLegacyStorage();
        updateUIFromStorage();
        break;

      case "update_resource":
        const mappedKey = mapKeyFromServer(data.key);
        ressources[mappedKey] = data.value;
        saveRessources(ressources);
        updateUIFromStorage();
        break;

      default:
        console.warn("Type WS inconnu :", data.type);
    }
  };

  ws.onerror = (e) => console.error("WS Error :", e);
  ws.onclose = () => console.warn("WebSocket fermé");

  // ######################## UI UPDATE ########################
  function updateUIFromStorage() {
    const ressources = getRessources();
    const peluchesEl = document.querySelector("#cptPeluches");
    if (peluchesEl) peluchesEl.textContent = "nb peluches : " + (ressources.nbPeluches || 0);
    // Ici tu peux ajouter Prestige, Méfiance, upgrades, etc.
  }

  // Le reste de ton code (upgrades, dialogues, events, etc.) reste inchangé
});

