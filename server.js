
const express = require('express');
const path = require('path');
const mysql = require('mysql');

// Création de l'app
const app = express();
const PORT = 3001;

// Connexion MySQL
const connexion = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "bdd_tsarabiscuit501"
});

connexion.connect((erreur) => {
  if (erreur) throw erreur;
  console.log(" Connexion MySQL réussie !");
});

//  Middleware 
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/assets', express.static(path.join(__dirname, 'assets')));

//  ROUTES GET 
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'formulaire.html'));
});
app.get('/apropos', (req, res) => {
  res.sendFile(path.join(__dirname, 'apropos.html'));
});

app.get('/ajouter', (req, res) => {
  res.sendFile(path.join(__dirname, 'ajouter.html'));
});
app.get('/stock', (req, res) => {
  res.sendFile(path.join(__dirname, 'stock.html'));
});
// Route GET pour la page gestion personnel
app.get('/personnel', (req, res) => {
  res.sendFile(path.join(__dirname, 'personnel.html'));
});


// Fournir la liste complète des produits
app.get('/produits', (req, res) => {
  connexion.query("SELECT id, nom, prix, categorie, stock FROM produits", (err, result) => {
    if (err) return res.status(500).send("Erreur MySQL");
    res.json(result);
  });
});




// Ajouter un produit
app.post('/ajouter', (req, res) => {
  const { nom, prix, categorie } = req.body;
  console.log("Reçu:", req.body); // <-- Pour vérifier

  if (!nom || !prix || !categorie) {
    return res.status(400).send("Tous les champs sont obligatoires !");
  }

  const sql = "INSERT INTO produits (nom, prix, categorie, stock) VALUES (?, ?, ?, 0)";
  connexion.query(sql, [nom, prix, categorie], (err, result) => {
    if (err) {
      console.error(" Erreur MySQL :", err);
      return res.status(500).send("Erreur lors de l’ajout du produit");
    }
    console.log(" Produit ajouté :", { nom, prix, categorie, stock: 0 });
    res.send("Produit ajouté avec succès !");
  });
});

// Mettre à jour le stock
app.post('/stock', (req, res) => {
  const { produit_id, quantite } = req.body;
  if (!produit_id || quantite == null) {
    return res.status(400).json({ error: "Tous les champs sont obligatoires !" });
  }

  const sql = "UPDATE produits SET stock = ? WHERE id = ?";
  connexion.query(sql, [quantite, produit_id], (err, result) => {
    if (err) {
      console.error(" Erreur MySQL :", err);
      return res.status(500).json({ error: "Erreur lors de la mise à jour du stock" });
    }

    console.log(`Stock mis à jour pour le produit ID ${produit_id} : ${quantite}`);

        res.json({ success: true, message: "Stock mis à jour avec succès !" });
  });
});




// Route GET pour récupérer le personnel
app.get('/api/personnel', (req, res) => {
  const sql = "SELECT * FROM personnel WHERE actif = true";
  connexion.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: "Erreur serveur" });
    res.json(results);
  });
});

// Route POST pour ajouter du personnel
app.post('/api/personnel', (req, res) => {
  const { nom, prenom, role, email, date_embauche } = req.body;
  
  if (!nom || !prenom || !role || !email || !date_embauche) {
    return res.status(400).json({ error: "Tous les champs sont obligatoires" });
  }

  // Vérification d'abord de l'existence de l'email
  connexion.query(
    "SELECT id FROM personnel WHERE email = ? AND actif = true", 
    [email], 
    (err, results) => {
      if (err) return res.status(500).json({ error: "Erreur serveur" });
      if (results.length > 0) {
        return res.status(409).json({ error: "Email déjà utilisé" });
      }

      // Insertion si email unique
      connexion.query(
        "INSERT INTO personnel SET ?", 
        { nom, prenom, role, email, date_embauche },
        (err, result) => {
          if (err) return res.status(500).json({ error: "Erreur d'insertion" });
          res.json({ 
            success: true,
            message: "Membre ajouté avec succès",
            id: result.insertId
          });
        }
      );
    }
  );
});

// Route DELETE
app.delete('/api/personnel/:id', (req, res) => {
  connexion.query(
    "UPDATE personnel SET actif = false WHERE id = ?",
    [req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: "Erreur serveur" });
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Membre non trouvé" });
      }
      res.json({ success: true, message: "Membre désactivé" });
    }
  );
});
// DELETE un produit
app.delete('/supprimer/:id', (req, res) => {
  const produitId = req.params.id;

  const sql = "DELETE FROM produits WHERE id = ?";
  connexion.query(sql, [produitId], (err, result) => {
    if (err) {
      console.error(" Erreur MySQL :", err);
      return res.status(500).send("Erreur lors de la suppression du produit");
    }
    if (result.affectedRows === 0) {
      return res.status(404).send("Produit non trouvé");
    }
    console.log(` Produit ID ${produitId} supprimé`);
    res.send("Produit supprimé avec succès !");
  });
});

//  Lancer le serveur 
app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});
