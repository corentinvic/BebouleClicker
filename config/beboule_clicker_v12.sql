DROP TABLE IF EXISTS Joueur_Amelioration;
DROP TABLE IF EXISTS Joueur_Ressource;
DROP TABLE IF EXISTS Joueur_Cosmetique;
DROP TABLE IF EXISTS Joueur_Tag;
DROP TABLE IF EXISTS Joueur_Succes;

DROP TABLE IF EXISTS Amelioration;
DROP TABLE IF EXISTS Ressource;
DROP TABLE IF EXISTS Cosmetique;
DROP TABLE IF EXISTS Tag;
DROP TABLE IF EXISTS Succes;

DROP TABLE IF EXISTS Joueur;


CREATE TABLE IF NOT EXISTS Joueur(
                                     ID_Joueur INT PRIMARY KEY AUTO_INCREMENT,
                                     Pseudo VARCHAR(12) UNIQUE NOT NULL,
    Mail VARCHAR(255) UNIQUE NOT NULL,
    Mdp_hash VARCHAR(255) NOT NULL,
    Temps_jeu INT DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Amelioration(
                                           ID_Amelioration INT PRIMARY KEY AUTO_INCREMENT,
                                           nom_amelioration VARCHAR(255) UNIQUE NOT NULL,
    Description TEXT,
    Type VARCHAR(10),
    Valeur_effet INT DEFAULT(0),
    Cout_base INT DEFAULT(100),
    Cout_mult INT DEFAULT(2),
    CONSTRAINT CHK_Type CHECK (lower(type) IN ('normal','prestige','mefiance'))
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Joueur_Amelioration (
                                                   ID_Joueur INT NOT NULL,
                                                   ID_Amelioration INT NOT NULL,
                                                   Niveau_amelioration INT DEFAULT 0,
                                                   CONSTRAINT PK_Joueur_Amelioration PRIMARY KEY (ID_Joueur, ID_Amelioration),
    CONSTRAINT FK_Joueur_Joueur_Amelioration FOREIGN KEY (ID_Joueur) REFERENCES Joueur(ID_Joueur),
    CONSTRAINT FK_Amelioration_Joueur_Amelioration FOREIGN KEY (ID_Amelioration) REFERENCES Amelioration(ID_Amelioration)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Ressource(
                                        ID_Ressource INT PRIMARY KEY AUTO_INCREMENT,
                                        Nom_ressource VARCHAR(255) UNIQUE NOT NULL,
    Description TEXT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Joueur_Ressource(
                                               ID_Joueur INT,
                                               ID_Ressource INT,
                                               Quantite INT NOT NULL DEFAULT(0),
    CONSTRAINT PK_Joueur_Ressource PRIMARY KEY(ID_Joueur,ID_Ressource),
    CONSTRAINT FK_Joueur_Joueur_Ressource FOREIGN KEY (ID_Joueur) REFERENCES Joueur(ID_Joueur),
    CONSTRAINT FK_Ressource_Joueur_Ressource FOREIGN KEY (ID_Ressource) REFERENCES Ressource(ID_Ressource)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Cosmetique(
                                         ID_Cosmetique INT PRIMARY KEY AUTO_INCREMENT,
                                         Nom_Cosmetique VARCHAR(255),
    Description TEXT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Joueur_Cosmetique(
                                                ID_Joueur INT,
                                                ID_Cosmetique INT,
                                                CONSTRAINT PK_Joueur_Cosmetique PRIMARY KEY(ID_Joueur,ID_Cosmetique),
    CONSTRAINT FK_Joueur_Joueur_Cosmetique FOREIGN KEY (ID_Joueur) REFERENCES Joueur(ID_Joueur),
    CONSTRAINT FK_Cosmetique_Joueur_Cosmetique FOREIGN KEY (ID_Cosmetique) REFERENCES Cosmetique(ID_Cosmetique)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Tag(
                                  ID_Tag INT PRIMARY KEY AUTO_INCREMENT,
                                  Nom_Tag VARCHAR(50)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Joueur_Tag(
                                         ID_Joueur INT,
                                         ID_Tag INT,
                                         CONSTRAINT PK_Joueur_Tag PRIMARY KEY(ID_Joueur,ID_Tag),
    CONSTRAINT FK_Joueur_Joueur_Tag FOREIGN KEY (ID_Joueur) REFERENCES Joueur(ID_Joueur),
    CONSTRAINT FK_Tag_Joueur_Tag FOREIGN KEY (ID_Tag) REFERENCES Tag(ID_Tag)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Succes(
                                     ID_Succes INT PRIMARY KEY AUTO_INCREMENT,
                                     Nom_Succes VARCHAR(50),
    Description VARCHAR(255)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Joueur_Succes(
                                            ID_Joueur INT,
                                            ID_Succes INT,
                                            Claimed BOOLEAN NOT NULL DEFAULT FALSE,
                                            CONSTRAINT PK_Joueur_Succes PRIMARY KEY(ID_Joueur,ID_Succes),
    CONSTRAINT FK_Joueur_Joueur_Succes FOREIGN KEY (ID_Joueur) REFERENCES Joueur(ID_Joueur),
    CONSTRAINT FK_Succes_Joueur_Succes FOREIGN KEY (ID_Succes) REFERENCES Succes(ID_Succes)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;




-- ###################################
-- ########     Triggers    ##########
-- ###################################

-- DROP TRIGGER IF EXISTS trg_after_insert_joueur;
-- DELIMITER $$

-- CREATE TRIGGER trg_after_insert_joueur
-- AFTER INSERT ON Joueur
-- FOR EACH ROW
-- BEGIN
--   /* -----------------------------------------
--      Initialisation des AMÉLIORATIONS
--      ----------------------------------------- */
--   INSERT IGNORE INTO Joueur_Amelioration (ID_Joueur, ID_Amelioration, Niveau_amelioration)
--     SELECT NEW.ID_Joueur, a.ID_Amelioration, 0
--     FROM Amelioration AS a;


--   /* -----------------------------------------
--      Initialisation des RESSOURCES
--      (ex : joueur commence à 0 de tout)
--      ----------------------------------------- */
--   INSERT IGNORE INTO Joueur_Ressource (ID_Joueur, ID_Ressource, Quantite)
--     SELECT NEW.ID_Joueur, r.ID_Ressource, 0
--     FROM Ressource AS r;


--   /* -----------------------------------------
--      Initialisation des COSMÉTIQUES
--      (exemple : les débloqués = 0)
--      ----------------------------------------- */
--   INSERT IGNORE INTO Joueur_Cosmetique (ID_Joueur, ID_Cosmetique, Debloque)
--     SELECT NEW.ID_Joueur, c.ID_Cosmetique, 0
--     FROM Cosmetique AS c;

-- END$$

-- DELIMITER ;







-- #########################################
-- ########     Jeu de données    ##########
-- #########################################


-- ################# JOUEURS #################
INSERT INTO Joueur (Pseudo, Mail, Mdp_hash, Temps_jeu) VALUES
                                                           ('NoahDeCoco', 'noahdouze@gmail.com', '$2y$10$gQJxVG7hX.WshP94BEvWlOBd4eu/TulwQ.sC1a.DzT923Z0D5ENu2', 674211269),
                                                           ('louis', 'louis@example.com', '$2y$10$examplehash2', 0),
                                                           ('emma', 'emma@example.com', '$2y$10$examplehash3', 0),
                                                           ('corentin','corentin.vic@gmail.com', 123456789, 0);

-- ################# RESSOURCES #################
INSERT INTO Ressource (Nom_ressource, Description) VALUES
                                                       ('Peluche', 'Ressource de base'),
                                                       ('Prestige', 'Ressource avancée'),
                                                       ('Méfiance', 'C est dur à avaler');

-- ################# AMELIORATIONS #################
INSERT INTO Amelioration (nom_amelioration, Description, Type, Valeur_effet, Cout_base, Cout_mult) VALUES
                                                                                                       ('La clé', '@Seigneur Des Infos where clé ? (Augmente le nombre de peluches par clic)', 'normal', 1, 10, 2),
                                                                                                       ('Luka Maret', 'Juste trop beau (Augmente la production de l usine à peluches)', 'normal', 5, 100, 2),
                                                                                                       ('Le gouffre', 'Un simple jeu de societé. (Diminue les pertes de méfiance)', 'normal', 1, 50, 2),
                                                                                                       ('Les extés au WEI', 'Le quiproquo qui a failli ruiner le WEI... (Augmente les peluches par clic)', 'prestige', 1, 10, 2),
                                                                                                       ('Anthony CDF', 'Moi quand j attend les paiements (Augmente le gain de prestige)', 'prestige', 5, 100, 2),
                                                                                                       ('Bertrand ITT', 'Diminue les pertes de méfiance', 'prestige', 1, 50, 2),
                                                                                                       ('Paul Pattern', 'Diminue les pertes de méfiance', 'prestige', 1, 50, 2),
                                                                                                       ('PPP', 'VPC :( (Augmente les peluches par clic)', 'mefiance', 1, 10, 2),
                                                                                                       ('NNN', 'Let it rest. (Augmente le gain de mefiance)', 'mefiance', 5, 100, 2),
                                                                                                       ('DDD', 'Destroy it. (Diminue les pertes de méfiance)', 'mefiance', 1, 50, 2),
                                                                                                       ('Grande méfiance', 'Grande méfiance tu avaleras. (Diminue les pertes de méfiance)', 'mefiance', 1, 50, 2);


-- ################# COSMETIQUES #################
INSERT INTO Cosmetique (Nom_Cosmetique, Description) VALUES
                                                         ('Skin Rouge', 'Un skin rouge flashy'),
                                                         ('Skin Bleu', 'Un skin bleu classique');

-- ################# TAGS #################
INSERT INTO Tag (Nom_Tag) VALUES
                              ('VIP'),
                              ('Nouveau'),
                              ('Pro');

-- ################# SUCCES #################
INSERT INTO Succes (Nom_Succes, Description) VALUES
                                                 ('Premier clic', 'Félicitations pour ton premier clic !'),
                                                 ('100 peluches', 'Tu as accumulé 100 peluches');

-- ################# RELATIONS JOUEUR #################
-- Ressources des joueurs
INSERT INTO Joueur_Ressource (ID_Joueur, ID_Ressource, Quantite) VALUES
                                                                     (1, 1, 10),
                                                                     (1, 2, 5),
                                                                     (2, 1, 20),
                                                                     (3, 3, 1);

-- Améliorations des joueurs
INSERT INTO Joueur_Amelioration (ID_Joueur, ID_Amelioration, Niveau_amelioration) VALUES
                                                                                      (1, 1, 2),
                                                                                      (2, 2, 1),
                                                                                      (3, 3, 0);

-- Cosmétiques des joueurs
INSERT INTO Joueur_Cosmetique (ID_Joueur, ID_Cosmetique) VALUES
                                                             (1, 1),
                                                             (2, 2);

-- Tags des joueurs
INSERT INTO Joueur_Tag (ID_Joueur, ID_Tag) VALUES
                                               (1, 1),
                                               (2, 2),
                                               (3, 3);

-- Succès des joueurs
INSERT INTO Joueur_Succes (ID_Joueur, ID_Succes, Claimed) VALUES
                                                              (1, 1, 1),
                                                              (1, 2, 1),
                                                              (2, 1, 1);
