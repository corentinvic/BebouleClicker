<?php
error_reporting(E_ALL & ~E_DEPRECATED & ~E_NOTICE);

require __DIR__ . '/db.php';
require __DIR__ . '/vendor/autoload.php';

use Ratchet\MessageComponentInterface;
use Ratchet\ConnectionInterface;
use Ratchet\Server\IoServer;
use Ratchet\Http\HttpServer;
use Ratchet\WebSocket\WsServer;
use React\EventLoop\Loop;

class WS implements MessageComponentInterface
{
    private array $playtimeTimers = [];
    private \SplObjectStorage $clients;
    private array $users = [];

    public function __construct()
    {
        $this->clients = new \SplObjectStorage();
        echo "Serveur WebSocket prêt...\n";
    }

    public function onOpen(ConnectionInterface $conn)
    {
        $this->clients->attach($conn);
        echo "Nouvelle connexion\n";
    }

    public function onMessage(ConnectionInterface $from, $msg)
    {
        $data = json_decode($msg, true);
        if (!$data || !isset($data['action'])) return;

        $user_id = $from->user_id ?? null;

        switch ($data['action']) {

            case 'identify':
                $user_id = (int) $data['user_id'];
                $from->user_id = $user_id;
                $this->users[$user_id][] = $from;

                echo "User identifié : $user_id\n";


                // Initialisation du timer de temps de jeu
                if (!isset($this->playtimeTimers[$user_id])) {
                    $this->playtimeTimers[$user_id] = time();
                }


                $this->sendAllResources($user_id);
                break;

            case 'click':
                if ($user_id !== null) {
                    if (isset($data['newValue'])) {
                        $this->updateRessource($user_id, 1, $data['newValue']);
                    }
                }
                break;

            case 'update_peluches':
                if ($user_id !== null && isset($data['value'])) {
                    $this->updateRessource($user_id, 1, $data['value']);
                }
                break;

            case 'update_prestige':
                if ($user_id !== null && isset($data['value'])) {
                    $this->updateRessource($user_id, 2, $data['value']);
                }
                break;

            case 'update_mefiance':
                if ($user_id !== null && isset($data['value'])) {
                    $this->updateRessource($user_id, 3, $data['value']);
                }
                break;

            case 'sync_all':
                if ($user_id !== null) {
                    $this->sendAllResources($user_id);
                }
                break;

            default:
                echo "Action WS inconnue : {$data['action']}\n";
        }
    }

    private function updateRessource(int $user_id, int $ressource_id, $newValue): void
    {
        try {
            global $pdo;

            $stmt = $pdo->prepare("
                UPDATE Joueur_Ressource 
                SET Quantite = ? 
                WHERE ID_Joueur = ? AND ID_Ressource = ?
            ");
            $stmt->execute([$newValue, $user_id, $ressource_id]);

            echo "✅ Ressource $ressource_id mises à jour pour user $user_id : $newValue\n";
        } catch (PDOException $e) {
            echo "❌ Erreur update ressource $ressource_id : {$e->getMessage()}\n";
        }
    }

    private function sendAllResources(int $user_id): void
    {
        if (!isset($this->users[$user_id])) return;

        try {
            global $pdo;

            $stmt = $pdo->prepare("
                SELECT r.Nom_ressource, jr.Quantite
                FROM Joueur_Ressource jr
                JOIN Ressource r ON jr.ID_Ressource = r.ID_Ressource
                WHERE jr.ID_Joueur = ?
            ");
            $stmt->execute([$user_id]);
            $resources = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

            // Mapping serveur -> front
            $mappedResources = [];
            foreach ($resources as $key => $val) {
                $mappedResources[$this->mapKeyToFront($key)] = (int)$val;
            }

            $payload = json_encode([
                'type' => 'sync_all',
                'resources' => $mappedResources
            ]);

            foreach ($this->users[$user_id] as $conn) {
                $conn->send($payload);
            }

            echo "Sync complète envoyée à $user_id : " . json_encode($mappedResources) . "\n";
        } catch (PDOException $e) {
            echo "❌ Erreur sendAllResources : {$e->getMessage()}\n";
        }
    }

    private function mapKeyToFront(string $key): string
    {
        switch ($key) {
            case 'Peluche':
                return 'nbPeluches';
            case 'Prestige':
                return 'prestige';
            case 'Méfiance':
                return 'mefiance';
            default:
                return $key;
        }
    }

    public function onClose(ConnectionInterface $conn)
    {
        $this->clients->detach($conn);

        if (isset($conn->user_id, $this->users[$conn->user_id])) {
            $this->users[$conn->user_id] = array_filter(
                $this->users[$conn->user_id],
                fn($c) => $c !== $conn
            );

            if (empty($this->users[$conn->user_id])) {
                unset($this->users[$conn->user_id]);
            }
        }

        echo "Connexion fermée\n";
    }

    public function onError(ConnectionInterface $conn, \Exception $e)
    {
        echo "Erreur WS : {$e->getMessage()}\n";
        $conn->close();
    }
    public function getUsers(): array {
        return $this->users;
    }

}

$wsApp = new WS();
$server = IoServer::factory(
    new HttpServer(new WsServer($wsApp)),
    8081,
    '127.0.0.1'
);

Loop::addPeriodicTimer(30, function () use ($wsApp) {
    global $pdo;

    foreach ($wsApp->getUsers() as $user_id => $connections) {
        if (empty($connections)) continue;

        try {
            $stmt = $pdo->prepare("
                UPDATE Joueur
                SET Temps_jeu = Temps_jeu + 30
                WHERE ID_Joueur = ?
            ");
            $stmt->execute([$user_id]);

            echo "[PLAYTIME] +30s pour user $user_id\n";
        } catch (PDOException $e) {
            echo "[PLAYTIME ❌] user $user_id : {$e->getMessage()}\n";
        }
    }
});


echo "WebSocket sur ws://127.0.0.1:8081\n";
$server->run();
