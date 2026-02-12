import { SuccessTracker } from './SuccessTracker.js';
import { initRessources } from './storage.js';
import {
  paliers,
  dialoguesParPalier,
  dialogueEvenement,
  ajouterDialogue,
  jouerDialogueAvecDelai,
  afficherDialogueInstantané,
  vérifierDialogue,
  dialogueEnCours,
  paliersDéjàDéclenchés,
} from './dialogues.js';


const ressources = initRessources();
const tracker = new SuccessTracker();

document.addEventListener("DOMContentLoaded", async () => {
  let dialogueEnCours = false;

  let paliersDéjàDéclenchés = new Set();

  let spacePressed = false,
    enterPressed = false;


  //  CHARGER LES UPGRADES DEPUIS LA BDD AU DÉMARRAGE
  async function loadUpgrades() {
    try {
      const response = await fetch("get-upgrades.php");

      if (!response.ok) {
        console.error("❌ Erreur chargement upgrades");
        return;
      }

      const upgrades = await response.json();
      localStorage.setItem("upgrades", JSON.stringify(upgrades));

      console.log("✅ Upgrades chargés depuis BDD:", upgrades.length);
      upgrades.forEach((u) => {
        console.log(`  - ${u.nom_amelioration}: niveau ${u.Niveau}`);
      });
    } catch (error) {
      console.error("❌ Erreur fetch upgrades:", error);
    }
  }

  // ✅ CHARGER AVANT TOUT LE RESTE
  await loadUpgrades();

  const ressources = initRessources();
  let counter = ressources.nbPeluches;

  let eventUnlocked = false;

  let eventRunning = false;

  let headsClicked = 0;

  let clickMultiplier = 1;
  let prestigeMultiplier = 1;
  let mefianceMultiplier = 1;

  let factoryLevel = 0; // Niveau de l'usine
  let factoryInterval = null;

  recomputeMultipliers();

  let tempClickBonus = 1;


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

  const LS_MUTE_KEY = "settings.mute";

  const bgMusic = new Audio("assets/sounds/Whistlestop_Rails.mp3");

  const clickableBeboule = document.getElementById("clickableBeboule");

  let totalPeluches = JSON.parse(localStorage.getItem("ressources")).nbPeluches;

  //multiplicateur d'améliorations
  const LS_KEYS = {
    base: "upgrades.baseMult",
    prestige: "upgrades.prestigeMult",
    mefiance: "upgrades.mefianceMult",
  };

  function setNbPeluches(value) {
    const ressources = getRessources();

    ressources.nbPeluches = value;
    saveRessources(ressources);

    // Mettre à jour counter
    counter = value;

    document.getElementById("cptPeluches").textContent =
      "nb peluches : " + value;

    //activer le flag pour ignorer la prochaine synchro
    ignoreNextSync = true;

    //désactiver après 1 seconde
    setTimeout(() => {
      ignoreNextSync = false;
    }, 1000);

    //si WebSocket est connecté, envoyer au serveur
    if (window.ws && window.ws.readyState === WebSocket.OPEN) {
      window.ws.send(
        JSON.stringify({
          action: "update_peluches",
          value: value,
        }),
      );
    }
  }

  function setNbPrestiges(value) {
    const ressources = getRessources();
    ressources.prestige = value;
    saveRessources(ressources);

    // Mettre à jour counter
    counter = value;

    document.getElementById("cptNivPrestige").textContent =
      "niveau prestige : " + value;

    //activer le flag pour ignorer la prochaine synchro
    ignoreNextSync = true;

    //désactiver après 1 seconde
    setTimeout(() => {
      ignoreNextSync = false;
    }, 1000);

    //si WebSocket est connecté, envoyer au serveur
    if (window.ws && window.ws.readyState === WebSocket.OPEN) {
      window.ws.send(
        JSON.stringify({
          action: "update_prestige",
          value: value,
        }),
      );
    }
  }

  function setNbMefiances(value) {
    const ressources = getRessources();
    ressources.mefiance = value;
    saveRessources(ressources);

    // Mettre à jour counter
    counter = value;

    document.getElementById("cptNivMefiance").textContent =
      "niveau méfiance : " + value;

    //activer le flag pour ignorer la prochaine synchro
    ignoreNextSync = true;

    //désactiver après 1 seconde
    setTimeout(() => {
      ignoreNextSync = false;
    }, 1000);

    //si WebSocket est connecté, envoyer au serveur
    if (window.ws && window.ws.readyState === WebSocket.OPEN) {
      window.ws.send(
        JSON.stringify({
          action: "update_mefiance",
          value: value,
        }),
      );
    }
  }

  function recomputeMultipliers() {
    clickMultiplier = 1;
    prestigeMultiplier = 1;
    mefianceMultiplier = 1;

    const upgrades = JSON.parse(localStorage.getItem("upgrades")) || [];
    upgrades.forEach((u) => {
      applyUpgradeEffect(u.ID_Amelioration, u.Niveau);
    });

    // ✅ NOUVEAU : Mettre à jour l'usine après recalcul
    updateFactory();
  }

  // Fonction pour sauvegarder le niveau d'une amélioration
  function upgradeLvlToLocalStorage(id, newLevel) {
    const upgrades = JSON.parse(localStorage.getItem("upgrades")) || [];
    const upgrade = upgrades.find((u) => u.ID_Amelioration === id);

    if (upgrade) {
      upgrade.Niveau = newLevel;
      localStorage.setItem("upgrades", JSON.stringify(upgrades));
      console.log(`✅ Amélioration ${id} → niveau ${newLevel}`);

      //sauvegarder dans la BD
      fetch("save-upgrade.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          upgrade_id: id,
          new_level: newLevel,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            console.log(
              `💾 Niveau ${newLevel} sauvegardé en BDD pour upgrade ${id}`,
            );
          }
        })
        .catch((err) => {
          console.error("❌ Erreur save BDD:", err);
        });
    } else {
      console.error(`❌ Amélioration ${id} introuvable`);
    }
  }

  function restoreUpgradeLevels() {
    const upgrades = JSON.parse(localStorage.getItem("upgrades")) || [];

    upgrades.forEach((upgrade) => {
      const id = upgrade.ID_Amelioration;
      const lvlTxt = document.getElementById("upgradeLvl-" + id);
      const priceTxt = document.getElementById("price-" + id);

      if (lvlTxt) {
        const savedLevel = upgrade.Niveau || 0;
        lvlTxt.textContent = savedLevel;
        console.log(`✅ Restauré amélioration ${id} → niveau ${savedLevel}`);
      }

      // Recalculer le prix en fonction du niveau actuel
      if (priceTxt && upgrade.Niveau) {
        const nextPrice =
          upgrade.Cout_base + upgrade.Cout_mult * upgrade.Niveau;
        priceTxt.textContent = nextPrice;
      }
    });
  }

  function applyUpgradeEffect(upgrade_id, niveau = null) {
    const upgrades = JSON.parse(localStorage.getItem("upgrades")) || [];
    const upgrade = upgrades.find((u) => u.ID_Amelioration === upgrade_id);
    if (!upgrade) return;

    const lvl = niveau ?? upgrade.Niveau;
    const valeurTotale = upgrade.Valeur_effet * lvl;
    const effect = upgrade.Description.split("//").at(-1).trim();

    switch (effect) {
      case "appc": //Augmentation Peluches Par Clic
        clickMultiplier += valeurTotale;
        break;
      case "agdp": //Augmentation Gain De Prestige
        prestigeMultiplier += valeurTotale;
        break;
      case "agdm": //Augmentation Gain De Méfiances
        mefianceMultiplier += valeurTotale;
        break;
      case "auap": //Augmentation Usine A Peluches
        // L'usine sera recalculée après recomputeMultipliers
        break;
      case "dpdm": //Diminution Perte De Méfiance
        break;
    }
  }

  function getFinalClickMultiplier() {
    return clickMultiplier * tempClickBonus;
  }


  // Création d'une seule connexion WS globale
  if (!window.ws) {
    window.ws = new WebSocket("ws://localhost:8081");

    window.ws.onopen = () => {
      console.log("Connecté au WebSocket");
      ws.send(JSON.stringify({ action: "identify", user_id: USER_ID }));
    };

    let ignoreNextSync = false;

    window.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      // ✅ Si on vient de modifier localement, ignorer la réponse du serveur
      if (
        ignoreNextSync &&
        (data.type === "sync_all" || data.type === "update_resource")
      ) {
        console.log("⏭️ Synchro ignorée (modification locale récente)");
        ignoreNextSync = false;
        return;
      }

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

    window.ws.onerror = (e) => console.error("WS Error :", e);
    window.ws.onclose = () => console.warn("WebSocket fermé");
  }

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

    // VÉRIFICATION pour les modals d'amélioration
    if (upgradesBtns.includes(buttonId)) {
      const isAlreadyOpen = modal.style.display === "block";

      if (isAlreadyOpen) {
        modal.style.display = "none";
        document.body.style.overflow = "";
        return;
      }

      closeOtherUpgrades(popup.modalId);
    }

    fetch(popup.phpFile)
      .then((res) => res.text())
      .then((html) => {
        modal.innerHTML = html;
        modal.style.display = "block";
        document.body.style.overflow = "hidden";

        // ############# SHOP ###################
        if (buttonId === "shopBtn") {
          // ✅ APPELER initializeShop() APRÈS LE CHARGEMENT DU SHOP
          setTimeout(() => {
            initializeShop();
          }, 100);
        }

        if (buttonId === "profilBtn") {
          const tempsJeuEl = modal.querySelector("#tempsJeu");

          updateProfilStats();

          // Fonction pour formater les secondes
          function formatSecondsVerbose(seconds) {
            const h = Math.floor(seconds / 3600);
            const m = Math.floor((seconds % 3600) / 60);
            const s = seconds % 60;
            return `${h} h ${m} min ${s} s`;
          }

          // Fonction pour mettre à jour l'affichage
          function updateTempsJeuUI(seconds) {
            if (tempsJeuEl) {
              tempsJeuEl.textContent =
                "Temps de jeu : " + formatSecondsVerbose(seconds);
            }
          }

          // Affichage initial depuis dataset
          let tempsInitial = 0;
          if (tempsJeuEl) {
            tempsInitial = parseInt(tempsJeuEl.dataset.seconds) || 0;
            updateTempsJeuUI(tempsInitial);
          }

          // Écoute des messages WebSocket pour le temps de jeu
          if (window.ws) {
            window.ws.addEventListener("message", (event) => {
              try {
                const data = JSON.parse(event.data);

                // Type envoyé par le serveur WebSocket pour le temps total
                if (data.type === "update_playtime") {
                  updateTempsJeuUI(data.seconds);
                }
              } catch (err) {
                console.error("Erreur parsing message WS :", err);
              }
            });
          }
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
        modal.querySelectorAll(".close").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();

            if (upgradesModalIds.includes(popup.modalId)) {
              modal.style.display = "none";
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

    upgrades.forEach((upgrade) => {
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

        // Calcule le coût total pour 'mult' niveaux
        for (let i = 0; i < multInt; i++) {
          totalCost += upgrade.Cout_base + upgrade.Cout_mult * (currentLvl + i);
        }

        priceTxt.textContent = totalCost;
      }
    });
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

  if (localStorage.getItem(LS_MUTE_KEY) === null) {
    setMute(false);
  }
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
    const muteBtnImg = document
      .querySelector(".volumeBtn")
      .querySelector("img");
    if (!muteBtnImg) return;

    muteBtnImg.setAttribute(
      "src",
      isMuted()
        ? "assets/images/icons/sound0-icon.png"
        : "assets/images/icons/sound2-icon.png",
    );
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

  document.addEventListener(
    "click",
    () => {
      updateMusicState();
    },
    { once: true },
  );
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

  if (isNaN(counter)) {
    //securite si y'a du texte autre que des nombres dans le compteur
    counter = 0;
  }
  vérifierDialogue(counter);
  checkEventUnlock();

  cptPeluches.textContent = "nb peluches : " + counter;
  // En haut du script
  if (!window.listenersAttached) {
    window.listenersAttached = true;

    clickableBeboule.addEventListener("click", () => {
      const ressources = getRessources(); // lecture directe du LS
      let finalClick = getFinalClickMultiplier();
      const newPeluches = (ressources.nbPeluches || 0) + finalClick;
      if (finalClick > 0) {
        totalPeluches += finalClick;
        localStorage.setItem("totalPeluches", totalPeluches);
      }
      setNbPeluches(newPeluches);
      vérifierDialogue(newPeluches);
      checkEventUnlock();
      clickableBeboule.blur();
    });

    document.addEventListener("keydown", (e) => {
      if (
        (e.key === " " && !spacePressed) ||
        (e.key === "Enter" && !enterPressed)
      ) {
        const ressources = getRessources();
        let finalClick = getFinalClickMultiplier();
        const newPeluches = (ressources.nbPeluches || 0) + finalClick;
        if (finalClick > 0) {
          totalPeluches += finalClick;
          localStorage.setItem("totalPeluches", totalPeluches);
        }
        setNbPeluches(newPeluches);
        vérifierDialogue(newPeluches);
        checkEventUnlock();

        if (e.key === " ") spacePressed = true;
        if (e.key === "Enter") enterPressed = true;
      }
    });

    document.addEventListener("keyup", (e) => {
      if (e.key === " ") spacePressed = false;
      if (e.key === "Enter") enterPressed = false;
    });
  }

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

  function updateFactory() {
    const upgrades = JSON.parse(localStorage.getItem("upgrades")) || [];

    factoryLevel = 0;
    upgrades.forEach((u) => {
      const effect = u.Description.split("//").at(-1).trim();
      if (effect === "auap") {
        factoryLevel += u.Valeur_effet * (u.Niveau || 0);
      }
    });

    const factoryLevelEl = document.getElementById("factoryLevel");
    if (factoryLevelEl) {
      factoryLevelEl.textContent = factoryLevel;
    }

    if (factoryInterval) {
      clearInterval(factoryInterval);
      factoryInterval = null;
    }

    if (factoryLevel <= 0) return;

    const productionParSeconde = Math.ceil(factoryLevel / 5);
    console.log(
      "Usine produit " + productionParSeconde + " peluches par seconde",
    );

    let lastUpdate = Date.now();

    factoryInterval = setInterval(() => {
      const now = Date.now();
      const deltaSec = (now - lastUpdate) / 1000;
      lastUpdate = now;

      const ressources = getRessources();
      const newPeluches = Math.floor(
        (ressources.nbPeluches || 0) + productionParSeconde * deltaSec,
      );
      let finalClick = getFinalClickMultiplier();
      totalPeluches += finalClick;
      localStorage.setItem("totalPeluches", totalPeluches);
      setNbPeluches(newPeluches);
    }, 100);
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


// ######################## MAPPING SERVEUR → FRONT ########################
function mapKeyFromServer(key) {
  switch (key) {
    case "Peluche":
      return "nbPeluches";
    case "Prestige":
      return "prestige";
    case "Méfiance":
      return "mefiance";
    default:
      return key;
  }
}
// ######################## UI UPDATE ########################
function updateUIFromStorage() {
  const ressources = getRessources();
  const peluchesEl = document.querySelector("#cptPeluches");

  if (peluchesEl) {
    const nbPeluches = ressources.nbPeluches || 0;
    peluchesEl.textContent = "nb peluches : " + nbPeluches;
    counter = ressources.nbPeluches;
  }
}

function updateProfilStats() {
  const statsPeluche = document.getElementById("profil-stats-peluches");
  if (!statsPeluche) return;

  const statsPrestiges = document.getElementById("profil-stats-prestiges");
  if (!statsPrestiges) return;

  const statsMefiances = document.getElementById("profil-stats-mefiances");
  if (!statsMefiances) return;

  const statsCosmetiques = document.getElementById("profil-stats-cosmetiques");
  if (!statsCosmetiques) return;

  const statsSucces = document.getElementById("profil-stats-succes");
  if (!statsSucces) return;

  statsPeluche.textContent =
    "Peluches : " + (localStorage.getItem("totalPeluches") || 0);
}





