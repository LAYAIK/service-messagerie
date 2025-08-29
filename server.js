import app from './app.js';
import dotenv from 'dotenv'; // Si vous utilisez dotenv pour charger les variables d'environnement
import db from './src/models/index.js'; // Importe l'objet 'db' depuis votre fichier models/index.js (avec l'extension .js)
// const http = require('http');
// const { Server } = require('socket.io');
// import { Server } from 'socket.io';


dotenv.config();
const PORT = process.env.PORT || 3003;

async function runApplication() {
    try {
        // Connexion à la base de données (gérée par l'import de db)
        // Vous pouvez ajouter une vérification de connexion explicite si vous le souhaitez
        await db.sequelize.authenticate();
        console.log('Connecté à PostgreSQL avec succès !');

        // Ordre correct de synchronisation Sequelize
        // Vérifiez très attentivement ces lignes pour les fautes de frappe ou les noms de modèles incorrects
        await db.Message.sync({ alter: true }); // Synchronise le modèle Message avec la base de données
        await db.Conversation.sync({ alter: true }); // Synchronise le modèle Conversation avec la base de données
        await db.ConversationParticipant.sync({ alter: true }); // Synchronise le modèle ConversationParticipant avec la base de données
        await db.Notification.sync({ alter: true }); // Synchronise le modèle Notification avec la base de données
       

        console.log('Tables synchronisées avec succès.');

        app.listen(PORT, () => {
            console.log(`Le serveur est démarré sur le port ${PORT}`);
        });

    } catch (error) {
        console.error('Erreur lors de la synchronisation des modèles ou des opérations:', error);
        // C'est une bonne pratique de quitter le processus si la synchronisation de la base de données échoue de manière critique
        process.exit(1);
    }
}

runApplication();