import { initRessources } from './storage.js';

const ressources = initRessources();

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

  // Export des fonctions pour utilisation externe si nécessaire
  window.changeBebouleSkin = changeBebouleSkin;
  window.loadSavedSkin = loadSavedSkin;
});