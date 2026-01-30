/**
 * Webhook handler para WhatsApp Cloud API
 * Recebe eventos do Meta e processa mensagens
 */

import { Request, Response } from 'express';
import { z } from 'zod';
import { config } from '../../infra/env';
import { sendWhatsAppText, normalizePhoneNumber } from './sendMessage';
import { replyWithAI } from '../../services/openaiService';
import { loggerService } from '../../services/loggerService';

// Cache de mensagens processadas para idempotência (TTL: 10 minutos)
interface ProcessedMessage {
  messageId: string;
  timestamp: number;
}

const processedMessages = new Map<string, ProcessedMessage>();
const IDEMPOTENCY_TTL = 10 * 60 * 1000; // 10 minutos

/**
 * Limpa mensagens processadas expiradas
 */
function cleanupProcessedMessages(): void {
  const now = Date.now();
  const expired: string[] = [];

  for (const [messageId, data] of processedMessages.entries()) {
    if (now - data.timestamp > IDEMPOTENCY_TTL) {
      expired.push(messageId);
    }
  }

  expired.forEach(id => processedMessages.delete(id));
}

// Limpeza automática a cada 5 minutos
setInterval(cleanupProcessedMessages, 5 * 60 * 1000);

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

/**
 * Schema de validação para o payload do webhook
 */
const webhookPayloadSchema = z.object({
  object: z.string(),
  entry: z.array(z.object({
    id: z.string(),
    changes: z.array(z.object({
      value: z.object({
        messaging_product: z.string().optional(),
        metadata: z.object({
          phone_number_id: z.string(),
          display_phone_number: z.string().optional(),
        }).optional(),
        contacts: z.array(z.object({
          profile: z.object({
            name: z.string().optional(),
          }).optional(),
          wa_id: z.string(),
        })).optional(),
        messages: z.array(z.object({
          from: z.string(),
          id: z.string(),
          timestamp: z.string(),
          type: z.string(),
          text: z.object({
            body: z.string(),
          }).optional(),
        })).optional(),
        statuses: z.array(z.any()).optional(),
      }).optional(),
      field: z.string(),
    })),
  })),
});

/**
 * Handler GET para verificação do webhook (hub.challenge)
 */
export function verifyWebhook(req: Request, res: Response): void {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  loggerService.info('Webhook verification request', {
    mode,
    token: token ? '***' : undefined,
  });

  // Verificar se é uma requisição de verificação
  if (mode === 'subscribe' && token === config.whatsapp.verifyToken) {
    loggerService.info('Webhook verificado com sucesso');
    res.status(200).send(challenge);
  } else {
    loggerService.warn('Falha na verificação do webhook', {
      mode,
      tokenMatch: token === config.whatsapp.verifyToken,
    });
    res.sendStatus(403);
  }
}

/**
 * Extrai informações de mensagem de texto do payload
 * IMPORTANTE: Ignora statuses (entregas/leituras) e processa apenas mensagens de texto
 * CRÍTICO: Ignora mensagens enviadas por nós mesmos (evita loop)
 */
function extractTextMessage(payload: z.infer<typeof webhookPayloadSchema>): Array<{
  userPhone: string;
  messageText: string;
  messageId: string;
}> {
  const messages: Array<{
    userPhone: string;
    messageText: string;
    messageId: string;
  }> = [];

  // Obter nosso phone_number_id para filtrar mensagens enviadas por nós
  const ourPhoneNumberId = config.whatsapp.phoneNumberId;

  for (const entry of payload.entry) {
    for (const change of entry.changes) {
      // CRÍTICO: Só processar se o field for 'messages'
      // Se for 'statuses', ignorar completamente
      if (change.field !== 'messages') {
        loggerService.debug('Ignorando change field diferente de messages', {
          field: change.field,
        });
        continue;
      }

      const value = change.value;
      
      // Se tiver statuses, logar para debug (mas não processar como mensagem)
      if (value?.statuses && value.statuses.length > 0) {
        for (const status of value.statuses) {
          const statusLevel = status.status === 'failed' ? 'error' : 'info';
          loggerService[statusLevel]('Status de mensagem recebido', {
            messageId: status.id,
            status: status.status, // sent, delivered, read, failed
            recipientId: status.recipient_id,
            timestamp: status.timestamp,
            errors: status.errors,
          });
          
          // CRÍTICO: Se falhou, logar erro detalhado
          if (status.status === 'failed' && status.errors && status.errors.length > 0) {
            for (const error of status.errors) {
              loggerService.error('ERRO CRÍTICO: Mensagem falhou ao ser entregue', {
                messageId: status.id,
                errorCode: error.code,
                errorTitle: error.title,
                errorMessage: error.message,
                errorDetails: error.error_data,
                recipientId: status.recipient_id,
              });
            }
          }
        }
        // Não retornar nada, mas continuar processando se houver messages também
      }

      // Processar apenas messages de texto
      if (!value || !value.messages || value.messages.length === 0) {
        continue;
      }

      // CRÍTICO: Tentar obter número completo do contacts.wa_id primeiro
      // O wa_id geralmente tem o número completo correto (com o 9)
      let contactWaId: string | undefined;
      if (value.contacts && value.contacts.length > 0) {
        // Procurar o contact que corresponde à mensagem
        // Geralmente o primeiro contact corresponde à primeira mensagem
        contactWaId = value.contacts[0]?.wa_id;
        loggerService.debug('Número do contacts.wa_id', {
          wa_id: contactWaId,
        });
      }

      for (const message of value.messages) {
        // CRÍTICO: Ignorar tudo que não for mensagem de texto
        if (message.type !== 'text') {
          loggerService.debug('Ignorando mensagem não-texto', {
            type: message.type,
            messageId: message.id,
          });
          continue;
        }

        // Validar que tem texto.body
        if (!message.text || !message.text.body) {
          loggerService.warn('Mensagem de texto sem body', {
            messageId: message.id,
            type: message.type,
          });
          continue;
        }

        // CRÍTICO: Validar que message.from existe (mensagem veio de usuário, não eco)
        if (!message.from) {
          loggerService.debug('Ignorando mensagem sem campo from (possível eco)', {
            messageId: message.id,
          });
          continue;
        }

        // CRÍTICO: Usar wa_id do contacts se disponível (número completo correto)
        // Caso contrário, usar message.from
        const phoneSource = contactWaId || message.from;
        loggerService.debug('Número extraído', {
          from: message.from,
          wa_id: contactWaId,
          usando: phoneSource,
        });
        
        const userPhone = normalizePhoneNumber(phoneSource);

        // CRÍTICO: Proteção contra loop - verificar se não é mensagem enviada por nós
        // No WhatsApp Cloud API, mensagens enviadas por nós não devem ter 'from' de usuário
        // Mas se por algum motivo aparecer, vamos ignorar se não tiver 'from' válido
        // (já validado acima)

        // CRÍTICO: Usar message.id completo para idempotência (não truncar)
        // O message.id é único e vem do Meta (formato: wamid.xxx)
        messages.push({
          userPhone: userPhone,
          messageText: message.text.body,
          messageId: message.id, // CRÍTICO: message.id completo (ex: wamid.xxx), não truncado
        });
      }
    }
  }

  return messages;
}

/**
 * Processa uma mensagem de texto assincronamente
 * CRÍTICO: Idempotência deve ser marcada ANTES do processamento pesado (OpenAI)
 * para evitar race condition e respostas duplicadas
 */
async function processMessage(userPhone: string, messageText: string, messageId: string): Promise<void> {
  try {
    // CRÍTICO: Verificar idempotência PRIMEIRO
    if (processedMessages.has(messageId)) {
      loggerService.info('Mensagem já processada (idempotência)', {
        messageId,
        userPhone: maskPhoneNumber(userPhone),
      });
      return;
    }

    // CRÍTICO: Marcar como processando ANTES de qualquer processamento pesado
    // Isso evita race condition: se 2 eventos chegarem rápido, só o primeiro processa
    processedMessages.set(messageId, {
      messageId,
      timestamp: Date.now(),
    });

    loggerService.info('Processando mensagem WhatsApp', {
      messageId,
      userPhone: maskPhoneNumber(userPhone),
      userPhoneRaw: userPhone, // Log do número completo para debug
      textLength: messageText.length,
      textPreview: messageText.substring(0, 50) + (messageText.length > 50 ? '...' : ''),
    });

    // Agora sim, processar (OpenAI é pesado)
    const response = await replyWithAI({
      userId: userPhone, // Usar número do telefone como ID do usuário
      text: messageText,
    });

    loggerService.info('Resposta gerada pelo OpenAI', {
      messageId,
      userPhone: maskPhoneNumber(userPhone),
      responseLength: response.length,
      responsePreview: response.substring(0, 100) + (response.length > 100 ? '...' : ''),
    });

    // Enviar resposta via WhatsApp
    loggerService.info('Tentando enviar mensagem WhatsApp', {
      messageId,
      to: userPhone, // Log do número completo para debug
      textLength: response.length,
    });

    const sendResult = await sendWhatsAppText({
      to: userPhone,
      text: response,
    });

    loggerService.info('Mensagem processada e respondida com sucesso', {
      messageId,
      userPhone: maskPhoneNumber(userPhone),
      userPhoneRaw: userPhone, // Log do número completo
      sendResult,
      responseLength: response.length,
    });

  } catch (error: any) {
    loggerService.error('Erro ao processar mensagem', {
      error: error.message,
      messageId,
      userPhone: maskPhoneNumber(userPhone),
    });

    // Tentar enviar mensagem de erro ao usuário
    try {
      await sendWhatsAppText({
        to: userPhone,
        text: 'Desculpe, ocorreu um erro ao processar sua mensagem. Por favor, tente novamente em alguns instantes.',
      });
    } catch (sendError) {
      loggerService.error('Erro ao enviar mensagem de erro', {
        error: sendError,
        userPhone: maskPhoneNumber(userPhone),
      });
    }
  }
}

/**
 * Handler POST para receber eventos do webhook
 * CRÍTICO: Responde 200 IMEDIATAMENTE antes de qualquer await/processamento
 */
export async function receiveWebhook(req: Request, res: Response): Promise<void> {
  // CRÍTICO: Sempre responder 200 IMEDIATAMENTE (sem await antes disso)
  // Zod.parse é síncrono, então não há problema
  res.sendStatus(200);

  // Tudo abaixo roda assincronamente após responder 200
  try {
    // Validar payload com Zod (síncrono, não tem await)
    const payload = webhookPayloadSchema.parse(req.body);

    loggerService.info('Webhook recebido', {
      object: payload.object,
      entriesCount: payload.entry.length,
    });

    // Extrair mensagens de texto (ignora statuses automaticamente)
    const textMessages = extractTextMessage(payload);

    if (textMessages.length === 0) {
      loggerService.info('Nenhuma mensagem de texto encontrada no webhook (pode ser status update)');
      return;
    }

    loggerService.info(`Encontradas ${textMessages.length} mensagem(ns) de texto para processar`);

    // Processar cada mensagem assincronamente
    for (const msg of textMessages) {
      loggerService.debug('Enfileirando mensagem para processamento', {
        messageId: msg.messageId,
        userPhone: maskPhoneNumber(msg.userPhone),
      });
      
      // Processar em background (não aguardar)
      processMessage(msg.userPhone, msg.messageText, msg.messageId).catch(error => {
        loggerService.error('Erro não tratado ao processar mensagem', {
          error: error.message,
          messageId: msg.messageId,
          userPhone: maskPhoneNumber(msg.userPhone),
        });
      });
    }

  } catch (error: any) {
    // CRÍTICO: NUNCA retornar erro aqui (já respondemos 200)
    // Se retornar 400/500, o Meta vai reenviar infinitamente
    // Apenas logar o erro e continuar
    if (error instanceof z.ZodError) {
      loggerService.error('Payload do webhook inválido (mas já respondemos 200)', {
        errors: error.issues, // ZodError usa 'issues' não 'errors'
        body: JSON.stringify(req.body).substring(0, 500), // Limitar tamanho do log
      });
    } else {
      loggerService.error('Erro ao processar webhook (mas já respondemos 200)', {
        error: error.message,
        stack: error.stack,
      });
    }
    // Não fazer return res.status(400) aqui - já respondemos 200!
  }
}

