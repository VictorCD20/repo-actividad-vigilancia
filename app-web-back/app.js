const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
require('dotenv').config();

// Importa las rutas
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const supervisorRoutes = require('./routes/supervisor.routes');
const guardiaRoutes = require('./routes/guardia.routes');
const turnosRoutes = require('./routes/turnos.routes');
const rondasRoutes = require('./routes/rondas.routes');
const checkpointsRoutes = require('./routes/checkpoints.routes');
const incidentesRoutes = require('./routes/incidentes.routes');
const inventarioRoutes = require('./routes/inventario.routes');
const trackingRoutes = require('./routes/tracking.routes');
const chatRoutes = require('./routes/chat.routes');
const uploadRoutes = require('./routes/upload.routes'); // Importar rutas de subida

const app = express();

// Middlewares de seguridad y configuración
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/supervisor', supervisorRoutes);
app.use('/api/guardia', guardiaRoutes);
app.use('/api/turnos', turnosRoutes);
app.use('/api/rondas', rondasRoutes);
app.use('/api/checkpoints', checkpointsRoutes);
app.use('/api/incidentes', incidentesRoutes);
app.use('/api/inventario', inventarioRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/upload', uploadRoutes); // Usar rutas de subida

// Ruta de bienvenida
app.get('/', (req, res) => {
  res.send('Backend de Seguridad y Vigilancia - API Activa');
});

// Middleware para manejar errores 404
app.use((req, res, next) => {
  res.status(404).json({ message: 'Endpoint no encontrado' });
});

// Middleware para manejar otros errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Error interno del servidor', error: err.message });
});

module.exports = app;
