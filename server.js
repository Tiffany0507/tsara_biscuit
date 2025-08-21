// ======== Import des modules ========
const fs = require('fs');
const express = require('express');
const path = require('path');
const mysql = require('mysql');
const session = require('express-session'); // ⬅️ NEW

// ======== Création de l'app ========
const app = express();
const PORT = 3001;

// ======== Connexion MySQL ========
const connexion = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "bdd_tsarabiscuit501"
});

connexion.connect((erreur) => {
  if (erreur) throw erreur;
  console.log("✅ Connexion MySQL réussie !");
});

// ======== Sessions (Auth) ========
app.use(session({
  name: 'tsara.sid',
  secret: 'tsara-biscuit-501-super-secret', // mets-le en variable d'env en prod
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,        // le cookie n’est pas accessible en JS
    maxAge: 1000 * 60 * 60 // 1h
  }
}));

// Petit helper de protection
function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) return next();
  return res.redirect('/login');
}

// ======== Middleware ========
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// ======== ROUTES PUBLIC ========

// Accueil (publique)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'formulaire.html'));
});

// A propos (publique)
app.get('/apropos', (req, res) => {
  res.sendFile(path.join(__dirname, 'apropos.html'));
});

// Liste des produits (publique, lecture seule)
app.get('/produits', (req, res) => {
  connexion.query(
    "SELECT id, nom, prix, categorie, stock FROM produits",
    (err, result) => {
      if (err) return res.status(500).send("Erreur MySQL");
      res.json(result);
    }
  );
});

// Liste du personnel (publique, lecture seule)
app.get('/api/personnel', (req, res) => {
  const sql = "SELECT * FROM personnel WHERE actif = true";
  connexion.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: "Erreur serveur" });
    res.json(results);
  });
});
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});



// ======== AUTH (Login / Logout) ========

// Page de login (publique)
app.get('/login', (req, res) => {
  // Si déjà connecté, on envoie vers l’admin
  if (req.session && req.session.isAdmin) {
    return res.redirect('/admin');
  }
  res.sendFile(path.join(__dirname, 'login.html'));
});

// Traitement login (publique)
app.post('/login', (req, res) => {
  // ⚠️ Pour aller vite : identifiants hardcodés.
  // Pour mieux faire : table 'admins' (username + mot de passe hashé).
  const { username, password } = req.body;

  const ADMIN_USER = 'admin';
  const ADMIN_PASS = 'admin123'; // change-le pour ta démo

  if (username === ADMIN_USER && password === ADMIN_PASS) {
    req.session.isAdmin = true;
    req.session.username = ADMIN_USER;
    return res.json({ success: true, redirect: '/admin' });
  }
  return res.status(401).json({ success: false, message: 'Identifiants incorrects' });
});

// Logout (publique)
app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('tsara.sid');
    res.redirect('/');
  });
});

// ======== PAGES ADMIN (protégées) ========

// Dashboard admin (menu)
app.get('/admin', requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});
app.use(express.static(__dirname)); // Permet de servir les fichiers statiques

// Pages HTML d’admin existantes (protégées)
app.get('/ajouter', requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'ajouter.html'));
});

app.get('/stock', requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'stock.html'));
});

app.get('/personnel', requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'personnel.html'));
});
// Pages utilisateurs publiques
app.get('/stockusers', (req, res) => {
  res.sendFile(path.join(__dirname, 'stockusers.html'));
});

app.get('/ajouterusers', (req, res) => {
  res.sendFile(path.join(__dirname, 'ajouterusers.html'));
});
app.get('/personnelusers', (req, res) => {
  res.sendFile(path.join(__dirname, 'personnelusers.html'));
});
app.get('/foires', requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'foires.html'));
});


  


// ======== ACTIONS ADMIN (protégées) ========

// Ajouter un produit
app.post('/ajouter', requireAdmin, (req, res) => {
  const { nom, prix, categorie } = req.body;
  console.log("Reçu:", req.body);

  if (!nom || !prix || !categorie) {
    return res.status(400).send("Tous les champs sont obligatoires !");
  }

  const sql = "INSERT INTO produits (nom, prix, categorie, stock) VALUES (?, ?, ?, 0)";
  connexion.query(sql, [nom, prix, categorie], (err) => {
    if (err) {
      console.error("❌ Erreur MySQL :", err);
      return res.status(500).send("Erreur lors de l’ajout du produit");
    }
    console.log("✅ Produit ajouté :", { nom, prix, categorie, stock: 0 });
    res.send("Produit ajouté avec succès !");
  });
});

// Mettre à jour le stock
app.post('/stock', requireAdmin, (req, res) => {
  const { produit_id, quantite } = req.body;
  if (!produit_id || quantite == null) {
    return res.status(400).json({ error: "Tous les champs sont obligatoires !" });
  }

  const sql = "UPDATE produits SET stock = ? WHERE id = ?";
  connexion.query(sql, [quantite, produit_id], (err) => {
    if (err) {
      console.error("❌ Erreur MySQL :", err);
      return res.status(500).json({ error: "Erreur lors de la mise à jour du stock" });
    }
    console.log(`✅ Stock mis à jour pour le produit ID ${produit_id} : ${quantite}`);
    res.json({ success: true, message: "Stock mis à jour avec succès !" });
  });
});

// Ajouter du personnel
app.post('/api/personnel', requireAdmin, (req, res) => {
  const { nom, prenom, role, email, date_embauche } = req.body;
  
  if (!nom || !prenom || !role || !email || !date_embauche) {
    return res.status(400).json({ error: "Tous les champs sont obligatoires" });
  }

  connexion.query(
    "SELECT id FROM personnel WHERE email = ? AND actif = true", 
    [email], 
    (err, results) => {
      if (err) return res.status(500).json({ error: "Erreur serveur" });
      if (results.length > 0) {
        return res.status(409).json({ error: "Email déjà utilisé" });
      }
app.get('/personnelusers', (req, res) => {
  console.log("Tentative d'accès à personnelusers"); // Ajoutez ce log
  console.log("Chemin du fichier:", path.join(__dirname, 'personnelusers.html')); // Vérifiez le chemin
  res.sendFile(path.join(__dirname, 'personnelusers.html'));
});
      connexion.query(
        "INSERT INTO personnel SET ?", 
        { nom, prenom, role, email, date_embauche, actif: true },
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

// Désactiver un membre (soft delete)
app.delete('/api/personnel/:id', requireAdmin, (req, res) => {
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

// Supprimer un produit
app.delete('/supprimer/:id', requireAdmin, (req, res) => {
  const produitId = req.params.id;
  const sql = "DELETE FROM produits WHERE id = ?";

  connexion.query(sql, [produitId], (err, result) => {
    if (err) {
      console.error("❌ Erreur MySQL :", err);
      return res.status(500).send("Erreur lors de la suppression du produit");
    }
    if (result.affectedRows === 0) {
      return res.status(404).send("Produit non trouvé");
    }
    console.log(`🗑️ Produit ID ${produitId} supprimé`);
    res.send("Produit supprimé avec succès !");
  });
});
// À la fin de server.js, avant app.listen()
app.use((req, res) => {
  res.status(404).send("Page non trouvée");
});

// Récupérer toutes les foires
app.get('/api/foires', (req, res) => {
  connexion.query("SELECT * FROM foire ORDER BY date_debut DESC", (err, results) => {
    if (err) return res.status(500).json({ error: "Erreur serveur" });
    res.json(results);
  });
});

// Ajouter une nouvelle foire
app.post('/api/foires',  (req, res) => {
  const { nom_foire, emplacement, numero_stand, date_debut, date_fin } = req.body;
  if(!nom_foire || !emplacement || !numero_stand || !date_debut || !date_fin){
    return res.status(400).json({ error: "Tous les champs sont obligatoires" });
  }

  connexion.query(
    "INSERT INTO foire SET ?",
    { nom_foire, emplacement, numero_stand, date_debut, date_fin },
    (err, result) => {
      if(err) return res.status(500).json({ error: "Erreur insertion" });
      res.json({ success: true, id: result.insertId });
    }
  );
});

// Modifier une foire
app.put('/api/foires/:id', (req, res) => {
  const { id } = req.params;
  const { nom_foire, emplacement, numero_stand, date_debut, date_fin } = req.body;

  connexion.query(
    "UPDATE foire SET nom_foire=?, emplacement=?, numero_stand=?, date_debut=?, date_fin=? WHERE id=?",
    [nom_foire, emplacement, numero_stand, date_debut, date_fin, id],
    (err, result) => {
      if(err) return res.status(500).json({ error: "Erreur modification" });
      res.json({ success: true });
    }
  );
});

// Supprimer une foire
app.delete('/api/foires/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  connexion.query(
    "DELETE FROM foire WHERE id=?",
    [id],
    (err, result) => {
      if(err) return res.status(500).json({ error: "Erreur suppression" });
      res.json({ success: true });
    }
  );
});



// ======== Lancer le serveur ========
app.listen(PORT, () => {
  console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
});
