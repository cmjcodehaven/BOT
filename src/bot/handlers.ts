import { Context, Markup } from 'telegraf';
import { BotData, UserState } from '../types';
import { 
  initialKeyboard, 
  mainMenuKeyboard, 
  backToMenuKeyboard, 
  propertyFiltersKeyboard,
  CALLBACK_DATA 
} from './keyboards';
import { AnuncieService } from '../services/anuncie';
import { BuscaCodigoService } from '../services/buscaCodigo';
import { ReminderService } from './reminderService';
import { ErrorHandler } from '../services/errorHandler';
import { MetricsService } from '../services/metricsService';
import { WitService } from '../services/witService';

export class BotHandlers {
  private data: BotData;
  private anuncieService: AnuncieService;
  private buscaCodigoService: BuscaCodigoService;
  private reminderService: ReminderService;
  private userStates = new Map<number, UserState>();
  private metricsService: MetricsService;
  private witService: WitService;

  constructor(data: BotData, reminderService: ReminderService) {
    this.data = data;
    this.anuncieService = new AnuncieService(data);
    this.buscaCodigoService = new BuscaCodigoService(data);
    this.reminderService = reminderService;
    this.witService = new WitService('ZLW5DFC2F2P7XO2NYZSDCYNIPYVNRXVE');
    this.metricsService = new MetricsService();
  }

  // Handler para /start
  async handleStart(ctx: Context): Promise<void> {
    const startTime = Date.now();
    const chatId = ctx.chat?.id;
    const userId = ctx.from?.id;
    
    if (!chatId || !userId) return;

    try {
      const firstName = ctx.from?.first_name || 'Usuário';
      
      // Apresentação inicial como secretária humana
      await ctx.reply(
        `Oi ${firstName}! 😊\n\n` +
        `Sou a secretária virtual da *${this.data.company.name}*!\n` +
        `Estou aqui para te ajudar a encontrar o imóvel dos seus sonhos! 🏠✨\n\n` +
        `Posso te ajudar com:\n` +
        `• 🏠 Imóveis à venda\n` +
        `• 🏘️ Imóveis para locação\n` +
        `• 📞 Informações de contato\n` +
        `• 📝 Anúncio do seu imóvel\n` +
        `• 🔍 Busca por código\n\n` +
        `Me conta o que você precisa ou escolha uma opção abaixo:`,
        { parse_mode: 'Markdown', ...mainMenuKeyboard() }
      );

      // Criar lembrete
      this.reminderService.criarLembrete(chatId);
      
      // Registrar métricas
      const responseTime = Date.now() - startTime;
      this.metricsService.recordInteraction(userId, 'start', true);
      this.metricsService.recordResponseTime(responseTime);
    } catch (error) {
      const responseTime = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.metricsService.recordInteraction(userId!, 'start', false, errorMessage);
      this.metricsService.recordResponseTime(responseTime);
      throw error;
    }
  }

  // Handler para menu principal
  async handleMainMenu(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    await ctx.editMessageText(
      'Selecione o canal de Atendimento que você deseja:',
      { ...mainMenuKeyboard() }
    );

    // Atualizar atividade
    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para comprar
  async handleComprar(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    let message = '🏠 *IMÓVEIS À VENDA*\n\n';
    message += 'Aqui estão alguns exemplos de imóveis disponíveis:\n\n';

    this.data.imoveis_exemplo.forEach((imovel, index) => {
      message += `${index + 1}) *${imovel.titulo}*\n`;
      message += `💰 ${imovel.preco}\n`;
      message += `📋 ${imovel.detalhe}\n`;
      message += `🔗 [Ver detalhes](${imovel.href})\n\n`;
    });

    message += 'Use os filtros abaixo para encontrar o imóvel ideal:';

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...propertyFiltersKeyboard('comprar')
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para alugar
  async handleAlugar(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    let message = '🏘️ *IMÓVEIS PARA LOCAÇÃO*\n\n';
    message += 'Aqui estão alguns exemplos de imóveis disponíveis:\n\n';

    // Simular imóveis para locação (usando os mesmos dados como exemplo)
    this.data.imoveis_exemplo.forEach((imovel, index) => {
      const precoLocacao = imovel.preco.replace('R$ ', 'R$ ').replace(',00', ',00/mês');
      message += `${index + 1}) *${imovel.titulo}*\n`;
      message += `💰 ${precoLocacao}\n`;
      message += `📋 ${imovel.detalhe}\n`;
      message += `🔗 [Ver detalhes](${imovel.href})\n\n`;
    });

    message += 'Use os filtros abaixo para encontrar o imóvel ideal:';

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...propertyFiltersKeyboard('alugar')
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para lançamentos
  async handleLancamentos(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const message = '🏗️ *LANÇAMENTOS*\n\n' +
      'Confira nossos lançamentos exclusivos!\n\n' +
      '🔗 [Ver Lançamentos](https://corretoramontealegre.com.br/lancamentos.asp)';

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...backToMenuKeyboard()
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para documentos
  async handleDocumentos(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const message = '📑 *DOCUMENTOS NECESSÁRIOS*\n\n' +
      'Aqui você encontra todos os documentos necessários para suas transações imobiliárias.\n\n' +
      '🔗 [Ver Documentos](https://corretoramontealegre.com.br/documentacao.asp)';

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...backToMenuKeyboard()
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para contato
  async handleContato(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const message = `📞 *CONTATO*\n\n` +
      `📞 Telefone: ${this.data.contact.phone_display}\n` +
      `✉️ E-mail: ${this.data.contact.email_display}\n` +
      `📍 Endereço: ${this.data.address.street} – ${this.data.address.neighborhood} – ${this.data.address.city}/${this.data.address.state} – ${this.data.address.postcode}\n` +
      `🗺️ Como chegar: [Abrir no Google Maps](${this.data.address.google_maps_link})\n\n` +
      `🌐 *Redes Sociais:*\n` +
      `[Facebook](${this.data.social_links.facebook}) | [Instagram](${this.data.social_links.instagram}) | [YouTube](${this.data.social_links.youtube}) | [LinkedIn](${this.data.social_links.linkedin})`;

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...backToMenuKeyboard()
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para quem somos
  async handleQuemSomos(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const message = `ℹ️ *QUEM SOMOS*\n\n` +
      `A ${this.data.company.name} é uma das maiores e mais respeitadas imobiliárias do Sul de Minas.\n\n` +
      `🏆 *Nossa missão:* Realizar o seu sonho de adquirir um imóvel!\n\n` +
      `📅 Fundada em 1985, oferecemos serviços completos em:\n` +
      `• Venda de imóveis\n` +
      `• Locação de imóveis\n` +
      `• Lançamentos\n` +
      `• Administração de bens\n` +
      `• Consultoria imobiliária\n\n` +
      `🔗 [Saiba mais sobre nós](https://corretoramontealegre.com.br/quem-somos.asp)`;

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...backToMenuKeyboard()
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para administração de bens
  async handleAdmBens(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const message = `🛠️ *ADMINISTRAÇÃO DE BENS*\n\n` +
      `Há mais de 30 anos atuando no mercado imobiliário, oferecemos:\n\n` +
      `• Avaliação de imóveis\n` +
      `• Vistoria técnica\n` +
      `• Restauração de imóveis\n` +
      `• Administração completa de patrimônios\n\n` +
      `Nossa equipe especializada garante a melhor gestão do seu patrimônio.\n\n` +
      `🔗 [Saiba mais](https://corretoramontealegre.com.br/administracao-bens.asp)`;

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...backToMenuKeyboard()
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para anuncie seu imóvel
  async handleAnuncie(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    // Iniciar processo de coleta de dados
    this.userStates.set(chatId, {
      chatId,
      currentStep: 'anuncie_nome',
      anuncieData: {},
      lastActivity: Date.now()
    });

    const message = `📝 *ANUNCIE SEU IMÓVEL*\n\n` +
      `Vamos anunciar seu imóvel! Me envie:\n\n` +
      `1️⃣ Nome completo\n` +
      `2️⃣ Telefone (com DDD)\n` +
      `3️⃣ E-mail\n` +
      `4️⃣ Dados do imóvel (texto livre)\n\n` +
      `*Digite seu nome completo para começar:*`;

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...backToMenuKeyboard()
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para buscar por código
  async handleBuscaCodigo(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    // Iniciar processo de busca
    this.userStates.set(chatId, {
      chatId,
      currentStep: 'busca_codigo',
      lastActivity: Date.now()
    });

    const message = `🔎 *BUSCAR POR CÓDIGO*\n\n` +
      `Digite o código do imóvel (apenas números).\n` +
      `Exemplo: 1100`;

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...backToMenuKeyboard()
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para filtros de cidade
  async handleFilterCity(ctx: Context, type: 'comprar' | 'alugar'): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const cidades = this.data.filtros.cidades;
    const buttons = cidades.map(cidade => 
      [Markup.button.callback(`🏙️ ${cidade}`, `CITY_${type.toUpperCase()}_${cidade}`)]
    );
    buttons.push([Markup.button.callback('⬅️ Voltar ao Menu', CALLBACK_DATA.MENU_HOME)]);

    const message = `🏙️ *FILTRAR POR CIDADE - ${type.toUpperCase()}*\n\n` +
      `Escolha a cidade que você prefere:`;

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard(buttons)
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para filtros de tipo
  async handleFilterType(ctx: Context, type: 'comprar' | 'alugar'): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const tipos = this.data.filtros.tipos;
    const buttons = tipos.map(tipo => 
      [Markup.button.callback(`🏠 ${tipo}`, `TYPE_${type.toUpperCase()}_${tipo}`)]
    );
    buttons.push([Markup.button.callback('⬅️ Voltar ao Menu', CALLBACK_DATA.MENU_HOME)]);

    const message = `🏠 *FILTRAR POR TIPO - ${type.toUpperCase()}*\n\n` +
      `Que tipo de imóvel você prefere?`;

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard(buttons)
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para filtros de preço
  async handleFilterPrice(ctx: Context, type: 'comprar' | 'alugar'): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const faixas = type === 'comprar' ? this.data.filtros.faixas_preco_venda : this.data.filtros.faixas_preco_aluguel;
    const buttons = faixas.map(preco => 
      [Markup.button.callback(`💰 Até ${preco}`, `PRICE_${type.toUpperCase()}_${preco}`)]
    );
    buttons.push([Markup.button.callback('⬅️ Voltar ao Menu', CALLBACK_DATA.MENU_HOME)]);

    const message = `💰 *FILTRAR POR PREÇO - ${type.toUpperCase()}*\n\n` +
      `Qual sua faixa de preço?`;

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard(buttons)
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para filtros de bairro
  async handleFilterNeighborhood(ctx: Context, type: 'comprar' | 'alugar'): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const bairros = (this.data.filtros as any).bairros || [];
    const buttons = bairros.map((bairro: string) => 
      [Markup.button.callback(`🏘️ ${bairro}`, `NEIGHBORHOOD_${type.toUpperCase()}_${bairro}`)]
    );
    buttons.push([Markup.button.callback('⬅️ Voltar ao Menu', CALLBACK_DATA.MENU_HOME)]);

    const message = `🏘️ *FILTRAR POR BAIRRO - ${type.toUpperCase()}*\n\n` +
      `Escolha o bairro que você prefere:`;

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard(buttons)
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para mostrar resultados filtrados
  async handleFilteredResults(ctx: Context, filter: string, value: string, type: 'comprar' | 'alugar'): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    let message = `🔍 *RESULTADOS FILTRADOS*\n\n`;
    message += `Filtro: ${filter}\n`;
    message += `Valor: ${value}\n`;
    message += `Tipo: ${type.toUpperCase()}\n\n`;

    // Filtrar imóveis baseado no filtro
    let imoveisFiltrados = this.data.imoveis_exemplo;
    
    if (filter === 'CITY') {
      imoveisFiltrados = imoveisFiltrados.filter(imovel => 
        imovel.cidade?.toUpperCase().includes(value.toUpperCase()) ||
        imovel.titulo.toUpperCase().includes(value.toUpperCase())
      );
    } else if (filter === 'TYPE') {
      imoveisFiltrados = imoveisFiltrados.filter(imovel => 
        imovel.tipo?.toUpperCase().includes(value.toUpperCase()) ||
        imovel.titulo.toUpperCase().includes(value.toUpperCase())
      );
    } else if (filter === 'NEIGHBORHOOD') {
      imoveisFiltrados = imoveisFiltrados.filter(imovel => 
        imovel.bairro?.toUpperCase().includes(value.toUpperCase()) ||
        imovel.titulo.toUpperCase().includes(value.toUpperCase())
      );
    } else if (filter === 'PRICE') {
      // Filtrar por faixa de preço
      const precoLimite = parseFloat(value.replace('R$ ', '').replace('.', '').replace(',', '.'));
      imoveisFiltrados = imoveisFiltrados.filter(imovel => {
        const precoImovel = parseFloat(imovel.preco.replace('R$ ', '').replace('.', '').replace(',', '.'));
        return precoImovel <= precoLimite;
      });
    }

    if (imoveisFiltrados.length === 0) {
      message += `😔 Não encontramos imóveis com esse filtro.\n\n`;
      message += `Que tal tentar outro filtro ou ver todos os imóveis?`;
    } else {
      message += `Encontramos ${imoveisFiltrados.length} imóvel(is):\n\n`;
      
      imoveisFiltrados.forEach((imovel, index) => {
        const preco = type === 'alugar' ? 
          imovel.preco.replace('R$ ', 'R$ ').replace(',00', ',00/mês') : 
          imovel.preco;
        
        message += `${index + 1}) *${imovel.titulo}*\n`;
        message += `💰 ${preco}\n`;
        message += `📋 ${imovel.detalhe}\n`;
        message += `🔗 [Ver detalhes](${imovel.href})\n\n`;
      });
    }

    await ctx.editMessageText(message, {
      parse_mode: 'Markdown',
      ...backToMenuKeyboard()
    });

    this.reminderService.atualizarAtividade(chatId);
  }

  // Handler para processar mensagens de texto
  async handleTextMessage(ctx: Context): Promise<void> {
    const chatId = ctx.chat?.id;
    const text = ctx.message && 'text' in ctx.message ? ctx.message.text : '';
    
    if (!chatId || !text) return;

    const userState = this.userStates.get(chatId);
    
    if (userState?.currentStep === 'anuncie_nome') {
      await this.processarAnuncieNome(ctx, text);
    } else if (userState?.currentStep === 'anuncie_telefone') {
      await this.processarAnuncieTelefone(ctx, text);
    } else if (userState?.currentStep === 'anuncie_email') {
      await this.processarAnuncieEmail(ctx, text);
    } else if (userState?.currentStep === 'anuncie_obs') {
      await this.processarAnuncieObs(ctx, text);
    } else if (userState?.currentStep === 'busca_codigo') {
      await this.processarBuscaCodigo(ctx, text);
    } else {
      // Processar com IA para mensagens não reconhecidas
      try {
        const aiResult = await this.witService.processIntent(text, this.data, userState);
        
        if (aiResult.action === 'show_menu') {
          await ctx.reply(aiResult.response, { parse_mode: 'Markdown' });
          await ctx.reply('Escolha uma opção:', { ...mainMenuKeyboard() });
        } else if (aiResult.action === 'show_comprar') {
          await ctx.reply(aiResult.response, { parse_mode: 'Markdown' });
          // Mostrar imóveis para compra baseados no contexto
          const imoveisVenda = this.data.imoveis_exemplo.filter(imovel => imovel.preco);
          const imoveisCentro = imoveisVenda.filter(imovel => 
            imovel.bairro?.toLowerCase().includes('centro') || 
            imovel.cidade?.toLowerCase().includes('centro')
          );
          
          let message = '🏠 *IMÓVEIS À VENDA*\n\n';
          let imoveisParaMostrar = [];
          
          if (imoveisCentro.length > 0) {
            message += 'Encontrei imóveis no centro para você:\n\n';
            imoveisParaMostrar = imoveisCentro.slice(0, 3);
          } else {
            message += 'Aqui estão algumas opções à venda:\n\n';
            imoveisParaMostrar = imoveisVenda.slice(0, 3);
          }
          
          imoveisParaMostrar.forEach((imovel, index) => {
            message += `${index + 1}) *${imovel.titulo}*\n`;
            message += `💰 ${imovel.preco}\n`;
            message += `📋 ${imovel.detalhe}\n`;
            message += `🔗 [Ver detalhes](${imovel.href})\n\n`;
          });
          
          // Salvar contexto da conversa
          if (!userState) {
            this.userStates.set(chatId, {
              chatId,
              lastActivity: Date.now(),
              conversationContext: {}
            });
          }
          const currentUserState = this.userStates.get(chatId)!;
          if (!currentUserState.conversationContext) {
            currentUserState.conversationContext = {};
          }
          currentUserState.conversationContext.lastImoveisShown = imoveisParaMostrar;
          currentUserState.conversationContext.lastSearchType = 'comprar';
          
          await ctx.reply(message, { 
            parse_mode: 'Markdown',
            ...Markup.inlineKeyboard([
              [Markup.button.callback('🏠 VER TODOS OS IMÓVEIS', CALLBACK_DATA.MENU_COMPRAR)],
              [Markup.button.callback('🔍 BUSCAR POR CÓDIGO', CALLBACK_DATA.MENU_BUSCA_CODIGO)],
              [Markup.button.callback('📞 CONTATO', CALLBACK_DATA.MENU_CONTATO)]
            ])
          });
        } else if (aiResult.action === 'show_alugar') {
          await ctx.reply(aiResult.response, { parse_mode: 'Markdown' });
          // Mostrar imóveis para locação baseados no contexto
          const imoveisAluguel = this.data.imoveis_exemplo.filter(imovel => imovel.preco_aluguel);
          const imoveisCentro = imoveisAluguel.filter(imovel => 
            imovel.bairro?.toLowerCase().includes('centro') || 
            imovel.cidade?.toLowerCase().includes('centro')
          );
          
          let message = '🏘️ *IMÓVEIS PARA LOCAÇÃO*\n\n';
          let imoveisParaMostrar = [];
          
          if (imoveisCentro.length > 0) {
            message += 'Encontrei imóveis no centro para você:\n\n';
            imoveisParaMostrar = imoveisCentro.slice(0, 3);
          } else {
            message += 'Aqui estão algumas opções de locação:\n\n';
            imoveisParaMostrar = imoveisAluguel.slice(0, 3);
          }
          
          imoveisParaMostrar.forEach((imovel, index) => {
            message += `${index + 1}) *${imovel.titulo}*\n`;
            message += `💰 ${imovel.preco_aluguel}\n`;
            message += `📋 ${imovel.detalhe}\n`;
            message += `🔗 [Ver detalhes](${imovel.href})\n\n`;
          });
          
          // Salvar contexto da conversa
          if (!userState) {
            this.userStates.set(chatId, {
              chatId,
              lastActivity: Date.now(),
              conversationContext: {}
            });
          }
          const currentUserState = this.userStates.get(chatId)!;
          if (!currentUserState.conversationContext) {
            currentUserState.conversationContext = {};
          }
          currentUserState.conversationContext.lastImoveisShown = imoveisParaMostrar;
          currentUserState.conversationContext.lastSearchType = 'alugar';
          
          await ctx.reply(message, { 
            parse_mode: 'Markdown',
            ...Markup.inlineKeyboard([
              [Markup.button.callback('🏘️ VER TODOS OS IMÓVEIS', CALLBACK_DATA.MENU_ALUGAR)],
              [Markup.button.callback('🔍 BUSCAR POR CÓDIGO', CALLBACK_DATA.MENU_BUSCA_CODIGO)],
              [Markup.button.callback('📞 CONTATO', CALLBACK_DATA.MENU_CONTATO)]
            ])
          });
        } else if (aiResult.action === 'show_properties') {
          await ctx.reply(aiResult.response, { parse_mode: 'Markdown' });
          await ctx.reply('Que legal! Escolha uma opção para continuar:', {
            ...Markup.inlineKeyboard([
              [Markup.button.callback('🏠 COMPRAR', CALLBACK_DATA.MENU_COMPRAR)],
              [Markup.button.callback('🏘️ ALUGAR', CALLBACK_DATA.MENU_ALUGAR)],
              [Markup.button.callback('🔍 BUSCAR POR CÓDIGO', CALLBACK_DATA.MENU_BUSCA_CODIGO)],
              [Markup.button.callback('📞 CONTATO', CALLBACK_DATA.MENU_CONTATO)]
            ])
          });
        } else if (aiResult.action === 'show_property_selected') {
          await ctx.reply(aiResult.response, { parse_mode: 'Markdown' });
          await ctx.reply('Escolha uma opção:', {
            ...Markup.inlineKeyboard([
              [Markup.button.callback('🏠 VER MAIS IMÓVEIS', CALLBACK_DATA.MENU_COMPRAR)],
              [Markup.button.callback('🏘️ VER LOCAÇÕES', CALLBACK_DATA.MENU_ALUGAR)],
              [Markup.button.callback('🔍 BUSCAR POR CÓDIGO', CALLBACK_DATA.MENU_BUSCA_CODIGO)],
              [Markup.button.callback('📞 CONTATO', CALLBACK_DATA.MENU_CONTATO)]
            ])
          });
        }
      } catch (error) {
        console.error('Erro ao processar mensagem com IA:', error);
        // Resposta mais humana para erros
        await ctx.reply(
          'Oi! 😊 Não consegui entender exatamente o que você precisa, mas estou aqui para te ajudar!\n\n' +
          'Posso te ajudar com:\n' +
          '• 🏠 Imóveis à venda\n' +
          '• 🏘️ Imóveis para locação\n' +
          '• 📞 Informações de contato\n' +
          '• 📝 Anúncio do seu imóvel\n' +
          '• 🔍 Busca por código\n\n' +
          'Me conta o que você está procurando ou escolha uma opção:',
          { ...mainMenuKeyboard() }
        );
      }
    }

    this.reminderService.atualizarAtividade(chatId);
  }

  // Processar nome do anúncio
  private async processarAnuncieNome(ctx: Context, nome: string): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const userState = this.userStates.get(chatId);
    if (!userState) return;

    userState.anuncieData = { ...userState.anuncieData, nome };
    userState.currentStep = 'anuncie_telefone';

    await ctx.reply('✅ Nome registrado!\n\n📱 Agora digite seu telefone (com DDD):\nExemplo: (35) 99999-9999');
  }

  // Processar telefone do anúncio
  private async processarAnuncieTelefone(ctx: Context, telefone: string): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const userState = this.userStates.get(chatId);
    if (!userState) return;

    userState.anuncieData = { ...userState.anuncieData, telefone };
    userState.currentStep = 'anuncie_email';

    await ctx.reply('✅ Telefone registrado!\n\n📧 Agora digite seu e-mail:');
  }

  // Processar email do anúncio
  private async processarAnuncieEmail(ctx: Context, email: string): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const userState = this.userStates.get(chatId);
    if (!userState) return;

    userState.anuncieData = { ...userState.anuncieData, email };
    userState.currentStep = 'anuncie_obs';

    await ctx.reply('✅ E-mail registrado!\n\n📝 Por último, descreva seu imóvel (opcional):');
  }

  // Processar observações do anúncio
  private async processarAnuncieObs(ctx: Context, obs: string): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const userState = this.userStates.get(chatId);
    if (!userState || !userState.anuncieData) return;

    userState.anuncieData.obs = obs;
    userState.currentStep = undefined;

    // Validar dados
    const validacao = this.anuncieService.validarDados(userState.anuncieData);
    
    if (!validacao.valid) {
      const errorMessage = ErrorHandler.handleValidationError(validacao.errors);
      await ctx.reply(errorMessage);
      return;
    }

    try {
      // Enviar anúncio
      const resultado = await this.anuncieService.enviarAnuncio(validacao.formatted!);
      
      await ctx.reply(resultado.message, { ...backToMenuKeyboard() });
    } catch (error) {
      const errorMessage = ErrorHandler.handleApiError(error);
      await ctx.reply(errorMessage, { ...backToMenuKeyboard() });
    }

    // Limpar estado
    this.userStates.delete(chatId);
  }

  // Processar busca por código
  private async processarBuscaCodigo(ctx: Context, codigo: string): Promise<void> {
    const chatId = ctx.chat?.id;
    if (!chatId) return;

    const userState = this.userStates.get(chatId);
    if (!userState) return;

    userState.currentStep = undefined;

    try {
      const resultado = this.buscaCodigoService.buscarImovelPorCodigo(codigo);
      
      if (resultado.encontrado && resultado.imovel) {
        const message = `🏠 *IMÓVEL ENCONTRADO!*\n\n` +
          `📍 *${resultado.imovel.titulo}*\n` +
          `💰 ${resultado.imovel.preco}\n` +
          `📋 ${resultado.imovel.detalhe}\n` +
          `🔗 [Ver detalhes completos](${resultado.imovel.href})`;
        
        await ctx.reply(message, {
          parse_mode: 'Markdown',
          ...backToMenuKeyboard()
        });
      } else if (resultado.link) {
        const message = `🔎 *CÓDIGO ${codigo}*\n\n` +
          `Não encontramos este imóvel em nossos exemplos, mas você pode verificar diretamente:\n\n` +
          `🔗 [Ver imóvel](${resultado.link})`;
        
        await ctx.reply(message, {
          parse_mode: 'Markdown',
          ...backToMenuKeyboard()
        });
      } else {
        const errorMessage = ErrorHandler.handleNotFoundError('imovel');
        await ctx.reply(errorMessage, { ...backToMenuKeyboard() });
      }
    } catch (error) {
      const errorMessage = ErrorHandler.handleSystemError(error);
      await ctx.reply(errorMessage, { ...backToMenuKeyboard() });
    }

    // Limpar estado
    this.userStates.delete(chatId);
  }
}

