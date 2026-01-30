import { Context } from 'telegraf';
import { Markup } from 'telegraf';
import { CompanyData } from '../../infra/dataLoader';

export function bairrosHandler(data: CompanyData, tipo: 'venda' | 'locacao') {
  return (ctx: Context) => {
    const bairros = data.filters.bairros;
    const tipoTexto = tipo === 'venda' ? 'Venda' : 'Locação';
    
    // Dividir bairros em grupos de 2 para os botões
    const bairrosChunks = [];
    for (let i = 0; i < bairros.length; i += 2) {
      bairrosChunks.push(bairros.slice(i, i + 2));
    }
    
    const keyboard = Markup.inlineKeyboard([
      ...bairrosChunks.map(chunk => 
        chunk.map(bairro => 
          Markup.button.callback(
            `📍 ${bairro}`, 
            `bairro_${tipo}_${bairro.replace(/\s+/g, '_').toLowerCase()}`
          )
        )
      ),
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    return ctx.reply(
      `🏘️ *Imóveis para ${tipoTexto}*\n\n` +
      `📍 *Escolha um bairro:*\n\n` +
      `Encontre imóveis disponíveis em cada região de Alfenas e região.`,
      {
        parse_mode: 'Markdown',
        ...keyboard
      }
    );
  };
}

export function imoveisBairroHandler(data: CompanyData, bairro: string, tipo: 'venda' | 'locacao') {
  return (ctx: Context) => {
    const imoveis = tipo === 'venda' ? (data.imoveis_venda || []) : (data.imoveis_locacao || []);
    const imoveisBairro = imoveis.filter(imovel => 
      imovel.bairro.toUpperCase() === bairro.toUpperCase()
    );
    
    const tipoTexto = tipo === 'venda' ? 'Venda' : 'Locação';
    
    if (imoveisBairro.length === 0) {
      const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🔙 VOLTAR AOS BAIRROS', `bairros_${tipo}`)],
        [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
      ]);

      return ctx.reply(
        `🏘️ *${bairro} - ${tipoTexto}*\n\n` +
        `❌ Nenhum imóvel encontrado neste bairro no momento.\n\n` +
        `Entre em contato conosco para mais informações sobre imóveis em ${bairro}.`,
        {
          parse_mode: 'Markdown',
          ...keyboard
        }
      );
    }

    const keyboard = Markup.inlineKeyboard([
      ...imoveisBairro.map(imovel => [
        Markup.button.url(
          `🏠 ${imovel.bairro} - ${imovel.preco}`,
          imovel.link
        )
      ]),
      [Markup.button.callback('🔙 VOLTAR AOS BAIRROS', `bairros_${tipo}`)],
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    let message = `🏘️ *${bairro} - ${tipoTexto}*\n\n`;
    message += `📋 *Imóveis encontrados:* ${imoveisBairro.length}\n\n`;
    
    imoveisBairro.forEach(imovel => {
      message += `🏠 *${imovel.bairro}*\n`;
      message += `💰 ${imovel.preco}\n`;
      message += `🔢 Código: ${imovel.codigo}\n\n`;
    });

    return ctx.reply(message, {
      parse_mode: 'Markdown',
      ...keyboard
    });
  };
}
