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
          $pourcentage = $rangPerso/$totalJoueurs*100;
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
      <img src="assets/images/icons/beboule.png" alt="beboule">
      <p>Peluches : </p>
      <img src="assets/images/icons/prestige-icon.png" alt="prestige">
      <p>Prestiges : </p>
      <img src="assets/images/icons/mefiance-icon.png" alt="mefiance">
      <p>Méfiances : </p>
      <img src="assets/images/icons/shop-icon.png" alt="shop">
      <p>Cosmétiques : </p>
      <img src="assets/images/icons/achievements-icon.png" alt="succes">
      <p>Succès : </p>
      <img src="assets/images/icons/miniGames-icon.png" alt="mini-jeux">
      <p>Mini-jeux : </p>
    </div>
  </div>
</div>