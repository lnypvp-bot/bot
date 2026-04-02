module.exports = {
  async execute(message) {
    try {
      const response = await fetch(`https://api.mcsrvstat.us/bedrock/3/LnyPVP_.aternos.me:19192`);
      const data = await response.json();
      if (data.online) {
        message.channel.send(`🟢 Serveur en ligne | ${data.players.online}/${data.players.max} joueurs`);
      } else {
        message.channel.send("🔴 Serveur hors ligne");
      }
    } catch (error) {
      message.channel.send("Erreur lors de la vérification du statut");
    }
  }
};