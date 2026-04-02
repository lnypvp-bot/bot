const { Client, GatewayIntentBits, EmbedBuilder, SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const prefix = "!";

client.on("clientReady", async () => {
  console.log("Bot connecté !");

  // Enregistrer les commandes slash
  const commands = [
    new SlashCommandBuilder()
      .setName('statut')
      .setDescription('Affiche le statut du serveur Minecraft'),
    new SlashCommandBuilder()
      .setName('help')
      .setDescription('Affiche la liste des commandes'),
    new SlashCommandBuilder()
      .setName('ticket')
      .setDescription('Créer un ticket de support'),
    new SlashCommandBuilder()
      .setName('close')
      .setDescription('Fermer un ticket (dans un canal de ticket)')
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  ];

  await client.application.commands.set(commands);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isCommand()) return;

  const { commandName } = interaction;

  if (commandName === 'statut') {
    await interaction.deferReply();
    try {
      const response = await fetch(`https://api.mcsrvstat.us/bedrock/3/LnyPVP_.aternos.me:19192`);
      const data = await response.json();
      if (data.online) {
        await interaction.editReply(`🟢 Serveur en ligne | ${data.players.online}/${data.players.max} joueurs`);
      } else {
        await interaction.editReply("🔴 Serveur hors ligne");
      }
    } catch (error) {
      await interaction.editReply("Erreur lors de la vérification du statut");
    }
  } else if (commandName === 'help') {
    const embed = new EmbedBuilder()
      .setTitle("Commandes du Bot")
      .setDescription("Liste des commandes disponibles")
      .addFields(
        { name: "/statut", value: "Affiche le statut du serveur Minecraft" },
        { name: "/ticket", value: "Créer un ticket de support" },
        { name: "/close", value: "Fermer un ticket (dans un canal de ticket)" }
      )
      .setColor(0x00ff00);
    await interaction.reply({ embeds: [embed] });
  } else if (commandName === 'ticket') {
    const ticketChannel = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: interaction.guild.id,
          deny: [PermissionFlagsBits.ViewChannel],
        },
        {
          id: interaction.user.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
        },
        {
          id: client.user.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
        },
      ],
    });
    await interaction.reply({ content: `${interaction.user}, votre ticket a été créé.`, ephemeral: true });
    ticketChannel.send(`${interaction.user}, décrivez votre problème ici.`);
  } else if (commandName === 'close') {
    if (!interaction.channel.name.startsWith("ticket-")) {
      await interaction.reply({ content: "Cette commande ne peut être utilisée que dans un canal de ticket.", ephemeral: true });
      return;
    }
    await interaction.reply("Fermeture du ticket dans 5 secondes...");
    setTimeout(() => {
      interaction.channel.delete();
    }, 5000);
  }
});

client.login(process.env.DISCORD_TOKEN);