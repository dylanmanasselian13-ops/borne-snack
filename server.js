// ============================================================
//  CHEZ ANNA — Serveur local
//  Lancer avec : node server.js
//  Puis ouvrir sur tablette : http://[IP_DU_PC]:3000
//  Et sur iPhone cuisine : http://[IP_DU_PC]:3000/cuisine
// ============================================================

const http = require('http');
const fs   = require('fs');
const path = require('path');

const PORT = 3000;

// ---- Stockage des commandes en mémoire ----
let orders = [];
let orderCounter = 1;

// ---- Clients SSE connectés (écrans cuisine) ----
let kitchenClients = [];

// ---- Serveur HTTP ----
const server = http.createServer((req, res) => {

  // --- CORS pour accès local ---
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }

  const url = req.url.split('?')[0];

  // ====================================================
  // PAGE CUISINE  →  /cuisine
  // ====================================================
  if (url === '/cuisine') {
    serveFile(res, path.join(__dirname, 'public', 'cuisine.html'), 'text/html');
    return;
  }

  // ====================================================
  // PAGE COMMANDE (client)  →  /  ou  /index.html
  // ====================================================
  if (url === '/' || url === '/index.html') {
    serveFile(res, path.join(__dirname, 'public', 'index.html'), 'text/html');
    return;
  }

  // ====================================================
  // API — Nouvelle commande  →  POST /api/order
  // ====================================================
  if (url === '/api/order' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const order = JSON.parse(body);
        order.num = orderCounter++;
        order.time = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        order.done = false;
        orders.unshift(order);
        // Garder seulement les 50 dernières commandes
        if (orders.length > 50) orders = orders.slice(0, 50);

        console.log(`✅ Nouvelle commande #${order.num} — ${order.total}€`);

        // Notifier tous les écrans cuisine
        pushToKitchen({ type: 'new_order', order });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, num: order.num }));
      } catch(e) {
        res.writeHead(400); res.end('Bad Request');
      }
    });
    return;
  }

  // ====================================================
  // API — Marquer commande prête  →  POST /api/done/:num
  // ====================================================
  if (url.startsWith('/api/done/') && req.method === 'POST') {
    const num = parseInt(url.split('/').pop());
    const o = orders.find(x => x.num === num);
    if (o) {
      o.done = true;
      console.log(`👨‍🍳 Commande #${num} prête`);
      pushToKitchen({ type: 'order_done', num });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    } else {
      res.writeHead(404); res.end('Not found');
    }
    return;
  }

  // ====================================================
  // API — Liste des commandes  →  GET /api/orders
  // ====================================================
  if (url === '/api/orders' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(orders.filter(o => !o.done)));
    return;
  }

  // ====================================================
  // SSE — Flux temps réel pour cuisine  →  GET /api/stream
  // ====================================================
  if (url === '/api/stream') {
    res.writeHead(200, {
      'Content-Type':  'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection':    'keep-alive',
    });
    res.write('data: {"type":"connected"}\n\n');

    kitchenClients.push(res);
    console.log(`📺 Écran cuisine connecté (${kitchenClients.length} actif(s))`);

    // Envoyer les commandes en attente dès connexion
    const pending = orders.filter(o => !o.done);
    if (pending.length > 0) {
      res.write(`data: ${JSON.stringify({ type: 'init', orders: pending })}\n\n`);
    }

    req.on('close', () => {
      kitchenClients = kitchenClients.filter(c => c !== res);
      console.log(`📺 Écran cuisine déconnecté (${kitchenClients.length} actif(s))`);
    });
    return;
  }

  // 404
  res.writeHead(404); res.end('Not found');
});

// ---- Envoyer un événement à tous les écrans cuisine ----
function pushToKitchen(data) {
  const msg = `data: ${JSON.stringify(data)}\n\n`;
  kitchenClients.forEach(client => {
    try { client.write(msg); } catch(e) {}
  });
}

// ---- Servir un fichier statique ----
function serveFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('File not found'); return; }
    res.writeHead(200, { 'Content-Type': contentType + '; charset=utf-8' });
    res.end(data);
  });
}

// ---- Démarrage ----
server.listen(PORT, '0.0.0.0', () => {
  // Afficher l'IP locale pour savoir quoi taper sur la tablette
  const { networkInterfaces } = require('os');
  const nets = networkInterfaces();
  let localIP = 'localhost';
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        localIP = net.address;
      }
    }
  }
  console.log('\n🍔 ===== CHEZ ANNA — Serveur démarré =====');
  console.log(`\n📱 Tablette clients  →  http://${localIP}:${PORT}`);
  console.log(`👨‍🍳 Écran cuisine     →  http://${localIP}:${PORT}/cuisine`);
  console.log(`\n🔁 Ctrl+C pour arrêter\n`);
});
