/**
 * Serviço para enviar mensagens via WhatsApp Cloud API
 */

import axios from 'axios';
import { config } from '../../infra/env';
import { loggerService } from '../../services/loggerService';

/**
 * Mascara número de telefone para logs (ex: +5511999999999 -> +55********999)
 */
function maskPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length < 4) {
    return '****';
  }
  // Mostra código do país + últimos 3 dígitos
  const countryCode = cleaned.length > 4 ? cleaned.substring(0, 2) : '';
  const lastDigits = cleaned.substring(cleaned.length - 3);
  const masked = '*'.repeat(Math.max(0, cleaned.length - (countryCode.length + 3)));
  return `+${countryCode}${masked}${lastDigits}`;
}

interface SendMessageOptions {
  to: string; // Número do WhatsApp (formato: 5511999999999)
  text: string;
}

/**
 * Envia uma mensagem de texto via WhatsApp Cloud API
 */
export async function sendWhatsAppText(options: SendMessageOptions): Promise<boolean> {
  const { to, text } = options;

  if (!config.whatsapp.token || !config.whatsapp.phoneNumberId) {
    loggerService.error('WhatsApp não configurado', {
      hasToken: !!config.whatsapp.token,
      hasPhoneNumberId: !!config.whatsapp.phoneNumberId,
    });
    throw new Error('WhatsApp não configurado corretamente');
  }

  try {
    const url = `https://graph.facebook.com/v22.0/${config.whatsapp.phoneNumberId}/messages`;
    
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: to,
      type: 'text',
      text: {
        preview_url: false, // Desabilitar preview de links
        body: text,
      },
    };

    const startTime = Date.now();
    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${config.whatsapp.token}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000, // 10 segundos de timeout
    });

    const responseTime = Date.now() - startTime;
    
    // Log detalhado da resposta da API
    const waId = response.data.contacts?.[0]?.wa_id;
    loggerService.info('Mensagem WhatsApp enviada - Resposta da API', {
      to: maskPhoneNumber(to),
      toRaw: to, // Log do número completo para debug
      waId: waId, // wa_id retornado pela API (pode ser diferente do enviado)
      messageId: response.data.messages?.[0]?.id,
      responseTime,
      responseStatus: response.status,
      responseData: JSON.stringify(response.data), // Log completo da resposta
    });

    // CRÍTICO: Se o wa_id retornado for diferente do número enviado, logar aviso
    if (waId && waId !== to) {
      loggerService.warn('wa_id retornado é diferente do número enviado', {
        enviado: to,
        waIdRetornado: waId,
        messageId: response.data.messages?.[0]?.id,
      });
    }

    // Validar se a resposta tem o messageId (confirma que foi aceita)
    if (!response.data.messages?.[0]?.id) {
      loggerService.warn('Resposta da API não contém messageId', {
        to: maskPhoneNumber(to),
        responseData: response.data,
      });
    }

    return true;

  } catch (error: any) {
    loggerService.error('Erro ao enviar mensagem WhatsApp', {
      error: error.message,
      to: maskPhoneNumber(to),
      status: error.response?.status,
      data: error.response?.data,
    });

    // Re-throw para que o chamador possa tratar
    throw error;
  }
}

/**
 * Valida se um número de telefone está no formato correto
 */
export function validatePhoneNumber(phone: string): boolean {
  // Remove caracteres não numéricos
  const cleaned = phone.replace(/\D/g, '');
  
  // Deve ter entre 10 e 15 dígitos (formato internacional)
  return cleaned.length >= 10 && cleaned.length <= 15;
}

/**
 * Normaliza um número de telefone para o formato esperado pela API
 * CRÍTICO: Para números brasileiros, garante que tenha o 9
 * O Meta pode enviar sem o 9 no webhook, mas precisa receber com o 9
 */
export function normalizePhoneNumber(phone: string): string {
  // Remove caracteres não numéricos
  let cleaned = phone.replace(/\D/g, '');
  
  // CRÍTICO: Detectar números brasileiros (código 55) e adicionar o 9 se necessário
  // Formato brasileiro: 55 + DDD (2 dígitos) + 9 + número (8 dígitos) = 13 dígitos
  // Se tiver 12 dígitos começando com 55, provavelmente falta o 9
  if (cleaned.startsWith('55') && cleaned.length === 12) {
    // Formato: 55 + DDD (2) + número (8) = 12 dígitos (falta o 9)
    // Adicionar o 9 após o DDD
    const countryCode = cleaned.substring(0, 2); // 55
    const ddd = cleaned.substring(2, 4); // DDD (ex: 35)
    const number = cleaned.substring(4); // Número sem o 9 (ex: 97176000)
    
    // Adicionar o 9: 55 + DDD + 9 + número
    cleaned = `${countryCode}${ddd}9${number}`;
  }
  
  // Se já tiver 13 dígitos, manter como está (já tem o 9)
  
  return cleaned;
}

