import db from '../models/index.js';
const { Notification } = db;
import { Op } from 'sequelize';
import logger from '../utils/logger.js';

/**
 * Récupère les notifications d'un utilisateur
 * @param {Request} req - Requête Express
 * @param {Response} res - Réponse Express
 */
export const getUserNotifications = async (req, res) => {
  const { id_utilisateur } = req.params;
  const { limit = 20, lu , type } = req.query;

  // Construction de la clause where
  const where = { id_utilisateur };
  if (lu ) where.lu  = lu  === 'true';
  if (type) where.type = type;

  try {
    const notifications = await Notification.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });

    res.json(notifications);
  } catch (error) {
    logger.error(`Erreur récupération notifications: ${error.message}`);
    res.status(500).json({ error: 'Erreur lors de la récupération des notifications' });
  }
};

/**
 * Marque toutes les notifications comme lues
 * @param {Request} req - Requête Express
 * @param {Response} res - Réponse Express
 */
export const markAllAsRead = async (req, res) => {
  const { id_utilisateur } = req.params;

  try {
    await Notification.update(
      { lu : true },
      { 
        where: { 
          id_utilisateur, 
          lu : false 
        } 
      }
    );

    res.json({ success: true });
  } catch (error) {
    logger.error(`Erreur marquage notifications comme lues: ${error.message}`);
    res.status(500).json({ error: 'Erreur lors du marquage des notifications comme lues' });
  }
};

/**
 * Crée une notification système
 * @param {Request} req - Requête Express
 * @param {Response} res - Réponse Express
 */
export const createSystemNotification = async (req, res) => {
  const { id_utilisateur, titre, message, type, metadata } = req.body;

  try {
    const notification = await Notification.create({titre,message,});
    if (id_utilisateur) notification.userId = id_utilisateur;
    if (type) notification.type = type;
    if (metadata) notification.metadata = metadata;
    await notification.save();

    res.status(201).json(notification);
  } catch (error) {
    logger.error(`Erreur création notification: ${error.message}`);
    res.status(500).json({ error: 'Erreur lors de la création de la notification' });
  }
};