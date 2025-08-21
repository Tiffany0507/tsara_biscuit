 const mysql = require("mysql")
 const connexion = mysql.createConnection({
    host :"localhost",
    user:"root",
    password:"",
    database:"bdd_tsarabiscuit501"
 })

 connexion.connect(function(erreur){
    if(erreur) throw erreur;
    console.log ("Connexion réussi")
 });