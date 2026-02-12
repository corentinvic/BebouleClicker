import { initRessources } from './storage.js';

const ressources = initRessources();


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

              if (!lvlTxt || !baseUpgradesPerClicBtn) return;

              // Récupérer le niveau ACTUEL (depuis le texte affiché, qui vient du localStorage)
              let currentLevel = parseInt(lvlTxt.textContent, 10);

              // Récupérer le multiplicateur
              let multText = baseUpgradesPerClicBtn.textContent
                .split(":")[1]
                .replace("x", "")
                .trim();

              const upgrades =
                JSON.parse(localStorage.getItem("upgrades")) || [];
              const upgrade = upgrades.find((u) => u.ID_Amelioration === id);

              if (!upgrade) return;

              const nbPeluches = parseInt(getRessources().nbPeluches, 10) || 0;

              let quantity = 0;
              let totalCost = 0;

              // CAS 1 : MAX
              if (multText === "max") {
                let tempLevel = currentLevel;
                let tempCost = 0;

                while (true) {
                  const nextPrice =
                    upgrade.Cout_base + upgrade.Cout_mult * tempLevel;
                  if (tempCost + nextPrice > nbPeluches) break;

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
              if (quantity === 0 || nbPeluches < totalCost) {
                btn.style.backgroundColor = "red";
                playSound("assets/sounds/pou_nah.mp3");
                setTimeout(() => (btn.style.backgroundColor = ""), 200);
                return;
              }

              // Application de l'achat
              const newLevel = currentLevel + quantity;
              const newPeluches = nbPeluches - totalCost;

              //applyUpgradeEffect(id);

              // ✅ UTILISER upgradeLvlToLocalStorage au lieu de faire manuellement
              upgradeLvlToLocalStorage(id, newLevel);
              recomputeMultipliers();

              // Mise à jour des peluches
              setNbPeluches(newPeluches);

              // Mise à jour UI
              lvlTxt.textContent = newLevel;

              // Animation succès
              btn.style.backgroundColor = "green";
              playSound("assets/sounds/click.mp3");
              setTimeout(() => (btn.style.backgroundColor = ""), 200);

              // Recalcul des prix
              const currentMult = baseUpgradesPerClicBtn.textContent
                .split(":")[1]
                .replace("x", "")
                .trim();
              updatePrices(currentMult);

              console.log(
                `✅ Achat: ${quantity}x amélioration ${id} → niveau ${newLevel}`,
              );
              console.log(`💰 Coût: ${totalCost} | Reste: ${newPeluches}`);

              btn.blur();
            });
          });
        }