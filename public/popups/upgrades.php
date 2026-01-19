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
                $name = htmlspecialchars($u['nom_amelioration'] ?? 'Inconnu');
                $desc = htmlspecialchars($u['Description'] ?? 'Aucune description');
                $level = htmlspecialchars($u['Niveau_amelioration']);
                $price = htmlspecialchars($u['Cout_base'] + $u["Cout_mult"] * $level);
                $iconPath = "assets/images/icons/upgrades/" . slugify($name) . ".png";
                ?>
                <div id="upgrade-<?= $id ?>" class="upgradeItem">
                    <img src="<?= $iconPath ?>" alt="icon">
                    <p><?= $name ?></p>
                    <?php
                    $parts = preg_split('/\(/', $desc, 2); // on coupe en max 2 morceaux

                    $before = trim($parts[0]);                  // avant les parenthèses
                    $inside = isset($parts[1])
                        ? '(' . rtrim($parts[1], ')') . ')'    // on referme la parenthèse proprement
                        : '';                                   // si rien -> vide
                    ?>
                    <p class="upgradeDesc">
                        <?= $before !== '' ? htmlspecialchars($before) : "Rien" ?>
                    </p>

                    <p class="upgradeDesc upgradeDescEffect">
                        <?= htmlspecialchars($inside) ?>
                    </p>
                    <span id="upgradeBar-<?= $name ?>"></span>
                    <span>
                        <p>Niveau : </p>
                        <p id="upgradeLvl-<?= $id ?>" data-base="<?= $level ?>"><?= $level ?></p>
                    </span>
                    <span>
                        <p>Prix : </p>
                        <p id="price-<?= $id ?>" data-base="<?= $u['Cout_base'] ?>"><?= $price ?></p>
                        <p>P</p>
                    </span>
                    <button class="buy-upgrade-btn" data-id="<?= $id ?>">Acheter</button>
                </div>
            <?php endforeach; ?>
        <?php else: ?>
            <p>Aucune amélioration disponible.</p>
        <?php endif; ?>
    </div>
</div>