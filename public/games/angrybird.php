<?php
    require_once "../api.php";
    session_start();
    $highscore = getHighScore($_SESSION["user_id"])["angrybird"];
    // var_dump($highscore);
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Angry Bird - Niveaux</title>
    <link rel="stylesheet" href="angrybird.css">
</head>
<body>
    <div id="gameContainer">
        <canvas id="gameCanvas" width="800" height="600"></canvas>
        <div id="info">Cliquez et tirez pour lancer!</div>
        <div id="controls">
            <button id="resetBtn">Réinitialiser</button>
            <button id="nextBtn" style="display:none;">Niveau Suivant</button>
        </div>
    </div>
    <script src="angrybird.js">
</body>
</html>