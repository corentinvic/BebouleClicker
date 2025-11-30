<?php
session_start(); // s'assurer que la session est démarrée si ce fichier est appelé seul
require_once '../popupFunctions.php';

$upgrades = initUpgradesItems($_SESSION['user_id'] ?? 0, "normal");
?>

<div class="modal-content upgradesModals">

    <span class="close">V</span>
    <span>Améliorations</span>
    <button id="baseUpgradesPerClicBtn">Achat d'améliorations : x1</button>

    <!-- Ameliorations -->
    <div class="upgradesBody scrollableClass">
        <?php if (!empty($upgrades) && is_array($upgrades)): ?>
            <?php foreach ($upgrades as $u): ?>
                <?php
                // Protection si les clefs manquent
                $id = htmlspecialchars($u['ID_Amelioration'] ?? '?');
                $name = htmlspecialchars($u['nom_amelioration'] ?? 'Nom inconnu');
                $desc = htmlspecialchars($u['Description'] ?? 'Aucune description');
                $level = htmlspecialchars($u['Niveau_amelioration']);
                $iconPath = "assets/images/icons/upgrades/" . slugify($name) . ".png";
                ?>
                <div id="upgrade-<?= $id ?>" class="upgradeItem">
                    <p><?= $name ?></p>
                    <p class="upgradeDesc"><?= preg_split("/\(/", $desc)[0]; ?></p>
                    <p class="upgradeDesc upgradeDescEffect">(<?= preg_split("/\(/", $desc)[1]; ?></p>
                    <img src="<?= $iconPath ?>" alt="icon">
                    <span id="upgradeBar-<?= $name ?>"></span>
                    <p><?= $level ?></p>
                    <button class="buy-upgrade-btn" data-id="<?= $id ?>">Acheter</button>
                </div>
            <?php endforeach; ?>
        <?php else: ?>
            <p>Aucune amélioration disponible.</p>
        <?php endif; ?>
    </div>
</div>