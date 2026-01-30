import { Context } from 'telegraf';
import { Markup } from 'telegraf';
import { CompanyData } from '../../infra/dataLoader';

export function quemSomosHandler(data: CompanyData) {
  return (ctx: Context) => {
    const keyboard = Markup.inlineKeyboard([
      [Markup.button.url('🌐 Ver no Site', 'https://corretoramontealegre.com.br/quem-somos.asp')],
      [Markup.button.callback('📞 Contato', 'contato')],
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    return ctx.reply(
      `ℹ️ *Quem Somos*\n\n` +
      `🏢 *${data.company.name}*\n\n` +
      `📅 *Fundada em:* ${data.company.founded}\n\n` +
      `📝 *Sobre nós:*\n` +
      `${data.textos_institucionais.quem_somos}\n\n` +
      `🎯 *Nossa Missão:*\n"${data.company.mission}"\n\n` +
      `*Nossos Serviços:*\n` +
      data.services.map(service => `• ${service.name}`).join('\n') + `\n\n` +
      `*Diferenciais:*\n` +
      `✅ Mais de 30 anos de experiência\n` +
      `✅ Equipe especializada\n` +
      `✅ Atendimento personalizado\n` +
      `✅ Tecnologia de ponta\n` +
      `✅ Transparência total`,
      {
        parse_mode: 'Markdown',
        ...keyboard
      }
    );
  };
}
