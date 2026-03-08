# 🍔 CHEZ ANNA — Guide d'installation
## Tester chez soi (PC + Tablette iOS + iPhone)

---

## 📦 ÉTAPE 1 — Installer Node.js sur ton PC

1. Va sur **https://nodejs.org**
2. Télécharge la version **LTS** (bouton vert)
3. Lance l'installeur, clique "Suivant" partout
4. Redémarre ton PC

✅ Pour vérifier : ouvre le terminal (cmd) et tape :
```
node --version
```
Tu dois voir quelque chose comme `v20.x.x`

---

## 📁 ÉTAPE 2 — Placer les fichiers

Crée un dossier `chez-anna` sur ton Bureau et mets-y :
```
chez-anna/
├── server.js
└── public/
    ├── index.html      ← page client (tablette)
    └── cuisine.html    ← page cuisine (écran)
```

---

## 🚀 ÉTAPE 3 — Lancer le serveur

**Sur Windows :**
1. Ouvre le dossier `chez-anna`
2. Clique dans la barre d'adresse de l'explorateur
3. Tape `cmd` et appuie sur Entrée
4. Dans la fenêtre noire, tape :
```
node server.js
```

Tu verras apparaître :
```
🍔 ===== CHEZ ANNA — Serveur démarré =====

📱 Tablette clients  →  http://192.168.1.XX:3000
👨‍🍳 Écran cuisine     →  http://192.168.1.XX:3000/cuisine
```

**⚠️ Note l'adresse IP affichée (ex: 192.168.1.42)**

---

## 📱 ÉTAPE 4 — Ouvrir sur la tablette et l'iPhone

> Assure-toi que tous les appareils sont sur le **même Wi-Fi**

**Sur ta tablette iOS (borne client) :**
- Ouvre Safari
- Tape : `http://192.168.1.XX:3000`
- (remplace XX par ton IP)
- Pour mettre en plein écran : bouton Partage → "Sur l'écran d'accueil"

**Sur ton iPhone (vue cuisine) :**
- Ouvre Safari
- Tape : `http://192.168.1.XX:3000/cuisine`
- Pour garder l'écran allumé : Réglages → Affichage → "Jamais"

---

## ✅ ÉTAPE 5 — Tester

1. Sur la tablette, ajoute un article au panier
2. Valide la commande (Espèces ou Carte)
3. Sur l'iPhone → la commande apparaît **instantanément** 🎉
4. Clique "Commande prête" → la carte disparaît

---

## 🏪 AU SNACK (sans Wi-Fi)

À la place du Wi-Fi, tu connectes tout avec des **câbles réseau (RJ45)** :

```
[Tablette clients]  ──câble RJ45──┐
                                   ├── [PC] branché secteur
[Écran cuisine PC]  ──câble RJ45──┘    (toujours allumé)
```

Tu as besoin de :
- 1 switch réseau (~15€ sur Amazon) ou 1 routeur en mode switch
- 2 câbles RJ45 (3€ chacun)
- Le PC reste allumé toute la journée (serveur)

L'adresse reste la même : `http://192.168.1.XX:3000`

---

## 🔁 Relancer le serveur chaque matin

Crée un fichier `demarrer.bat` avec ce contenu :
```
@echo off
cd /d "%~dp0"
node server.js
pause
```
Double-clique dessus chaque matin pour lancer le serveur.

---

## ❓ Problèmes fréquents

| Problème | Solution |
|----------|----------|
| "node n'est pas reconnu" | Redémarre le PC après installation Node.js |
| La tablette ne charge pas | Vérifie que PC et tablette sont sur le même Wi-Fi |
| L'écran cuisine ne se connecte pas | Recharge la page cuisine |
| Les commandes ne s'affichent pas | Vérifie que le serveur est bien lancé sur le PC |

---

💬 **En cas de problème**, note le message d'erreur exact et demande-moi !
