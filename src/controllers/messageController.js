import db from '../models/index.js';
const { Message } = db;
import { sendRealTimeNotification } from '../services/notificationService.js';
import { Op } from 'sequelize';
import logger from '../utils/logger.js';

/**
 * Envoie un nouveau message
 * @param {Request} req - Requête Express
 * @param {Response} res - Réponse Express
 */
export const sendMessage = async (req, res) => {
  const { id_expediteur, id_destinataire, subjet, contenu, id_document, id_priority } = req.body;

  // Validation des données
  if ( !subjet || !contenu) {
    return res.status(400).json({ 
      error: 'Les champs id_expediteur, id_destinataire, subjet et contenu sont obligatoires' 
    });
  }

  try {
    // Création du message
    const message = await Message.create({ subjet,contenu });
    if(id_priority) message.id_priority = id_priority;
    if(id_expediteur) message.id_expediteur = id_expediteur;
    if(id_destinataire) message.id_destinataire = id_destinataire;
    if(id_document) message.id_document = id_document;
    await message.save();

    logger.info(`Message créé: ${message.id_message}`);

    // Envoi d'une notification
    await sendRealTimeNotification(id_destinataire, {
      titre: 'Nouveau message',
      message: subjet.length > 50 ? `${subjet.substring(0, 47)}...` : subjet,
      type: 'MESSAGE',
      actionUrl: `/messages/${message.id_message}`,
      metadata: {
        id_message: message.id_message,
        id_expediteur,
        id_document
      }
    });

    res.status(201).json(message);
  } catch (error) {
    logger.error(`Erreur création message: ${error.message}`);
    res.status(500).json({ error: 'Erreur lors de la création du message' });
  }
};

/**
 * Récupère les messages d'un utilisateur avec pagination
 * @param {Request} req - Requête Express
 * @param {Response} res - Réponse Express
 */
export const getUserMessages = async (req, res) => {
  const { id_utilisateur } = req.params;
  const { page = 1, limit = 20, lu , search } = req.query;
  const offset = (page - 1) * limit;

  // Construction de la clause where
  const where = { id_destinataire: id_utilisateur };
  if (lu) where.lu = lu === 'true';
  if (search) {
    where[Op.or] = [
      { subjet: { [Op.iLike]: `%${search}%` } },
      { contenu: { [Op.iLike]: `%${search}%` } }
    ];
  }

  try {
    const { count, rows } = await Message.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
      include: [
        {
          association: 'expediteur',
          attributes: ['id_utilisateur', 'noms', 'email',] // si possible on inclu 'avatarUrl'
        }
      ]
    });

    res.json({
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit),
      messages: rows
    });
  } catch (error) {
    logger.error(`Erreur récupération messages: ${error.message}`);
    res.status(500).json({ error: 'Erreur lors de la récupération des messages' });
  }
};

/**
 * Marque un message comme lu
 * @param {Request} req - Requête Express
 * @param {Response} res - Réponse Express
 */
export const markMessageAsRead = async (req, res) => {
  const { id } = req.params;

  try {
    const [affectedCount] = await Message.update(
      { lu: true },
      { where: { id_message: id } }
    );

    if (affectedCount === 0) {
      return res.status(404).json({ error: 'Message non trouvé' });
    }

    res.json({ success: true });
  } catch (error) {
    logger.error(`Erreur marquage message comme lu: ${error.message}`);
    res.status(500).json({ error: 'Erreur lors du marquage du message comme lu' });
  }
};