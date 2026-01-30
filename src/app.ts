import { Telegraf } from 'telegraf';
import express, { Express } from 'express';
import { config } from './infra/env';
import { BotData } from './types';
import { BotHandlers } from './bot/handlers';
import { ReminderService } from './bot/reminderService';
import { 
  rateLimitMiddleware, 
  numericFallbackMiddleware, 
  logMiddleware, 
  idempotencyMiddleware 
} from './bot/middlewares';
import { CALLBACK_DATA } from './bot/keyboards';
import { verifyWebhook, receiveWebhook } from './channels/whatsapp/webhook';
import { loggerService } from './services/loggerService';
import * as fs from 'fs';
import * as path from 'path';

// Carregar dados do bot
function loadBotData(): BotData {
  const dataPath = path.join(__dirname, 'data', 'monte-alegre-bot-data.json');
  
  try {
    const data = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Erro ao carregar dados do bot:', error);
    process.exit(1);
  }
}

/**
 * Configura e inicia o servidor Express para WhatsApp
 */
function setupExpressServer(): Express {
  const app = express();

  // CRÍTICO: Middleware para parsing JSON ANTES das rotas
  // Sem isso, req.body vem vazio e o webhook não recebe nada
  app.use(express.json({ limit: '2mb' })); // Limite de 2MB para payloads grandes
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Health check
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'Monte Alegre Bot',
      channels: {
        telegram: !!config.token,
        whatsapp: !!(config.whatsapp.token && config.whatsapp.phoneNumberId),
      },
    });
  });

  // Webhook do WhatsApp
  app.get('/webhook', verifyWebhook);
  app.post('/webhook', receiveWebhook);

  return app;
}

async function main() {
  try {
    loggerService.info('🚀 Iniciando bot da Corretora Monte Alegre...');
    
    // Carregar dados
    const data = loadBotData();
    loggerService.info('✅ Dados carregados com sucesso');

    // Criar e iniciar servidor Express para WhatsApp
    const expressApp = setupExpressServer();
    const server = expressApp.listen(config.port, () => {
      loggerService.info(`✅ Servidor Express iniciado na porta ${config.port}`);
      loggerService.info(`   Health check: http://localhost:${config.port}/health`);
      loggerService.info(`   WhatsApp webhook: http://localhost:${config.port}/webhook`);
    });

    // Criar instância do bot do Telegram
    const bot = new Telegraf(config.token);
    loggerService.info(`✅ Bot Telegram criado com token: ${config.token.substring(0, 10)}...`);

    // Criar serviços
    const reminderService = new ReminderService(bot);
    const handlers = new BotHandlers(data, reminderService);

    // Aplicar middlewares
    bot.use(logMiddleware);
    bot.use(rateLimitMiddleware);
    bot.use((ctx, next) => {
      // Adicionar handlers ao contexto para o middleware numérico
      (ctx as any).handlers = handlers;
      return next();
    });
    bot.use(numericFallbackMiddleware);
    bot.use(idempotencyMiddleware);

    // Comando /start
    bot.start(handlers.handleStart.bind(handlers));

    // Handlers de callback queries
    bot.action(CALLBACK_DATA.MENU_HOME, handlers.handleMainMenu.bind(handlers));
    bot.action(CALLBACK_DATA.MENU_COMPRAR, handlers.handleComprar.bind(handlers));
    bot.action(CALLBACK_DATA.MENU_ALUGAR, handlers.handleAlugar.bind(handlers));
    bot.action(CALLBACK_DATA.MENU_LANCAMENTOS, handlers.handleLancamentos.bind(handlers));
    bot.action(CALLBACK_DATA.MENU_DOCUMENTOS, handlers.handleDocumentos.bind(handlers));
    bot.action(CALLBACK_DATA.MENU_CONTATO, handlers.handleContato.bind(handlers));
    bot.action(CALLBACK_DATA.MENU_QUEM_SOMOS, handlers.handleQuemSomos.bind(handlers));
    bot.action(CALLBACK_DATA.MENU_ADM_BENS, handlers.handleAdmBens.bind(handlers));
    bot.action(CALLBACK_DATA.MENU_ANUNCIE, handlers.handleAnuncie.bind(handlers));
    bot.action(CALLBACK_DATA.MENU_BUSCA_CODIGO, handlers.handleBuscaCodigo.bind(handlers));

    // Handlers para filtros de imóveis
    bot.action(/^FILTER_CITY_(COMPRAR|ALUGAR)$/, (ctx) => {
      const type = ctx.match[1].toLowerCase() as 'comprar' | 'alugar';
      return handlers.handleFilterCity(ctx, type);
    });

    bot.action(/^FILTER_TYPE_(COMPRAR|ALUGAR)$/, (ctx) => {
      const type = ctx.match[1].toLowerCase() as 'comprar' | 'alugar';
      return handlers.handleFilterType(ctx, type);
    });

    bot.action(/^FILTER_PRICE_(COMPRAR|ALUGAR)$/, (ctx) => {
      const type = ctx.match[1].toLowerCase() as 'comprar' | 'alugar';
      return handlers.handleFilterPrice(ctx, type);
    });

    bot.action(/^FILTER_NEIGHBORHOOD_(COMPRAR|ALUGAR)$/, (ctx) => {
      const type = ctx.match[1].toLowerCase() as 'comprar' | 'alugar';
      return handlers.handleFilterNeighborhood(ctx, type);
    });

    // Handlers para resultados de filtros
    bot.action(/^CITY_(COMPRAR|ALUGAR)_(.+)$/, (ctx) => {
      const type = ctx.match[1].toLowerCase() as 'comprar' | 'alugar';
      const value = ctx.match[2];
      return handlers.handleFilteredResults(ctx, 'CITY', value, type);
    });

    bot.action(/^TYPE_(COMPRAR|ALUGAR)_(.+)$/, (ctx) => {
      const type = ctx.match[1].toLowerCase() as 'comprar' | 'alugar';
      const value = ctx.match[2];
      return handlers.handleFilteredResults(ctx, 'TYPE', value, type);
    });

    bot.action(/^PRICE_(COMPRAR|ALUGAR)_(.+)$/, (ctx) => {
      const type = ctx.match[1].toLowerCase() as 'comprar' | 'alugar';
      const value = ctx.match[2];
      return handlers.handleFilteredResults(ctx, 'PRICE', value, type);
    });

    bot.action(/^NEIGHBORHOOD_(COMPRAR|ALUGAR)_(.+)$/, (ctx) => {
      const type = ctx.match[1].toLowerCase() as 'comprar' | 'alugar';
      const value = ctx.match[2];
      return handlers.handleFilteredResults(ctx, 'NEIGHBORHOOD', value, type);
    });

    // Handler para mensagens de texto
    bot.on('text', handlers.handleTextMessage.bind(handlers));

    // Middleware de tratamento de erros
    bot.catch((err, ctx) => {
      loggerService.error('Erro no bot Telegram', err);
      ctx.reply('❌ Ocorreu um erro. Tente novamente mais tarde.');
    });

    // Iniciar o bot do Telegram
    if (config.useWebhook) {
      // Webhook mode (para produção)
      const webhookUrl = `https://yourdomain.com/webhook/${config.token}`;
      await bot.telegram.setWebhook(webhookUrl);
      loggerService.info(`✅ Webhook Telegram configurado: ${webhookUrl}`);
    } else {
      // Polling mode (para desenvolvimento)
      await bot.launch();
      loggerService.info('✅ Bot Telegram iniciado em modo polling');
    }

    loggerService.info('🎉 Bot da Corretora Monte Alegre está funcionando!');
    loggerService.info(`   Telegram: ${config.token ? 'Ativo' : 'Desativado'}`);
    loggerService.info(`   WhatsApp: ${config.whatsapp.token ? 'Ativo' : 'Desativado'}`);

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      loggerService.info(`🛑 Recebido sinal ${signal}, parando serviços...`);
      
      // Parar bot do Telegram
      reminderService.limparTodos();
      bot.stop(signal);
      
      // Fechar servidor Express
      server.close(() => {
        loggerService.info('✅ Servidor Express fechado');
        process.exit(0);
      });

      // Timeout de segurança
      setTimeout(() => {
        loggerService.error('Timeout no shutdown, forçando saída');
        process.exit(1);
      }, 10000);
    };

    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));

  } catch (error) {
    loggerService.error('❌ Erro fatal ao iniciar bot', error);
    process.exit(1);
  }
}

main();