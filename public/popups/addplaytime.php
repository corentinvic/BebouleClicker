<?php
session_start();
include "popupFunctions.php"; // ton fichier de fonctions DB

header('Content-Type: application/json');

if (!isset($_SESSION["email"])) {
    echo json_encode(["success" => false, "error" => "Non connecté"]);
    exit;
}

$user = getUserByEmail($_SESSION["email"]);
if (!$user) {
    echo json_encode(["success" => false, "error" => "Utilisateur introuvable"]);
    exit;
}

// on récupère le temps à ajouter depuis POST, sinon 30s par défaut
$secondsToAdd = isset($_POST['seconds']) ? (int)$_POST['seconds'] : 30;

// Incrémenter Temps_jeu
$newTime = (int)$user["Temps_jeu"] + $secondsToAdd;

// Mettre à jour la DB
global $pdo;
$stmt = $pdo->prepare("UPDATE Joueur SET Temps_jeu = :temps WHERE ID_Joueur = :id");
$stmt->execute([
    ":temps" => $newTime,
    ":id" => $user["ID_Joueur"]
]);

echo json_encode(["success" => true, "newTime" => $newTime]);
