<?php
session_start();
include "../popupFunctions.php";
?>

<div class="modal-content ranking-modal">

  <div class="rankingHeader">
    <div id="rankingIconText">
      <img src="assets/images/icons/default-pfp-icon.png" alt="default-pfp" />
      <p><?= htmlspecialchars(getUserByEmail($_SESSION["email"])["Pseudo"]); ?></p>
    </div>
    <span class="close">&times;</span>
  </div>
  <div class="rankingPanel">
    <div class="playerRank">
      <?php 
        $rangPerso = getRank(getUserByEmail($_SESSION["email"])["ID_Joueur"]);
        $totalJoueurs = getNbJoueurs();
        $pourcentage = round(100 * (($rangPerso - 1) / $totalJoueurs), 2);
      ?>
      <p>Rang personnel : <?= htmlspecialchars($rangPerso) ?>/<?= htmlspecialchars($totalJoueurs) ?> (top <?= htmlspecialchars($pourcentage) ?>%)</p>
    </div>
    <div class="leaderboard scrollableClass">
      <?php
      $leaderboard = initLeaderboard(1, 10);
      $i = 1;
      foreach ($leaderboard as $player):
      ?>
        <div id="leaderboard-rank-<?= $i ?>" class="leaderboard-item">
          <span><?= $i ?></span>
          <img src="assets/images/icons/default-pfp-icon.png" alt="pfp">
          <div>
            <p><?= htmlspecialchars($player["Pseudo"]); ?></p>
            <p>Peluches : <?= htmlspecialchars($player["Quantite"]) ?></p>
          </div>
        </div>
      <?php
        $i++;
      endforeach;
      ?>

    </div>
  </div>
  <div class="rankingFilters">
    <p>Trier par tags : </p>
    <input type="search" name="ranking-search-bar" id="ranking-search-bar" placeholder="Rechercher un tag">
    <p>Tags les plus utilisés : </p>
    <div id="all-tags">
      <?php
      $tags = getTags();
      foreach ($tags as $tag): ?>
        <button><?= $tag["Nom_Tag"] ?></button>
      <?php endforeach; ?>
    </div>
  </div>