<?php
$pdo = new PDO(
    "mysql:host=172.19.64.1;port=3306;dbname=sae;charset=utf8",
    "wsroot",
    ""
);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

/**
 * Récupère le nombre de peluches d'un joueur
 */
function getPeluches(int $user_id): int {
    global $pdo;
    $stmt = $pdo->prepare("
        SELECT jr.Quantite
        FROM Joueur_ressources jr
        JOIN Ressources r ON jr.ID_Ressource = r.ID_Ressource
        WHERE jr.ID_Joueur = :player AND r.Nom_ressource = 'Peluche'
    ");
    $stmt->execute([':player' => $user_id]);
    return intval($stmt->fetchColumn() ?? 0);
}

/**
 * Incrémente les peluches du joueur en prenant en compte un montant
 */
function incrementPeluches(int $user_id, int $amount): int {
    global $pdo;
    $stmt = $pdo->prepare("
        INSERT INTO Joueur_ressources (ID_Joueur, ID_Ressource, Quantite)
        VALUES (:player, (SELECT ID_Ressource FROM Ressources WHERE Nom_ressource = 'Peluche'), :qty)
        ON DUPLICATE KEY UPDATE Quantite = Quantite + :qty
    ");
    $stmt->execute([
        ':player' => $user_id,
        ':qty' => $amount
    ]);

    return getPeluches($user_id);
}

/**
 * Récupère toutes les améliorations du joueur avec leurs niveaux et valeurs
 */
function getUpgrades(int $user_id): array {
    global $pdo;
    $stmt = $pdo->prepare("
        SELECT a.ID_Amelioration, a.nom_amelioration, a.Valeur_effet, a.Type, ja.Niveau_amelioration
        FROM Amelioration a
        LEFT JOIN Joueur_Amelioration ja
        ON a.ID_Amelioration = ja.ID_Amelioration AND ja.ID_Joueur = :player
    ");
    $stmt->execute([':player' => $user_id]);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

/**
 * Calcule le bonus par clic selon les améliorations
 */
function calculateClickBonus(int $user_id, int $base = 1): int {
    $upgrades = getUpgrades($user_id);
    $bonus = 0;
    foreach ($upgrades as $u) {
        $niveau = intval($u['Niveau_amelioration'] ?? 0);
        $valeur = intval($u['Valeur_effet']);
        $bonus += $niveau * $valeur; // simple multiplication
    }
    return $base + $bonus;
}

