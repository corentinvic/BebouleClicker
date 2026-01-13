const ws = new WebSocket("ws://localhost:8081");

ws.onopen = () => {
    console.log("Connecté au WebSocket");

    // Identification automatique
    ws.send(JSON.stringify({
        action: "identify",
        user_id: USER_ID
    }));
};

ws.onmessage = (event) => {
    const data = JSON.parse(event.data);

    switch (data.type) {

        // Mise à jour complète du localStorage
        case "sync_all":
            Object.entries(data.resources).forEach(([key, value]) => {
                localStorage.setItem(key, JSON.stringify(value));
            });
            updateUIFromStorage();
            break;

        // Mise à jour d'une ressource précise (ex: clic)
        case "update_resource":
            localStorage.setItem(data.key, JSON.stringify(data.value));
            updateUIFromStorage();
            break;
    }
};

// Fonction pour mettre à jour le DOM depuis le localStorage
function updateUIFromStorage() {
    const ressources = JSON.parse(localStorage.getItem("ressources") || "{}");
    document.querySelector("#cptPeluches").textContent =
        "nb peluches : " + (ressources["nbPeluches"] || 0);
    // Ajouter ici autres mises à jour : Prestige, Méfiance, Améliorations...
}

// Bouton cliquable
document.addEventListener("DOMContentLoaded", () => {
    const clickableBtn = document.querySelector("#clickableBeboule");
    if (clickableBtn) {
        clickableBtn.addEventListener("click", () => {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ action: "click" }));
            }
        });
    }
});

// Gestion de la fermeture / erreur
ws.onerror = (e) => console.error("WS Error :", e);
ws.onclose = () => console.warn("WebSocket fermé");
