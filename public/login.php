<?php
include "./includes/header.php";

// Permet de gerer les connexions/creation de compte
$response = handlePostForm('login', ['mail', 'password']);


?>
<header>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.0.1/css/all.min.css">
</header>

<main class="green-bg" id="loginPage">
    <p id="welcomeMsg">Bienvenue sur Beboule Clicker v12 <br>Veuillez vous connecter pour accéder aux fonctionnalités</p>

    <div id="loginWindow">
        <h2>Se connecter</h2>
        <?php if (!empty($response['errors'])): ?>
            <?php foreach ($response['errors'] as $err): ?>
                <p style="color:red;"><?= htmlspecialchars($err) ?></p>
            <?php endforeach; ?>
        <?php endif; ?>
        <form action="" method="post">
            <label for="mail">Email ou pseudo</label>
            <input type="text" name="mail" id="mailTxt" placeholder="Entrez votre email ou pseudo">
            <label for="password">Mot de passe</label>
            <div class="passwordBox">
                <input type="password" name="password" id="passwordTxt" required placeholder="Entrez votre mot de passe">
                <i id="togglePwd" class="fa-solid fa-eye-slash"></i>
            </div>
            <input type="submit" value="Valider">
        </form>
        <a href="register.php">Je n'ai pas de compte</a>
        <a href="#">Mot de passe oublié</a>
        <a href="account.php">Annuler</a>
    </div>
</main>