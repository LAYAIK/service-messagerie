
export default (sequelize, DataTypes) => {  
const Message = sequelize.define("Message", {
    id_message: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false
    },
    sujet: {
        type: DataTypes.STRING(250),
        allowNull: false
    },
    contenu: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    date_envoi: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW // Date d'envoi par défaut à la date actuelle
    },
    // id_priorite: {
    //     type: DataTypes.UUID,
    //     allowNull: true // Priorité optionnelle
    // },
    // id_expediteur: { // Référence à l'utilisateur qui envoie le message
    //     type: DataTypes.UUID,
    //     allowNull: false
    // },
    // id_destinataire: { // Référence à l'utilisateur qui recoit le message
    //     type: DataTypes.UUID,
    //     allowNull: false
    // },
    // id_conversation: { // Référence à la conversation à laquelle le message appartient
    //     type: DataTypes.UUID,
    //     allowNull: false
    // },
    // id_courrier: { // Référence au courrier si le message est lié à un courrier
    //     type: DataTypes.UUID,
    //     allowNull: true // Peut être null si le message n'est pas lié à un courrier
    // },
    // id_document: { // Référence au document si le message est lié à un document
    //     type: DataTypes.UUID,
    //     allowNull: true // Peutêtre null si le message n'est pas lié à un document
    // },
    lu: { // Indique si le message a été lu ou non
        type: DataTypes.BOOLEAN,
        defaultValue: false // Par défaut, le message n'est pas lu
    }
}, {
    tableName: "Messages",
    timestamps: true, // Ajoute createdAt et updatedAt
    underscored: true // Utilise snake_case pour les noms de colonnes
});
// Associations
//  Message.associate = (models) => {
//     Message.belongsTo(models.Utilisateur, {
//       foreignKey: 'id_expediteur',
//       as: 'expediteur'
//     });
//     Message.belongsTo(models.Utilisateur, {
//       foreignKey: 'id_destinataire',
//       as: 'destinataire'
//     });
//   };
return Message;
};

