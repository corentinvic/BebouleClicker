<?php
error_reporting(E_ALL & ~E_DEPRECATED & ~E_NOTICE);

require __DIR__ . '/db.php';
require __DIR__ . '/vendor/autoload.php';

use Ratchet\MessageComponentInterface;
use Ratchet\ConnectionInterface;
use Ratchet\Server\IoServer;
use Ratchet\Http\HttpServer;
use Ratchet\WebSocket\WsServer;

class WS implements MessageComponentInterface {

    private \SplObjectStorage $clients;
    private array $users = [];

    public function __construct() {
        $this->clients = new \SplObjectStorage();
        echo "Serveur WebSocket prêt...\n";
    }

    /* =========================
       CONNEXION
    ========================= */

    public function onOpen(ConnectionInterface $conn) {
        $this->clients->attach($conn);
        echo "Nouvelle connexion\n";
    }

    /* =========================
       RÉCEPTION MESSAGES
    ========================= */

    public function onMessage(ConnectionInterface $from, $msg) {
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
                    $this->handleClick($user_id);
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

    /* =========================
       MÉTIER
    ========================= */

    private function handleClick(int $user_id): void {
        // Incrément métier
        $newValue = incrementResource(
            $user_id,
            'Peluche',
            calculateClickBonus($user_id, 1)
        );

        // Diffusion métier avec mapping clé front
        $this->broadcastResource($user_id, 'Peluche', $newValue);

        echo "Clic traité pour $user_id : nbPeluches = $newValue\n";
    }

    private function sendAllResources(int $user_id): void {
        if (!isset($this->users[$user_id])) return;

        $resources = getAllResources($user_id);

        // Mapping serveur -> front
        $mappedResources = [];
        foreach ($resources as $key => $val) {
            $mappedResources[$this->mapKeyToFront($key)] = $val;
        }

        $payload = json_encode([
            'type' => 'sync_all',
            'resources' => $mappedResources
        ]);

        foreach ($this->users[$user_id] as $conn) {
            $conn->send($payload);
        }

        echo "Sync complète envoyée à $user_id\n";
    }

    private function broadcastResource(int $user_id, string $key, mixed $value): void {
        if (!isset($this->users[$user_id])) return;

        $mappedKey = $this->mapKeyToFront($key);

        foreach ($this->users[$user_id] as $conn) {
            $conn->send(json_encode([
                'type'  => 'update_resource',
                'key'   => $mappedKey,
                'value' => $value
            ]));
        }
    }

    private function mapKeyToFront(string $key): string {
        switch($key) {
            case 'Peluche': return 'nbPeluches';
            case 'Prestige': return 'prestige';
            case 'Méfiance': return 'mefiance';
            default: return $key;
        }
    }

    /* =========================
       FERMETURE / ERREURS
    ========================= */

    public function onClose(ConnectionInterface $conn) {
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

    public function onError(ConnectionInterface $conn, \Exception $e) {
        echo "Erreur WS : {$e->getMessage()}\n";
        $conn->close();
    }
}

/* =========================
   LANCEMENT SERVEUR
========================= */

$server = IoServer::factory(
    new HttpServer(new WsServer(new WS())),
    8081,
    '127.0.0.1'
);

echo "WebSocket sur ws://127.0.0.1:8081\n";
$server->run();
