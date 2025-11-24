<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="assets/css/style.css">
    <script defer src="assets/js/script.js"></script>
    <title>Beboule Clicker v12</title>
  </head>
  <body>
    <header>
      <div id="headerIconText">
        <img src="assets/images/beboule.png" alt="Beboule le trobo">
        <p>Beboule Clicker v12</p>
      </div>
      <div id="headerBtns">
        <button id="achievementsBtn"></button>
        <?php include "popups/achievements.php"; ?>
        <button id="rankingBtn"></button>
        <?php include "popups/ranking.php"; ?>
        <button id="profilBtn"></button>
        <?php include "popups/profil.php"; ?>
      </div>
    </header>
    <main>
      <div class="background">

      </div>
      <div class="middleground">
          <div id="dialogContainer">
            <div id="dialogList"></div>
          </div>
        <div id="settings">
          <button id="settingsBtn"></button>
          <?php include "popups/settings.php"; ?>
        </div>
        <div id="shop-game">
          <button id="shopBtn">
            <img class="shopIcon" src="assets/images/shop-icon.png" alt="shopIcon">
            <p>SHOP</p>
          </button>
          <?php include "popups/shop.php"; ?>

          <button id="miniGamesBtn">
            <img class="miniGamesIcon" src="assets/images/miniGames-icon.png" alt="miniGamesIcon">
            <p>MINI-JEUX</p>
          </button>
          <?php include "popups/minigame.php"; ?>
        </div>

        <button id="clickableBeboule"></button>
        <ul id="compteurs">

          <li id="cptPeluches">nb peluches : <?= "12"; ?></li>  <!-- il faudra remplacer par les données dans la bdd -->
          <li id="cptNivPrestige">niveau Prestige : 0</li>
          <li id="cptNivMefiance">niveau Méfiance : 0</li>
        </ul>

      </div>
      <div class="foreground">

      </div>
    </main>
  </body>
</html>
