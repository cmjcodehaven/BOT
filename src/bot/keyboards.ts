import { Markup } from 'telegraf';

// Callback data constants
export const CALLBACK_DATA = {
  MENU_HOME: 'MENU_HOME',
  MENU_COMPRAR: 'MENU_COMPRAR',
  MENU_ALUGAR: 'MENU_ALUGAR',
  MENU_LANCAMENTOS: 'MENU_LANCAMENTOS',
  MENU_DOCUMENTOS: 'MENU_DOCUMENTOS',
  MENU_CONTATO: 'MENU_CONTATO',
  MENU_QUEM_SOMOS: 'MENU_QUEM_SOMOS',
  MENU_ADM_BENS: 'MENU_ADM_BENS',
  MENU_ANUNCIE: 'MENU_ANUNCIE',
  MENU_BUSCA_CODIGO: 'MENU_BUSCA_CODIGO',
  // Novas funcionalidades
  AGENDAR_VISITA: 'AGENDAR_VISITA',
  FAVORITAR: 'FAVORITAR',
  SIMULACAO_FINANCIAMENTO: 'SIMULACAO_FINANCIAMENTO',
  NOTIFICACOES: 'NOTIFICACOES',
} as const;

// Mapeamento de números para callbacks
export const NUMERIC_FALLBACK = {
  '1': CALLBACK_DATA.MENU_COMPRAR,
  '2': CALLBACK_DATA.MENU_ALUGAR,
  '3': CALLBACK_DATA.MENU_LANCAMENTOS,
  '4': CALLBACK_DATA.MENU_DOCUMENTOS,
  '5': CALLBACK_DATA.MENU_CONTATO,
  '6': CALLBACK_DATA.MENU_QUEM_SOMOS,
  '7': CALLBACK_DATA.MENU_ADM_BENS,
  '8': CALLBACK_DATA.MENU_ANUNCIE,
  '9': CALLBACK_DATA.MENU_BUSCA_CODIGO,
} as const;

// Keyboard inicial - apenas botão de canais
export const initialKeyboard = () => {
  return Markup.inlineKeyboard([
    [Markup.button.callback('📋 Canais de Atendimento', CALLBACK_DATA.MENU_HOME)]
  ]);
};

// Menu principal
export const mainMenuKeyboard = () => {
  return Markup.inlineKeyboard([
    [Markup.button.callback('1) 🏠 Comprar', CALLBACK_DATA.MENU_COMPRAR)],
    [Markup.button.callback('2) 🏘️ Alugar', CALLBACK_DATA.MENU_ALUGAR)],
    [Markup.button.callback('3) 🏗️ Lançamentos', CALLBACK_DATA.MENU_LANCAMENTOS)],
    [Markup.button.callback('4) 📑 Documentos', CALLBACK_DATA.MENU_DOCUMENTOS)],
    [Markup.button.callback('5) 📞 Contato', CALLBACK_DATA.MENU_CONTATO)],
    [Markup.button.callback('6) ℹ️ Quem Somos', CALLBACK_DATA.MENU_QUEM_SOMOS)],
    [Markup.button.callback('7) 🛠️ Administração de Bens', CALLBACK_DATA.MENU_ADM_BENS)],
    [Markup.button.callback('8) 📝 Anuncie seu Imóvel', CALLBACK_DATA.MENU_ANUNCIE)],
    [Markup.button.callback('9) 🔎 Buscar por Código', CALLBACK_DATA.MENU_BUSCA_CODIGO)],
  ]);
};

// Keyboard com botão de voltar
export const backToMenuKeyboard = () => {
  return Markup.inlineKeyboard([
    [Markup.button.callback('⬅️ Voltar ao Menu', CALLBACK_DATA.MENU_HOME)]
  ]);
};

// Keyboard para filtros de imóveis
export const propertyFiltersKeyboard = (type: 'comprar' | 'alugar') => {
  const buttons = [
    [Markup.button.callback('🏙️ Filtrar por Cidade', `FILTER_CITY_${type.toUpperCase()}`)],
    [Markup.button.callback('🏠 Filtrar por Tipo', `FILTER_TYPE_${type.toUpperCase()}`)],
    [Markup.button.callback('📍 Filtrar por Bairro', `FILTER_NEIGHBORHOOD_${type.toUpperCase()}`)],
    [Markup.button.callback('💰 Filtrar por Preço', `FILTER_PRICE_${type.toUpperCase()}`)],
    [Markup.button.callback('⬅️ Voltar ao Menu', CALLBACK_DATA.MENU_HOME)]
  ];
  
  return Markup.inlineKeyboard(buttons);
};

// Keyboard para lembretes
export const reminderKeyboard = () => {
  return Markup.inlineKeyboard([
    [Markup.button.callback('📋 Canais de Atendimento', CALLBACK_DATA.MENU_HOME)]
  ]);
};

