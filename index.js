
const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  AttachmentBuilder,
  SlashCommandBuilder,
  REST,
  Routes,
  Events
} = require('discord.js');

const { createCanvas, loadImage } =
  require('@napi-rs/canvas');

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error('Missing bot environment variables');
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName('profile-panel')
    .setDescription('เปิดระบบสร้างการ์ดโปรไฟล์')
];

client.once(Events.ClientReady, async () => {
  console.log(`Bot online: ${client.user.tag}`);

  const rest = new REST({ version: '10' })
    .setToken(TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    {
      body: commands.map(command => command.toJSON())
    }
  );

  console.log('Profile command registered!');
});

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawField(ctx, label, value, y) {
  ctx.fillStyle = '#252525';
  ctx.fillRect(90, y, 42, 42);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 32px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('i', 111, y + 32);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#222222';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(label, 150, y + 34);

  ctx.font = '30px sans-serif';
  ctx.fillText('└', 100, y + 82);

  const text = String(value || '-');
  ctx.font = '27px sans-serif';

  const width = Math.min(
    Math.max(ctx.measureText(text).width + 30, 65),
    590
  );

  roundedRect(ctx, 145, y + 48, width, 48, 15);

  ctx.fillStyle = '#F8F8FA';
  ctx.fill();

  ctx.strokeStyle = '#D5D5DA';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#333333';
  ctx.fillText(text, 160, y + 82);
}

async function createProfileCard(user, data) {
  const canvas = createCanvas(1080, 620);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 1080, 620);

  roundedRect(ctx, 20, 20, 1040, 580, 42);
  ctx.strokeStyle = '#E2E2E2';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  roundedRect(ctx, 20, 20, 1040, 580, 42);
  ctx.clip();

  ctx.fillStyle = '#229FE5';
  ctx.fillRect(20, 20, 11, 580);
  ctx.restore();

  const avatarURL = user.displayAvatarURL({
    extension: 'png',
    size: 256
  });

  const avatar = await loadImage(avatarURL);

  // รูปโปรไฟล์
  ctx.save();
  ctx.beginPath();
  ctx.arc(125, 105, 35, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(avatar, 90, 70, 70, 70);
  ctx.restore();

  // ชื่อ Discord อัตโนมัติ
  ctx.fillStyle = '#252525';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    user.globalName || user.username,
    180,
    115
  );

  // รูปใหญ่ด้านขวา
  ctx.save();
  roundedRect(ctx, 790, 80, 220, 220, 28);
  ctx.clip();
  ctx.drawImage(avatar, 790, 80, 220, 220);
  ctx.restore();

  // ข้อมูล 3 รายการเท่านั้น
  drawField(ctx, 'ชื่อเล่น:', data.nickname, 180);
  drawField(ctx, 'อายุ:', data.age, 290);
  drawField(ctx, 'ไอดีเกม:', data.gameId, 400);

  // ID และวันที่สร้าง
  const date = new Intl.DateTimeFormat('th-TH', {
    timeZone: 'Asia/Bangkok',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date());

  ctx.fillStyle = '#292929';
  ctx.font = '25px sans-serif';

  ctx.fillText(
    `ID: ${user.id} | ${date}`,
    90,
    555
  );

  return canvas.toBuffer('image/png');
}

client.on(Events.InteractionCreate, async interaction => {

  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === 'profile-panel'
  ) {
    const button = new ButtonBuilder()
      .setCustomId('profile_create')
      .setLabel('สร้างการ์ดโปรไฟล์')
      .setEmoji('🌷')
      .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder()
      .addComponents(button);

    return interaction.reply({
      content: '🌸 กดปุ่มเพื่อสร้างการ์ดโปรไฟล์ของคุณ',
      components: [row]
    });
  }

  if (
    interaction.isButton() &&
    interaction.customId === 'profile_create'
  ) {
    const modal = new ModalBuilder()
      .setCustomId('profile_modal')
      .setTitle('🌷 สร้างการ์ดโปรไฟล์');

    const nickname = new TextInputBuilder()
      .setCustomId('nickname')
      .setLabel('ชื่อเล่น')
      .setStyle(TextInputStyle.Short)
      .setMaxLength(40)
      .setRequired(true);

    const age = new TextInputBuilder()
      .setCustomId('age')
      .setLabel('อายุ')
      .setStyle(TextInputStyle.Short)
      .setMaxLength(3)
      .setRequired(true);

    const gameId = new TextInputBuilder()
      .setCustomId('gameId')
      .setLabel('ไอดีเกม')
      .setStyle(TextInputStyle.Short)
      .setMaxLength(40)
      .setRequired(true);

    modal.addComponents(
      new ActionRowBuilder().addComponents(nickname),
      new ActionRowBuilder().addComponents(age),
      new ActionRowBuilder().addComponents(gameId)
    );

    return interaction.showModal(modal);
  }

  if (
    interaction.isModalSubmit() &&
    interaction.customId === 'profile_modal'
  ) {
    await interaction.deferReply();

    try {
      const data = {
        nickname: interaction.fields.getTextInputValue('nickname'),
        age: interaction.fields.getTextInputValue('age'),
        gameId: interaction.fields.getTextInputValue('gameId')
      };

      if (!/^\d{1,3}$/.test(data.age)) {
        return interaction.editReply(
          'กรุณากรอกอายุเป็นตัวเลขเท่านั้น'
        );
      }

      const image = await createProfileCard(
        interaction.user,
        data
      );

      const attachment = new AttachmentBuilder(image, {
        name: 'pastel-profile.png'
      });

      await interaction.editReply({
        content: '🌷 การ์ดโปรไฟล์ของคุณสร้างเรียบร้อยแล้ว!',
        files: [attachment]
      });

    } catch (error) {
      console.error(error);

      await interaction.editReply(
        'เกิดข้อผิดพลาดในการสร้างการ์ด กรุณาลองใหม่'
      );
    }
  }
});

client.login(TOKEN);
