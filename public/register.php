<?php
include "./includes/header.php";

//on indique les noms de champs HTML attendus
$response = handlePostForm('register', ['pseudo', 'mail', 'password']);
if (!empty($response['result']) && $response['result']['success']) {
    $_SESSION['jouer_cinematique'] = true;
    header("Location: cinematique.php");
    exit();
}


?>

<header>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.0.1/css/all.min.css">
</header>

<main class="green-bg" id="registerPage">
    <p id="welcomeMsg">Bienvenue sur Beboule Clicker v12 <br>Veuillez vous connecter pour accéder aux fonctionnalités</p>

    <div id="loginWindow">
        <h2>Créer un compte</h2>

        <?php if (!empty($response['errors'])): ?>
            <?php foreach ($response['errors'] as $err): ?>
                <p style="color:red;"><?= htmlspecialchars($err) ?></p>
            <?php endforeach; ?>
        <?php endif; ?>

        <form action="" method="post">
            <label for="pseudo">Pseudo</label>
            <input type="text" name="pseudo" id="pseudoTxt" placeholder="Entrez votre pseudo">
            <label for="mail">Mail</label>
            <input type="text" name="mail" id="mailTxt" placeholder="Entrez votre email">
            <label for="password">Mot de passe</label>
            <div class="passwordBox">
                <input type="password" name="password" id="passwordTxt" required placeholder="Entrez votre mot de passe">
                <i id="togglePwd" class="fa-solid fa-eye-slash"></i>
            </div>
            <input type="submit" value="Valider">
        </form>
        <a href="login.php">J'ai déjà un compte</a>
        <a href="account.php">Annuler</a>
    </div>
</main>
