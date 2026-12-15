
const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  EmbedBuilder,
  REST,
  Routes,
  SlashCommandBuilder,
  Events
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN || !CLIENT_ID || !GUILD_ID) {
  console.error('กรุณาตั้งค่า DISCORD_TOKEN, CLIENT_ID และ GUILD_ID');
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once(Events.ClientReady, async (bot) => {
  console.log(`บอท ${bot.user.tag} พร้อมใช้งานแล้ว!`);

  const commands = [
    new SlashCommandBuilder()
      .setName('profile-panel')
      .setDescription('ส่งปุ่มสร้างการ์ดโปรไฟล์สมาชิก')
  ];

  const rest = new REST({ version: '10' }).setToken(TOKEN);

  try {
    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands.map(command => command.toJSON()) }
    );
    console.log('ลงทะเบียนคำสั่งสำเร็จ!');
  } catch (error) {
    console.error('ลงทะเบียนคำสั่งไม่สำเร็จ:', error);
  }
});

client.on(Events.InteractionCreate, async (interaction) => {

  // คำสั่งส่งปุ่มสร้างโปรไฟล์
  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === 'profile-panel'
  ) {
    const button = new ButtonBuilder()
      .setCustomId('create_profile')
      .setLabel('สร้างโปรไฟล์')
      .setEmoji('🌷')
      .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder()
      .addComponents(button);

    await interaction.reply({
      content: '🌸 ยินดีต้อนรับสู่ระบบ Pastel Profile\nกดปุ่มด้านล่างเพื่อสร้างการ์ดโปรไฟล์ของคุณ',
      components: [row]
    });
  }

  // เมื่อสมาชิกกดปุ่ม
  if (
    interaction.isButton() &&
    interaction.customId === 'create_profile'
  ) {
    const modal = new ModalBuilder()
      .setCustomId('profile_form')
      .setTitle('🌷 สร้างการ์ดโปรไฟล์');

    const nameInput = new TextInputBuilder()
      .setCustomId('display_name')
      .setLabel('ชื่อที่ต้องการแสดง')
      .setStyle(TextInputStyle.Short)
      .setMaxLength(32)
      .setRequired(true);

    const aboutInput = new TextInputBuilder()
      .setCustomId('about')
      .setLabel('แนะนำตัว')
      .setStyle(TextInputStyle.Paragraph)
      .setMaxLength(300)
      .setRequired(true);

    const favoriteInput = new TextInputBuilder()
      .setCustomId('favorite')
      .setLabel('สิ่งที่ชอบ')
      .setStyle(TextInputStyle.Short)
      .setMaxLength(100)
      .setRequired(false);

    modal.addComponents(
      new ActionRowBuilder().addComponents(nameInput),
      new ActionRowBuilder().addComponents(aboutInput),
      new ActionRowBuilder().addComponents(favoriteInput)
    );

    await interaction.showModal(modal);
  }

  // เมื่อสมาชิกส่งแบบฟอร์ม
  if (
    interaction.isModalSubmit() &&
    interaction.customId === 'profile_form'
  ) {
    const displayName = interaction.fields.getTextInputValue('display_name');
    const about = interaction.fields.getTextInputValue('about');
    const favorite = interaction.fields.getTextInputValue('favorite') || 'ยังไม่ได้ระบุ';

    const profile = new EmbedBuilder()
      .setColor('#F4B6D2')
      .setTitle(`🌷 ${displayName}`)
      .setDescription(about)
      .addFields(
        {
          name: '💗 สิ่งที่ชอบ',
          value: favorite
        },
        {
          name: '👤 สมาชิก',
          value: `${interaction.user}`
        }
      )
      .setThumbnail(
        interaction.user.displayAvatarURL({
          extension: 'png',
          size: 256
        })
      )
      .setFooter({
        text: 'Pastel Profile • My Profile Card'
      })
      .setTimestamp();

    await interaction.reply({
      embeds: [profile]
    });
  }
});

client.login(TOKEN);

