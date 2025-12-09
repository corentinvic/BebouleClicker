<?php
session_start();
require_once '../popupFunctions.php';
$allGames = initMiniGamesItems();
$highscores = getHighScore($_SESSION['user_id']);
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
    <div class="miniGamesElements scollableClass">

      <?php
      foreach ($allGames as $image):
        $parts = explode('/', $image);
        $filename = explode('.', end($parts))[0];
      ?>
        <div id="minigames-element-<?= htmlspecialchars($filename) ?>" class="minigames-element">
          <a href="games/<?= htmlspecialchars($filename) ?>.php">
            <img src="<?= $image ?>" alt="<?= htmlspecialchars($filename) ?>">
          </a>
          <p>
            Record : <?= htmlspecialchars($highscores[$filename])?>
          </p>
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