const amqp = require('amqplib');

const RABBITMQ_URL = 'amqp://localhost';
const QUEUE_NAME = 'cola_ejemplo';

let mensajesRecibidos = 0;

async function iniciarConsumidor() {
  try {
    const connection = await amqp.connect(RABBITMQ_URL);
    const channel = await connection.createChannel();

    await channel.assertQueue(QUEUE_NAME, { durable: true });

    // Procesa de a 1 mensaje a la vez para no saturar
    channel.prefetch(1);

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('[CONSUMIDOR] Conectado a RabbitMQ');
    console.log(`[CONSUMIDOR] Escuchando cola: "${QUEUE_NAME}"`);
    console.log('[CONSUMIDOR] Esperando mensajes... (Ctrl+C para salir)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    channel.consume(QUEUE_NAME, (msg) => {
      if (msg !== null) {
        try {
          const contenido = JSON.parse(msg.content.toString());
          mensajesRecibidos++;

          console.log('\n┌──────────────────────────────────────');
          console.log(`│ [MENSAJE #${mensajesRecibidos} RECIBIDO]`);
          console.log(`│ Mensaje   : ${contenido.mensaje}`);
          console.log(`│ Enviado   : ${new Date(contenido.timestamp).toLocaleString('es')}`);
          console.log(`│ Recibido  : ${new Date().toLocaleString('es')}`);
          console.log('└──────────────────────────────────────');

          // Confirma que el mensaje fue procesado correctamente
          channel.ack(msg);

        } catch (parseError) {
          console.error('[CONSUMIDOR] Error al parsear mensaje:', parseError.message);
          // Rechaza sin reencolar si el formato es inválido
          channel.nack(msg, false, false);
        }
      }
    });

    connection.on('error', (err) => {
      console.error('\n[CONSUMIDOR] Error de conexión:', err.message);
      setTimeout(iniciarConsumidor, 5000);
    });

    connection.on('close', () => {
      console.log('\n[CONSUMIDOR] Conexión cerrada. Reconectando en 5s...');
      setTimeout(iniciarConsumidor, 5000);
    });

  } catch (error) {
    console.error('[CONSUMIDOR] No se pudo conectar a RabbitMQ:', error.message);
    console.log('[CONSUMIDOR] ¿Está RabbitMQ corriendo? Reintentando en 5s...');
    setTimeout(iniciarConsumidor, 5000);
  }
}

iniciarConsumidor();
