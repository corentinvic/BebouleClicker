<?php
session_start();
require_once '../popupFunctions.php';

$succes = initAchievementItems($_SESSION['user_id']);
?>

<div class="modal-content">

  <!-- En-tête -->
  <div class="achievementsHeader">
    <div id="achievementsIconText">
      <img src="assets/images/icons/achievements-icon.png" alt="pfp" />
      <p>Succès</p>
    </div>
    <span class="close">&times;</span>
  </div>

  <!-- Corps -->
  <div class="achievementsBody scrollableClass">

    <!-- Succès non réclamés -->
    <?php if (!empty($succes['non_reclames'])): ?>
      <?php foreach ($succes['non_reclames'] as $s): ?>
        <div class="achievementItem unclaimed">
          <img src="assets/images/icons/default-pfp-icon.png" alt="default-pfp">
          <p class="achievementTitle"><?= htmlspecialchars($s["Nom_Succes"]) ?></p>
          <p class="achievementDesc"><?= htmlspecialchars($s["Description"]) ?></p>
          <button class="unclaimed-achievement-btn" data-id="<?= $s["ID_Succes"]; ?>">Réclamer</button>
        </div>
      <?php endforeach; ?>
    <?php endif; ?>

    <!-- Succès déjà obtenus -->
    <?php if (!empty($succes['obtenus'])): ?>
      <?php foreach ($succes['obtenus'] as $s): ?>
        <div class="achievementItem claimed">
          <img src="assets/images/icons/default-pfp-icon.png" alt="default-pfp">
          <p class="achievementTitle"><?= htmlspecialchars($s["Nom_Succes"]) ?></p>
          <p class="achievementDesc"><?= htmlspecialchars($s["Description"]) ?></p>
        </div>
      <?php endforeach; ?>
    <?php endif; ?>

    <!-- Succès non obtenus -->
    <?php if (!empty($succes['non_obtenus'])): ?>
      <?php foreach ($succes['non_obtenus'] as $s): ?>
        <div class="achievementItem locked">
          <img src="assets/images/icons/default-pfp-icon.png" alt="default-pfp">
          <p class="achievementTitle"><?= htmlspecialchars($s["Nom_Succes"]) ?></p>
          <p class="achievementDesc"><?= htmlspecialchars($s["Description"]) ?></p>
        </div>
      <?php endforeach; ?>
    <?php endif; ?>

  </div>
</div>