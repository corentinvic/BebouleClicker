const WebSocket = require('ws'); // Node.js

const wss = new WebSocket.Server({ port: 8081 }, () => {
    console.log("Serveur WebSocket prêt sur ws://127.0.0.1:8081");
});

// Stocke les connexions par user_id
const users = new Map();

// Simulation fonctions BDD (à remplacer par ton db.php / fonctions PHP via Ratchet)
function getAllResources(user_id) {
    // Exemple statique
    return { Peluche: 0, Prestige: 0, Méfiance: 0 };
}

function incrementResource(user_id, resourceKey, value) {
    // Ici tu incrémentes ta ressource dans la BDD
    // Retourne la nouvelle valeur
    return value;
}

// Mapping serveur -> front
function mapKeyToFront(key) {
    switch(key) {
        case "Peluche": return "nbPeluches";
        case "Prestige": return "prestige";
        case "Méfiance": return "mefiance";
        default: return key;
    }
}

// Envoie une ressource à toutes les connexions d’un user
function broadcastResource(user_id, key, value) {
    if (!users.has(user_id)) return;
    const mappedKey = mapKeyToFront(key);
    const payload = JSON.stringify({ type: "update_resource", key: mappedKey, value });
    users.get(user_id).forEach(conn => conn.send(payload));
}

// Envoie toutes les ressources à un user
function sendAllResources(user_id) {
    if (!users.has(user_id)) return;
    const resources = getAllResources(user_id);

    const mappedResources = {};
    Object.entries(resources).forEach(([k, v]) => {
        mappedResources[mapKeyToFront(k)] = v;
    });

    const payload = JSON.stringify({ type: "sync_all", resources: mappedResources });
    users.get(user_id).forEach(conn => conn.send(payload));
}

// Gestion des connexions
wss.on('connection', (ws) => {
    console.log("Nouvelle connexion");

    ws.on('message', (msg) => {
        let data;
        try {
            data = JSON.parse(msg);
        } catch (e) {
            console.warn("Message invalide reçu :", msg);
            return;
        }

        switch (data.action) {

            case 'identify':
                ws.user_id = data.user_id;
                if (!users.has(ws.user_id)) users.set(ws.user_id, []);
                users.get(ws.user_id).push(ws);
                console.log("User identifié :", ws.user_id);

                // Envoie la sync complète directement avec mapping front
                sendAllResources(ws.user_id);
                break;

            case 'click':
                if (!ws.user_id) return;

                // Incrémente Peluche côté serveur (ou base)
                const newVal = incrementResource(ws.user_id, "Peluche", 1);

                // Broadcast à toutes les connexions de ce user avec key déjà mappée
                broadcastResource(ws.user_id, "Peluche", newVal);
                console.log(`Clic traité pour ${ws.user_id} : nbPeluches = ${newVal}`);
                break;

            case 'sync_all':
                if (!ws.user_id) return;
                sendAllResources(ws.user_id);
                break;

            default:
                console.warn("Action WS inconnue :", data.action);
        }
    });

    ws.on('close', () => {
        console.log("Connexion fermée");
        if (ws.user_id && users.has(ws.user_id)) {
            const conns = users.get(ws.user_id).filter(c => c !== ws);
            if (conns.length > 0) users.set(ws.user_id, conns);
            else users.delete(ws.user_id);
        }
    });

    ws.on('error', (err) => console.error("Erreur WS :", err));
});
