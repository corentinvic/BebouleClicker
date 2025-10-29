document.addEventListener("DOMContentLoaded", () => {
    //############## Ouverture/fermeture du shop ##############
    const shopModal = document.getElementById("shopModal");
    const shopBtn = document.getElementById("shopBtn");
    const closeBtn = document.querySelector(".close");

    shopBtn.addEventListener("click", () => {
        shopModal.style.display = "block";
        document.body.style.overflow = "hidden"; // empêche le scroll arrière-plan
    });

    closeBtn.addEventListener("click", () => {
        shopModal.style.display = "none";
        document.body.style.overflow = ""; // restaure le scroll
    });

    window.addEventListener("click", (e) => {
        if (e.target === shopModal) {
            shopModal.style.display = "none";
            document.body.style.overflow = "";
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
    });

});