import { Context, MiddlewareFn } from 'telegraf';
import { NUMERIC_FALLBACK } from './keyboards';
import { LoggerService } from '../services/loggerService';

// Rate limiting por usuário
const userInteractions = new Map<number, { count: number; resetTime: number }>();

export const rateLimitMiddleware: MiddlewareFn<Context> = (ctx, next) => {
  const userId = ctx.from?.id;
  if (!userId) return next();

  const now = Date.now();
  const userData = userInteractions.get(userId);

  if (!userData || now > userData.resetTime) {
    // Reset ou primeira interação
    userInteractions.set(userId, { count: 1, resetTime: now + 10000 }); // 10 segundos
    return next();
  }

  if (userData.count >= 5) {
    // Rate limit excedido
    ctx.reply('⏰ Muitas interações! Aguarde alguns segundos antes de continuar.');
    return;
  }

  userData.count++;
  return next();
};

// Normalização de texto para fallback numérico
export const normalizeNumericInput = (text: string): string | null => {
  // Remove espaços e converte para minúsculo
  const normalized = text.trim().toLowerCase();
  
  // Regex para capturar números: "1", "1)", "1 -", "opção 1", "digite 1", etc.
  const match = normalized.match(/(?:opção|opcao|digite|escolha|selecione)?\s*(\d+)\s*(?:\)|-|\.)?/);
  
  if (match) {
    const number = match[1];
    if (NUMERIC_FALLBACK[number as keyof typeof NUMERIC_FALLBACK]) {
      return number;
    }
  }
  
  return null;
};

// Middleware para fallback numérico
export const numericFallbackMiddleware: MiddlewareFn<Context> = (ctx, next) => {
  if (!ctx.message || !('text' in ctx.message)) {
    return next();
  }

  const text = ctx.message.text;
  const normalizedNumber = normalizeNumericInput(text);

  if (normalizedNumber && NUMERIC_FALLBACK[normalizedNumber as keyof typeof NUMERIC_FALLBACK]) {
    // Simula callback query com o número normalizado
    const callbackData = NUMERIC_FALLBACK[normalizedNumber as keyof typeof NUMERIC_FALLBACK];
    
    // Chama o handler de callback query diretamente
    const handlers = (ctx as any).handlers;
    if (handlers) {
      // Processa a ação diretamente usando any para evitar problemas de tipo
      const action = callbackData as any;
      if (action === 'MENU_HOME') {
        return handlers.handleMainMenu(ctx);
      } else if (action === 'MENU_COMPRAR') {
        return handlers.handleComprar(ctx);
      } else if (action === 'MENU_ALUGAR') {
        return handlers.handleAlugar(ctx);
      } else if (action === 'MENU_LANCAMENTOS') {
        return handlers.handleLancamentos(ctx);
      } else if (action === 'MENU_DOCUMENTOS') {
        return handlers.handleDocumentos(ctx);
      } else if (action === 'MENU_CONTATO') {
        return handlers.handleContato(ctx);
      } else if (action === 'MENU_QUEM_SOMOS') {
        return handlers.handleQuemSomos(ctx);
      } else if (action === 'MENU_ADM_BENS') {
        return handlers.handleAdmBens(ctx);
      } else if (action === 'MENU_ANUNCIE') {
        return handlers.handleAnuncie(ctx);
      } else if (action === 'MENU_BUSCA_CODIGO') {
        return handlers.handleBuscaCodigo(ctx);
      }
    }
  }

  return next();
};

// Middleware de log (sem PII)
export const logMiddleware: MiddlewareFn<Context> = (ctx, next) => {
  const userId = ctx.from?.id;
  const messageType = ctx.message ? 'text' : 'callback';
  const callbackData = (ctx.callbackQuery as any)?.data;
  const logger = LoggerService.getInstance();
  
  // Log da interação
  logger.info(
    `User interaction: ${messageType}`,
    { 
      messageType, 
      callbackData,
      hasMessage: !!ctx.message,
      hasCallbackQuery: !!ctx.callbackQuery
    },
    userId,
    callbackData || 'text_message'
  );
  
  return next();
};

// Middleware de idempotência (ignorar callbacks repetidos)
const lastCallbacks = new Map<number, { data: string; timestamp: number }>();

export const idempotencyMiddleware: MiddlewareFn<Context> = (ctx, next) => {
  if (!ctx.callbackQuery) return next();

  const userId = ctx.from?.id;
  const callbackData = (ctx.callbackQuery as any)?.data;
  const now = Date.now();

  if (userId && callbackData) {
    const lastCallback = lastCallbacks.get(userId);
    
    if (lastCallback && 
        lastCallback.data === callbackData && 
        (now - lastCallback.timestamp) < 2000) {
      // Callback repetido em menos de 2 segundos - ignorar
      return;
    }

    lastCallbacks.set(userId, { data: callbackData, timestamp: now });
  }

  return next();
};
