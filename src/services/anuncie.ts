import axios from 'axios';
import { BotData } from '../types';
import { ValidationService } from './validationService';

export interface AnuncieData {
  nome: string;
  telefone: string;
  email: string;
  obs: string;
}

export class AnuncieService {
  private data: BotData;

  constructor(data: BotData) {
    this.data = data;
  }

  async enviarAnuncio(anuncieData: AnuncieData): Promise<{ success: boolean; message: string }> {
    try {
      const formData = new URLSearchParams();
      formData.append('nome', anuncieData.nome);
      formData.append('telefone', anuncieData.telefone);
      formData.append('email', anuncieData.email);
      formData.append('obs', anuncieData.obs);

      const response = await axios.post(
        this.data.forms.anuncie.action,
        formData,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          timeout: 10000, // 10 segundos
        }
      );

      if (response.status === 200) {
        return {
          success: true,
          message: '✅ Seu anúncio foi enviado com sucesso! Entraremos em contato em breve.'
        };
      } else {
        return {
          success: false,
          message: '❌ Erro ao enviar anúncio. Tente novamente mais tarde.'
        };
      }
    } catch (error) {
      console.error('Erro ao enviar anúncio:', error);
      return {
        success: false,
        message: '❌ Erro ao enviar anúncio. Tente novamente mais tarde.'
      };
    }
  }

  validarDados(anuncieData: Partial<AnuncieData>): { valid: boolean; errors: string[]; formatted?: AnuncieData } {
    const validation = ValidationService.validateAnuncieData(anuncieData);
    
    return {
      valid: validation.valid,
      errors: validation.errors,
      formatted: validation.formatted
    };
  }
}

