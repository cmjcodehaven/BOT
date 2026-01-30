import { Telegraf, Markup } from 'telegraf';
import { CompanyData } from '../infra/dataLoader';
import { logger } from '../infra/logger';
import { botConfig } from '../infra/config';
import { WitService } from '../services/witService';
import { startHandler } from './handlers/start';
import { contatoHandler } from './handlers/contato';
import { comprarHandler } from './handlers/comprar';
import { alugarHandler } from './handlers/alugar';
import { quemSomosHandler } from './handlers/quemSomos';
import { administracaoHandler } from './handlers/administracao';
import { anuncieHandler } from './handlers/anuncie';
import { buscarCodigoHandler } from './handlers/buscarCodigo';
import { linksHandler } from './handlers/links';
import { bairrosHandler, imoveisBairroHandler } from './handlers/bairros';
import { tiposImoveisHandler, casasHandler, apartamentosHandler } from './handlers/tiposImoveis';

export async function setupBot(bot: Telegraf, data: CompanyData) {
  // Inicializar serviço de IA
  const witService = new WitService(botConfig.witToken);

  // Middleware para log de mensagens
  bot.use((ctx, next) => {
    logger.info(`Mensagem recebida de ${ctx.from?.first_name} (${ctx.from?.id}): ${ctx.message ? 'text' : 'outro tipo'}`);
    return next();
  });

  // Comando /start
  bot.start(startHandler(data));

  // Comando /help
  bot.help((ctx) => {
    return ctx.reply(
      '🤖 *Bot da Corretora Monte Alegre*\n\n' +
      'Comandos disponíveis:\n' +
      '/start - Menu principal\n' +
      '/contato - Informações de contato\n' +
      '/comprar - Ver imóveis à venda\n' +
      '/alugar - Ver imóveis para locação\n' +
      '/quemsomos - Sobre a empresa\n' +
      '/administracao - Administração de bens\n' +
      '/anuncie - Anuncie seu imóvel\n' +
      '/codigo - Buscar imóvel por código\n\n' +
      'Use os botões do menu para navegar facilmente!',
      { parse_mode: 'Markdown' }
    );
  });

  // Handlers de callback queries (botões)
  bot.action('start', startHandler(data));
  bot.action('contato', contatoHandler(data));
  bot.action('comprar', comprarHandler(data));
  bot.action('alugar', alugarHandler(data));
  bot.action('quem_somos', quemSomosHandler(data));
  bot.action('administracao', administracaoHandler(data));
  bot.action('lancamentos', linksHandler(data, 'lancamentos'));
  bot.action('documentos', linksHandler(data, 'documentos'));
  bot.action('indicadores', linksHandler(data, 'indicadores'));
  bot.action('noticias', linksHandler(data, 'noticias'));
  bot.action('anuncie', anuncieHandler(data));
  bot.action('buscar_codigo', buscarCodigoHandler(data));

  // Handlers de tipos de imóveis
  bot.action('tipos_venda', tiposImoveisHandler(data, 'venda'));
  bot.action('tipos_locacao', tiposImoveisHandler(data, 'locacao'));
  bot.action('casas_venda', casasHandler(data, 'venda'));
  bot.action('casas_locacao', casasHandler(data, 'locacao'));
  bot.action('apartamentos_venda', apartamentosHandler(data, 'venda'));
  bot.action('apartamentos_locacao', apartamentosHandler(data, 'locacao'));

  // Handlers de bairros
  bot.action('bairros_venda', bairrosHandler(data, 'venda'));
  bot.action('bairros_locacao', bairrosHandler(data, 'locacao'));
  
  // Handlers dinâmicos para bairros específicos
  bot.action(/^bairro_venda_(.+)$/, (ctx) => {
    const bairro = ctx.match[1].replace(/_/g, ' ').toUpperCase();
    return imoveisBairroHandler(data, bairro, 'venda')(ctx);
  });
  
  bot.action(/^bairro_locacao_(.+)$/, (ctx) => {
    const bairro = ctx.match[1].replace(/_/g, ' ').toUpperCase();
    return imoveisBairroHandler(data, bairro, 'locacao')(ctx);
  });

  // Comandos diretos
  bot.command('contato', contatoHandler(data));
  bot.command('comprar', comprarHandler(data));
  bot.command('alugar', alugarHandler(data));
  bot.command('quemsomos', quemSomosHandler(data));
  bot.command('administracao', administracaoHandler(data));
  bot.command('anuncie', anuncieHandler(data));
  bot.command('codigo', buscarCodigoHandler(data));

  // Handler para busca por código
  bot.hears(/^\/codigo\s+(\d+)$/, (ctx) => {
    const codigo = ctx.match[1];
    return ctx.reply(
      `🔍 *Imóvel encontrado!*\n\n` +
      `Código: ${codigo}\n` +
      `Para ver os detalhes completos, acesse:\n` +
      `https://corretoramontealegre.com.br/imoveis_detalhes.asp?idimovel=${codigo}`,
      { parse_mode: 'Markdown' }
    );
  });

  // Handler para mensagens não reconhecidas - usa IA para entender
  bot.on('text', async (ctx) => {
    // Se não for um comando, processa com IA
    if (!ctx.message || !('text' in ctx.message)) return;
    
    const text = ctx.message.text;
    
    // Se for uma mensagem simples como "oi", "olá", etc, mostra o menu
    if (text.toLowerCase().match(/^(oi|olá|ola|hello|hi|menu|inicio|começar)$/)) {
      return startHandler(data)(ctx);
    }
    
    try {
      // Processar mensagem com IA
      const result = await witService.processIntent(text, data);
      
      // Enviar resposta da IA
      await ctx.reply(result.response, { parse_mode: 'Markdown' });
      
      // Se a IA detectou busca de imóvel, mostrar opções
      if (result.action === 'show_properties') {
        const keyboard = Markup.inlineKeyboard([
          [
            Markup.button.callback('🏠 COMPRAR', 'comprar'),
            Markup.button.callback('🏘️ ALUGAR', 'alugar')
          ],
          [
            Markup.button.callback('🔍 BUSCAR POR CÓDIGO', 'buscar_codigo'),
            Markup.button.callback('📞 CONTATO', 'contato')
          ]
        ]);
        
        await ctx.reply('Escolha uma opção:', { ...keyboard });
      }
      
    } catch (error) {
      logger.error('Erro ao processar mensagem com IA:', error);
      // Fallback para o menu principal
      return startHandler(data)(ctx);
    }
  });

  // Middleware de tratamento de erros
  bot.catch((err, ctx) => {
    logger.error('Erro no bot:', err);
    ctx.reply('❌ Ocorreu um erro. Tente novamente mais tarde.');
  });

  logger.info('Bot configurado com sucesso');
}
