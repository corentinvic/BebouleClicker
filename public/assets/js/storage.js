  export function initRessources() {
    const ressources = JSON.parse(localStorage.getItem("ressources")) || {};
    if (typeof ressources.nbPeluches !== "number") ressources.nbPeluches = 0;
    if (typeof ressources.prestige !== "number") ressources.prestige = 0;
    if (typeof ressources.mefiance !== "number") ressources.mefiance = 0;
    localStorage.setItem("ressources", JSON.stringify(ressources));
    return ressources;
  }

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