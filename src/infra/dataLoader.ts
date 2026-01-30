import { readFileSync } from 'fs';
import { join } from 'path';
import { logger } from './logger';

export interface CompanyData {
  company: {
    name: string;
    founded: string;
    description: string;
    mission: string;
    logo: string;
  };
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    website: string;
  };
  address: {
    street: string;
    neighborhood: string;
    city: string;
    state: string;
    zipcode: string;
    google_maps: string;
  };
  social_links: {
    facebook: string;
    instagram: string;
    youtube: string;
    linkedin: string;
  };
  navigation: {
    main_menu: Array<{
      name: string;
      url?: string;
      action?: string;
      icon: string;
    }>;
  };
  services: Array<{
    name: string;
    description: string;
    url?: string;
  }>;
  forms: {
    anuncie_seu_imovel: any;
    busca_por_codigo: any;
  };
  filters: {
    cidades: string[];
    tipos: string[];
    bairros: string[];
    faixa_valores_venda: string[];
    faixa_valores_locacao: string[];
  };
  imoveis_venda: Array<{
    codigo: string;
    bairro: string;
    preco: string;
    tipo: string;
    thumb?: string;
    link: string;
  }>;
  imoveis_locacao: Array<{
    codigo: string;
    bairro: string;
    preco: string;
    tipo: string;
    thumb?: string;
    link: string;
  }>;
  textos_institucionais: {
    quem_somos: string;
    administracao_bens: string;
  };
}

export async function loadData(): Promise<CompanyData> {
  try {
    // Primeiro tenta o caminho relativo (raiz do projeto)
    const dataPath = join(process.cwd(), 'monte-alegre-data.json');
    const data = readFileSync(dataPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    logger.error('Erro ao carregar dados da empresa:', error);
    throw error;
  }
}
