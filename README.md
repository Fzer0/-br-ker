# Sistema de Mensajería con RabbitMQ - Microservicios

## Arquitectura

```
[Angular :4200] → POST /enviar → [Producer :3000] → [RabbitMQ :5672] → [Consumer]
```

---

## Paso 1 — Instalar RabbitMQ

### Opción A: Docker (RECOMENDADO, más fácil)

Requiere tener Docker Desktop instalado.

```bash
# Desde la carpeta raíz del proyecto:
docker-compose up -d

# Verificar que está corriendo:
docker ps
```

Panel de administración: http://localhost:15672  
Usuario: `guest` | Contraseña: `guest`

---

### Opción B: Instalación nativa en Windows

1. Instalar **Erlang/OTP** (requerido por RabbitMQ):
   - Descargar desde: https://www.erlang.org/downloads
   - Instalar el ejecutable `.exe`

2. Instalar **RabbitMQ Server**:
   - Descargar desde: https://www.rabbitmq.com/install-windows.html
   - Instalar el ejecutable `.exe`

3. Activar el plugin de gestión web:
   ```cmd
   # Abrir cmd como Administrador
   "C:\Program Files\RabbitMQ Server\rabbitmq_server-X.X.X\sbin\rabbitmq-plugins.bat" enable rabbitmq_management
   ```

4. Iniciar el servicio:
   ```cmd
   # Abrir cmd como Administrador
   net start RabbitMQ
   ```

---

## Paso 2 — Iniciar el Producer Service

Abrir una terminal en la carpeta `producer-service`:

```bash
cd producer-service
npm install
npm start
```

Salida esperada:
```
[PRODUCTOR] Servidor Express escuchando en http://localhost:3000
[PRODUCTOR] Conectando a RabbitMQ...
[PRODUCTOR] Conectado a RabbitMQ
[PRODUCTOR] Cola "cola_ejemplo" lista
```

---

## Paso 3 — Iniciar el Consumer Service

Abrir **otra terminal** en la carpeta `consumer-service`:

```bash
cd consumer-service
npm install
npm start
```

Salida esperada:
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[CONSUMIDOR] Conectado a RabbitMQ
[CONSUMIDOR] Escuchando cola: "cola_ejemplo"
[CONSUMIDOR] Esperando mensajes... (Ctrl+C para salir)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Paso 4 — Iniciar el Frontend Angular

Abrir **otra terminal** en la carpeta `frontend-angular`:

```bash
cd frontend-angular
npm install
npm start
```

Abrir el navegador en: **http://localhost:4200**

---

## Cómo probar el sistema

### Opción A: Desde el Frontend Angular
1. Ir a http://localhost:4200
2. Escribir un mensaje en el formulario (ej: `Nuevo pedido #1234`)
3. Click en "Enviar al Broker"
4. Ver la confirmación en el frontend
5. Ver el mensaje recibido en la consola del Consumer

### Opción B: Desde la terminal con curl
```bash
curl -X POST http://localhost:3000/enviar \
  -H "Content-Type: application/json" \
  -d '{"mensaje": "Nuevo pedido desde curl"}'
```

### Opción C: Verificar salud del Producer
```bash
curl http://localhost:3000/health
```

---

## Estructura del proyecto

```
/
├── producer-service/
│   ├── index.js          # Servidor Express + publicador RabbitMQ
│   └── package.json
│
├── consumer-service/
│   ├── index.js          # Consumidor RabbitMQ
│   └── package.json
│
├── frontend-angular/
│   ├── src/
│   │   ├── app/
│   │   │   ├── app.component.ts    # Lógica Angular
│   │   │   ├── app.component.html  # Template con formulario
│   │   │   └── app.component.css   # Estilos
│   │   ├── main.ts       # Bootstrap de la app
│   │   ├── index.html
│   │   └── styles.css
│   ├── angular.json
│   ├── tsconfig.json
│   └── package.json
│
├── docker-compose.yml    # RabbitMQ con panel de gestión
└── README.md
```

---

## Flujo del mensaje

1. El usuario escribe un mensaje en el formulario Angular
2. Angular hace `POST /enviar` al Producer (Express en puerto 3000)
3. El Producer serializa el mensaje y lo publica en la cola `cola_ejemplo` de RabbitMQ
4. RabbitMQ almacena el mensaje hasta que alguien lo consuma
5. El Consumer recibe el mensaje, lo procesa e imprime en consola
6. El Producer confirma al Frontend con timestamp → Angular muestra confirmación

---

## Puertos utilizados

| Servicio          | Puerto |
|-------------------|--------|
| Frontend Angular  | 4200   |
| Producer Service  | 3000   |
| RabbitMQ AMQP     | 5672   |
| RabbitMQ Web UI   | 15672  |
