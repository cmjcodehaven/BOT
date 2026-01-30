import { Context } from 'telegraf';
import { Markup } from 'telegraf';
import { CompanyData } from '../../infra/dataLoader';

export function comprarHandler(data: CompanyData) {
  return (ctx: Context) => {
    const imoveisVenda = data.imoveis_venda || [];
    
    let message = `🏠 *Imóveis à Venda*\n\n`;
    
    if (imoveisVenda.length > 0) {
      message += `*Imóveis em destaque:*\n\n`;
      
      imoveisVenda.slice(0, 3).forEach(imovel => {
        message += `🏠 *${imovel.bairro}*\n`;
        message += `💰 ${imovel.preco}\n`;
        message += `🔢 Código: ${imovel.codigo}\n\n`;
      });
    }

    message += `*Filtros disponíveis:*\n`;
    message += `🏙️ *Cidades:* ${data.filters.cidades.join(', ')}\n\n`;
    message += `🏘️ *Tipos:* ${data.filters.tipos.join(', ')}\n\n`;
    message += `📍 *Bairros:* ${data.filters.bairros.length} opções disponíveis\n\n`;
    message += `Escolha um bairro para ver imóveis específicos ou acesse nosso site!`;

    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback('🏠 ESCOLHER TIPO', 'tipos_venda')],
      [Markup.button.callback('📍 ESCOLHER BAIRRO', 'bairros_venda')],
      [Markup.button.url('🌐 VER NO SITE', 'https://corretoramontealegre.com.br/venda.asp')],
      [Markup.button.callback('🔍 BUSCAR POR CÓDIGO', 'buscar_codigo')],
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    return ctx.reply(message, {
      parse_mode: 'Markdown',
      ...keyboard
    });
  };
}
