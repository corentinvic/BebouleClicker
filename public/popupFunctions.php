<?php

include "api.php";

function formatSecondsVerbose($seconds)
{
    $hours   = floor($seconds / 3600);
    $minutes = floor(($seconds % 3600) / 60);
    $secs    = $seconds % 60;

    return "$hours h $minutes min $secs s";
}

//renvoie un dictionnaire ["nomCategorie" => [tous les elements de celle ci], ...]
function initShopItems()
{
    $result = [];
    $baseFolder = __DIR__ . '/assets/images/skins/'; // __DIR__ = dossier du fichier actuel
    $allowedExtensions = ['jpg', 'jpeg', 'png'];

    if (!is_dir($baseFolder)) return $result;

    // Parcours les sous-dossiers
    $categories = array_filter(scandir($baseFolder), function ($d) use ($baseFolder) {
        return $d !== '.' && $d !== '..' && is_dir($baseFolder . '/' . $d);
    });

    foreach ($categories as $category) {
        $categoryPath = $baseFolder . '/' . $category;
        $files = scandir($categoryPath);

        $images = [];
        foreach ($files as $file) {
            if ($file === '.' || $file === '..') continue;

            $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
            if (in_array($ext, $allowedExtensions)) {
                // chemin relatif à la racine pour le HTML
                $images[] = 'assets/images/skins/' . $category . '/' . $file;
            }
        }

        $result[$category] = $images;
    }

    return $result;
}

function initMiniGamesItems()
{
    $result = [];
    $baseFolder = __DIR__ . '/assets/images/icons/games-icons/';
    $allowedExtensions = ['jpg', 'jpeg', 'png'];

    if (!is_dir($baseFolder)) return $result;

    $files = scandir($baseFolder);

    foreach ($files as $file) {
        if ($file === '.' || $file === '..') continue;

        $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
        if (in_array($ext, $allowedExtensions)) {
            // chemin relatif à la racine pour le HTML
            $result[] = 'assets/images/icons/games-icons/' . $file;
        }
    }

    return $result;
}

//renvoie un dictionnaire ["obtenus"=>[], "non_obtenus" =>[]]
function initAchievementItems($userId)
{
    global $pdo;
    $result = ["obtenus" => [], "non-obtenus" => [], "non-reclames" => []];

    // Tous les ID de succès obtenus par le joueur
    $stmt = $pdo->prepare('SELECT ID_Succes FROM Joueur_Succes WHERE ID_Joueur = :id AND Claimed = 1');
    $stmt->execute([':id' => $userId]);
    $obtenus = $stmt->fetchAll(PDO::FETCH_COLUMN);

    // Tous les ID de succès obtenus mais non reclamés par le joueur
    $stmt = $pdo->prepare('SELECT ID_Succes FROM Joueur_Succes WHERE ID_Joueur = :id AND Claimed = 0');
    $stmt->execute([':id' => $userId]);
    $unclaimed = $stmt->fetchAll(PDO::FETCH_COLUMN);

    // Tous les succès
    $stmt = $pdo->prepare('SELECT * FROM Succes');
    $stmt->execute();
    $toutSucces = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($toutSucces as $succes) {
        if (in_array($succes["ID_Succes"], $obtenus)) {
            $result["obtenus"][] = $succes;
        } else if (in_array($succes["ID_Succes"], $obtenus)) {
            $result["non-reclames"][] = $succes;
        } else {
            $result["non_obtenus"][] = $succes;
        }
    }

    return $result;
}

function initUpgradesItems($userId, $type = "normal")
{
    global $pdo;

    // Toutes les ameliorations
    $stmt = $pdo->prepare('SELECT a.*, ja.Niveau_amelioration FROM Joueur_Amelioration ja JOIN Amelioration a ON a.ID_Amelioration = ja.ID_Amelioration WHERE ja.ID_Joueur = :id AND a.type=:type');
    $stmt->execute([':id' => $userId, ':type' => $type]);
    $ameliorations = $stmt->fetchAll(PDO::FETCH_ASSOC);

    return $ameliorations;
}

// Renvoie une liste composée des joueurs du rang $min au rang $max
function initLeaderboard($min, $max)
{
    global $pdo;

    $stmt = $pdo->prepare("
        SELECT j.*, jr.Quantite
        FROM Joueur j
        JOIN Joueur_Ressource jr ON j.ID_Joueur = jr.ID_Joueur
        WHERE jr.ID_Ressource = 1
        ORDER BY jr.Quantite DESC
        LIMIT :offset, :limit
    ");

    // Calcul des limites
    $offset = $min - 1;
    $limit = $max - $min + 1;

    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);

    $stmt->execute();

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function getRank($userid)
{
    global $pdo;

    // 1) Récupérer la quantité du joueur
    $stmt = $pdo->prepare("
        SELECT Quantite
        FROM Joueur_Ressource
        WHERE ID_Joueur = :id AND ID_Ressource = 1
    ");
    $stmt->execute([":id" => $userid]);
    $userValue = $stmt->fetchColumn();

    if ($userValue === false) return null; // joueur introuvable

    // 2) Calculer combien de joueurs ont plus de ressource que lui
    $stmt = $pdo->prepare("
        SELECT COUNT(*) + 1
        FROM Joueur_Ressource
        WHERE ID_Ressource = 1
        AND Quantite > :q
    ");
    $stmt->execute([":q" => $userValue]);

    $rank = $stmt->fetchColumn();

    return (int)$rank;
}

function slugify($str)
{
    // Tableau manuel des remplacements d'accents (fiable)
    $remplacements = array(
        'à' => 'a',
        'á' => 'a',
        'â' => 'a',
        'ã' => 'a',
        'ä' => 'a',
        'å' => 'a',
        'ç' => 'c',
        'è' => 'e',
        'é' => 'e',
        'ê' => 'e',
        'ë' => 'e',
        'ì' => 'i',
        'í' => 'i',
        'î' => 'i',
        'ï' => 'i',
        'ñ' => 'n',
        'ò' => 'o',
        'ó' => 'o',
        'ô' => 'o',
        'õ' => 'o',
        'ö' => 'o',
        'ø' => 'o',
        'ù' => 'u',
        'ú' => 'u',
        'û' => 'u',
        'ü' => 'u',
        'ý' => 'y',
        'ÿ' => 'y'
    );

    // Remplace les accents
    $str = strtr($str, $remplacements);

    // Minuscules
    $str = strtolower($str);

    // Remplace tout sauf lettres/chiffres par tirets
    $str = preg_replace('/[^a-z0-9]+/', '-', $str);

    // Retire les tirets au début/fin
    $str = trim($str, '-');

    return $str;
}

function getCosmetics($userId) {
    global $pdo;
    
    $stmt = $pdo->prepare("
        SELECT COUNT(*)
        FROM Joueur_Cosmetique
        WHERE ID_Joueur = ?
    ");
    $stmt->execute([$userId]);
    
    $unlockedCosmetics = $stmt->fetchColumn();

    $stmt = $pdo->prepare("
        SELECT COUNT(*)
        FROM Cosmetique
    ");
    $stmt->execute();
    $totalCosmetiques = $stmt->fetchColumn();

    return $unlockedCosmetics."/".$totalCosmetiques;
}

function getSucces($userId) {
    global $pdo;
    
    $stmt = $pdo->prepare("
        SELECT s.* 
        FROM Joueur_Succes js
        JOIN Succes s ON js.ID_Succes = s.ID_Succes
        WHERE js.ID_Joueur = ?
    ");
    $stmt->execute([$userId]);
    
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}