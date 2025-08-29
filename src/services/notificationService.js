// import { Server } from 'socket.io';
// import db from '../models/index.js';
// const { Notification } = db;

// let io;

// export function init(httpServer) {
//   io = new Server(httpServer, {
//     cors: {
//       origin: "*",
//       methods: ["GET", "POST"],
//       credentials: true
//     }
//   });

//   io.on('connection', (socket) => {
//     console.log(`New client connected: ${socket.id}`);

//     // S'abonner aux notifications d'un utilisateur
//     socket.on('subscribe', async (id_utilisateur) => {
//       socket.join(id_utilisateur);
//       console.log(`Client subscribed to user ${id_utilisateur} notifications`);

//       // Envoyer les notifications non lues
//       const nonLuNotifications = await findAll({
//         where: { id_utilisateur, isRead: false },
//         order: [['createdAt', 'DESC']]
//       });
//       socket.emit('initialUnreadNotifications', nonLuNotifications);
//     });

//     socket.on('markAsRead', async (id_notification) => {
//       await update(
//         { isRead: true },
//         { where: { id: id_notification } }
//       );
//       io.emit('notificationRead', id_notification);
//     });

//     socket.on('disconnect', () => {
//       console.log(`Client disconnected: ${socket.id}`);
//     });
//   });
// }

// export function envoyerNotification(id_utilisateur, notificationData) {
//   if (io) {
//     create({
//       id_utilisateur,
//       ...notificationData
//     }).then(notification => {
//       io.to(id_utilisateur).emit('newNotification', notification);
//     });
//   }
// }


import { Server } from 'socket.io';
import db from '../models/index.js';
const { Notification } = db;
import logger from '../utils/logger.js';

// Singleton pour l'instance Socket.io
let io = null;

/**
 * Initialise le service Socket.io
 * @param {http.Server} httpServer - Serveur HTTP
 */
export const init = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET', 'POST'],
      credentials: true
    },
    connectionStateRecovery: {
      maxDisconnectionDuration: 2 * 60 * 1000, // 2 minutes
      skipMiddlewares: true
    }
  });

  // Gestion des connexions
  io.on('connection', (socket) => {
    logger.info(`Nouvelle connexion Socket.io: ${socket.id}`);

    // S'abonner aux notifications d'un utilisateur
    socket.on('subscribe', async (id_utilisateur) => {
      try {
        // Rejoindre la room spécifique à l'utilisateur
        socket.join(`user_${id_utilisateur}`);
        logger.info(`Client ${socket.id} abonné aux notifications de l'utilisateur ${id_utilisateur}`);

        // Envoyer les notifications non lues
        const nonLuNotifications = await Notification.findAll({
          where: { id_utilisateur, lu: false },
          order: [['createdAt', 'DESC']],
          limit: 20
        });

        socket.emit('initial_non_lu', {
          count: nonLuNotifications.length,
          notifications: nonLuNotifications
        });
      } catch (error) {
        logger.error(`Erreur lors de l'abonnement: ${error.message}`);
        socket.emit('error', { message: 'Erreur lors de l\'abonnement' });
      }
    });

    // Marquer une notification comme lue
    socket.on('marquer_comme_lu', async (id_notification) => {
      try {
        await Notification.update(
          { lu: true },
          { where: { id: id_notification } }
        );
        io.emit('notification_read', { id: id_notification });
      } catch (error) {
        logger.error(`Erreur marquage comme lu: ${error.message}`);
      }
    });

    // Gestion de la déconnexion
    socket.on('disconnect', () => {
      logger.info(`Client déconnecté: ${socket.id}`);
    });

    // Gestion des erreurs
    socket.on('error', (error) => {
      logger.error(`Erreur Socket.io: ${error.message}`);
    });
  });
};

/**
 * Envoie une notification en temps réel à un utilisateur
 * @param {string} id_utilisateur - ID de l'utilisateur
 * @param {Object} notificationData - Données de la notification
 */
export const sendRealTimeNotification = async (id_utilisateur, notificationData) => {
  if (!io) {
    logger.warn('Socket.io non initialisé, notification non envoyée');
    return;
  }

  try {
    // Créer la notification en base
    const notification = await Notification.create({
      id_utilisateur,
      ...notificationData
    });

    // Envoyer via Socket.io
    io.to(`user_${id_utilisateur}`).emit('new_notification', notification);
    logger.info(`Notification envoyée à l'utilisateur ${id_utilisateur}`);
  } catch (error) {
    logger.error(`Erreur envoi notification: ${error.message}`);
  }
};

export default io;