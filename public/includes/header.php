<?php
  session_start();
  require_once('api.php');

  $excludedPages = ['account.php', 'register.php', 'login.php', 'logout.php'];
  $currentPage = basename($_SERVER['PHP_SELF']);

  // Rediriger les non-connectés uniquement si la page n'est pas exclue
  if (!in_array($currentPage, $excludedPages)) {
    checkLogin();  
  }
?>

<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="assets/css/style.css">
    <script defer src="assets/js/script.js"></script>
    <title>Beboule Clicker v12</title>
  </head>
  <body>
    <header>
      <a href="index.php" id="headerIconText">
        <img src="assets/images/icons/beboule.png" alt="Beboule le trobo">
        <p>Beboule Clicker v12</p>
      </a>
      <?php if(isLoggedIn()){ ?>
        <div id="headerBtns">
          <button id="achievementsBtn"></button>
          <?php include "popups/achievements.php"; ?>
          <button id="rankingBtn"></button>
          <?php include "popups/ranking.php"; ?>
          <button onclick="window.location.href='logout.php'" id="profilBtn"></button>
          <?php include "popups/profil.php"; ?>
        </div>
      <?php } ?>
    </header>