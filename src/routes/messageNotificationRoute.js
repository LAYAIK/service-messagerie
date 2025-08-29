import { Router } from 'express';
import {sendMessage, getUserMessages,markMessageAsRead} from '../controllers/messageController.js';
import { getUserNotifications,markAllAsRead,createSystemNotification} from '../controllers/notificationController.js';


const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Message:
 *       type: object
 *       properties:
 *         id_message:
 *           type: string
 *           format: uuid
 *           description: Identifiant unique du message
 *           example: '123e4567-e89b-12d3-a456-426614174000'
 *         sujet:
 *           type: string
 *           description: Sujet du message
 *           example: 'Sujet du message'
 *         contenu:
 *           type: string
 *           description: Contenu du message
 *           example: 'Contenu du message'
 *         date_envoi:
 *           type: string
 *           format: date-time
 *           description: Date d'envoi du message
 *           example: '2023-01-01T00:00:00.000Z'
 *         id_expediteur:
 *           type: string
 *           format: uuid
 *           description: Identifiant unique de l'expéditeur du message
 *           example: '123e4567-e89b-12d3-a456-426614174001'
 *         id_destinataire:
 *           type: string
 *           format: uuid
 *           description: Identifiant unique du destinataire du message
 *           example: '123e4567-e89b-12d3-a456-426614174002'
 *         id_conversation:
 *           type: string
 *           format: uuid
 *           description: Identifiant unique de la conversation auquel le message appartient
 *           example: '123e4567-e89b-12d3-a456-426614174002'
 *         id_courrier:
 *           type: string
 *           format: uuid
 *           description: Identifiant unique du courrier auquel le message est lié (optionnel)   
 *           example: '123e4567-e89b-12d3-a456-426614174003'
 *         id_document:
 *           type: string
 *           format: uuid
 *           description: Identifiant unique du document auquel le message est lié (optionnel)
 *           example: '123e4567-e89b-12d3-a456-426614174003'
 *         id_priorite:
 *           type: string
 *           format: uuid
 *           description: Identifiant unique de la priorité du message (optionnel)
 *           example: '123e4567-e89b-12d3-a456-426614174004'
 *         lu:
 *           type: boolean
 *           description: Indique si le message a été lu ou non
 *           example: true
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Notification:
 *      type: object
 *      properties:
 *       id_notification:
 *         type: string
 *         format: uuid
 *         description: Identifiant unique de la notification
 *         example: '123e4567-e89b-12d3-a456-426614174000'
 *       id_utilisateur:
 *         type: string
 *         format: uuid
 *         description: Identifiant unique de l'utilisateur auquel la notification est destinée
 *         example: '123e4567-e89b-12d3-a456-426614174001'
 *       type:
 *         type: string
 *         description: Type de notification (par exemple, message, commentaire, likes, etc.)
 *         example: 'message'
 *       titre:
 *         type: string
 *         description: Titre de la notification
 *         example: 'Nouveau message'
 *       lu:
 *         type: boolean
 *         description: Indique si la notification a été vue ou non
 *         example: false
 *       message:
 *         type: string
 *         description: Contenu de la notification
 *         example: 'Vous avez un nouveau message'
 *       metadata:
 *         type: object
 *         description: Metadonnées supplémentaires pour la notification
 *         example: { "id_message": "123e4567-e89b-12d3-a456-426614174000" }
 *       createdAt:
 *         type: string
 *         format: date-time
 *         description: Date de création de la notification
 *         example: '2023-01-01T00:00:00.000Z'
 */

/**
 * @swagger
 * /api/messages:
 *   post:
 *     summary: Envoie un message dans une conversation
 *     tags: [Messages]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Message'
 *     responses:
 *       201:
 *         description: Message envoyé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Message'
 *       400:
 *         description: Requête invalide
 *       401:
 *         description: Non autorisé
 */

/**
 * @swagger
 * /api/messages/user/{userId}:
 *   get:
 *     summary: Récupère les messages d'un utilisateur
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: userId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: ID de l'utilisateur
 *     responses:
 *       200:
 *         description: Messages de l'utilisateur récupérés avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Message'
 *       401:
 *         description: Non autorisé
 */

/**
 * @swagger
 * /api/messages/{id}/read:
 *   put:
 *     summary: Marque un message comme lu
 *     tags: [Messages]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: ID du message
 *     responses:
 *       200:
 *         description: Message marqué comme lu avec succès
 *       401:
 *         description: Non autorisé
 */

/**
 * @swagger
 * /api/notifications/user/{userId}:
 *   get:
 *     summary: Récupère les notifications d'un utilisateur
 *     tags: [Notifications]
 *     parameters:
 *       - in: path
 *         name: userId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: ID de l'utilisateur
 *     responses:
 *       200:
 *         description: Notifications de l'utilisateur récupérées avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Notification'
 *       401:
 *         description: Non autorisé
 */

/**
 * @swagger
 * /api/notifications/mark-all-read/{userId}:
 *   put:
 *     summary: Marque toutes les notifications d'un utilisateur comme lues
 *     tags: [Notifications]
 *     parameters:
 *       - in: path
 *         name: userId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: ID de l'utilisateur
 *     responses:
 *       200:
 *         description: Toutes les notifications de l'utilisateur marquées comme lues avec succès
 *       401:
 *         description: Non autorisé
 */

/**
 * @swagger
 * /api/notifications/system:
 *   post:
 *     summary: Crée une notification system
 *     tags: [Notifications]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Notification'
 *     responses:
 *       201:
 *         description: Notification system créée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Notification'
 *       401:
 *         description: Non autorisé
 */
// Routes des messages
router.post('/api/messages', sendMessage);
router.get('/api/messages/user/:userId', getUserMessages);
router.put('/api/messages/:id/read', markMessageAsRead);

// Routes des notifications
router.get('/api/notifications/user/:userId', getUserNotifications);
router.put('/api/notifications/mark-all-read/:userId', markAllAsRead);
router.post('/api/notifications/system', createSystemNotification);

const messageNotificationRoutes = router;
export default messageNotificationRoutes;