import { sendRealTimeNotification } from './notificationService.js';
import logger from '../utils/logger.js';

/**
 * Configure les gestionnaires d'événements pour intégrer avec le système de gestion des courriers
 * @param {EventEmitter} eventEmitter - Émetteur d'événements du système principal
 */
export const setupCourrierEventHandlers = (eventEmitter) => {
  if (!eventEmitter) {
    logger.error('Émetteur d\'événements non fourni');
    return;
  }

  // Événement: Nouveau courrier reçu
  eventEmitter.on('courrier:received', async (courrier, utilisateur) => {
    try {
      await sendRealTimeNotification(utilisateur.id_courrier_destinateur, {
        titre: 'Nouveau courrier reçu',
        message: `Vous avez reçu un nouveau courrier: ${courrier.titre}`,
        type: 'DOCUMENT_RECEIVED',
        actionUrl: `/courriers/${courrier.id_courrier}`,
        metadata: {
          courrierId_courrier: courrier.id_courrier,
          sender: courrier.sender,
          receivedAt: new Date().toISOString()
        }
      });
      logger.info(`Notification envoyée pour le courrier ${courrier.id_courrier}`);
    } catch (error) {
      logger.error(`Erreur lors de l'envoi de la notification: ${error.message}`);
    }
  });

  // Événement: Statut du courrier mis à jour
  eventEmitter.on('courrier:statusUpdated', async (courrier, user, newStatus) => {
    try {
      let notificationType, titre, message;

      switch (newStatus) {
        case 'approved':
          notificationType = 'DOCUMENT_APPROVED';
          titre = 'Courrier approuvé';
          message = `Votre courrier "${courrier.titre}" a été approuvé`;
          break;
        case 'rejected':
          notificationType = 'DOCUMENT_REJECTED';
          titre = 'Courrier rejeté';
          message = `Votre courrier "${courrier.titre}" a été rejeté`;
          break;
        default:
          return;
      }

      await sendRealTimeNotification(user.id_courrier, {
        titre,
        message,
        type: notificationType,
        actionUrl: `/courriers/${courrier.id_courrier}`,
        metadata: {
          courrierId_courrier: courrier.id_courrier,
          status: newStatus,
          updatedAt: new Date().toISOString(),
          comments: courrier.comments
        }
      });
      logger.info(`Notification de statut envoyée pour le courrier ${courrier.id_courrier}`);
    } catch (error) {
      logger.error(`Erreur lors de l'envoi de la notification de statut: ${error.message}`);
    }
  });

  // Événement: Tâche assignée
  eventEmitter.on('task:assigned', async (task, assignee) => {
    try {
      await sendRealTimeNotification(assignee.id_courrier, {
        titre: 'Nouvelle tâche assignée',
        message: `Vous avez une nouvelle tâche: ${task.titre}`,
        type: 'TASK_ASSIGNED',
        actionUrl: `/tasks/${task.id_courrier}`,
        metadata: {
          taskId_courrier: task.id_courrier,
          dueDate: task.dueDate,
          priority: task.priority
        }
      });
      logger.info(`Notification de tâche envoyée pour la tâche ${task.id_courrier}`);
    } catch (error) {
      logger.error(`Erreur lors de l'envoi de la notification de tâche: ${error.message}`);
    }
  });

  logger.info('Gestionnaires d\'événements pour le système de courrier configurés');
};