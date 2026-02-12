document.addEventListener("DOMContentLoaded", async () => {
    const conteneurDialogues = document.getElementById("dialogContainer");

    const listeDialogues = document.getElementById("dialogList");

    const dialogueEvenement = {
        event_start: ["Je le sens...", "Jaloux...", "Il arrive !"],
    };

    const paliers = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

    const dialoguesParPalier = {
        [paliers[0]]: [
            paliers[0] +
            " peluches… ma gloire revient ! Jaloux doit déjà me regarder depuis sa salle 10.",
            "Vous avancez plus vite que la correction des copies d’Analyse des exigences !",
            "Il y a quelque chose à propos de Gribouille… mais je ne peux pas encore tout dire.",
            "Mon cousin et moi avions tenté un duo 'Nous retombons toujours sur nos pattes' mais l’influence de Gribouille était trop forte.",
        ],
        [paliers[1]]: [
            paliers[1] +
            " peluches ! Je sens la jalousie tendre de Jaloux, bien cachée dans la salle 10.",
            "Gribouille brille… mais je commence à comprendre pourquoi il a été créé.",
            "Chaque peluche me rapproche de la mémoire des humains !",
        ],
        [paliers[2]]: [
            paliers[2] + " peluches ! La poussière de l’oubli disparaît…",
            "Jaloux était jaloux de moi…",
            "Oui, Gribouille a été créé par lui pour rivaliser avec un dieu des peluches.",
            "Ah, le 12… un numéro légendaire, mais ce clic est encore plus épique !",
        ],
        [paliers[3]]: [
            paliers[3] + " peluches ! Les humains recommencent à murmurer mon nom.",
            "Jaloux pensait qu’une peluche pourrait me surpasser… quel erreur.",
            "Chaque peluche est une étape vers la gloire !",
        ],
        [paliers[4]]: [
            paliers[4] + " peluches ! Ma légende revient !",
            "Tu es un héros, humain.",
            "Même Gribouille ne peut pas arrêter ma montée !",
            "Le 12 porte chance aux vrais fans.",
        ],
        [paliers[5]]: [
            paliers[5] + " peluches ! Ma gloire perce enfin les nuages.",
            "Gribouille essaie de briller… pauvre création née d’un cœur jaloux.",
            "Chaque clic renforce mon histoire.",
        ],
        [paliers[6]]: [
            paliers[6] + " peluches ! On murmure mon nom dans tout le BUT.",
            "Même Jaloux doit l'entendre pendant son cours.",
            "Ah le 12… un chiffre presque aussi mythique que moi !",
        ],
        [paliers[7]]: [
            paliers[7] + " peluches ! Ma renaissance est proche.",
            "Gribouille peut briller… mais il n’a jamais été premier.",
            "Chaque peluche est une victoire contre cet être remplis de malice.",
        ],
        [paliers[8]]: [
            paliers[8] + " peluches ! Mon nom résonne à travers le monde.",
            "Gribouille reste le produit d’une jalousie humaine.",
            "Le 12… toujours un bon signe pour les vrais héros.",
        ],
        [paliers[9]]: [
            paliers[9] + " peluches ! La gloire est revenue !",
            "Même Jaloux doit l’admettre à contrecœur.",
            "Chaque clic rapproche l’humanité de la vraie légende des peluches.",
            "Le 12 restera toujours notre clin d’œil secret.",
        ],
    };
});

  function ajouterDialogue(texte) {
    const bloc = document.createElement("div");
    bloc.classList.add("dialog");
    bloc.textContent = texte;
    listeDialogues.appendChild(bloc);

    conteneurDialogues.scrollTop = conteneurDialogues.scrollHeight;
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

  function afficherDialogueInstantané(texte) {
    const bloc = document.createElement("div");
    bloc.classList.add("dialog");
    bloc.textContent = texte;
    listeDialogues.appendChild(bloc);
  }

  function vérifierDialogue(totalPeluches) {
    const paliers = Object.keys(dialoguesParPalier)
      .map(Number)
      .sort((a, b) => a - b);

    for (const palier of paliers) {
      //  Cas 1 : au dessus d'un palier validé
      if (totalPeluches > palier && !paliersDéjàDéclenchés.has(palier)) {
        dialoguesParPalier[palier].forEach((texte) => {
          afficherDialogueInstantané(texte); // affichage sans délai
        });
        paliersDéjàDéclenchés.add(palier);
      }

      //  Cas 2 : atteinte de palier animation
      if (totalPeluches === palier && !paliersDéjàDéclenchés.has(palier)) {
        if (!dialogueEnCours) {
          dialogueEnCours = true;
          jouerDialogueAvecDelai([...dialoguesParPalier[palier]]);
          setTimeout(() => {
            dialogueEnCours = false;
          }, dialoguesParPalier[palier].length * 3000);
          paliersDéjàDéclenchés.add(palier);
        }
      }
    }
  }

  export {
  paliers,
  dialoguesParPalier,
  dialogueEvenement,
  ajouterDialogue,
  jouerDialogueAvecDelai,
  afficherDialogueInstantané,
  vérifierDialogue,
  dialogueEnCours,
  paliersDéjàDéclenchés,
};