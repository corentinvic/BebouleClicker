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

try {
    $stmt = $pdo->prepare("
        SELECT 
            a.ID_Amelioration,
            a.nom_amelioration,
            a.Description,
            a.Type,
            a.Valeur_effet,
            a.Cout_base,
            a.Cout_mult,
            COALESCE(ja.Niveau_amelioration, 0) AS Niveau
        FROM Amelioration a
        LEFT JOIN Joueur_Amelioration ja 
            ON a.ID_Amelioration = ja.ID_Amelioration 
            AND ja.ID_Joueur = ?
        ORDER BY a.ID_Amelioration
    ");
    
    $stmt->execute([$user_id]);
    $upgrades = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode($upgrades);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}