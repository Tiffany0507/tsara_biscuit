-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : sam. 16 août 2025 à 23:21
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `bdd_tsarabiscuit501`
--

-- --------------------------------------------------------

--
-- Structure de la table `personnel`
--

CREATE TABLE `personnel` (
  `id` int(11) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `prenom` varchar(100) NOT NULL,
  `role` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `date_embauche` date NOT NULL,
  `actif` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `personnel`
--

INSERT INTO `personnel` (`id`, `nom`, `prenom`, `role`, `email`, `date_embauche`, `actif`) VALUES
(1, 'RAZAFINDRABE', 'Tiffany Maharo Miharantsoa', 'ert', 'tiffanymaharo@gmail.com', '2025-08-06', 0),
(2, 'e\'rtfy', 'xrdtfgy', 'fg', 'hgj@gmail.com', '2025-07-31', 0),
(7, 'AZER', 'ZSERF', 'SEDRF', 'tiffanymaharo@zoho.com', '2025-08-06', 0),
(8, 'RATSARAHANDO', 'Narisoa', 'Dirigeante de l\'activité', 'andonarisoa@gmail.com', '2024-01-18', 0),
(9, 'RAKOTOSON', 'Iverlin', 'Cuisinier', 'Verlin2804@gmail.com', '2025-02-13', 1),
(10, 'RANDRIANARY', 'Jenny', 'Vendeuse', 'jennyvalisoa@gmail.com', '2025-01-01', 1),
(11, 'ANDRINIRINA', 'Joshia', 'Cuisinier', 'joshiahben@gmail.com', '2025-05-27', 1),
(19, 'RANAIVOJAONINA', 'Tiffa', 'Grrr', 'maharotiffany@gmail.com', '2025-08-07', 0),
(36, 'Zendaya', 'Lana', 'Vendeuse', 'Anazendaya07@gmail.com', '2025-08-14', 0);

-- --------------------------------------------------------

--
-- Structure de la table `produits`
--

CREATE TABLE `produits` (
  `id` int(11) NOT NULL,
  `nom` varchar(100) DEFAULT NULL,
  `prix` int(11) DEFAULT NULL,
  `stock` int(11) DEFAULT 0,
  `categorie` varchar(50) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `produits`
--

INSERT INTO `produits` (`id`, `nom`, `prix`, `stock`, `categorie`) VALUES
(12, 'Vanille', 20000, 30, 'Sucré'),
(13, 'Chocolat', 22000, 30, 'Sucré'),
(14, 'Coco', 20000, 100, 'Sucré'),
(15, 'Citron', 20000, 60, 'Sucré'),
(16, 'Café', 20000, 40, 'Sucré'),
(17, 'Au beurre', 20000, 120, 'Sucré'),
(18, 'Au lait', 20000, 20, 'Sucré'),
(22, 'Fraise', 20000, 100, 'Sucré');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `personnel`
--
ALTER TABLE `personnel`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Index pour la table `produits`
--
ALTER TABLE `produits`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `personnel`
--
ALTER TABLE `personnel`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT pour la table `produits`
--
ALTER TABLE `produits`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
