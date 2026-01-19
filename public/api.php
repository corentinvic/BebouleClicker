<?php

try {
    $pdo = new PDO('mysql:host=localhost;dbname=beboule_clicker_v12;charset=utf8mb4', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (Exception $e) {
    die("Erreur de connexion à la BDD : " . $e->getMessage());
}

/**
 * @param userid 
 * @return quantite de peluches possedées par le joueur d'identifiant $userid
 */
function getNbPeluches($userid)
{
    global $pdo;
    $stmt = $pdo->prepare("SELECT Quantite FROM joueur_ressource WHERE ID_Joueur = :userid AND ID_Ressource = 1");
    $stmt->execute([":userid" => $userid]);
    return (int)$stmt->fetchColumn();
}

function getRessources($userid)
{
    global $pdo;
    $stmt = $pdo->prepare("
        SELECT ID_Ressource, Quantite
        FROM joueur_ressource
        WHERE ID_Joueur = :userid
    ");
    $stmt->execute([":userid" => $userid]);

    return $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
}


// Renvoie soit tous les tags, soit tous les tags du joueur
function getTags($userid = null)
{
    global $pdo;

    if ($userid === null) {
        // Récupérer tous les tags
        $stmt = $pdo->prepare("SELECT * FROM Tag");
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // Récupérer les tags du joueur
    $stmt = $pdo->prepare("
        SELECT t.*
        FROM Joueur_Tag jt
        JOIN Tag t ON jt.ID_Tag = t.ID_Tag
        WHERE jt.ID_Joueur = :userid
    ");
    $stmt->execute([":userid" => $userid]);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}


function getUpgrades(): array
{
    global $pdo;
    $stmt = $pdo->query("SELECT * FROM amelioration");
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}


function setHighScore($userid, $game, $score)
{
    global $pdo;

    $minijeux = ["angrybird", "doodlejump"];
    if (!in_array($game, $minijeux)) {
        return;
    }

    $stmt = $pdo->prepare("
        INSERT INTO Highscore (ID_Joueur, MiniJeu, Score)
        VALUES (:uid, :game, :score)
        ON DUPLICATE KEY UPDATE Score = GREATEST(Score, VALUES(Score))
    ");
    return $stmt->execute([":score" => $score, ":userid" => $userid, ":game" => $game]);
}

function getHighScore($userid)
{
    global $pdo;

    $minijeux = ["angrybird", "doodlejump", "beboulecle12", "beboulejack"];

    $stmt = $pdo->prepare("SELECT MiniJeu, Score FROM Highscore WHERE ID_Joueur = :userid");
    $stmt->execute([
        ':userid' => $userid
    ]);

    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Tableau final : MiniJeu -> Score
    $highscores = [];

    // Remplir les scores existants
    foreach ($rows as $row) {
        $highscores[$row['MiniJeu']] = $row['Score'];
    }

    // Ajouter les jeux manquants avec score = 0
    foreach ($minijeux as $jeu) {
        if (!isset($highscores[$jeu])) {
            $highscores[$jeu] = 0;
        }
    }

    return $highscores;
}

function claimAchievement($userid, $id_succes)
{
    global $pdo;
    // Marquer comme réclamé
    $stmt = $pdo->prepare(
        'UPDATE Joueur_Succes
         SET Claimed = 1
         WHERE ID_Joueur = :id_user AND ID_Succes = :id_succes'
    );
    $stmt->execute([
        ':id_user' => $userid,
        ':id_succes' => $id_succes
    ]);

    // Récupérer le succès
    $stmt = $pdo->prepare(
        "SELECT Recompense FROM Succes WHERE ID_Succes = :id_succes"
    );
    $stmt->execute([':id_succes' => $id_succes]);
    $effect = $stmt->fetchColumn();

    // Sécurité
    if ($effect === false) {
        return false;
    }

    [$effectCat, $effectVal] = explode(":", $effect, 2);
    switch ($effectCat) {
        case "c": // shop coins
            addShopCoins($userid, (int)$effectVal);
            break;
        case "skin":
            unlockSkin($userid, $effectVal);
            break;
        case "message":
            $_SESSION['achievement_message'] = $effectVal;
            break;
    }

    return true;
}


function addShopCoins($userid, $number)
{
    global $pdo;
    $stmt = $pdo->prepare("SELECT Pieces_shop FROM Joueur WHERE ID_Joueur = :id_user");
    $stmt->execute([":id_user" => $userid]);
    $coins = (int) $stmt->fetchColumn();
    $coins += $number;
    if ($coins < 0) $coins = 0;
    $stmt = $pdo->prepare("UPDATE Joueur SET Pieces_shop = :coins WHERE ID_Joueur = :id_user");
    $stmt->execute([":coins" => $coins, ":id_user" => $userid]);
}

function unlockSkin($userid, $nom_cosmetique)
{
    global $pdo;

    $stmt = $pdo->prepare(
        "SELECT ID_Cosmetique FROM Cosmetique WHERE Nom_cosmetique = :nom"
    );
    $stmt->execute([":nom" => $nom_cosmetique]);

    $id_cosmetique = $stmt->fetchColumn();

    //si pas trouvé → on sort
    if ($id_cosmetique === false) {
        return false;
    }

    $stmt = $pdo->prepare(
        "INSERT INTO Joueur_cosmetique (ID_Joueur, ID_Cosmetique)
         VALUES (:userid, :id_cosmetique)"
    );
    $stmt->execute([
        ":userid" => $userid,
        ":id_cosmetique" => $id_cosmetique
    ]);

    return true;
}


// récupère un utilisateur par email
function getUserByEmail($email)
{
    global $pdo;
    $stmt = $pdo->prepare("SELECT * FROM joueur WHERE Mail = ?");
    $stmt->execute([$email]);
    return $stmt->fetch(PDO::FETCH_ASSOC);
}

function getUserByUsername($username)
{
    global $pdo;
    $stmt = $pdo->prepare("SELECT * FROM joueur WHERE Pseudo = ?");
    $stmt->execute([$username]);
    return $stmt->fetch(PDO::FETCH_ASSOC);
}

function getNbJoueurs()
{
    global $pdo;
    $stmt = $pdo->query("SELECT COUNT(*) FROM Joueur");
    return (int) $stmt->fetchColumn();
}

function generateUsername(string $prefix = 'beboule', int $maxAttempts = 1000): string
{
    global $pdo;

    try {
        // Récupère le max ID_Joueur (0 si aucun)
        $stmt = $pdo->query('SELECT MAX(ID_Joueur) AS maxid FROM joueur');
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        $n = (int)($row['maxid'] ?? 0);
        $n++; // commence par max + 1

        // Prépare la requête de vérification d'existence
        $check = $pdo->prepare('SELECT COUNT(*) FROM joueur WHERE Pseudo = :pseudo');

        $attempt = 0;
        while ($attempt < $maxAttempts) {
            $username = $prefix . $n;
            $check->execute([':pseudo' => $username]);
            if ((int)$check->fetchColumn() === 0) {
                return $username; // pseudo libre
            }
            $n++;
            $attempt++;
        }

        // Si on a dépassé maxAttempts (cas improbable), retourne un fallback unique
        return $prefix . uniqid('_', true);
    } catch (PDOException $e) {
        // En cas d'erreur BDD, fallback non bloquant
        return $prefix . uniqid('_', true);
    }
}

function usernameExists(string $username): bool
{
    global $pdo;

    $stmt = $pdo->prepare("SELECT COUNT(*) FROM joueur WHERE Pseudo = :pseudo");
    $stmt->execute([':pseudo' => $username]);

    return $stmt->fetchColumn() > 0;
}

function handlePostForm(string $formType, array $expectedFields)
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') return null;

    $data = [];
    $errors = [];
    $optionalFields = ['pseudo'];

    foreach ($expectedFields as $field) {
        $value = trim($_POST[$field] ?? '');
        $data[$field] = $value;

        if ($value === '' && !in_array($field, $optionalFields)) {
            $errors[] = "Le champ '$field' est requis.";
        }
    }

    if ($formType === 'register') {
        if (!empty($data['mail']) && !filter_var($data['mail'], FILTER_VALIDATE_EMAIL))
            $errors[] = "Adresse e-mail invalide.";
        if (!empty($data['password']) && strlen($data['password']) < 8)
            $errors[] = "Le mot de passe doit contenir au moins 8 caractères.";
    }

    if (!empty($errors)) return ['errors' => $errors, 'result' => null];

    if ($formType === 'login') {
        $res = handleLogin($data['mail'], $data['password']);
        if ($res['success'] === false)
            return ['errors' => [$res['error']], 'result' => null];

        return ['errors' => [], 'result' => $res];
    }

    if ($formType === 'register') {
        $res = handleSignIn($data['pseudo'], $data['mail'], $data['password']);
        if ($res['success'] === false)
            return ['errors' => [$res['error']], 'result' => null];

        return ['errors' => [], 'result' => $res];
    }

    return ['errors' => ["Type de formulaire inconnu"], 'result' => null];
}



// Fonction pour gérer la connexion de l'utilisateur
//ici, $email peut être l'adresse email ou le pseudo car le pseudo est unique
function handleLogin($email, $password)
{
    if ($email === '' || $password === '') {
        return ['success' => false, 'error' => "Veuillez remplir tous les champs."];
    } else {
        $user = getUserByEmail($email);
        if (!$user) { //si ce n'est pas une adresse mail, c'est peut etre qu'il a entré son pseudo
            $user = getUserByUsername($email);
        }

        if ($user) { //si l'utilisateur existe dans la BDD
            if (password_verify($password, $user['Mdp_hash'])) {
                loginUser($user);
                return ['success' => true, 'error' => ''];
            } else {
                return ['success' => false, 'error' => "Nom d'utilisateur ou mot de passe incorrect."];
            }
        } else {
            return ['success' => false, 'error' => "Nom d'utilisateur ou mot de passe incorrect."];
        }
    }
}

function handleSignIn(?string $username, string $email, string $password): array
{
    global $pdo;
    if ($email === '' || $password === '') {
        return ['success' => false, 'error' => "Veuillez remplir tous les champs."];
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return ['success' => false, 'error' => "Adresse e-mail invalide."];
    }
    if (strlen($password) < 8) {
        return ['success' => false, 'error' => "Le mot de passe doit contenir au moins 8 caractères."];
    }
    if (empty($username)) {
        $username = generateUsername();
        // $username = "beboule" . rand(0,12) . rand(0,12) . rand(0,12);
    }
    // vérifie si l'email existe déjà
    if (getUserByEmail($email)) {
        return ['success' => false, 'error' => "Un compte avec cet e-mail existe déjà."];
    }
    // vérifie si le pseudo existe déjà
    if (usernameExists(getUserByUsername($username))) {
        return ['success' => false, 'error' => "Ce pseudo est déjà pris."];
    }
    // hash du mot de passe
    $hash = password_hash($password, PASSWORD_DEFAULT);
    // insertion : utiliser les mêmes noms de placeholders ET passer un tableau associatif
    $stmt = $pdo->prepare('INSERT INTO joueur (Pseudo, Mail, Mdp_hash) VALUES (:pseudo, :mail, :mdp_hash)');
    try {
        $stmt->execute([
            ':pseudo'   => $username,
            ':mail'     => $email,
            ':mdp_hash' => $hash
        ]);
        $newId = (int)$pdo->lastInsertId();

        //deprecated => remplacé par un trigger directement dans la BDD
        // // initialisation ressource
        // $stmt = $pdo->query('SELECT ID_Ressource FROM ressource ORDER BY ID_Ressource ASC');
        // $ressource = $stmt->fetchAll(PDO::FETCH_COLUMN);
        // foreach ($ressource as $ressid) {
        //     $stmtIns = $pdo->prepare('INSERT INTO joueur_ressource (ID_Joueur, ID_Ressource, Quantite) VALUES (:userid, :ressid, 0)');
        //     $stmtIns->execute([':userid' => $newId, ':ressid' => $ressid]);
        // }

        // // initialisation améliorations
        // $stmt = $pdo->query('SELECT ID_Amelioration FROM amelioration ORDER BY ID_Amelioration ASC');
        // $ameliorations = $stmt->fetchAll(PDO::FETCH_COLUMN);
        // foreach ($ameliorations as $upgradeid) {
        //     $stmtIns = $pdo->prepare('INSERT INTO joueur_amelioration (ID_Joueur, ID_Amelioration, Niveau_Amelioration) VALUES (:userid, :upgradeid, 0)');
        //     $stmtIns->execute([':userid' => $newId, ':upgradeid' => $upgradeid]);
        // }

        $user = ['ID_Joueur' => $newId, 'Mail' => $email];
        loginUser($user);
        // $_SESSION['email'] = $email;
        return ['success' => true, 'user_id' => $newId];
    } catch (PDOException $e) {
        return ['success' => false, 'error' => "Erreur base de données : " . $e->getMessage()];
    }
}


// connecte un user (stocke dans $_SESSION)
function loginUser($user)
{
    // global $pdo;
    // $stmt = $pdo -> prepare("SELECT COUNT(*) FROM joueur WHERE ID_Joueur = :user_id");
    // $stmt->execute([$user['id_user']]);
    // if($stmt->fetch(PDO::FETCH_ASSOC) == 1){ //si l'utilisateur existe
    $_SESSION['user_id'] = $user['ID_Joueur'];
    $_SESSION['email'] = $user['Mail'];
    // $_SESSION['pseudo'] = $user['pseudo'];

    // // Empêche fixation de session
    // session_regenerate_id(true);
    // // On peut stocker un "fingerprint" léger
    // $_SESSION['fingerprint'] = hash('sha256', $_SERVER['HTTP_USER_AGENT'] . ($_SERVER['REMOTE_ADDR'] ?? ''));
    // // Timestamp pour expiration
    // $_SESSION['last_activity'] = time();

    header("Location: index.php");
    exit();
    // }
    // else{
    //     echo 'Nom d\'utilisateur ou mot de passe incorrect';
    // }
}

function isLoggedIn()
{
    return !empty($_SESSION['email']);
}

// on redirige l'utilisateur pas connecté sur account.php si il n'y est pas déjà
function checkLogin()
{
    if (!isLoggedIn()) {
        header("Location: account.php");
        exit();
    }
}


function initLocalStorage()
{
    $ressources = getRessources($_SESSION['user_id']);
    $upgrades = getUpgrades();
?>
    <script>
        const phpData = <?= json_encode([
                            "nbPeluches"   => (int)$ressources['1'],
                            "nbPrestiges"  => (int)$ressources['2'],
                            "nbMefiances"  => (int)$ressources['3'],
                            "upgrades"     => $upgrades
                        ]) ?>;

        Object.entries(phpData).forEach(([key, value]) => {
            if (typeof value === "object") {
                localStorage.setItem(key, JSON.stringify(value));
            } else {
                localStorage.setItem(key, value);
            }
        });
    </script>
<?php
}




// // Au tout début du script — config cookie + démarrage
// session_set_cookie_params([
//     'lifetime' => 0,
//     'path' => '/',
//     'domain' => '',          // préciser si besoin
//     'secure' => true,        // true en prod HTTPS
//     'httponly' => true,
//     'samesite' => 'Lax'      // 'Strict' ou 'Lax' selon besoin
// ]);
// session_start();

// // Vérification à chaque requête
// function isSessionValid(): bool {
//     if (empty($_SESSION['user_id'])) return false;

//     // expiration (ex : 30 minutes d'inactivité)
//     if (!empty($_SESSION['last_activity']) && (time() - $_SESSION['last_activity'] > 1800)) {
//         return false;
//     }

//     // fingerprint (optionnel — attention aux IP changeants si mobile)
//     $fp = hash('sha256', $_SERVER['HTTP_USER_AGENT'] . ($_SERVER['REMOTE_ADDR'] ?? ''));
//     if (!hash_equals($_SESSION['fingerprint'] ?? '', $fp)) {
//         return false;
//     }

//     // update activity time
//     $_SESSION['last_activity'] = time();
//     return true;
// }

// // Pour déconnecter
// function logout() {
//     $_SESSION = [];
//     if (ini_get("session.use_cookies")) {
//         $params = session_get_cookie_params();
//         setcookie(session_name(), '', time() - 42000,
//             $params["path"], $params["domain"],
//             $params["secure"], $params["httponly"]
//         );
//     }
//     session_destroy();
// }
