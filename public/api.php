<?php

try {
    $pdo = new PDO('mysql:host=localhost;dbname=12chan;charset=utf8mb4', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (Exception $e) {
    die("Erreur de connexion à la BDD : " . $e->getMessage());
}

function getNbPeluches(){
    global $pdo;
    $stmt = $pdo->prepare("SELECT * FROM user WHERE email = ?");
    $stmt->execute([$email]);
    return $stmt->fetch(PDO::FETCH_ASSOC);
}


?>