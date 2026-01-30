import { Context } from 'telegraf';
import { Markup } from 'telegraf';
import { CompanyData } from '../../infra/dataLoader';

export function administracaoHandler(data: CompanyData) {
  return (ctx: Context) => {
    const keyboard = Markup.inlineKeyboard([
      [Markup.button.url('🌐 Ver no Site', 'https://corretoramontealegre.com.br/administracao-bens.asp')],
      [Markup.button.callback('🏷️ Anuncie seu Imóvel', 'anuncie')],
      [Markup.button.callback('📞 Contato', 'contato')],
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    return ctx.reply(
      `⚙️ *Administração de Bens*\n\n` +
      `📝 *Sobre o serviço:*\n` +
      `${data.textos_institucionais.administracao_bens}\n\n` +
      `*O que oferecemos:*\n` +
      `🔍 Avaliação de imóveis\n` +
      `🔧 Vistoria técnica\n` +
      `🏗️ Restauração e reformas\n` +
      `📊 Gestão completa do patrimônio\n` +
      `💰 Otimização de rendimentos\n` +
      `📋 Relatórios detalhados\n\n` +
      `*Vantagens:*\n` +
      `✅ Equipe especializada\n` +
      `✅ Mais de 30 anos de experiência\n` +
      `✅ Transparência total\n` +
      `✅ Atendimento personalizado\n` +
      `✅ Tecnologia avançada\n\n` +
      `*Nossa equipe está pronta para administrar seu patrimônio!*`,
      {
        parse_mode: 'Markdown',
        ...keyboard
      }
    );
  };
}
