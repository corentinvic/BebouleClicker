import { initRessources } from './storage.js';

const ressources = initRessources();

export class SuccessTracker {
  constructor() {
    this.stats = this.loadStats();
  }

  // Charger les stats depuis localStorage ou API
  loadStats() {
    const saved = localStorage.getItem("gameStats");
    return saved
      ? JSON.parse(saved)
      : {
          totalClicks: 0,
          jaloux: 0,
          gribouilles: 0,
          upgrades: {},
          unclaimedSuccesses: [],
        };
  }

  // Sauvegarder les stats
  saveStats() {
    localStorage.setItem("gameStats", JSON.stringify(this.stats));
  }

  // Incrémenter les clics
  addClick() {
    this.stats.totalClicks++;
    this.saveStats();
    this.checkSuccesses();
  }

  // Vérifier les succès
  async checkSuccesses() {
    const conditions = {
      "Premier clic": () => this.stats.totalClicks >= 1,
      "Cliquer 67 fois": () => this.stats.totalClicks >= 67,
      "Cliquer 1212 fois": () => this.stats.totalClicks >= 1212,
      "Amasser 12 Jaloux": () => this.stats.jaloux >= 12,
      "Amasser 120 gribouilles": () => this.stats.gribouilles >= 120,
      "Acheter la 1ère amélioration": () =>
        Object.keys(this.stats.upgrades).length > 0,
      "Atteindre le niveau 12 sur une amélioration": () => {
        return Math.max(...Object.values(this.stats.upgrades)) >= 12;
      },
      "Atteindre le niveau 1212 sur une amélioration": () => {
        return Math.max(...Object.values(this.stats.upgrades)) >= 1212;
      },
    };

    for (const [name, condition] of Object.entries(conditions)) {
      if (condition() && !this.stats.unclaimedSuccesses.includes(name)) {
        await this.unlockSuccess(name);
      }
    }
  }

  // Débloquer un succès
  async unlockSuccess(name) {
    this.stats.unclaimedSuccesses.push(name);
    this.saveStats();

    // Envoyer au serveur
    await fetch("/api/unlock-success.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ success: name }),
    });

    // Afficher une notification
    this.showSuccessNotification(name);
  }

  // Afficher une notification
  showSuccessNotification(name) {
    const notification = document.createElement("div");
    notification.className = "success-notification";
    notification.innerHTML = `
          <h3>🏆 Succès débloqué !</h3>
          <p>${name}</p>
      `;
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 3000);
  }
}

// Utilisation
const tracker = new SuccessTracker();