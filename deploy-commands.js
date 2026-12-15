
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('profile')
    .setDescription('สร้างการ์ดโปรไฟล์สมาชิก')
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

rest.put(
  Routes.applicationGuildCommands(
    process.env.CLIENT_ID,
    process.env.GUILD_ID
  ),
  { body: commands }
)
.then(() => console.log('ลงทะเบียนคำสั่งสำเร็จ'))
.catch(console.error);
