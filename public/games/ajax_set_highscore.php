<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
require_once 'api.php'; // ou fichier où est définie setHighScore()

// Lire JSON brut
$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    echo json_encode(['success' => false, 'error' => 'Invalid JSON']);
    exit;
}

// Validation basique
$game  = $input['game']  ?? null;
$score = isset($input['score']) ? (int)$input['score'] : null;

if (empty($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Not authenticated']);
    exit;
}

if (!$game || $score === null || $score < 0) {
    echo json_encode(['success' => false, 'error' => 'Invalid parameters']);
    exit;
}

$userid = (int) $_SESSION['user_id'];

try {
    // Appelle ta fonction existante (adapte le nom si nécessaire)
    // Ici on suppose une fonction setHighScore(int $userid, string $game, int $score)
    $res = setHighScore($userid, $game, $score);

    // Si ta fonction renvoie true/false ou un tableau, adapte en conséquence
    if ($res === true || (is_array($res) && ($res['success'] ?? false))) {
        echo json_encode(['success' => true]);
    } else {
        // si setHighScore renvoie un message d'erreur
        $err = is_string($res) ? $res : ($res['error'] ?? 'DB error');
        echo json_encode(['success' => false, 'error' => $err]);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>