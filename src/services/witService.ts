import axios from 'axios';

interface WitResponse {
  text: string;
  intents: Array<{
    id: string;
    name: string;
    confidence: number;
  }>;
  entities: Record<string, any>;
  traits: Record<string, any>;
}

export class WitService {
  private token: string;
  private baseUrl = 'https://api.wit.ai/message';

  constructor(token: string) {
    this.token = token;
  }

  async understandMessage(message: string): Promise<WitResponse> {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          v: '20250913',
          q: message
        },
        headers: {
          'Authorization': `Bearer ${this.token}`
        }
      });

      return response.data;
    } catch (error) {
      console.error('Erro ao processar mensagem com Wit.ai:', error);
      throw error;
    }
  }

  // Método para processar intenções e retornar resposta apropriada
  async processIntent(message: string, data: any, userState?: any): Promise<{
    intent: string;
    confidence: number;
    response: string;
    action?: string;
  }> {
    const text = message.toLowerCase().trim();
    
    // Detectar seleção de imóvel específico (ex: "quero alugar o 1", "quero o 2", "o primeiro")
    if (this.isPropertySelection(text, userState)) {
      return this.handlePropertySelection(text, userState, data);
    }
    
    // Detectar saudações e cumprimentos
    if (this.isGreeting(text)) {
      return this.handleGreeting(data);
    }
    
    // Detectar busca de imóveis com contexto específico
    if (this.isPropertySearch(text)) {
      return this.handlePropertySearch(text, data);
    }
    
    // Detectar informações de contato
    if (this.isContactInfo(text)) {
      return this.handleInformacoesContato(data);
    }
    
    // Detectar sobre a empresa
    if (this.isAboutCompany(text)) {
      return this.handleSobreEmpresa(data);
    }
    
    // Fallback para mensagens não reconhecidas
    return {
      intent: 'unknown',
      confidence: 0,
      response: 'Oi! 😊 Não entendi exatamente o que você precisa, mas estou aqui para te ajudar!\n\n' +
               'Posso te ajudar com:\n' +
               '• 🏠 Imóveis à venda\n' +
               '• 🏘️ Imóveis para locação\n' +
               '• 📞 Informações de contato\n' +
               '• 📝 Anúncio do seu imóvel\n' +
               '• 🔍 Busca por código\n\n' +
               'Me conta o que você está procurando!'
    };
  }

  // Detectar saudações
  private isGreeting(text: string): boolean {
    const greetings = [
      'oi', 'olá', 'ola', 'hey', 'hi', 'hello', 'bom dia', 'boa tarde', 'boa noite',
      'e aí', 'eai', 'salve', 'fala', 'beleza', 'tudo bem', 'como vai', 'como está'
    ];
    return greetings.some(greeting => text.includes(greeting));
  }

  // Detectar busca de imóveis
  private isPropertySearch(text: string): boolean {
    const propertyWords = [
      // Tipos de imóveis
      'casa', 'casas', 'apartamento', 'apartamentos', 'apto', 'aptos', 'apê', 'apês',
      'imóvel', 'imovel', 'imóveis', 'imoveis', 'terreno', 'terrenos', 'sítio', 'sitio', 
      'sítios', 'sitios', 'chácara', 'chacara', 'chácaras', 'chacaras',
      'ponto comercial', 'ponto', 'comercial', 'escritório', 'escritorio', 'escritórios',
      'sala', 'salas', 'loja', 'lojas', 'barracão', 'barracao', 'barracões',
      
      // Ações de compra/venda
      'comprar', 'compra', 'compro', 'quero comprar', 'preciso comprar', 'estou comprando',
      'vender', 'venda', 'vendo', 'quero vender', 'preciso vender', 'estou vendendo',
      'adquirir', 'adquirindo', 'aquisição', 'aquisição',
      
      // Ações de locação
      'alugar', 'aluguel', 'alugo', 'quero alugar', 'preciso alugar', 'estou alugando',
      'locação', 'locacao', 'locar', 'loco', 'quero locar', 'preciso locar',
      'arrendar', 'arrendamento', 'arrendando',
      
      // Busca e procura
      'buscar', 'busco', 'procurar', 'procurando', 'procurando', 'estou procurando',
      'quero', 'preciso', 'estou', 'tenho', 'tem', 'têm', 'existe', 'existem',
      'encontrar', 'encontrando', 'achar', 'achando',
      
      // Características
      'quarto', 'quartos', 'banheiro', 'banheiros', 'garagem', 'garagens', 'vaga', 'vagas',
      'm²', 'metro', 'metros', 'quadrado', 'quadrados', 'área', 'area',
      'centro', 'bairro', 'bairros', 'região', 'regiao', 'zona', 'zona',
      'fama', 'varginha', 'poços', 'pocos', 'alfenas'
    ];
    return propertyWords.some(word => text.includes(word));
  }

  // Detectar informações de contato
  private isContactInfo(text: string): boolean {
    const contactWords = [
      'telefone', 'fone', 'contato', 'endereço', 'endereco', 'email', 'e-mail',
      'como contato', 'onde fica', 'localização', 'localizacao', 'mapa'
    ];
    return contactWords.some(word => text.includes(word));
  }

  // Detectar sobre a empresa
  private isAboutCompany(text: string): boolean {
    const companyWords = [
      'quem são', 'quem sao', 'sobre', 'empresa', 'corretora', 'imobiliária', 'imobiliaria',
      'história', 'historia', 'missão', 'missao', 'visão', 'visao'
    ];
    return companyWords.some(word => text.includes(word));
  }

  // Detectar seleção de imóvel específico
  private isPropertySelection(text: string, userState?: any): boolean {
    if (!userState?.conversationContext?.lastImoveisShown) return false;
    
    const selectionWords = [
      'quero', 'escolho', 'pego', 'pego o', 'quero o', 'quero alugar o', 'quero comprar o',
      'o primeiro', 'o segundo', 'o terceiro', 'o 1', 'o 2', 'o 3', 'o 4', 'o 5',
      'primeiro', 'segundo', 'terceiro', '1', '2', '3', '4', '5',
      'esse', 'este', 'essa', 'esta', 'aquele', 'aquela', 'esse aqui', 'esse aí',
      'me interessa', 'me interesso', 'gostei', 'gostei do', 'gostei da',
      'vou pegar', 'vou escolher', 'vou pegar o', 'vou escolher o',
      'pego esse', 'pego esse', 'escolho esse', 'escolho essa'
    ];
    
    return selectionWords.some(word => text.includes(word));
  }

  // Handler para seleção de imóvel específico
  private handlePropertySelection(text: string, userState: any, data: any): {
    intent: string;
    confidence: number;
    response: string;
    action?: string;
  } {
    const lastImoveis = userState.conversationContext?.lastImoveisShown || [];
    if (lastImoveis.length === 0) {
      return {
        intent: 'property_selection',
        confidence: 0,
        response: 'Desculpe, não tenho imóveis para mostrar no momento. Que tal fazer uma nova busca?',
        action: 'show_menu'
      };
    }

    // Extrair número da seleção
    let selectedIndex = -1;
    const numbers = text.match(/\d+/g);
    if (numbers) {
      selectedIndex = parseInt(numbers[0]) - 1;
    } else if (text.includes('primeiro') || text.includes('o primeiro')) {
      selectedIndex = 0;
    } else if (text.includes('segundo') || text.includes('o segundo')) {
      selectedIndex = 1;
    } else if (text.includes('terceiro') || text.includes('o terceiro')) {
      selectedIndex = 2;
    } else if (text.includes('quarto') || text.includes('o quarto')) {
      selectedIndex = 3;
    } else if (text.includes('quinto') || text.includes('o quinto')) {
      selectedIndex = 4;
    } else if (text.includes('esse') || text.includes('este') || text.includes('essa') || text.includes('esta')) {
      // Se disse "esse" ou "este", assume o primeiro
      selectedIndex = 0;
    } else if (text.includes('aquele') || text.includes('aquela')) {
      // Se disse "aquele" ou "aquela", assume o último
      selectedIndex = lastImoveis.length - 1;
    }

    if (selectedIndex < 0 || selectedIndex >= lastImoveis.length) {
      return {
        intent: 'property_selection',
        confidence: 0,
        response: `Por favor, escolha um número de 1 a ${lastImoveis.length}.`,
        action: 'show_properties'
      };
    }

    const selectedImovel = lastImoveis[selectedIndex];
    const searchType = userState.conversationContext?.lastSearchType || 'comprar';
    
    let response = `🏠 *IMÓVEL SELECIONADO!*\n\n`;
    response += `📍 *${selectedImovel.titulo}*\n`;
    response += `💰 ${searchType === 'alugar' ? selectedImovel.preco_aluguel : selectedImovel.preco}\n`;
    response += `📋 ${selectedImovel.detalhe}\n\n`;
    response += `🔗 [Ver detalhes completos](${selectedImovel.href})\n\n`;
    response += `📞 *Interessado? Entre em contato conosco!*\n`;
    response += `• Telefone: ${data.contact.phone_display}\n`;
    response += `• WhatsApp: ${data.contact.phone_display}\n`;
    response += `• Email: ${data.contact.email_display}\n\n`;
    response += `Ou escolha outra opção:`;

    return {
      intent: 'property_selection',
      confidence: 1,
      response,
      action: 'show_property_selected'
    };
  }

  // Handler para saudações
  private handleGreeting(data: any): {
    intent: string;
    confidence: number;
    response: string;
    action?: string;
  } {
    return {
      intent: 'greeting',
      confidence: 1,
      response: 'Oi! 😊\n\n' +
               'Sou a secretária virtual da *Corretora e Imobiliária Monte Alegre*!\n' +
               'Estou aqui para te ajudar a encontrar o imóvel dos seus sonhos! 🏠✨\n\n' +
               'Posso te ajudar com:\n' +
               '• 🏠 Imóveis à venda\n' +
               '• 🏘️ Imóveis para locação\n' +
               '• 📞 Informações de contato\n' +
               '• 📝 Anúncio do seu imóvel\n' +
               '• 🔍 Busca por código\n\n' +
               'Me conta o que você precisa!',
      action: 'show_menu'
    };
  }

  // Handler para busca de imóveis com contexto
  private handlePropertySearch(text: string, data: any): {
    intent: string;
    confidence: number;
    response: string;
    action?: string;
  } {
    // Detectar se é para comprar ou alugar
    const isComprar = text.includes('comprar') || text.includes('compra') || text.includes('compro') || 
                     text.includes('venda') || text.includes('vender') || text.includes('vendo') ||
                     text.includes('adquirir') || text.includes('aquisição') || text.includes('aquisição') ||
                     text.includes('quero comprar') || text.includes('preciso comprar') ||
                     text.includes('estou comprando') || text.includes('quero vender') ||
                     text.includes('preciso vender') || text.includes('estou vendendo');
    
    const isAlugar = text.includes('alugar') || text.includes('aluguel') || text.includes('alugo') ||
                     text.includes('locação') || text.includes('locacao') || text.includes('locar') ||
                     text.includes('loco') || text.includes('arrendar') || text.includes('arrendamento') ||
                     text.includes('quero alugar') || text.includes('preciso alugar') ||
                     text.includes('estou alugando') || text.includes('quero locar') ||
                     text.includes('preciso locar') || text.includes('estou locando');
    
    // Detectar tipo de imóvel
    const isCasa = text.includes('casa') || text.includes('casas');
    const isApartamento = text.includes('apartamento') || text.includes('apartamentos') || 
                         text.includes('apto') || text.includes('aptos') || 
                         text.includes('apê') || text.includes('apês');
    const isTerreno = text.includes('terreno') || text.includes('terrenos');
    const isSitio = text.includes('sítio') || text.includes('sitio') || 
                   text.includes('sítios') || text.includes('sitios') ||
                   text.includes('chácara') || text.includes('chacara') ||
                   text.includes('chácaras') || text.includes('chacaras');
    const isComercial = text.includes('ponto comercial') || text.includes('ponto') || 
                       text.includes('comercial') || text.includes('escritório') || 
                       text.includes('escritorio') || text.includes('escritórios') ||
                       text.includes('sala') || text.includes('salas') ||
                       text.includes('loja') || text.includes('lojas');
    
    // Detectar localização
    const isCentro = text.includes('centro') || text.includes('centro da cidade') || 
                     text.includes('região central') || text.includes('regiao central');
    const isFama = text.includes('fama') || text.includes('bairro fama') || 
                   text.includes('região fama') || text.includes('regiao fama');
    const isVarginha = text.includes('varginha') || text.includes('cidade varginha');
    const isPocos = text.includes('poços') || text.includes('pocos') || 
                   text.includes('poços de caldas') || text.includes('pocos de caldas');
    const isAlfenas = text.includes('alfenas') || text.includes('cidade alfenas');
    
    let response = '';
    let action = 'show_properties';
    
    if (isComprar) {
      response = 'Perfeito! Vou te ajudar a encontrar o imóvel ideal para comprar! 🏠✨\n\n';
      
      if (isCasa) response += 'Entendi que você quer uma casa!\n';
      if (isApartamento) response += 'Entendi que você quer um apartamento!\n';
      if (isTerreno) response += 'Entendi que você quer um terreno!\n';
      if (isSitio) response += 'Entendi que você quer um sítio ou chácara!\n';
      
      if (isCentro) response += 'Na região do centro - ótima escolha! 📍\n';
      if (isFama) response += 'Na região do Fama - excelente localização! 📍\n';
      if (isVarginha) response += 'Em Varginha - ótima cidade! 📍\n';
      if (isPocos) response += 'Em Poços de Caldas - cidade maravilhosa! 📍\n';
      
      response += '\nTemos excelentes opções de imóveis à venda:\n';
      response += '• Casas e apartamentos\n';
      response += '• Terrenos e lotes\n';
      response += '• Pontos comerciais\n';
      response += '• Sítios e chácaras\n\n';
      response += 'Deixe me mostrar as melhores opções que temos para você:';
      action = 'show_comprar';
      
    } else if (isAlugar) {
      response = 'Ótimo! Vou te ajudar a encontrar o imóvel perfeito para alugar! 🏘️✨\n\n';
      
      if (isCasa) response += 'Entendi que você quer alugar uma casa!\n';
      if (isApartamento) response += 'Entendi que você quer alugar um apartamento!\n';
      if (isTerreno) response += 'Entendi que você quer alugar um terreno!\n';
      
      if (isCentro) response += 'Na região do centro - ótima escolha! 📍\n';
      if (isFama) response += 'Na região do Fama - excelente localização! 📍\n';
      if (isVarginha) response += 'Em Varginha - ótima cidade! 📍\n';
      if (isPocos) response += 'Em Poços de Caldas - cidade maravilhosa! 📍\n';
      
      response += '\nTemos várias opções de imóveis para locação:\n';
      response += '• Apartamentos e casas\n';
      response += '• Quartos e repúblicas\n';
      response += '• Pontos comerciais\n';
      response += '• Escritórios e salas\n\n';
      response += 'Deixe me mostrar as melhores opções que temos para você:';
      action = 'show_alugar';
      
    } else {
      // Detectar se mencionou imóvel mas não especificou compra/locação
      const mencionouImovel = isCasa || isApartamento || isTerreno || isSitio || isComercial;
      
      if (mencionouImovel) {
        response = 'Que legal! Vou te ajudar a encontrar o imóvel dos seus sonhos! 🏠✨\n\n';
        
        if (isCasa) response += 'Entendi que você quer uma casa!\n';
        if (isApartamento) response += 'Entendi que você quer um apartamento!\n';
        if (isTerreno) response += 'Entendi que você quer um terreno!\n';
        if (isSitio) response += 'Entendi que você quer um sítio ou chácara!\n';
        if (isComercial) response += 'Entendi que você quer um ponto comercial!\n';
        
        if (isCentro) response += 'Na região do centro - ótima escolha! 📍\n';
        if (isFama) response += 'Na região do Fama - excelente localização! 📍\n';
        if (isVarginha) response += 'Em Varginha - ótima cidade! 📍\n';
        if (isPocos) response += 'Em Poços de Caldas - cidade maravilhosa! 📍\n';
        if (isAlfenas) response += 'Em Alfenas - ótima cidade! 📍\n';
        
        response += '\nVocê quer comprar ou alugar? Ou posso mostrar as duas opções!';
        action = 'show_properties';
      } else {
        response = 'Que legal! Vou te ajudar a encontrar o imóvel dos seus sonhos! 🏠✨\n\n';
        response += 'Deixe me mostrar as melhores opções que temos para você:';
        action = 'show_properties';
      }
    }
    
    return {
      intent: 'buscar_imovel',
      confidence: 1,
      response,
      action
    };
  }

  private handleBuscarImovel(witResponse: WitResponse, data: any): {
    intent: string;
    confidence: number;
    response: string;
    action: string;
  } {
    const entities = witResponse.entities;
    const text = witResponse.text.toLowerCase();
    
    // Detectar se é para comprar ou alugar
    const isComprar = text.includes('comprar') || text.includes('compra') || text.includes('venda') || text.includes('vender');
    const isAlugar = text.includes('alugar') || text.includes('aluguel') || text.includes('locação') || text.includes('locar');
    
    let response = '';
    let action = 'show_properties';
    
    if (isComprar) {
      response = 'Perfeito! Vou te ajudar a encontrar o imóvel ideal para comprar! 🏠✨\n\n';
      response += 'Temos excelentes opções de imóveis à venda:\n';
      response += '• Casas e apartamentos\n';
      response += '• Terrenos e lotes\n';
      response += '• Pontos comerciais\n';
      response += '• Sítios e chácaras\n\n';
      response += 'Deixe me mostrar as melhores opções que temos para você:';
      action = 'show_comprar';
    } else if (isAlugar) {
      response = 'Ótimo! Vou te ajudar a encontrar o imóvel perfeito para alugar! 🏘️✨\n\n';
      response += 'Temos várias opções de imóveis para locação:\n';
      response += '• Apartamentos e casas\n';
      response += '• Quartos e repúblicas\n';
      response += '• Pontos comerciais\n';
      response += '• Escritórios e salas\n\n';
      response += 'Deixe me mostrar as melhores opções que temos para você:';
      action = 'show_alugar';
    } else {
      response = 'Que legal! Vou te ajudar a encontrar o imóvel dos seus sonhos! 🏠✨\n\n';
      
      if (entities.tipo_imovel) {
        response += `Entendi que você quer ${entities.tipo_imovel[0].value.toLowerCase()}!\n`;
      }
      
      if (entities.bairro) {
        response += `Na região do ${entities.bairro[0].value} - ótima escolha! 📍\n`;
      }
      
      response += 'Deixe me mostrar as melhores opções que temos para você:';
    }
    
    return {
      intent: 'buscar_imovel',
      confidence: witResponse.intents[0].confidence,
      response,
      action
    };
  }

  private handleInformacoesContato(data: any): {
    intent: string;
    confidence: number;
    response: string;
  } {
    return {
      intent: 'informacoes_contato',
      confidence: 1,
      response: `📞 *Informações de Contato*\n\n` +
        `🏢 ${data.company.name}\n` +
        `📱 Telefone: ${data.contact.phone}\n` +
        `📱 WhatsApp: ${data.contact.whatsapp}\n` +
        `📧 Email: ${data.contact.email}\n` +
        `🌐 Site: ${data.contact.website}\n\n` +
        `📍 *Endereço:*\n` +
        `${data.address.street}\n` +
        `${data.address.neighborhood}\n` +
        `${data.address.city} - ${data.address.state}\n` +
        `CEP: ${data.address.zipcode}\n\n` +
        `🗺️ [Ver no Google Maps](${data.address.google_maps})`
    };
  }

  private handleSobreEmpresa(data: any): {
    intent: string;
    confidence: number;
    response: string;
  } {
    return {
      intent: 'sobre_empresa',
      confidence: 1,
      response: `🏢 *${data.company.name}*\n\n` +
        `📅 Fundada em ${data.company.founded}\n` +
        `🏆 Uma das maiores imobiliárias do Sul de Minas\n\n` +
        `🎯 *Nossa missão:*\n"${data.company.mission}"\n\n` +
        `📝 *Sobre nós:*\n${data.company.description}\n\n` +
        `✨ *Serviços oferecidos:*\n` +
        `• Venda de imóveis\n` +
        `• Locação de imóveis\n` +
        `• Lançamentos\n` +
        `• Administração de bens\n` +
        `• Consultoria imobiliária`
    };
  }
}
