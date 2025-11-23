<?php
require_once '../popupFunctions.php';
$allSkins = initShopItems();
?>

<div class="modal-content">

  <!-- En-tête du shop -->
  <div class="shopHeader">
    <div id="shopIconText">
      <img src="assets/images/icons/shop-icon.png" alt="shop-icon" />
      <p>SHOP</p>
    </div>
    <span class="shopCoinCounter">x C</span>
    <span class="close">&times;</span>
  </div>

  <!-- Corps du shop -->
  <div class="shopBody">

    <!-- Catégories -->
    <div class="shopCategories">
      <?php foreach ($allSkins as $categoryName => $categoryElements): ?>
        <p class="shopCategoryName" data-category="<?= htmlspecialchars($categoryName) ?>">
          <?= htmlspecialchars($categoryName) ?>
        </p>
      <?php endforeach; ?>
    </div>

    <!-- Éléments du shop -->
    <div class="shopElements scrollableClass">
      <?php foreach ($allSkins as $categoryName => $categoryElements): ?>
        <?php
        $categoryId = 'shop-category-' . preg_replace('/[^a-zA-Z0-9_-]/', '-', $categoryName);
        ?>
        <div id="<?= $categoryId ?>" class="shopCategoryElements">
          <?php foreach ($categoryElements as $element): ?>
            <img src="<?= htmlspecialchars($element) ?>"
              alt="<?= htmlspecialchars($categoryName) ?>"
              class="shop-item">
          <?php endforeach; ?>
        </div>
      <?php endforeach; ?>
      <p><?php //var_dump($allSkins) ?></p>
    </div>

  </div>
</div>