import express from 'express';
import { Server } from 'socket.io'; // Importation de Socket.IO
import http from 'http'; // Importation du module http pour créer un serveur
import bodyParser from 'body-parser';

import { pinoHttp } from 'pino-http';
import 'dotenv/config'; // charge les variables d'environnement à partir du fichier .env
import swaggerSetup from './swagger.js';
import ApiRoutes from './src/routes/index.js'; // importation des routes d'authentification
import { init as initNotificationService } from './src/services/notificationService.js';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import logger from './src/utils/logger.js';

// Initialisation de l'application Express
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

app.use(bodyParser.json()); // pour parser le corps des requêtes JSON

// Middlewares de sécurité
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Limitation des requêtes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limite de 100 requêtes par fenêtre
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);

// Middleware pour parser le JSON
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Gestion des erreurs 404
// app.use((req, res) => {
//   res.status(404).json({ error: 'Endpoint non trouvé' });
// });

// Gestion des erreurs globales
app.use((err, req, res, next) => {
  logger.error(`Erreur non gérée: ${err.stack}`);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

// Stocker l'instance de Socket.IO dans l'application pour y accéder depuis les contrôleurs
app.set('io', io);

// Initialisation de Socket.io
initNotificationService(server);

app.use(pinoHttp({ logger })); // middleware pour logger les requêtes HTTP

swaggerSetup(app); // initialisation de swagger

ApiRoutes(app); // initialisation des routes

export default app; // exporte l'application express