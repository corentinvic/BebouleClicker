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

// Récupérer le nombre de peluches d'un joueur
function getPeluches(int $user_id): int {
    global $pdo;
    try {
        $stmt = $pdo->prepare("
            SELECT jr.Quantite
            FROM Joueur_Ressource jr
            JOIN Ressource r ON jr.ID_Ressource = r.ID_Ressource
            WHERE jr.ID_Joueur = :player AND r.Nom_ressource = 'Peluche'
        ");
        $stmt->execute([':player' => $user_id]);
        return intval($stmt->fetchColumn() ?? 0);
    } catch (Exception $e) {
        echo "Erreur getPeluches: " . $e->getMessage() . "\n";
        return 0;
    }
}

// Incrémenter le nombre de peluches d'un joueur
function incrementPeluches(int $user_id, int $amount): int {
    global $pdo;
    try {
        $stmt = $pdo->prepare("
            INSERT INTO Joueur_Ressource (ID_Joueur, ID_Ressource, Quantite)
            VALUES (:player, (SELECT ID_Ressource FROM Ressource WHERE Nom_ressource = 'Peluche'), :qty)
            ON DUPLICATE KEY UPDATE Quantite = Quantite + :qty
        ");
        $stmt->execute([
            ':player' => $user_id,
            ':qty' => $amount
        ]);

        return getPeluches($user_id);
    } catch (Exception $e) {
        echo "Erreur incrementPeluches: " . $e->getMessage() . "\n";
        return getPeluches($user_id);
    }
}

// Récupérer les améliorations d'un joueur
function getUpgrades(int $user_id): array {
    global $pdo;
    try {
        $stmt = $pdo->prepare("
            SELECT a.ID_Amelioration, a.nom_amelioration, a.Valeur_effet, a.Type, ja.Niveau_amelioration
            FROM Amelioration a
            LEFT JOIN Joueur_Amelioration ja
            ON a.ID_Amelioration = ja.ID_Amelioration AND ja.ID_Joueur = :player
        ");
        $stmt->execute([':player' => $user_id]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    } catch (Exception $e) {
        echo "Erreur getUpgrades: " . $e->getMessage() . "\n";
        return [];
    }
}

// Calculer le bonus de clic d'un joueur
function calculateClickBonus(int $user_id, int $base = 1): int {
    $upgrades = getUpgrades($user_id);
    $bonus = 0;
    foreach ($upgrades as $u) {
        $niveau = intval($u['Niveau_amelioration'] ?? 0);
        $valeur = intval($u['Valeur_effet']);
        $bonus += $niveau * $valeur;
    }
    return $base + $bonus;
}
