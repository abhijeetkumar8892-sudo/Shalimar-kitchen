const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Shalimar Kitchen Final Backend chal raha hai: http://localhost:${PORT}`);
});
const ORDERS_FILE = path.join(__dirname, 'orders.json');

// File se purane orders padhna
function readOrders() {
  try {
    if (!fs.existsSync(ORDERS_FILE)) {
      fs.writeFileSync(ORDERS_FILE, '[]');
      return [];
    }
    return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8') || '[]');
  } catch (err) {
    return [];
  }
}

// File mein orders permanently save karna
function saveOrders(orders) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // 1. Server Status Check
  if (req.url === '/' && req.method === 'GET') {
    const orders = readOrders();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      message: 'Shalimar Kitchen Final Backend chal raha hai!',
      total_orders: orders.length
    }));
    return;
  }

  // 2. Saare Orders Dekhna
  if (req.url === '/orders' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(readOrders()));
    return;
  }

  // 3. Naya Order Banana
  if (req.url === '/create-order' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const orderData = JSON.parse(body || '{}');
        const orders = readOrders();

        const newOrder = {
          order_id: 'ORD_' + Date.now(),
          name: orderData.name || 'Customer',
          phone: orderData.phone || '',
          amount: orderData.amount || 0,
          items: orderData.items || [],
          status: 'created',
          created_at: new Date().toLocaleString('en-IN')
        };

        orders.push(newOrder);
        saveOrders(orders);

        console.log('Naya Order Saved:', newOrder.order_id, '₹' + newOrder.amount);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(newOrder));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid order data' }));
      }
    });
    return;
  }

  // 4. Payment Status Update (Success / Failed)
  if (req.url === '/verify-payment' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const { order_id, status } = JSON.parse(body || '{}');
        const orders = readOrders();
        const order = orders.find(o => o.order_id === order_id);

        if (!order) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Order nahi mila' }));
          return;
        }

        order.status = status === 'success' ? 'PAID' : 'FAILED';
        order.updated_at = new Date().toLocaleString('en-IN');
        saveOrders(orders);

        console.log('Payment Updated:', order_id, '->', order.status);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(order));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid payment data' }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Shalimar Kitchen Final Backend chal raha hai: http://localhost:${PORT}`);
});