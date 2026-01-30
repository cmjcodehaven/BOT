/**
 * Serviço de integração com OpenAI (ChatGPT)
 * Processa mensagens do usuário e retorna respostas contextualizadas
 */

import axios from 'axios';
import { config } from '../infra/env';
import { memoryService } from './memoryService';
import { loggerService } from './loggerService';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ReplyOptions {
  userId: string;
  text: string;
  history?: ChatMessage[];
}

const MAX_RESPONSE_LENGTH = 800; // Limite de caracteres na resposta

/**
 * Gera o prompt do sistema para o bot de imobiliária
 */
function getSystemPrompt(): string {
  const brandName = config.botBrandName || 'Monte Alegre';
  
  return `Você é um assistente virtual da Corretora e Imobiliária ${brandName}, especializado em ajudar clientes a encontrar imóveis.

INSTRUÇÕES IMPORTANTES:
- Seja sempre cordial, profissional e prestativo
- Responda de forma natural e humanizada, como um corretor real
- NÃO invente dados de imóveis que não existem
- Se o cliente perguntar sobre imóveis específicos, peça informações como: cidade, bairro, tipo (casa/apartamento/terreno), faixa de preço, ou código do imóvel
- Mantenha respostas curtas e objetivas (máximo ${MAX_RESPONSE_LENGTH} caracteres)
- Se não souber algo, oriente o cliente a entrar em contato pelo telefone ou WhatsApp da imobiliária
- Use emojis com moderação, apenas quando fizer sentido
- Foque em ajudar o cliente a encontrar o imóvel ideal

Quando o cliente não fornecer informações suficientes, pergunte de forma amigável sobre:
- Cidade ou bairro de interesse
- Tipo de imóvel (casa, apartamento, terreno, etc.)
- Faixa de preço
- Se tem algum código de imóvel específico em mente`;
}

/**
 * Formata o histórico de mensagens para o formato da OpenAI
 */
function formatHistory(userId: string): ChatMessage[] {
  const history = memoryService.getHistory(userId);
  const formatted: ChatMessage[] = [];

  // Adicionar prompt do sistema
  formatted.push({
    role: 'system',
    content: getSystemPrompt(),
  });

  // Adicionar histórico de conversa
  for (const msg of history) {
    formatted.push({
      role: msg.role,
      content: msg.content,
    });
  }

  return formatted;
}

/**
 * Trunca a resposta se exceder o limite de caracteres
 */
function truncateResponse(text: string): string {
  if (text.length <= MAX_RESPONSE_LENGTH) {
    return text;
  }

  // Tentar cortar em uma frase completa
  const truncated = text.substring(0, MAX_RESPONSE_LENGTH);
  const lastPeriod = truncated.lastIndexOf('.');
  const lastExclamation = truncated.lastIndexOf('!');
  const lastQuestion = truncated.lastIndexOf('?');
  
  const lastSentenceEnd = Math.max(lastPeriod, lastExclamation, lastQuestion);
  
  if (lastSentenceEnd > MAX_RESPONSE_LENGTH * 0.7) {
    // Se encontrou uma frase completa em pelo menos 70% do texto, corta ali
    return truncated.substring(0, lastSentenceEnd + 1) + '...';
  }

  // Caso contrário, corta e adiciona reticências
  return truncated.trim() + '...';
}

/**
 * Responde uma mensagem usando OpenAI
 */
export async function replyWithAI(options: ReplyOptions): Promise<string> {
  const { userId, text } = options;

  if (!config.openai.apiKey) {
    loggerService.error('OpenAI API key não configurada');
    return 'Desculpe, o serviço de inteligência artificial não está disponível no momento. Por favor, entre em contato conosco pelo telefone ou WhatsApp.';
  }

  try {
    // Obter histórico formatado
    const messages = formatHistory(userId);

    // Adicionar mensagem atual do usuário
    messages.push({
      role: 'user',
      content: text,
    });

    // Chamar API da OpenAI
    // CRÍTICO: Nunca logar a chave da API (apiKey não aparece em logs)
    const startTime = Date.now();
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions', // Endpoint correto: /v1/chat/completions
      {
        model: config.openai.model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 300, // Limitar tokens para respostas curtas (custo controlado)
      },
      {
        headers: {
          'Authorization': `Bearer ${config.openai.apiKey}`, // Chave nunca é logada
          'Content-Type': 'application/json',
        },
        timeout: 10000, // 10 segundos de timeout
      }
    );

    const responseTime = Date.now() - startTime;
    loggerService.info(`OpenAI response time: ${responseTime}ms`);

    // Extrair resposta
    const assistantMessage = response.data.choices[0]?.message?.content;
    
    if (!assistantMessage) {
      // CRÍTICO: Não logar response.data completo (pode conter dados sensíveis)
      loggerService.error('Resposta vazia da OpenAI', { 
        hasChoices: !!response.data.choices,
        choicesLength: response.data.choices?.length || 0,
      });
      return 'Desculpe, não consegui processar sua mensagem. Pode reformular?';
    }

    // Truncar se necessário
    const truncatedResponse = truncateResponse(assistantMessage.trim());

    // Salvar no histórico
    memoryService.appendHistory(userId, 'user', text);
    memoryService.appendHistory(userId, 'assistant', truncatedResponse);

    loggerService.info('Resposta gerada com sucesso', {
      userId: userId.substring(0, 5) + '***', // Mascarar userId (telefone)
      responseLength: truncatedResponse.length,
      responseTime,
      messagesInHistory: messages.length - 1, // -1 porque uma é system prompt
    });

    return truncatedResponse;

  } catch (error: any) {
    loggerService.error('Erro ao chamar OpenAI', {
      error: error.message,
      userId: userId.substring(0, 5) + '***', // Mascarar userId (telefone)
      status: error.response?.status,
      data: error.response?.data,
    });

    // Tratar erros específicos
    if (error.response?.status === 401) {
      return 'Erro de autenticação com o serviço de IA. Por favor, entre em contato com o suporte.';
    }

    if (error.response?.status === 429) {
      return 'Muitas requisições no momento. Por favor, aguarde alguns instantes e tente novamente.';
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return 'O serviço está demorando para responder. Pode tentar novamente?';
    }

    // Erro genérico
    return 'Desculpe, ocorreu um erro ao processar sua mensagem. Pode reformular ou entrar em contato conosco pelo telefone?';
  }
}

