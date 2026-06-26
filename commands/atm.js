const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

// Simulando um banco de dados de almas (em produção, use um banco de dados real)
const almas = new Map();

// Função auxiliar para obter saldo
function obterSaldo(userId) {
  return almas.get(userId) || 0;
}

// Função auxiliar para definir saldo
function definirSaldo(userId, valor) {
  almas.set(userId, Math.max(0, valor));
}

// Slash Command
const slashCommand = {
  data: new SlashCommandBuilder()
    .setName('atm')
    .setDescription('Verifica seu saldo de almas ou de outro usuário')
    .addUserOption(option =>
      option
        .setName('usuário')
        .setDescription('Usuário para verificar o saldo (opcional)')
        .setRequired(false)
    ),
  
  async execute(interaction) {
    try {
      const usuarioAlvo = interaction.options.getUser('usuário') || interaction.user;
      const saldo = obterSaldo(usuarioAlvo.id);

      const embed = new EmbedBuilder()
        .setColor('#FFD700')
        .setTitle('💰 Caixa Eletrônico - Almas')
        .setDescription(`Saldo de **${usuarioAlvo.username}**`)
        .addFields(
          { name: 'Almas', value: `**${saldo}** 👻`, inline: false },
          { name: 'ID do Usuário', value: usuarioAlvo.id, inline: true }
        )
        .setThumbnail(usuarioAlvo.displayAvatarURL())
        .setFooter({ text: `Solicitado por ${interaction.user.username}` })
        .setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: false });
    } catch (error) {
      console.error('Erro no comando slash /atm:', error);
      await interaction.reply({ content: '❌ Erro ao executar o comando!', ephemeral: true });
    }
  }
};

// Prefix Command Handler
const prefixCommand = {
  name: 'atm',
  prefix: 'A.atm',
  aliases: ['atm', 'saldo', 'almas'],
  
  async execute(message, args) {
    try {
      let usuarioAlvo = message.author;

      // Se foi mencionado um usuário, buscar esse usuário
      if (message.mentions.has(message.guild.me)) {
        message.mentions.forEach(user => {
          if (user.id !== message.client.user.id) {
            usuarioAlvo = user;
          }
        });
      }

      // Se foi passado um ID como argumento
      if (args[0] && !isNaN(args[0])) {
        try {
          usuarioAlvo = await message.client.users.fetch(args[0]);
        } catch (err) {
          return message.reply('❌ Usuário não encontrado!');
        }
      }

      const saldo = obterSaldo(usuarioAlvo.id);

      const embed = new EmbedBuilder()
        .setColor('#FFD700')
        .setTitle('💰 Caixa Eletrônico - Almas')
        .setDescription(`Saldo de **${usuarioAlvo.username}**`)
        .addFields(
          { name: 'Almas', value: `**${saldo}** 👻`, inline: false },
          { name: 'ID do Usuário', value: usuarioAlvo.id, inline: true }
        )
        .setThumbnail(usuarioAlvo.displayAvatarURL())
        .setFooter({ text: `Solicitado por ${message.author.username}` })
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (error) {
      console.error('Erro no comando prefix A.atm:', error);
      await message.reply('❌ Erro ao executar o comando!');
    }
  }
};

// Função para adicionar/remover almas (pode ser usada por outros comandos)
function adicionarAlmas(userId, quantidade) {
  const saldoAtual = obterSaldo(userId);
  definirSaldo(userId, saldoAtual + quantidade);
}

function removerAlmas(userId, quantidade) {
  const saldoAtual = obterSaldo(userId);
  if (saldoAtual >= quantidade) {
    definirSaldo(userId, saldoAtual - quantidade);
    return true;
  }
  return false;
}

module.exports = {
  slashCommand,
  prefixCommand,
  almas,
  obterSaldo,
  definirSaldo,
  adicionarAlmas,
  removerAlmas
};