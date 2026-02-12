//A mettre directement dans le html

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