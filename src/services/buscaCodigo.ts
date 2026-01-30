import { BotData } from '../types';
import { ValidationService } from './validationService';

export class BuscaCodigoService {
  private data: BotData;

  constructor(data: BotData) {
    this.data = data;
  }

  validarCodigo(codigo: string): { valid: boolean; codigoLimpo?: string; error?: string } {
    return ValidationService.validatePropertyCode(codigo);
  }

  gerarLink(codigo: string): string {
    const validacao = this.validarCodigo(codigo);
    
    if (!validacao.valid || !validacao.codigoLimpo) {
      throw new Error(validacao.error || 'Código inválido');
    }

    return `${this.data.forms.busca_codigo.action}?${this.data.forms.busca_codigo.param}=${validacao.codigoLimpo}`;
  }

  buscarImovelPorCodigo(codigo: string): { encontrado: boolean; imovel?: any; link?: string } {
    const validacao = this.validarCodigo(codigo);
    
    if (!validacao.valid || !validacao.codigoLimpo) {
      return {
        encontrado: false
      };
    }

    // Buscar nos exemplos de imóveis
    const imovel = this.data.imoveis_exemplo.find(
      imovel => imovel.codigo.toString() === validacao.codigoLimpo
    );

    if (imovel) {
      return {
        encontrado: true,
        imovel,
        link: imovel.href
      };
    }

    // Se não encontrou nos exemplos, gerar link genérico
    return {
      encontrado: false,
      link: this.gerarLink(codigo)
    };
  }
}

