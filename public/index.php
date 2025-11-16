<?php
include "./includes/header.php"
?>


    <main>
      <div class="background">

      </div>
      <div class="middleground">

        <div id="settings">
          <button id="settingsBtn"></button>
          <?php include "popups/settings.php"; ?>
        </div>
        <div id="shop-game">
          <button id="shopBtn">
            <img class="shopIcon" src="assets/images/icons/shop-icon.png" alt="shopIcon">
            <p>SHOP</p>
          </button>
          <?php include "popups/shop.php"; ?>

          <button id="miniGamesBtn">
            <img class="miniGamesIcon" src="assets/images/icons/miniGames-icon.png" alt="miniGamesIcon">
            <p>MINI-JEUX</p>
          </button>
          <?php include "popups/minigame.php"; ?>
        </div>

        <button id="clickableBeboule"></button>
        <ul id="compteurs">
          <li id="cptPeluches">nb peluches : <?= 0 //getNbPeluches($_SESSION['user_id']);  ?></li>
          <li id="cptNivPrestige">niveau Prestige : 0</li>
          <li id="cptNivMefiance">niveau Méfiance : 0</li>
        </ul>
      </div>
      <div class="foreground">

      </div>
    </main>
  </body>
</html>
