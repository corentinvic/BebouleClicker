<?php
// Connexion à la base de données
try {
    $pdo = new PDO(
        "mysql:host=127.0.0.1;dbname=sae;charset=utf8mb4",
        "test",
        "test"
    );
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Erreur DB : " . $e->getMessage() . "\n");
}

// ###########################
// #### Ressources Joueur ####
// ###########################

// Récupérer toutes les ressources d'un joueur
function getPlayerResources(int $user_id): array {
    global $pdo;
    $stmt = $pdo->prepare("
        SELECT r.Nom_ressource, COALESCE(jr.Quantite,0) AS Quantite
        FROM Ressource r
        LEFT JOIN Joueur_Ressource jr
            ON jr.ID_Ressource = r.ID_Ressource AND jr.ID_Joueur = ?
    ");
    $stmt->execute([$user_id]);
    return $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
}

// Incrémenter une ressource (ex: peluche)
function incrementResource(int $user_id, string $resource, int $amount): int {
    global $pdo;
    $stmt = $pdo->prepare("
        INSERT INTO Joueur_Ressource (ID_Joueur, ID_Ressource, Quantite)
        VALUES (:player, (SELECT ID_Ressource FROM Ressource WHERE Nom_ressource = :res), :qty)
        ON DUPLICATE KEY UPDATE Quantite = Quantite + :qty
    ");
    $stmt->execute([
        ':player' => $user_id,
        ':res' => $resource,
        ':qty' => $amount
    ]);

    $resources = getPlayerResources($user_id);
    return $resources[$resource] ?? 0;
}

// ###########################
// #### Améliorations ########
// ###########################
function getUpgrades(int $user_id): array {
    global $pdo;
    $stmt = $pdo->prepare("
        SELECT a.nom_amelioration, COALESCE(ja.Niveau_amelioration,0) AS niveau, a.Valeur_effet, a.Type
        FROM Amelioration a
        LEFT JOIN Joueur_Amelioration ja
            ON ja.ID_Amelioration = a.ID_Amelioration AND ja.ID_Joueur = ?
    ");
    $stmt->execute([$user_id]);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

// Calcul du bonus de clic en fonction des améliorations
function calculateClickBonus(int $user_id, int $base = 1): int {
    $upgrades = getUpgrades($user_id);
    $bonus = 0;
    foreach ($upgrades as $u) {
        $niveau = intval($u['niveau'] ?? 0);
        $valeur = intval($u['Valeur_effet']);
        $bonus += $niveau * $valeur;
    }
    return $base + $bonus;
}

// ###########################
// #### Cosmétiques ##########
// ###########################
function getCosmetics(int $user_id): array {
    global $pdo;
    $stmt = $pdo->prepare("
        SELECT c.Nom_Cosmetique
        FROM Cosmetique c
        JOIN Joueur_Cosmetique jc
            ON jc.ID_Cosmetique = c.ID_Cosmetique
        WHERE jc.ID_Joueur = ?
    ");
    $stmt->execute([$user_id]);
    return $stmt->fetchAll(PDO::FETCH_COLUMN);
}

// ###########################
// #### Tags #################
// ###########################
function getTags(int $user_id): array {
    global $pdo;
    $stmt = $pdo->prepare("
        SELECT t.Nom_Tag
        FROM Tag t
        JOIN Joueur_Tag jt
            ON jt.ID_Tag = t.ID_Tag
        WHERE jt.ID_Joueur = ?
    ");
    $stmt->execute([$user_id]);
    return $stmt->fetchAll(PDO::FETCH_COLUMN);
}

// ###########################
// #### Succès ###############
// ###########################
function getSuccess(int $user_id): array {
    global $pdo;
    $stmt = $pdo->prepare("
        SELECT s.Nom_Succes, COALESCE(js.Claimed,0) AS Claimed
        FROM Succes s
        LEFT JOIN Joueur_Succes js
            ON js.ID_Succes = s.ID_Succes AND js.ID_Joueur = ?
    ");
    $stmt->execute([$user_id]);
    return $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
}

// ###########################
// #### Highscores ###########
// ###########################
function getHighscores(int $user_id): array {
    global $pdo;
    $stmt = $pdo->prepare("
        SELECT MiniJeu, Score
        FROM Highscore
        WHERE ID_Joueur = ?
    ");
    $stmt->execute([$user_id]);
    return $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
}

// ###########################
// #### Fonction globale ######
// ###########################
// Récupérer toutes les ressources et infos du joueur pour le WebSocket
function getAllResources(int $user_id): array {
    return [
        'ressources' => getPlayerResources($user_id),
        'ameliorations' => getUpgrades($user_id),
        'cosmetiques' => getCosmetics($user_id),
        'tags' => getTags($user_id),
        'succes' => getSuccess($user_id),
        'highscores' => getHighscores($user_id)
    ];
}
