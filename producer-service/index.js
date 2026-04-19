const express = require('express');
const amqp = require('amqplib');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const RABBITMQ_URL = 'amqp://localhost';
const QUEUE_NAME = 'cola_ejemplo';

let channel = null;

async function conectarRabbitMQ() {
  try {
    const connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();
    await channel.assertQueue(QUEUE_NAME, { durable: true });

    console.log('[PRODUCTOR] Conectado a RabbitMQ');
    console.log(`[PRODUCTOR] Cola "${QUEUE_NAME}" lista`);

    connection.on('error', (err) => {
      console.error('[PRODUCTOR] Error de conexión:', err.message);
      channel = null;
      setTimeout(conectarRabbitMQ, 5000);
    });

    connection.on('close', () => {
      console.log('[PRODUCTOR] Conexión cerrada. Reconectando en 5s...');
      channel = null;
      setTimeout(conectarRabbitMQ, 5000);
    });

  } catch (error) {
    console.error('[PRODUCTOR] Error al conectar:', error.message);
    console.log('[PRODUCTOR] Reintentando en 5 segundos...');
    setTimeout(conectarRabbitMQ, 5000);
  }
}

app.post('/enviar', async (req, res) => {
  const { mensaje } = req.body;

  if (!mensaje || typeof mensaje !== 'string' || !mensaje.trim()) {
    return res.status(400).json({ error: 'El campo "mensaje" es requerido y debe ser texto' });
  }

  if (!channel) {
    return res.status(503).json({ error: 'Sin conexión con RabbitMQ. Intenta de nuevo.' });
  }

  try {
    const timestamp = new Date().toISOString();
    const payload = JSON.stringify({ mensaje: mensaje.trim(), timestamp });

    channel.sendToQueue(QUEUE_NAME, Buffer.from(payload), { persistent: true });

    console.log(`[PRODUCTOR] Mensaje enviado → ${payload}`);
    res.json({ success: true, mensaje: mensaje.trim(), timestamp });

  } catch (error) {
    console.error('[PRODUCTOR] Error al enviar:', error.message);
    res.status(500).json({ error: 'Error interno al enviar el mensaje' });
  }
});

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    servicio: 'producer-service',
    rabbitmq: channel ? 'conectado' : 'desconectado',
    cola: QUEUE_NAME,
    timestamp: new Date().toISOString()
  });
});

const PORT = 3000;
app.listen(PORT, async () => {
  console.log(`[PRODUCTOR] Servidor Express escuchando en http://localhost:${PORT}`);
  console.log('[PRODUCTOR] Conectando a RabbitMQ...');
  await conectarRabbitMQ();
});
