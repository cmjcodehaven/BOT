export interface BotData {
  company: {
    name: string;
  };
  contact: {
    phone_display: string;
    email_display: string;
  };
  address: {
    street: string;
    neighborhood: string;
    city: string;
    state: string;
    postcode: string;
    google_maps_link: string;
  };
  social_links: {
    facebook: string;
    instagram: string;
    youtube: string;
    linkedin: string;
  };
  services: string[];
  forms: {
    anuncie: {
      action: string;
      method: string;
      fields: Array<{
        name: string;
        type: string;
        required: boolean;
        maxlength?: number;
      }>;
    };
    busca_codigo: {
      action: string;
      method: string;
      param: string;
    };
  };
  imoveis_exemplo: Array<{
    titulo: string;
    codigo: number;
    preco: string;
    preco_aluguel?: string;
    detalhe: string;
    tipo?: string;
    bairro?: string;
    cidade?: string;
    href: string;
  }>;
  filtros: {
    cidades: string[];
    bairros?: string[];
    tipos: string[];
    faixas_preco_venda: string[];
    faixas_preco_aluguel: string[];
  };
}

export interface UserState {
  chatId: number;
  currentStep?: string;
  anuncieData?: Partial<{
    nome: string;
    telefone: string;
    email: string;
    obs: string;
  }>;
  lastActivity: number;
  // Sistema de contexto de conversa
  conversationContext?: {
    lastImoveisShown?: Array<{
      titulo: string;
      codigo: number;
      preco: string;
      preco_aluguel?: string;
      detalhe: string;
      tipo?: string;
      bairro?: string;
      cidade?: string;
      href: string;
    }>;
    lastSearchType?: 'comprar' | 'alugar';
    lastSearchLocation?: string;
    lastSearchPropertyType?: string;
    conversationHistory?: string[];
    // Sistema de agendamento
    agendamentoData?: {
      imovelCodigo?: number;
      imovelTitulo?: string;
      nome?: string;
      telefone?: string;
      email?: string;
      dataPreferida?: string;
      horarioPreferido?: string;
      observacoes?: string;
    };
    // Sistema de favoritos
    favoritos?: number[];
  };
}

export interface ReminderTimer {
  chatId: number;
  timeout: NodeJS.Timeout;
  sent: boolean;
}

