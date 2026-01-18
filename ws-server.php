<?php
error_reporting(E_ALL & ~E_DEPRECATED & ~E_NOTICE);

require __DIR__ . '/db.php';
require __DIR__ . '/vendor/autoload.php';

use Ratchet\MessageComponentInterface;
use Ratchet\ConnectionInterface;
use Ratchet\Server\IoServer;
use Ratchet\Http\HttpServer;
use Ratchet\WebSocket\WsServer;

class WS implements MessageComponentInterface
{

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
                $this->sendAllResources($user_id);
                break;

            case 'click':
                if ($user_id !== null) {
                    if (isset($data['newValue'])) {
                        $this->updatePeluches($user_id, $data['newValue']);
                    }
                }
                break;

            case 'update_peluches':
                if ($user_id !== null && isset($data['value'])) {
                    $this->updatePeluches($user_id, $data['value']);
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

    // ✅ FONCTION CORRIGÉE pour ta BDD
    private function updatePeluches(int $user_id, $newValue): void
    {
        try {
            global $pdo;

            // ✅ Utiliser Joueur_Ressource avec ID_Ressource = 1 (Peluche)
            $stmt = $pdo->prepare("
                UPDATE Joueur_Ressource 
                SET Quantite = ? 
                WHERE ID_Joueur = ? AND ID_Ressource = 1
            ");
            $stmt->execute([$newValue, $user_id]);

            echo "✅ Peluches mises à jour pour user $user_id : $newValue\n";
        } catch (PDOException $e) {
            echo "❌ Erreur update peluches : {$e->getMessage()}\n";
        }
    }

    // ✅ FONCTION CORRIGÉE pour ta BDD
    private function sendAllResources(int $user_id): void
    {
        if (!isset($this->users[$user_id])) return;

        try {
            global $pdo;

            // ✅ Récupérer les ressources depuis Joueur_Ressource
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
}

$server = IoServer::factory(
    new HttpServer(new WsServer(new WS())),
    8081,
    '127.0.0.1'
);

echo "WebSocket sur ws://127.0.0.1:8081\n";
$server->run();
