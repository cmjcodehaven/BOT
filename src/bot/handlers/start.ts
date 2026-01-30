import { Context } from 'telegraf';
import { Markup } from 'telegraf';
import { CompanyData } from '../../infra/dataLoader';

export function startHandler(data: CompanyData) {
  return (ctx: Context) => {
    const keyboard = Markup.inlineKeyboard([
      [
        Markup.button.callback('🏠 COMPRAR', 'comprar'),
        Markup.button.callback('🏘️ ALUGAR', 'alugar')
      ],
      [
        Markup.button.callback('🏗️ LANÇAMENTOS', 'lancamentos'),
        Markup.button.callback('ℹ️ QUEM SOMOS', 'quem_somos')
      ],
      [
        Markup.button.callback('⚙️ ADMINISTRAÇÃO', 'administracao'),
        Markup.button.callback('📞 CONTATO', 'contato')
      ],
      [
        Markup.button.callback('🧾 DOCUMENTOS', 'documentos'),
        Markup.button.callback('🧠 INDICADORES', 'indicadores')
      ],
      [
        Markup.button.callback('📰 NOTÍCIAS', 'noticias'),
        Markup.button.callback('🏷️ ANUNCIE SEU IMÓVEL', 'anuncie')
      ],
      [
        Markup.button.callback('🔎 BUSCAR POR CÓDIGO', 'buscar_codigo')
      ]
    ]);

    return ctx.reply(
      `🏢 *${data.company.name}*\n\n` +
      `👋 *Bem-vindo ao nosso atendimento!*\n\n` +
      `📅 Fundada em ${data.company.founded}\n` +
      `🏆 Uma das maiores imobiliárias do Sul de Minas\n\n` +
      `🎯 *Nossa missão:*\n"${data.company.mission}"\n\n` +
      `✨ *Escolha uma opção abaixo:*`,
      {
        parse_mode: 'Markdown',
        ...keyboard
      }
    );
  };
}
