<?php
require_once '../popupFunctions.php';
$upgrades = initUpgradesItems($_SESSION['user_id']);
?>

<div class="modal-content">

    <span>Améliorations</span>
    <button id="upgradesPerClicBtn">Achat d'améliorations : x1</button>
    <!-- Ameliorations -->
    <div class="upgradesBody scrollable">
        <?php
        foreach($upgrades as $u):
            ?>
            <div id="upgrade-<?= htmlspecialchars($upgrades["ID_Amelioration"]) ?>">
                <p><?= htmlspecialchars($upgrades["Nom_Amelioration"]) ?></p>
            </div>
       
        <?php endforeach; ?>
    </div>
</div>