<?php
include "./includes/header.php";
// include "./shopFunctions.php";
?>


<main>
  <div class="background">

  </div>
  <div class="middleground">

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


    <button id="clickableBeboule"></button>
    <ul id="compteurs">
      <li id="cptPeluches">nb peluches : <?= getNbPeluches($_SESSION['user_id']);  ?></li>
      <li id="cptNivPrestige">niveau Prestige : 0</li>
      <li id="cptNivMefiance">niveau Méfiance : 0</li>
    </ul>
  </div>
  <div class="foreground">

  </div>
</main>
</body>

</html>