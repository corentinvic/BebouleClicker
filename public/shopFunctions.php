<?php

//renvoie un dictionnaire ["nomCategorie" => [tous les elements de celle ci], ...]
function initShopItems(){
    $result = [];
    $baseFolder = './assets/images/skins';
    $allowedExtensions = ['jpg', 'jpeg', 'png'];

    if (!is_dir($baseFolder)) return $result;

    // Parcours les sous-dossiers
    $categories = array_filter(scandir($baseFolder), function($d) use ($baseFolder) {
        return $d !== '.' && $d !== '..' && is_dir($baseFolder . '/' . $d);
    });

    foreach ($categories as $category) {
        $categoryPath = $baseFolder . '/' . $category;
        $files = scandir($categoryPath);

        $images = [];
        foreach ($files as $file) {
            if ($file === '.' || $file === '..') continue;

            $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
            if (in_array($ext, $allowedExtensions)) {
                $images[] = $categoryPath . '/' . $file;
            }
        }

        $result[$category] = $images;
    }

    return $result;
}



?>