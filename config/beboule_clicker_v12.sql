DROP TABLE IF EXISTS Joueur_Amelioration;
DROP TABLE IF EXISTS Joueur_ressources;
DROP TABLE IF EXISTS Cosmetique_joueur;
DROP TABLE IF EXISTS Joueur_Tag;
DROP TABLE IF EXISTS Joueur;
DROP TABLE IF EXISTS Amelioration;
DROP TABLE IF EXISTS Ressources;
DROP TABLE IF EXISTS Cosmetique;
DROP TABLE IF EXISTS Tag;


CREATE TABLE IF NOT EXISTS Joueur(
    ID_Joueur INT PRIMARY KEY AUTO_INCREMENT,
    Pseudo VARCHAR(12) UNIQUE NOT NULL,
    Mail VARCHAR(255) UNIQUE NOT NULL,
    Mdp_hash VARCHAR(255) NOT NULL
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
  PRIMARY KEY (ID_Joueur, ID_Amelioration),
  CONSTRAINT FK_Joueur_Joueur_Amelioration FOREIGN KEY (ID_Joueur) REFERENCES Joueur(ID_Joueur),
  CONSTRAINT FK_Amelioration_Joueur_Amelioration FOREIGN KEY (ID_Amelioration) REFERENCES Amelioration(ID_Amelioration)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS Ressources(
    ID_Ressource INT PRIMARY KEY AUTO_INCREMENT,
    Nom_ressource VARCHAR(255) UNIQUE NOT NULL,
    Description TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Joueur_ressources(
    ID_Joueur INT,
    ID_Ressource INT,
    Quantite INT NOT NULL DEFAULT(0),
    CONSTRAINT PK_Joueur_ressources PRIMARY KEY(ID_Joueur,ID_Ressource),
    CONSTRAINT FK_Joueur_Joueur_ressources FOREIGN KEY (ID_Joueur) REFERENCES Joueur(ID_Joueur),
    CONSTRAINT FK_Ressource_Joueur_ressources FOREIGN KEY (ID_Ressource) REFERENCES Ressources(ID_Ressource)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Cosmetique(
    ID_Cosmetique INT PRIMARY KEY AUTO_INCREMENT,
    Nom_Cosmetique VARCHAR(255),
    Description TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Cosmetique_joueur(
    ID_Joueur INT,
    ID_Cosmetique INT,
    CONSTRAINT PK_Cosmetique_joueur PRIMARY KEY(ID_Joueur,ID_Cosmetique),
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
	CONSTRAINT PK_Cosmetique_joueur PRIMARY KEY(ID_Joueur,ID_Tag),
	CONSTRAINT FK_Joueur_Joueur_Tag FOREIGN KEY (ID_Joueur) REFERENCES Joueur(ID_Joueur),
	CONSTRAINT FK_Tag_Joueur_Tag FOREIGN KEY (ID_Tag) REFERENCES Tag(ID_Tag)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ===========================
-- INSERTS : Jeu de données
-- ===========================

-- Joueurs
INSERT INTO Joueur (ID_Joueur, Pseudo, Mail, Mdp_hash)
VALUES
(1, 'Noah12', 'noah@example.com', 'hash123'),
(2, 'LunaDev', 'luna@example.com', 'hash456'),
(3, 'PixelMan', 'pixel@example.com', 'hash789');

-- Améliorations
INSERT INTO Amelioration (ID_Amelioration, nom_amelioration, Description, Type, Valeur_effet, Cout_base, Cout_mult)
VALUES
(1, 'Vitesse', 'Augmente la vitesse de production', 'normal', 10, 100, 2),
(2, 'Prestige', 'Bonus global après reset', 'prestige', 5, 500, 3),
(3, 'Méfiance', 'Réduit les pertes aléatoires', 'mefiance', 15, 300, 2);

-- Joueur_Amelioration
INSERT INTO Joueur_Amelioration (ID_Joueur, ID_Amelioration, Niveau_amelioration)
VALUES
(1, 1, 3),
(1, 2, 1),
(2, 1, 2),
(3, 3, 1);

-- Ressources
INSERT INTO Ressources (ID_Ressource, Nom_ressource, Description)
VALUES
(1, 'Peluche', 'Monnaie principale du jeu'),
(2, 'Prestige', 'Ressource rare'),
(3, 'Méfiance', 'Ressource de base');

-- Joueur_ressources
INSERT INTO Joueur_ressources (ID_Joueur, ID_Ressource, Quantite)
VALUES
(1, 1, 500),
(1, 2, 20),
(2, 3, 200),
(3, 1, 150);

-- Cosmétiques
INSERT INTO Cosmetique (ID_Cosmetique, Nom_Cosmetique, Description)
VALUES
(1, 'Chapeau doré', 'Un chapeau pour les riches'),
(2, 'Cape sombre', 'Cape mystérieuse'),
(3, 'Lunettes pixel', 'Look geek assuré');

-- Cosmetique_joueur
INSERT INTO Cosmetique_joueur (ID_Joueur, ID_Cosmetique)
VALUES
(1, 1),
(2, 2),
(3, 3);

-- Tags
INSERT INTO Tag (ID_Tag, Nom_Tag)
VALUES
(1, 'VIP'),
(2, 'Ancien'),
(3, 'TryHard');

-- Joueur_Tag
INSERT INTO Joueur_Tag (ID_Joueur, ID_Tag)
VALUES
(1, 1),
(2, 3),
(3, 2);
