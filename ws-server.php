<?php
error_reporting(E_ALL & ~E_DEPRECATED & ~E_NOTICE); // Masque les warnings deprecated

require __DIR__ . '/db.php';
require __DIR__ . '/vendor/autoload.php';

use Ratchet\MessageComponentInterface;
use Ratchet\ConnectionInterface;
use Ratchet\Server\IoServer;
use Ratchet\Http\HttpServer;
use Ratchet\WebSocket\WsServer;

class WS implements MessageComponentInterface {
    private $clients;
    private $users = [];

    public function __construct() {
        $this->clients = new \SplObjectStorage();
        echo "Serveur WebSocket prêt...\n";
    }

    public function onOpen(ConnectionInterface $conn) {
        $this->clients->attach($conn);
        echo "Nouvelle connexion\n";
    }

    public function onMessage(ConnectionInterface $from, $msg) {
        $data = json_decode($msg, true);
        if (!$data || !isset($data['action'])) return;

        $user_id = $from->user_id ?? null;

        switch ($data['action']) {
            case 'identify':
                $user_id = intval($data['user_id']);
                $from->user_id = $user_id;
                $this->users[$user_id][] = $from; // stocke plusieurs connexions possibles
                echo "User identifié : $user_id\n";
                $this->sendAllResources($user_id);
                break;

            case 'click':
                if ($user_id !== null) $this->handleClick($user_id);
                break;

            case 'sync_all':
                if ($user_id !== null) $this->sendAllResources($user_id);
                break;
        }
    }

    private function handleClick(int $user_id) {
        // Incrémente les peluches en utilisant incrementResource()
        $peluches = incrementResource($user_id, 'nbPeluches', calculateClickBonus($user_id, 1));

        // Envoie la nouvelle valeur au joueur connecté
        $this->broadcastResource($user_id, 'nbPeluches', $peluches);

        echo "Clic traité pour $user_id : peluches = $peluches\n";
    }

    private function broadcastResource(int $user_id, string $key, $value) {
        if (!isset($this->users[$user_id])) return;

        foreach ($this->users[$user_id] as $conn) {
            $conn->send(json_encode([
                'type' => 'update_resource',
                'key' => $key,
                'value' => $value
            ]));
        }
    }

    private function sendAllResources(int $user_id) {
        if (!isset($this->users[$user_id])) return;

        $resources = getAllResources($user_id); // récupère tout depuis db.php

        $payload = json_encode([
            'type' => 'sync_all',
            'resources' => $resources
        ]);

        foreach ($this->users[$user_id] as $conn) {
            $conn->send($payload);
        }

        echo "Sync complète envoyée à $user_id\n";
    }

    public function onClose(ConnectionInterface $conn) {
        $this->clients->detach($conn);

        if (isset($conn->user_id) && isset($this->users[$conn->user_id])) {
            // Supprime la connexion spécifique
            $this->users[$conn->user_id] = array_filter(
                $this->users[$conn->user_id],
                fn($c) => $c !== $conn
            );
            if (empty($this->users[$conn->user_id])) unset($this->users[$conn->user_id]);
        }

        echo "Connexion fermée\n";
    }

    public function onError(ConnectionInterface $conn, \Exception $e) {
        echo "Erreur : {$e->getMessage()}\n";
        $conn->close();
    }
}

// Lancement du serveur WebSocket
$server = IoServer::factory(
    new HttpServer(new WsServer(new WS())),
    8081,
    '127.0.0.1'
);

echo "WebSocket sur ws://127.0.0.1:8081\n";
$server->run();
