import { Context } from 'telegraf';
import { Markup } from 'telegraf';
import { CompanyData } from '../../infra/dataLoader';

export function casasHandler(data: CompanyData, tipoOperacao: 'venda' | 'locacao') {
  return (ctx: Context) => {
    const imoveis = tipoOperacao === 'venda' ? (data.imoveis_venda || []) : (data.imoveis_locacao || []);
    const casas = imoveis.filter(imovel => imovel.tipo === 'CASA');
    
    const tipoTexto = tipoOperacao === 'venda' ? 'Venda' : 'Locação';
    
    if (casas.length === 0) {
      const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🔙 VOLTAR AOS TIPOS', `tipos_${tipoOperacao}`)],
        [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
      ]);

      return ctx.reply(
        `🏠 *Casas para ${tipoTexto}*\n\n` +
        `❌ Nenhuma casa encontrada no momento.\n\n` +
        `Entre em contato conosco para mais informações sobre casas para ${tipoTexto.toLowerCase()}.`,
        {
          parse_mode: 'Markdown',
          ...keyboard
        }
      );
    }

    const keyboard = Markup.inlineKeyboard([
      ...casas.slice(0, 10).map(imovel => [
        Markup.button.url(
          `🏠 ${imovel.bairro} - ${imovel.preco}`,
          imovel.link
        )
      ]),
      [Markup.button.callback('🔙 VOLTAR AOS TIPOS', `tipos_${tipoOperacao}`)],
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    let message = `🏠 *Casas para ${tipoTexto}*\n\n`;
    message += `📋 *Casas encontradas:* ${casas.length}\n\n`;
    
    casas.slice(0, 10).forEach(imovel => {
      message += `🏠 *${imovel.bairro}*\n`;
      message += `💰 ${imovel.preco}\n`;
      message += `🔢 Código: ${imovel.codigo}\n\n`;
    });

    if (casas.length > 10) {
      message += `... e mais ${casas.length - 10} casas disponíveis!\n\n`;
    }

    return ctx.reply(message, {
      parse_mode: 'Markdown',
      ...keyboard
    });
  };
}

export function apartamentosHandler(data: CompanyData, tipoOperacao: 'venda' | 'locacao') {
  return (ctx: Context) => {
    const imoveis = tipoOperacao === 'venda' ? (data.imoveis_venda || []) : (data.imoveis_locacao || []);
    const apartamentos = imoveis.filter(imovel => imovel.tipo === 'APARTAMENTO');
    
    const tipoTexto = tipoOperacao === 'venda' ? 'Venda' : 'Locação';
    
    if (apartamentos.length === 0) {
      const keyboard = Markup.inlineKeyboard([
        [Markup.button.callback('🔙 VOLTAR AOS TIPOS', `tipos_${tipoOperacao}`)],
        [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
      ]);

      return ctx.reply(
        `🏢 *Apartamentos para ${tipoTexto}*\n\n` +
        `❌ Nenhum apartamento encontrado no momento.\n\n` +
        `Entre em contato conosco para mais informações sobre apartamentos para ${tipoTexto.toLowerCase()}.`,
        {
          parse_mode: 'Markdown',
          ...keyboard
        }
      );
    }

    const keyboard = Markup.inlineKeyboard([
      ...apartamentos.slice(0, 10).map(imovel => [
        Markup.button.url(
          `🏢 ${imovel.bairro} - ${imovel.preco}`,
          imovel.link
        )
      ]),
      [Markup.button.callback('🔙 VOLTAR AOS TIPOS', `tipos_${tipoOperacao}`)],
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    let message = `🏢 *Apartamentos para ${tipoTexto}*\n\n`;
    message += `📋 *Apartamentos encontrados:* ${apartamentos.length}\n\n`;
    
    apartamentos.slice(0, 10).forEach(imovel => {
      message += `🏢 *${imovel.bairro}*\n`;
      message += `💰 ${imovel.preco}\n`;
      message += `🔢 Código: ${imovel.codigo}\n\n`;
    });

    if (apartamentos.length > 10) {
      message += `... e mais ${apartamentos.length - 10} apartamentos disponíveis!\n\n`;
    }

    return ctx.reply(message, {
      parse_mode: 'Markdown',
      ...keyboard
    });
  };
}

export function tiposImoveisHandler(data: CompanyData, tipoOperacao: 'venda' | 'locacao') {
  return (ctx: Context) => {
    const tipoTexto = tipoOperacao === 'venda' ? 'Venda' : 'Locação';
    
    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback('🏠 CASAS', `casas_${tipoOperacao}`)],
      [Markup.button.callback('🏢 APARTAMENTOS', `apartamentos_${tipoOperacao}`)],
      [Markup.button.callback('📍 ESCOLHER BAIRRO', `bairros_${tipoOperacao}`)],
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    return ctx.reply(
      `🏘️ *Imóveis para ${tipoTexto}*\n\n` +
      `Escolha o tipo de imóvel que você procura:\n\n` +
      `🏠 *Casas* - Imóveis residenciais térreos\n` +
      `🏢 *Apartamentos* - Unidades em edifícios\n\n` +
      `Ou escolha por bairro para ver todos os tipos disponíveis.`,
      {
        parse_mode: 'Markdown',
        ...keyboard
      }
    );
  };
}
