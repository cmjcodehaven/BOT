import { Context } from 'telegraf';
import { Markup } from 'telegraf';
import { CompanyData } from '../../infra/dataLoader';

export function buscarCodigoHandler(data: CompanyData) {
  return (ctx: Context) => {
    const keyboard = Markup.inlineKeyboard([
      [Markup.button.url('🌐 Buscar no Site', 'https://corretoramontealegre.com.br/venda.asp')],
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    return ctx.reply(
      `🔎 *Buscar Imóvel por Código*\n\n` +
      `*Como usar:*\n` +
      `Digite: /codigo [número]\n` +
      `Exemplo: /codigo 1234\n\n` +
      `*Imóveis em destaque:*\n\n` +
      [...(data.imoveis_venda || []), ...(data.imoveis_locacao || [])].slice(0, 5).map(imovel => 
        `🏠 *${imovel.bairro}* - Código: ${imovel.codigo}\n💰 ${imovel.preco}\n`
      ).join('\n') +
      `\n*Dica:* Você também pode usar o site para uma busca mais detalhada com filtros por preço, localização e tipo de imóvel.`,
      {
        parse_mode: 'Markdown',
        ...keyboard
      }
    );
  };
}
