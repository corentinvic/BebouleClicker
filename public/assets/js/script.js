document.addEventListener("DOMContentLoaded", () => {
    //############## Ouverture du shop ##############
    const shopModal = document.getElementById("shopModal");
    const shopBtn = document.getElementById("shopBtn");

    shopBtn.addEventListener("click", () => {
        shopModal.style.display = "block";
        document.body.style.overflow = "hidden"; // empêche le scroll arrière-plan
    });

    //############# Ouverture des mini-jeux ################
    const miniGamesModal = document.getElementById("miniGamesModal");
    const miniGamesBtn = document.getElementById("miniGamesBtn");

    miniGamesBtn.addEventListener("click", () => {
        miniGamesModal.style.display = "block";
        document.body.style.overflow = "hidden"; // empêche le scroll arrière-plan
    });

    //############# Ouverture/fermeture des paramètres ################
    const settingsModal = document.getElementById("settingsModal");
    const settingsBtn = document.getElementById("settingsBtn");

    settingsBtn.addEventListener("click", () => {
        settingsModal.style.display = "block";
    });

    //############ Fermeture des fenêtres pop-up ##############
    function closeAllPopUps(){
        shopModal.style.display = "none";
        shopBtn.blur(); //pour enlever le focus sur le bouton
        miniGamesModal.style.display = "none";
        miniGamesBtn.blur();
        settingsModal.style.display = "none";
        settingsBtn.blur();
        document.body.style.overflow = "";
    }

    document.querySelectorAll(".close").forEach(btn => {
        btn.addEventListener("click", closeAllPopUps);
      });
      

    window.addEventListener("click", (e) => {
        if (e.target === shopModal || e.target === miniGamesModal) {
            closeAllPopUps();
        }
    });

    document.addEventListener("keydown", (e) => {
        if(e.key === "Escape"){
            closeAllPopUps();
        }
    });

    //############# Clic sur beboule ############
    const clickableBeboule = document.getElementById("clickableBeboule");
    const cptPeluches = document.getElementById("cptPeluches");
    let counter = parseInt(cptPeluches.textContent.split(":")[1]);
    if(isNaN(counter)){ //securite si y'a du texte autre que des nombres dans le compteur
        counter = 0;
    }

    clickableBeboule.addEventListener("click", () => {
        counter++;
        cptPeluches.textContent = "nb peluches : " + counter;
        clickableBeboule.blur();
    });


    //############# Espace ou entrée pour incrémenter ###################
    let spacePressed = false;
    document.addEventListener("keydown", e => {
    if (e.key === " "  && !spacePressed) {
        spacePressed = true;
        counter++;
        cptPeluches.textContent = "nb peluches : " + counter;
    }
    });
    document.addEventListener("keyup", e => {
    if (e.key === " ") {
        spacePressed = false;
    }
    });

    let enterPressed = false;
    document.addEventListener("keydown", e => {
    if (e.key === "Enter"  && !enterPressed) {
        enterPressed = true;
        counter++;
        cptPeluches.textContent = "nb peluches : " + counter;
    }
    });
    document.addEventListener("keyup", e => {
    if (e.key === "Enter") {
        enterPressed = false;
    }
    });
});