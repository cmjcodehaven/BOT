import axios from 'axios';
import { logger } from '../infra/logger';

export interface FormData {
  nome: string;
  email: string;
  telefone?: string;
  obs?: string;
  file?: File;
}

export class FormService {
  private baseUrl: string;

  constructor(baseUrl: string = 'https://corretoramontealegre.com.br') {
    this.baseUrl = baseUrl;
  }

  async enviarAnuncieImovel(data: FormData): Promise<boolean> {
    try {
      const formData = new FormData();
      formData.append('nome', data.nome);
      formData.append('email', data.email);
      formData.append('telefone', data.telefone || '');
      formData.append('obs', data.obs || '');

      const response = await axios.post(
        `${this.baseUrl}/envia_email_anuncie.asp?act=enviaemail`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      logger.info('Formulário "Anuncie seu Imóvel" enviado com sucesso');
      return response.status === 200;
    } catch (error) {
      logger.error('Erro ao enviar formulário "Anuncie seu Imóvel":', error);
      return false;
    }
  }

  async enviarTrabalheConosco(data: FormData): Promise<boolean> {
    try {
      const formData = new FormData();
      formData.append('nome', data.nome);
      formData.append('email', data.email);
      formData.append('obs', data.obs || '');
      
      if (data.file) {
        formData.append('file', data.file);
      }

      const response = await axios.post(
        `${this.baseUrl}/envia_email.asp?act=enviaemail`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      logger.info('Formulário "Trabalhe Conosco" enviado com sucesso');
      return response.status === 200;
    } catch (error) {
      logger.error('Erro ao enviar formulário "Trabalhe Conosco":', error);
      return false;
    }
  }

  async buscarImovelPorCodigo(codigo: string): Promise<any> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/imoveis_detalhes.asp?idimovel=${codigo}`
      );

      logger.info(`Busca por código ${codigo} realizada com sucesso`);
      return {
        success: true,
        data: response.data,
        url: `${this.baseUrl}/imoveis_detalhes.asp?idimovel=${codigo}`
      };
    } catch (error) {
      logger.error(`Erro ao buscar imóvel código ${codigo}:`, error);
      return {
        success: false,
        error: 'Imóvel não encontrado',
        url: `${this.baseUrl}/imoveis_detalhes.asp?idimovel=${codigo}`
      };
    }
  }
}
