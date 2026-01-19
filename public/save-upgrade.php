<?php
session_start();
require_once '../db.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Non connecté']);
    exit;
}

$user_id = $_SESSION['user_id'];
$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['upgrade_id'], $input['new_level'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Données manquantes']);
    exit;
}

$upgrade_id = (int)$input['upgrade_id'];
$new_level = (int)$input['new_level'];

try {
    $stmt = $pdo->prepare("
        UPDATE Joueur_Amelioration 
        SET Niveau_amelioration = ? 
        WHERE ID_Joueur = ? AND ID_Amelioration = ?
    ");

    $stmt->execute([$new_level, $user_id, $upgrade_id]);

    echo json_encode(['success' => true]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
