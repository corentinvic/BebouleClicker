<?php
require_once '../popupFunctions.php';
$allGames = initMiniGamesItems();
?>

<div class="modal-content">

  <!-- Ici on ajoute tout ce qu'on veut mettre dans lees minijeux -->
  <div class="miniGamesHeader">
    <div id="miniGamesIconText">
      <img src="assets/images/icons/miniGames-icon.png" alt="minigames-icon" />
      <p>MINI-JEUX</p>
    </div>
    <span class="close">&times;</span>
  </div>
  <div class="miniGamesBody">
    <div class="miniGamesElements">

      <?php
      foreach ($allGames as $image):
        $parts = explode('/', $image);
        $filename = explode('.', end($parts))[0];
      ?>
        <div id="minigames-element-<?= htmlspecialchars($filename) ?>" class="minigames-element">
          <a href="games/<?= htmlspecialchars($filename) ?>.php">
            <img src="<?= $image ?>" alt="<?= htmlspecialchars($filename) ?>">
          </a>
          <a href="games/<?= htmlspecialchars($filename) ?>.php">
            <button type="button">Jouer</button>
          </a>
        </div>
      <?php
      endforeach;
      ?>




    </div>
  </div>
</div>