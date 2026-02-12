<?php
include "./includes/header.php";
// include "./shopFunctions.php";
if (!isset($_SESSION['premierChargementJeu'])) {
    $_SESSION['premierChargementJeu'] = true;
}
$premierChargement = !empty($_SESSION['premierChargementJeu']);
$_SESSION['premierChargementJeu'] = false;
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Beboule Clicker v12</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<?php if ($premierChargement): ?>
<div id="cinematiqueIntro">
    <video id="videoIntro" autoplay muted>
        <source src="assets/intro/cinematique.mp4" type="video/mp4">
    </video>

    <div id="sceneIntro" style="display:none;">
        <img src="assets/intro/Fond.jpg" id="fondClasse">
        <img src="assets/intro/Chaise.png" id="ChaiseIntro">
        <div id="boiteDialogue">
            <p id="texteDialogue"></p>
        </div>
        <div id="zoneClic"></div>
    </div>
</div>
<?php endif; ?>


<div id="jeuPrincipal" data-premier-chargement="<?= $premierChargement ? '1' : '0' ?>" style="<?= $premierChargement ? 'display:none;' : '' ?>">
<main>
  <div class="background">
  </div>

  <div class="middleground">
    <div id="dialogContainer" data-premier-chargement="<?= $premierChargement ? '1' : '0' ?>">
      <div id="dialogList"></div>
    </div>
    <div id="upgradesBtns">
      <button id="upgradesBtn"> <img src="assets/images/icons/upgrades-icon.png" alt="upgrades"> </button>
      <button id="prestigeBtn"> <img src="assets/images/icons/prestige-icon.png" alt="prestige"> </button>
      <button id="mefianceBtn"> <img src="assets/images/icons/mefiance-icon.png" alt="mefiance"> </button>
    </div>

    <div id="settings">
      <button id="settingsBtn"></button>
    </div>
    <div id="shop-game">
      <button id="shopBtn">
        <img class="shopIcon" src="assets/images/icons/shop-icon.png" alt="shopIcon">
        <p>SHOP</p>
      </button>
      <button id="miniGamesBtn">
        <img class="miniGamesIcon" src="assets/images/icons/miniGames-icon.png" alt="miniGamesIcon">
        <p>MINI-JEUX</p>
      </button>
    </div>

    <!-- Conteneurs vides pour les popups -->
    <div id="shopModal" class="modal"></div>
    <div id="miniGamesModal" class="modal"></div>
    <div id="settingsModal" class="modal"></div>
    <div id="upgradesModal" class="modal"></div>
    <div id="prestigeModal" class="modal"></div>
    <div id="mefianceModal" class="modal"></div>


    <button id="clickableBeboule"></button>
    <ul id="compteurs">
      <li id="cptPeluches">nb peluches : <?= getNbPeluches($_SESSION['user_id']);  ?></li>
      <li id="cptNivPrestige">niveau Prestige : 0</li>
      <li id="cptNivMefiance">niveau Méfiance : 0</li>
      <li id="factoryInfo">
        🏭 Usine niveau : <span id="factoryLevel">0</span>
      </li>
    </ul>
  </div>
  <div class="foreground">

  </div>
</main>
<script>
  const USER_ID = <?= json_encode($_SESSION['user_id']); ?>;
</script>
</body>

</html>