<?php
session_start();
$jouerCinematique = true;
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Cinématique Beboule</title>
    <link rel="stylesheet" href="assets/css/style.css"> 
</head>
<body>

<?php if ($jouerCinematique): ?>
<div id="cinematiqueIntro">

    <video id="videoIntro" autoplay muted>
        <source src="assets/test/intro.mp4" type="video/mp4">
    </video>

    <div id="sceneIntro">
        <img src="assets/test/testFond.jpg" id="fondClasse" alt="">
        <img src="assets/test/test.png" id="personnageIntro" alt="">
        <div id="boiteDialogue">
            <p id="texteDialogue"></p>
            <span id="indiceDialogue">Clique pour continuer</span>
        </div>
        <div id="zoneClic"></div>
    </div>

</div>
<?php endif; ?>

<script src="assets/js/script.js"></script>
</body>
</html>
