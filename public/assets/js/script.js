document.addEventListener("DOMContentLoaded", () => {

    // Map des boutons -> modals -> fichiers PHP
    const popups = {
        shopBtn: { modalId: "shopModal", phpFile: "popups/shop.php" },
        miniGamesBtn: { modalId: "miniGamesModal", phpFile: "popups/minigame.php" },
        settingsBtn: { modalId: "settingsModal", phpFile: "popups/settings.php" },
        achievementsBtn: { modalId: "achievementsModal", phpFile: "popups/achievements.php" },
        profilBtn: {modalId: "profilModal", phpFile: "popups/profil.php"},
        upgradesBtn: {modalId: "upgradesModal", phpFile: "popups/upgrades.php"},
        prestigeBtn: {modalId: "prestigeModal", phpFile: "popups/prestige.php"},
        mefianceBtn: {modalId: "mefianceModal", phpFile: "popups/mefiance.php"}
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

    // Fermeture avec la touche ESC
    document.addEventListener("keydown", e => {
        if (e.key === "Escape") closeAllPopUps();
    });


    
    //############# Clic sur beboule ############
    const clickableBeboule = document.getElementById("clickableBeboule");
    const cptPeluches = document.getElementById("cptPeluches");
    let counter = parseInt(cptPeluches.textContent.split(":")[1]);
    if (isNaN(counter)) counter = 0;

    clickableBeboule.addEventListener("click", () => {
        counter++;
        cptPeluches.textContent = "nb peluches : " + counter;
        clickableBeboule.blur();
    });

    //############# Espace ou entrée pour incrémenter ###################
    let spacePressed = false, enterPressed = false;

    document.addEventListener("keydown", e => {
        if (e.key === " " && !spacePressed) {
            spacePressed = true;
            counter++;
            cptPeluches.textContent = "nb peluches : " + counter;
        }
        if (e.key === "Enter" && !enterPressed) {
            enterPressed = true;
            counter++;
            cptPeluches.textContent = "nb peluches : " + counter;
        }
    });

    document.addEventListener("keyup", e => {
        if (e.key === " ") spacePressed = false;
        if (e.key === "Enter") enterPressed = false;
    });

});
