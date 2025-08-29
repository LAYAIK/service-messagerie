// controllers/notificationController.js
import db from '../models/index.js'; // Assurez-vous que le chemin est correct
const  Notification  = db;

export const createNotification1 = async (req, res) => {
  try {
    const { id_utilisateur, titre, message, type, metadata, lu } = req.body;

    const nouvelleNotification = await Notification.create({ lu });
    if (id_utilisateur) nouvelleNotification.userId = id_utilisateur;
    if (titre) nouvelleNotification.titre = titre;
    if (message) nouvelleNotification.message = message;
    if (type) nouvelleNotification.type = type;
    if (metadata) nouvelleNotification.metadata = metadata;
    await nouvelleNotification.save();
    // Émettre une nouvelleNotification en temps réel
    // Vous pouvez utiliser Socket.io ou un autre service de nouvelleNotification en temps réel ici
    res.status(201).json(nouvelleNotification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getUserNotifications = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: { id_utilisateur: req.params.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const markAsRead = async (req, res) => {
  try {
    await Notification.update(
      { lu: true },
      { where: { id: req.params.id } }
    );
    res.json({ message: 'Notification marquée comme lue' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// Envoyer une nouvelleNotification
async function envoyerNotification(id_utilisateur, title, message) {
  try {
    await axios.post('http://messagerie-service/api/notifications', {
      id_utilisateur,
      title,
      message,
      type: 'DOCUMENT'
    });
  } catch (error) {
    console.error('Erreur lors de l\'envoi de la nouvelleNotification:', error);
  }
}


// src/controllers/notificationController.js

export const creerNotification = async (req, res) => {
      const { id_utilisateur, titre, message, type, metadata, lu } = req.body;
  const io = req.app.get('io');

  try {
    let envoiReussi = false;
    if (type === 'socket') {
      io.emit('nouvelle_notification', { id_utilisateur, titre, message });
      envoiReussi = true;
    } else if (type === 'email') {
      // Logique d'envoi d'email
      envoiReussi = true;
    }
    
    const statut = envoiReussi ? 'envoyé' : 'échec';
    const nouvelleNotification = await Notification.create({ lu });
    if (id_utilisateur) nouvelleNotification.userId = id_utilisateur;
    if (titre) nouvelleNotification.titre = titre;
    if (message) nouvelleNotification.message = message;
    if (type) nouvelleNotification.type = type;
    if (metadata) nouvelleNotification.metadata = metadata;
    await nouvelleNotification.save();

    res.status(201).json({ message: 'Notification traitée.', notification: nouvelleNotification });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur.' });
  }
};