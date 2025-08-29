// Dans le service de gestion des courriers (autre microservice)
async function notifierUtilisateur(utilisateurId, message) {
  try {
    await fetch('http://localhost:3002/api/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destinataire: utilisateurId,
        sujet: 'Nouveau courrier reçu',
        corps: message,
        type: 'socket',
      }),
    });
    console.log('Requête de notification envoyée.');
  } catch (error) {
    console.error('Erreur lors de la notification :', error);
  }
}