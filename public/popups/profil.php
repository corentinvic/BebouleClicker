<?php
session_start();
include "../popupFunctions.php";
?>

<div id="profilWindow" class="modal-content">

  <div class="profilMain">
    <div id="profilIconText">
      <img src="assets/images/icons/default-pfp-icon.png" alt="pfp" />
      <p id="pseudo">
        <?=
        htmlspecialchars(getUserByEmail($_SESSION["email"])["Pseudo"]);
        ?>
      </p>
    </div>
    <div id="profilInformation">
      <img src="assets/images/icons/beboule.png">
      <div id="profilInformation1">
        <?php
        $user = getUserByEmail($_SESSION['email']);
        $temps = (int)$user["Temps_jeu"];
        ?>

        <p id="tempsJeu" data-seconds="<?= $temps ?>">Temps de jeu : <?= formatSecondsVerbose($temps) ?></p>
        <?php
          $rangPerso = getRank(getUserByEmail($_SESSION["email"])["ID_Joueur"]);
          $totalJoueurs = getNbJoueurs();
          $pourcentage = round(100 * (($rangPerso - 1) / $totalJoueurs), 2);
        ?>
        <p>Rang personnel : <?= htmlspecialchars($rangPerso) ?>/<?= htmlspecialchars($totalJoueurs) ?> (top <?= htmlspecialchars($pourcentage) ?>%)</p>
        <p>Easter eggs : <?= 12 ?></p>
      </div>
    </div>
    <div id="profilInformationTags">
      <p>Tags :</p>
      <?php
      $tags = getTags(getUserByEmail($_SESSION['email'])['ID_Joueur']);
      foreach ($tags as $tag): ?>
        <span><?= $tag["Nom_Tag"] ?></span>
      <?php endforeach; ?>
    </div>
    <div id="profilButton">
      <form action="" method="get">
        <button>Partager stats</button>
        <button>Modifier profil</button>
        <button id="logoutBtn" formaction="logout.php" type="submit">Se deconnecter</button>
      </form>
    </div>
  </div>

  <div class="profilStats">
    <span class="close">&times;</span>
    <div class="stats">
      <?php $cosmetics = getCosmetics($_SESSION['user_id'])?>
      <img src="assets/images/icons/beboule.png" alt="beboule">
      <p id="profil-stats-peluches">Peluches : 0</p>
      <img src="assets/images/icons/prestige-icon.png" alt="prestige">
      <p id="profil-stats-prestiges">Prestiges : 0</p>
      <img src="assets/images/icons/mefiance-icon.png" alt="mefiance">
      <p id="profil-stats-mefiances">Méfiances : 0</p>
      <img src="assets/images/icons/shop-icon.png" alt="shop">
      <p id="profil-stats-cosmetiques">Cosmétiques : <?= $cosmetics ?></p>
      <img src="assets/images/icons/achievements-icon.png" alt="succes">
      <p id="profil-stats-succes">Succès : 0/12</p>
    </div>
  </div>
</div>