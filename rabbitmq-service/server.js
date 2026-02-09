require('dotenv').config();

const express = require('express');
const cors = require('cors');
const amqp = require('amqplib');

const app = express();
app.use(cors());
app.use(express.json());

let channel;

const RABBITMQ_URL = process.env.RABBITMQ_URL;
const PORT = process.env.PORT || 5000;

console.log('🔧 Server başlayır...');
console.log('📍 PORT:', PORT);

async function connectRabbitMQ() {
    try {
        console.log('🔄 RabbitMQ-ya bağlanılır...');
        const connection = await amqp.connect(RABBITMQ_URL);
        channel = await connection.createChannel();
        
        await channel.assertQueue('products');
        await channel.assertQueue('cart');
        await channel.assertQueue('orders');
        
        console.log('✅ CloudAMQP RabbitMQ bağlandı');
        
        listenToQueues();
    } catch (error) {
        console.error('❌ RabbitMQ xətası:', error.message);
        setTimeout(connectRabbitMQ, 5000);
    }
}

function listenToQueues() {
    channel.consume('products', (msg) => {
        if (msg) {
            const product = JSON.parse(msg.content.toString());
            console.log('📦 Yeni məhsul:', product);
            channel.ack(msg);
        }
    });
    
    channel.consume('cart', (msg) => {
        if (msg) {
            const cartItem = JSON.parse(msg.content.toString());
            console.log('🛒 Səbətə əlavə:', cartItem);
            channel.ack(msg);
        }
    });
    
    channel.consume('orders', (msg) => {
        if (msg) {
            const order = JSON.parse(msg.content.toString());
            console.log('✅ Yeni sifariş:', order);
            channel.ack(msg);
        }
    });
}

app.post('/api/product/add', async (req, res) => {
    try {
        if (!channel) {
            return res.status(503).json({ success: false, message: 'RabbitMQ bağlı deyil' });
        }
        
        channel.sendToQueue('products', Buffer.from(JSON.stringify(req.body)));
        res.json({ success: true, message: 'Məhsul queue-ya əlavə edildi' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/cart/add', async (req, res) => {
    try {
        if (!channel) {
            return res.status(503).json({ success: false, message: 'RabbitMQ bağlı deyil' });
        }
        
        channel.sendToQueue('cart', Buffer.from(JSON.stringify(req.body)));
        res.json({ success: true, message: 'Səbətə əlavə edildi' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/order/create', async (req, res) => {
    try {
        if (!channel) {
            return res.status(503).json({ success: false, message: 'RabbitMQ bağlı deyil' });
        }
        
        channel.sendToQueue('orders', Buffer.from(JSON.stringify(req.body)));
        res.json({ success: true, message: 'Sifariş yaradıldı' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        rabbitmq: channel ? 'connected' : 'disconnected' 
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Backend http://localhost:${PORT} portunda işləyir`);
    connectRabbitMQ();
});