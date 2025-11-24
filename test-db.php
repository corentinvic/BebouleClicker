<?php
try {
    $pdo = new PDO(
        "mysql:host=172.19.64.1;port=3306;dbname=SAE;charset=utf8",
        "wsroot",
        ""
    );
    echo "OK: connexion réussie\n";
} catch (Exception $e) {
    echo "ERREUR: " . $e->getMessage() . "\n";
}
