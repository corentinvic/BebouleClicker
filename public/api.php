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
function getNbPeluches($userid){
    global $pdo;
    $stmt = $pdo->prepare("SELECT Quantite FROM joueur_ressources WHERE ID_Joueur = :userid AND ID_Ressource = 1");
    $stmt->execute([":userid" => $userid]);
    return (int)$stmt->fetchColumn();
}


// récupère un utilisateur par email
function getUserByEmail($email) {
    global $pdo;
    $stmt = $pdo->prepare("SELECT * FROM joueur WHERE Mail = ?");
    $stmt->execute([$email]);
    return $stmt->fetch(PDO::FETCH_ASSOC);
}

function getUserByUsername($username){
    global $pdo;
    $stmt = $pdo->prepare("SELECT * FROM joueur WHERE Pseudo = ?");
    $stmt->execute([$username]);
    return $stmt->fetch(PDO::FETCH_ASSOC);
}

function handlePostForm(string $formType, array $expectedFields) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') return null;

    $data = []; $errors = [];
    //stockage de tous les champs expected dans $data
    foreach ($expectedFields as $field) {
        $value = trim($_POST[$field] ?? '');
        $data[$field] = $value;
        if ($value === '') $errors[] = "Le champ '$field' est requis.";
    }

    if ($formType === 'register') {
        if (!empty($data['mail']) && !filter_var($data['mail'], FILTER_VALIDATE_EMAIL)) $errors[] = "Adresse e-mail invalide.";
        if (!empty($data['password']) && strlen($data['password']) < 8) $errors[] = "Le mot de passe doit contenir au moins 8 caractères.";
    }

    //s'il y a une quelconque erreur, on la renvoie avant de continuer
    if (!empty($errors)) return ['errors' => $errors, 'result' => null];

    if ($formType === 'login') {
        $res = handleLogin($data['mail'] ?? '', $data['password']);
        //dans le cas d'une erreur renvoyée par handleLogin
        if (is_array($res) && isset($res['success']) && $res['success'] === false) {
            return ['errors' => [$res['error'] ?? 'Erreur connexion'], 'result' => null];
        }
        // SUCCÈS : retourne résultat clair
        return ['errors' => [], 'result' => $res];
    }

    if ($formType === 'register') {
        $res = handleSignIn($data['pseudo'] ?? null, $data['mail'], $data['password']);
        if (is_array($res) && isset($res['success']) && $res['success'] === false) {
            return ['errors' => [$res['error'] ?? 'Erreur inscription'], 'result' => null];
        }
        return ['errors' => [], 'result' => $res];
    }

    return ['errors' => ["Type de formulaire inconnu : $formType"], 'result' => null];
}


// Fonction pour gérer la connexion de l'utilisateur
//ici, $email peut être l'adresse email ou le pseudo car le pseudo est unique
function handleLogin($email, $password) {
    if ($email === '' || $password === '') {
        return ['success' => false, 'error' => "Veuillez remplir tous les champs."];
    }
    else {
        $user = getUserByEmail($email);
        if(!$user){ //si ce n'est pas une adresse mail, c'est peut etre qu'il a entré son pseudo
            $user = getUserByUsername($email);
        }

        if ($user) { //si l'utilisateur existe dans la BDD
            if (password_verify($password, $user['Mdp_hash'])) {
                loginUser($user);
                return ['success' => true, 'error' => ''];
            } else {
                return ['success' => false, 'error' => "Nom d'utilisateur ou mot de passe incorrect."];
            }
        } 
        else{
            return ['success' => false, 'error' => "Nom d'utilisateur ou mot de passe incorrect."];
        }
    }
}

function handleSignIn(?string $username, string $email, string $password): array {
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
    //l'utilisateur n'est pas obligé d'entrer un pseudo à l'inscription, donc ça en génère un aléatoire
    if (empty($username)) {
        $username = "beboule" . rand(0,12) . rand(0,12) . rand(0,12);
    }
    // vérifie si l'email existe déjà
    if(getUserByEmail($email)){
        return ['success' => false, 'error' => "Un compte avec cet e-mail existe déjà."];
    }
    // vérifie si le pseudo existe déjà
    if(getUserByUsername($username)){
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

        // initialisation ressources
        $stmt = $pdo->query('SELECT ID_Ressource FROM ressources ORDER BY ID_Ressource ASC');
        $ressources = $stmt->fetchAll(PDO::FETCH_COLUMN);
        foreach ($ressources as $ressid) {
            $stmtIns = $pdo->prepare('INSERT INTO joueur_ressources (ID_Joueur, ID_Ressource, Quantite) VALUES (:userid, :ressid, 0)');
            $stmtIns->execute([':userid' => $newId, ':ressid' => $ressid]);
        }

        // initialisation améliorations
        $stmt = $pdo->query('SELECT ID_Amelioration FROM amelioration ORDER BY ID_Amelioration ASC');
        $ameliorations = $stmt->fetchAll(PDO::FETCH_COLUMN);
        foreach ($ameliorations as $upgradeid) {
            $stmtIns = $pdo->prepare('INSERT INTO joueur_amelioration (ID_Joueur, ID_Amelioration, Niveau_Amelioration) VALUES (:userid, :upgradeid, 0)');
            $stmtIns->execute([':userid' => $newId, ':upgradeid' => $upgradeid]);
        }

        $_SESSION['email'] = $email;
        return ['success' => true, 'user_id' => $newId];
    } catch (PDOException $e) {
        return ['success' => false, 'error' => "Erreur base de données : " . $e->getMessage()];
    }
}


// connecte un user (stocke dans $_SESSION)
function loginUser($user) {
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

function isLoggedIn() {
    return !empty($_SESSION['email']);
}

// on redirige l'utilisateur pas connecté sur account.php si il n'y est pas déjà
function checkLogin() {
    if (!isLoggedIn()) {
        header("Location: account.php");
        exit();
    }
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

?>