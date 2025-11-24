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


// ######################## DIALOGUES ########################
const conteneurDialogues  = document.getElementById("dialogContainer");
const listeDialogues  = document.getElementById("dialogList");

// Fonction pour ajouter un dialogue
function ajouterDialogue(texte) {
    const bloc = document.createElement("div");
    bloc.classList.add("dialog");
    bloc.textContent = texte;
    listeDialogues.appendChild(bloc);

    conteneurDialogues.scrollTop = conteneurDialogues.scrollHeight;
}


const dialoguesParPalier = {
    100: [
        "100 peluches… ma gloire revient ! Jaloux doit déjà me regarder depuis sa salle 10.",
        "Vous avancez plus vite que la correction des copies d’Analyse des exigences !",
        "Il y a quelque chose à propos de Gribouille… mais je ne peux pas encore tout dire.",
        "Mon cousin et moi avions tenté un duo 'Nous retombons toujours sur nos pattes' mais l’influence de Gribouille était trop forte."
    ],
    200: [
        "200 peluches ! Je sens la jalousie tendre de Jaloux, bien cachée dans la salle 10.",
        "Gribouille brille… mais je commence à comprendre pourquoi il a été créé.",
        "Chaque peluche me rapproche de la mémoire des humains !"
    ],
    300: [
        "300 peluches ! La poussière de l’oubli disparaît…",
        "Jaloux était jaloux de moi…",
        "Oui, Gribouille a été créé par lui pour rivaliser avec un dieu des peluches.",
        "Ah, le 12… un numéro légendaire, mais ce clic est encore plus épique !"
    ],
    400: [
        "400 peluches ! Les humains recommencent à murmurer mon nom.",
        "Jaloux pensait qu’une peluche pourrait me surpasser… quel erreur.",
        "Chaque peluche est une étape vers la gloire !"
    ],
    500: [
        "500 peluches ! Ma légende revient !",
        "Tu es un héros, humain.",
        "Même Gribouille ne peut pas arrêter ma montée !",
        "Le 12 porte chance aux vrais fans."
    ],
    600: [
        "600 peluches ! Ma gloire perce enfin les nuages.",
        "Gribouille essaie de briller… pauvre création née d’un cœur jaloux.",
        "Chaque clic renforce mon histoire."
    ],
    700: [
        "700 ! On murmure mon nom dans tout le BUT.",
        "Même Jaloux doit l'entendre pendant son cours.",
        "Ah le 12… un chiffre presque aussi mythique que moi !"
    ],
    800: [
        "800 peluches ! Ma renaissance est proche.",
        "Gribouille peut briller… mais il n’a jamais été premier.",
        "Chaque peluche est une victoire contre cet être remplis de malice."
    ],
    900: [
        "900 peluches ! Mon nom résonne à travers le monde.",
        "Gribouille reste le produit d’une jalousie humaine.",
        "Le 12… toujours un bon signe pour les vrais héros."
    ],
    1000: [
        "1000 peluches ! La gloire est revenue !",
        "Même Jaloux doit l’admettre à contrecœur.",
        "Chaque clic rapproche l’humanité de la vraie légende des peluches.",
        "Le 12 restera toujours notre clin d’œil secret."
    ]
};

let paliersDéjàDéclenchés = new Set();

function afficherSuivant() {
                ajouterDialogue(dialogues[index]);
                index++;
                if (index < dialogues.length) {
                    setTimeout(afficherSuivant, 3000); 
                }
}

function afficherDialogueInstantané(texte) {
    const bloc = document.createElement("div");
    bloc.classList.add("dialog");
    bloc.textContent = texte;
    listeDialogues.appendChild(bloc);
}

function jouerDialogueAvecDelai(dialogues) {
    let index = 0;

    function afficherSuivant() {
        ajouterDialogue(dialogues[index]);
        index++;
        if (index < dialogues.length) {
            setTimeout(afficherSuivant, 3000);
        }
    }

    afficherSuivant();
}
// Vérifie si on doit déclencher un palier
function vérifierDialogue(totalPeluches) {
    const paliers = Object.keys(dialoguesParPalier).map(Number).sort((a, b) => a - b);

    for (const palier of paliers) {

        //  Cas 1 : au dessus d'un palier validé
        if (totalPeluches > palier && !paliersDéjàDéclenchés.has(palier)) {
            dialoguesParPalier[palier].forEach(texte => {
                afficherDialogueInstantané(texte); // affichage sans délai
            });
            paliersDéjàDéclenchés.add(palier);
        }

        //  Cas 2 : atteinte de palier animation
        if (totalPeluches === palier && !paliersDéjàDéclenchés.has(palier)) {
            jouerDialogueAvecDelai([...dialoguesParPalier[palier]]);
            paliersDéjàDéclenchés.add(palier);
        }
    }
}


    //############# Clic sur beboule ############
    const clickableBeboule = document.getElementById("clickableBeboule");
    const cptPeluches = document.getElementById("cptPeluches");
    let counter = parseInt(cptPeluches.textContent.split(":")[1]);
    if(isNaN(counter)){ //securite si y'a du texte autre que des nombres dans le compteur
        counter = 0;
    }
    vérifierDialogue(counter);

    clickableBeboule.addEventListener("click", () => {
        counter++;
        cptPeluches.textContent = "nb peluches : " + counter;
        clickableBeboule.blur();
        vérifierDialogue(counter)
    });


    
    //############# Espace ou entrée pour incrémenter ###################
    let spacePressed = false;
    document.addEventListener("keydown", e => {
    if (e.key === " "  && !spacePressed) {
        spacePressed = true;
        counter++;
        cptPeluches.textContent = "nb peluches : " + counter;
        vérifierDialogue(counter)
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
        vérifierDialogue(counter)
    }
    });
    document.addEventListener("keyup", e => {
    if (e.key === "Enter") {
        enterPressed = false;
    }
    });
});