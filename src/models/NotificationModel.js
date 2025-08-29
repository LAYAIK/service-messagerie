// models/notification.js

export default (sequelize, DataTypes) => {
  const Notification = sequelize.define('Notification', {
    id_notification: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
     },
    // id_utilisateur: {  // Identifiant de l'utilisateur auquel la notification est destinée
    //   type: DataTypes.UUID,
    //   allowNull: false
    // },
    titre: {
      type: DataTypes.STRING,
      allowNull: false
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    lu: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    type: {
      type: DataTypes.ENUM('SYSTEM', 'MESSAGE', 'DOCUMENT', 'OTHER'),
      defaultValue: 'SYSTEM'
    },
    metadata: {   // Metadonnées supplémentaires pour la notification e.g. lien, actions
      type: DataTypes.JSONB,
      allowNull: true
    }
  }, {
    timestamps: true,
    paranoid: true
  });
  //  // Relations
  //   Notification.associate = (models) => {
  //   Notification.belongsTo(models.Utilisateur, {
  //     foreignKey: 'id_utilisateur',
  //     as: 'utilisateur'
  //   });
  // };

  return Notification;
};