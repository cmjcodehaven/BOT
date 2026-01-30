import { Context } from 'telegraf';
import { Markup } from 'telegraf';
import { CompanyData } from '../../infra/dataLoader';

export function alugarHandler(data: CompanyData) {
  return (ctx: Context) => {
    const imoveisLocacao = data.imoveis_locacao || [];
    
    let message = `🏘️ *Imóveis para Locação*\n\n`;
    
    if (imoveisLocacao.length > 0) {
      message += `*Imóveis em destaque:*\n\n`;
      
      imoveisLocacao.slice(0, 3).forEach(imovel => {
        message += `🏠 *${imovel.bairro}*\n`;
        message += `💰 ${imovel.preco}/mês\n`;
        message += `🔢 Código: ${imovel.codigo}\n\n`;
      });
    }

    message += `*Filtros disponíveis:*\n`;
    message += `🏙️ *Cidades:* ${data.filters.cidades.join(', ')}\n\n`;
    message += `🏘️ *Tipos:* ${data.filters.tipos.join(', ')}\n\n`;
    message += `📍 *Bairros:* ${data.filters.bairros.length} opções disponíveis\n\n`;
    message += `Escolha um bairro para ver imóveis específicos ou acesse nosso site!`;

    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback('🏠 ESCOLHER TIPO', 'tipos_locacao')],
      [Markup.button.callback('📍 ESCOLHER BAIRRO', 'bairros_locacao')],
      [Markup.button.url('🌐 VER NO SITE', 'https://corretoramontealegre.com.br/locacao.asp')],
      [Markup.button.callback('🔍 BUSCAR POR CÓDIGO', 'buscar_codigo')],
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    return ctx.reply(message, {
      parse_mode: 'Markdown',
      ...keyboard
    });
  };
}
