<?php

echo "Lancement du serveur...\n";
require __DIR__ . "/db.php";
require __DIR__ . '/vendor/autoload.php';

use Ratchet\MessageComponentInterface;
use Ratchet\ConnectionInterface;
use Ratchet\App;

class WS implements MessageComponentInterface {

    private $clients;
    private $users = [];

    public function __construct() {
        $this->clients = new \SplObjectStorage;
    }

    public function onOpen(ConnectionInterface $conn) {
        $this->clients->attach($conn);
        echo "Nouvelle connexion\n";
    }

    public function onMessage(ConnectionInterface $from, $msg) {
        $data = json_decode($msg, true);
        if (!$data || !isset($data['action'])) return;

        switch($data['action']) {

            case "identify":
                $user_id = intval($data["user_id"]);
                $from->user_id = $user_id;
                $this->users[$user_id] = $from;
                echo "User identifié : $user_id\n";

                $this->sendPeluches($user_id);
                break;

            case "click":
                $user_id = $from->user_id ?? null;
                if ($user_id !== null) {
                    $this->handleClick($user_id);
                }
                break;

            case "refresh":
                $user_id = $from->user_id ?? null;
                if ($user_id !== null) {
                    $this->sendPeluches($user_id);
                }
                break;
        }
    }

    private function handleClick(int $user_id) {
        $amount = calculateClickBonus($user_id, 1); // base = 1
        $peluches = incrementPeluches($user_id, $amount);

        if (isset($this->users[$user_id])) {
            $this->users[$user_id]->send(json_encode([
                "type" => "update_peluches",
                "peluches" => $peluches
            ]));
        }

        echo "Clic traité pour $user_id : peluches = $peluches\n";
    }

    private function sendPeluches(int $user_id) {
        $peluches = getPeluches($user_id);

        if (!isset($this->users[$user_id])) return;

        $this->users[$user_id]->send(json_encode([
            "type" => "update_peluches",
            "peluches" => $peluches
        ]));

        echo "Peluches envoyées à $user_id : $peluches\n";
    }

    public function onClose(ConnectionInterface $conn) {
        $this->clients->detach($conn);
        if (isset($conn->user_id)) {
            unset($this->users[$conn->user_id]);
        }
        echo "Connexion fermée\n";
    }

    public function onError(ConnectionInterface $conn, \Exception $e) {
        echo "Erreur : {$e->getMessage()}\n";
        $conn->close();
    }
}

// Lancer le serveur Ratchet
$server = new Ratchet\App('localhost', 8080);
$server->route('/', new WS(), ['*']);
$server->run();
