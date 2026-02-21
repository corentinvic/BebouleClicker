document.addEventListener("DOMContentLoaded", async () => {
  let dialogueEnCours = false;

  let paliersDéjàDéclenchés = new Set();

  let spacePressed = false,
    enterPressed = false;

  function initRessources() {
    const ressources = JSON.parse(localStorage.getItem("ressources")) || {};
    if (typeof ressources.nbPeluches !== "number") ressources.nbPeluches = 0;
    if (typeof ressources.prestige !== "number") ressources.prestige = 0;
    if (typeof ressources.mefiance !== "number") ressources.mefiance = 0;
    localStorage.setItem("ressources", JSON.stringify(ressources));
    return ressources;
  }

  // ✅ CHARGER LES UPGRADES DEPUIS LA BDD AU DÉMARRAGE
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

  // Initialiser les compteurs UI
  document.getElementById("cptPeluches").textContent =
    "nb peluches : " + (ressources.nbPeluches || 0);
  document.getElementById("cptNivPrestige").textContent =
    "niveau Prestige : " + (ressources.prestige || 0);
  document.getElementById("cptNivMefiance").textContent =
    "niveau Méfiance : " + (ressources.mefiance || 0);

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

  const conteneurDialogues = document.getElementById("dialogContainer");

  const listeDialogues = document.getElementById("dialogList");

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

    counter = value;
    document.getElementById("cptPeluches").textContent =
      "nb peluches : " + value;

    checkPrestigeGain();
    checkMefianceGain();

    ignoreNextSync = true;
    setTimeout(() => {
      ignoreNextSync = false;
    }, 1000);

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

  function gainPrestige(amount) {
    const ressources = getRessources();
    const finalAmount = Math.floor(amount * prestigeMultiplier);
    const newPrestige = (ressources.prestige || 0) + finalAmount;
    setNbPrestiges(newPrestige);

    // Animation ou notification visuelle
    showGainNotification("Prestige", finalAmount);
  }

  function checkPrestigeGain() {
    const ressources = getRessources();
    const peluches = ressources.nbPeluches || 0;
    const lastPrestigeCheck = parseInt(
      localStorage.getItem("lastPrestigeCheck") || "0",
    );

    // Gagner 1 prestige tous les 100 peluches
    if (Math.floor(peluches / 100) > Math.floor(lastPrestigeCheck / 100)) {
      const prestigeGained =
        Math.floor(peluches / 100) - Math.floor(lastPrestigeCheck / 100);
      gainPrestige(prestigeGained);
      localStorage.setItem("lastPrestigeCheck", peluches.toString());
    }
  }

  function gainMefiance(amount) {
    const ressources = getRessources();
    const finalAmount = Math.floor(amount * mefianceMultiplier);
    const newMefiance = (ressources.mefiance || 0) + finalAmount;
    setNbMefiances(newMefiance);

    // Animation ou notification visuelle
    showGainNotification("Méfiance", finalAmount);
  }

  function checkMefianceGain() {
    const ressources = getRessources();
    const peluches = ressources.nbPeluches || 0;
    const lastMefianceCheck = parseInt(
      localStorage.getItem("lastMefianceCheck") || "0",
    );

    if (Math.floor(peluches / 1000) > Math.floor(lastMefianceCheck / 1000)) {
      const MefianceGained =
        Math.floor(peluches / 1000) - Math.floor(lastMefianceCheck / 1000);
      gainMefiance(MefianceGained);
      localStorage.setItem("lastMefianceCheck", peluches.toString());
    }
  }

  function showGainNotification(type, amount) {
    const notification = document.createElement("div");
    notification.className = "gain-notification";
    notification.textContent = `+${amount} ${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20%;
        right: 20px;
        background-color: ${type === "Prestige" ? "#FFD700" : "#8B0000"};
        color: white;
        padding: 10px 20px;
        border-radius: 10px;
        font-size: 20px;
        font-weight: bold;
        animation: slideInRight 0.3s ease-out, fadeOut 0.5s ease-in 1.5s forwards;
        z-index: 10000;
    `;
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 2000);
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

  // 🔄 Remet à 0 les améliorations des types indiqués et sauvegarde en BDD
  function resetUpgradesByType(types) {
    const upgrades = JSON.parse(localStorage.getItem("upgrades")) || [];
    const resetIds = [];

    upgrades.forEach((u) => {
      if (types.includes(u.Type) && u.Niveau > 0) {
        u.Niveau = 0;
        resetIds.push(u.ID_Amelioration);
      }
    });

    if (resetIds.length === 0) return;

    localStorage.setItem("upgrades", JSON.stringify(upgrades));

    // Sauvegarder chaque reset en BDD
    resetIds.forEach((rid) => {
      fetch("save-upgrade.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upgrade_id: rid, new_level: 0 }),
      }).catch((err) => console.error("❌ Erreur reset BDD:", err));
    });

    // Mettre à jour l'UI si les éléments sont dans le DOM
    resetIds.forEach((rid) => {
      const lvlTxt = document.getElementById("upgradeLvl-" + rid);
      const priceTxt = document.getElementById("price-" + rid);
      const upgrade = upgrades.find((u) => u.ID_Amelioration === rid);
      if (lvlTxt) lvlTxt.textContent = 0;
      if (priceTxt && upgrade) priceTxt.textContent = upgrade.Cout_base;
    });

    recomputeMultipliers();
    console.log(
      `🔄 Reset améliorations [${types.join(", ")}] — ${resetIds.length} remises à 0`,
    );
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

  function ajouterDialogue(texte) {
    const bloc = document.createElement("div");
    bloc.classList.add("dialog");
    bloc.textContent = texte;
    listeDialogues.appendChild(bloc);

    conteneurDialogues.scrollTop = conteneurDialogues.scrollHeight;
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

  function afficherDialogueInstantané(texte) {
    const bloc = document.createElement("div");
    bloc.classList.add("dialog");
    bloc.textContent = texte;
    listeDialogues.appendChild(bloc);
  }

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

        // ############# AMÉLIORATIONS ###################
        if (upgradesBtns.includes(buttonId)) {
          // ✅ NOUVEAU : Restaurer les niveaux AVANT de setup les boutons
          restoreUpgradeLevels();

          setupUpgradeButton(modal, "baseUpgradesPerClicBtn", LS_KEYS.base);
          setupUpgradeButton(
            modal,
            "prestigeUpgradesPerClicBtn",
            LS_KEYS.prestige,
          );
          setupUpgradeButton(
            modal,
            "mefianceUpgradesPerClicBtn",
            LS_KEYS.mefiance,
          );

          const buyUpgradeBtns = document.querySelectorAll(".buy-upgrade-btn");
          const baseUpgradesPerClicBtn = document.getElementById(
            "baseUpgradesPerClicBtn",
          );

          // ✅ NOUVEAU : Recalculer les prix selon le multiplicateur actuel
          const currentMult =
            baseUpgradesPerClicBtn?.textContent
              .split(":")[1]
              .replace("x", "")
              .trim() || "1";
          updatePrices(currentMult);

          buyUpgradeBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
              const id = parseInt(btn.dataset.id, 10);
              const lvlTxt = document.getElementById("upgradeLvl-" + id);

              if (!lvlTxt) return;

              // Déterminer quel modal est ouvert et quel bouton multiplicateur utiliser
              let multButton = null;
              let modalType = null;

              if (
                document.getElementById("upgradesModal").style.display ===
                "block"
              ) {
                multButton = document.getElementById("baseUpgradesPerClicBtn");
                modalType = "normal";
              } else if (
                document.getElementById("prestigeModal").style.display ===
                "block"
              ) {
                multButton = document.getElementById(
                  "prestigeUpgradesPerClicBtn",
                );
                modalType = "prestige";
              } else if (
                document.getElementById("mefianceModal").style.display ===
                "block"
              ) {
                multButton = document.getElementById(
                  "mefianceUpgradesPerClicBtn",
                );
                modalType = "mefiance";
              }

              if (!multButton) return;

              let currentLevel = parseInt(lvlTxt.textContent, 10);
              let multText = multButton.textContent
                .split(":")[1]
                .replace("x", "")
                .trim();

              const upgrades =
                JSON.parse(localStorage.getItem("upgrades")) || [];
              const upgrade = upgrades.find((u) => u.ID_Amelioration === id);

              if (!upgrade) return;

              // Déterminer quelle ressource utiliser selon le type d'amélioration
              const ressources = getRessources();
              let currentResource = 0;

              switch (upgrade.Type) {
                case "normal":
                  currentResource = parseInt(ressources.nbPeluches, 10) || 0;
                  break;
                case "prestige":
                  currentResource = parseInt(ressources.prestige, 10) || 0;
                  break;
                case "mefiance":
                  currentResource = parseInt(ressources.mefiance, 10) || 0;
                  break;
                default:
                  currentResource = parseInt(ressources.nbPeluches, 10) || 0;
              }

              let quantity = 0;
              let totalCost = 0;

              // CAS 1 : MAX
              if (multText === "max") {
                let tempLevel = currentLevel;
                let tempCost = 0;

                while (true) {
                  const nextPrice =
                    upgrade.Cout_base + upgrade.Cout_mult * tempLevel;
                  if (tempCost + nextPrice > currentResource) break;

                  tempCost += nextPrice;
                  quantity++;
                  tempLevel++;
                }

                totalCost = tempCost;
              }
              // CAS 2 : Multiplicateur normal
              else {
                quantity = parseInt(multText, 10);

                for (let i = 0; i < quantity; i++) {
                  totalCost +=
                    upgrade.Cout_base + upgrade.Cout_mult * (currentLevel + i);
                }
              }

              // Vérifier si on peut acheter
              if (quantity === 0 || currentResource < totalCost) {
                btn.style.backgroundColor = "red";
                playSound("assets/sounds/pou_nah.mp3");
                setTimeout(() => (btn.style.backgroundColor = ""), 200);
                return;
              }

              // Application de l'achat
              const newLevel = currentLevel + quantity;
              const newResourceValue = currentResource - totalCost;

              // Sauvegarder le nouveau niveau
              upgradeLvlToLocalStorage(id, newLevel);

              // 🔄 Reset des améliorations inférieures selon le type acheté
              if (upgrade.Type === "prestige") {
                // Amélioration prestige → remet les améliorations normales (peluches) à 0
                resetUpgradesByType(["normal"]);
              } else if (upgrade.Type === "mefiance") {
                // Amélioration méfiance → remet les améliorations normales ET prestige à 0
                resetUpgradesByType(["normal", "prestige"]);
              }

              recomputeMultipliers();

              // Mettre à jour la bonne ressource
              switch (upgrade.Type) {
                case "normal":
                  setNbPeluches(newResourceValue);
                  break;
                case "prestige":
                  setNbPrestiges(newResourceValue);
                  break;
                case "mefiance":
                  setNbMefiances(newResourceValue);
                  break;
              }

              // Mise à jour UI
              lvlTxt.textContent = newLevel;

              // Animation succès
              btn.style.backgroundColor = "green";
              playSound("assets/sounds/click.mp3");
              setTimeout(() => (btn.style.backgroundColor = ""), 200);

              // Recalcul des prix
              const currentMult = multButton.textContent
                .split(":")[1]
                .replace("x", "")
                .trim();
              updatePrices(currentMult);

              console.log(
                `✅ Achat: ${quantity}x amélioration ${id} → niveau ${newLevel}`,
              );
              console.log(
                `💰 Coût: ${totalCost} ${upgrade.Type} | Reste: ${newResourceValue}`,
              );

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
    const needed = 12;
    if (headsClicked >= needed) {
      activateBonus();
    }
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
} catch (error) {}

// ######################## LOCAL STORAGE API ########################
function getRessources() {
  return JSON.parse(localStorage.getItem("ressources") || "{}");
}

function saveRessources(ressources) {
  localStorage.setItem("ressources", JSON.stringify(ressources));
}

// Nettoyage des anciennes clés legacy
function cleanLegacyStorage() {
  localStorage.removeItem("Peluche");
  // On laisse nbPeluches intact
}

cleanLegacyStorage(); // au chargement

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

// ###################################################
// ##################  Succes  #######################
// ###################################################
class SuccessTracker {
  constructor() {
    this.stats = this.loadStats();
  }

  // Charger les stats depuis localStorage ou API
  loadStats() {
    const saved = localStorage.getItem("gameStats");
    return saved
      ? JSON.parse(saved)
      : {
          totalClicks: 0,
          jaloux: 0,
          gribouilles: 0,
          upgrades: {},
          unclaimedSuccesses: [],
        };
  }

  // Sauvegarder les stats
  saveStats() {
    localStorage.setItem("gameStats", JSON.stringify(this.stats));
  }

  // Incrémenter les clics
  addClick() {
    this.stats.totalClicks++;
    this.saveStats();
    this.checkSuccesses();
  }

  // Vérifier les succès
  async checkSuccesses() {
    const conditions = {
      "Premier clic": () => this.stats.totalClicks >= 1,
      "Cliquer 67 fois": () => this.stats.totalClicks >= 67,
      "Cliquer 1212 fois": () => this.stats.totalClicks >= 1212,
      "Amasser 12 Jaloux": () => this.stats.jaloux >= 12,
      "Amasser 120 gribouilles": () => this.stats.gribouilles >= 120,
      "Acheter la 1ère amélioration": () =>
        Object.keys(this.stats.upgrades).length > 0,
      "Atteindre le niveau 12 sur une amélioration": () => {
        return Math.max(...Object.values(this.stats.upgrades)) >= 12;
      },
      "Atteindre le niveau 1212 sur une amélioration": () => {
        return Math.max(...Object.values(this.stats.upgrades)) >= 1212;
      },
    };

    for (const [name, condition] of Object.entries(conditions)) {
      if (condition() && !this.stats.unclaimedSuccesses.includes(name)) {
        await this.unlockSuccess(name);
      }
    }
  }

  // Débloquer un succès
  async unlockSuccess(name) {
    this.stats.unclaimedSuccesses.push(name);
    this.saveStats();

    // Envoyer au serveur
    await fetch("/api/unlock-success.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ success: name }),
    });

    // Afficher une notification
    this.showSuccessNotification(name);
  }

  // Afficher une notification
  showSuccessNotification(name) {
    const notification = document.createElement("div");
    notification.className = "success-notification";
    notification.innerHTML = `
          <h3>🏆 Succès débloqué !</h3>
          <p>${name}</p>
      `;
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 3000);
  }
}

// Utilisation
const tracker = new SuccessTracker();

// Fonction pour initialiser le shop
function initializeShop() {
  const categoryButtons = document.querySelectorAll(".shopCategoryName");
  const categoryContainers = document.querySelectorAll(".shopCategoryElements");

  console.log("Initialisation du shop...");
  console.log("Nombre de catégories:", categoryButtons.length);
  console.log("Nombre de conteneurs:", categoryContainers.length);

  // Masquer toutes les catégories au départ
  categoryContainers.forEach((container) => {
    container.classList.remove("shop-active");
    console.log("Container caché:", container.id);
  });

  // Activer la première catégorie (association)
  if (categoryButtons.length > 0 && categoryContainers.length > 0) {
    categoryButtons[0].classList.add("active");
    categoryContainers[0].classList.add("shop-active");
    console.log(
      "Première catégorie activée:",
      categoryButtons[0].textContent.trim(),
    );
  }

  // Ajouter les événements de clic sur chaque catégorie
  categoryButtons.forEach((button) => {
    button.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();

      const categoryName = this.getAttribute("data-category");
      console.log("Clic sur catégorie:", categoryName);

      // Générer l'ID du conteneur (même logique que dans shop.php)
      const categoryId =
        "shop-category-" + categoryName.replace(/[^a-zA-Z0-9_-]/g, "-");
      console.log("ID recherché:", categoryId);

      // Retirer la classe active de tous les boutons
      categoryButtons.forEach((btn) => btn.classList.remove("active"));

      // Ajouter la classe active au bouton cliqué
      this.classList.add("active");

      // Masquer tous les conteneurs
      categoryContainers.forEach((container) => {
        container.classList.remove("shop-active");
      });

      // Afficher le conteneur correspondant
      const selectedContainer = document.getElementById(categoryId);
      if (selectedContainer) {
        selectedContainer.classList.add("shop-active");
        console.log("✅ Conteneur affiché:", categoryId);
      } else {
        console.error("❌ Conteneur introuvable:", categoryId);
      }
    });
  });
}

// Initialiser quand le DOM est prêt
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeShop);
} else {
  initializeShop();
}

// Si le shop est chargé dynamiquement (dans une modal par exemple)
window.initializeShop = initializeShop;

// Gestion du changement de skin depuis le shop
document.addEventListener("DOMContentLoaded", function () {
  // Fonction pour changer le skin de Beboule
  function changeBebouleSkin(skinPath) {
    const clickableBeboule = document.getElementById("clickableBeboule");
    if (clickableBeboule) {
      // Change le background-image du bouton Beboule
      clickableBeboule.style.background = `url('${skinPath}') no-repeat center/contain`;

      // Sauvegarde le skin sélectionné dans localStorage pour persistance
      localStorage.setItem("selectedSkin", skinPath);

      console.log("Skin changé vers:", skinPath);
    }
  }

  // Fonction pour restaurer le skin sauvegardé au chargement
  function loadSavedSkin() {
    const savedSkin = localStorage.getItem("selectedSkin");
    if (savedSkin) {
      changeBebouleSkin(savedSkin);
    }
  }

  // Charge le skin sauvegardé au démarrage
  loadSavedSkin();

  // Écoute les clics sur les items du shop
  document.addEventListener("click", function (e) {
    // Vérifie si l'élément cliqué est un item du shop
    if (e.target.classList.contains("shop-item")) {
      const skinPath = e.target.src;
      changeBebouleSkin(skinPath);

      // Feedback visuel optionnel
      e.target.style.transform = "scale(0.95)";
      setTimeout(() => {
        e.target.style.transform = "";
      }, 150);

      // Notification optionnelle
      showSkinChangeNotification();
    }
  });

  // Fonction pour afficher une notification de changement de skin
  function showSkinChangeNotification() {
    // Vérifie si une notification existe déjà
    let notification = document.querySelector(".skin-change-notification");

    if (!notification) {
      notification = document.createElement("div");
      notification.className = "skin-change-notification";
      notification.textContent = "✓ Skin changé !";
      document.body.appendChild(notification);
    }

    // Style de la notification
    notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: #8fd689;
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            font-size: 18px;
            font-weight: bold;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
            opacity: 1;
        `;

    // Animation d'entrée
    const styleSheet = document.createElement("style");
    styleSheet.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes fadeOut {
                to {
                    opacity: 0;
                    transform: translateX(100%);
                }
            }
        `;
    if (!document.querySelector("#skin-notification-styles")) {
      styleSheet.id = "skin-notification-styles";
      document.head.appendChild(styleSheet);
    }

    // Fait disparaître la notification après 2 secondes
    setTimeout(() => {
      notification.style.animation = "fadeOut 0.3s ease-in forwards";
      setTimeout(() => {
        notification.remove();
      }, 300);
    }, 2000);
  }

  // Fonction pour obtenir la catégorie du skin (optionnel)
  function getSkinCategory(skinPath) {
    // Extrait la catégorie depuis le chemin (ex: assets/images/skins/couleurs/...)
    const pathParts = skinPath.split("/");
    const categoryIndex = pathParts.indexOf("skins") + 1;
    return categoryIndex < pathParts.length
      ? pathParts[categoryIndex]
      : "unknown";
  }

  // Fonction pour sauvegarder le skin dans la base de données (si nécessaire)
  function saveSkinToDatabase(skinPath) {
    // Cette fonction peut être utilisée pour sauvegarder le skin côté serveur
    if (typeof USER_ID !== "undefined") {
      fetch("save_skin.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: USER_ID,
          skin_path: skinPath,
        }),
      })
        .then((response) => response.json())
        .then((data) => {
          console.log("Skin sauvegardé:", data);
        })
        .catch((error) => {
          console.error("Erreur lors de la sauvegarde:", error);
        });
    }
  }

  // Export des fonctions pour utilisation externe si nécessaire
  window.changeBebouleSkin = changeBebouleSkin;
  window.loadSavedSkin = loadSavedSkin;
});
