/**
 * Serviço de memória para manter contexto de conversa por usuário
 * Armazena histórico em memória com TTL (Time To Live)
 */

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface UserMemory {
  userId: string;
  messages: Message[];
  lastActivity: number;
  ttl: number; // Time to live em milissegundos
}

export class MemoryService {
  private memories: Map<string, UserMemory> = new Map();
  private readonly DEFAULT_TTL = 30 * 60 * 1000; // 30 minutos
  private readonly MAX_MESSAGES = 10; // Últimas 10 mensagens

  /**
   * Obtém o histórico de mensagens de um usuário
   */
  getHistory(userId: string): Message[] {
    const memory = this.memories.get(userId);
    
    if (!memory) {
      return [];
    }

    // Verificar se expirou
    const now = Date.now();
    if (now - memory.lastActivity > memory.ttl) {
      this.memories.delete(userId);
      return [];
    }

    return memory.messages;
  }

  /**
   * Adiciona uma mensagem ao histórico do usuário
   */
  appendHistory(userId: string, role: 'user' | 'assistant', content: string): void {
    const now = Date.now();
    let memory = this.memories.get(userId);

    if (!memory) {
      memory = {
        userId,
        messages: [],
        lastActivity: now,
        ttl: this.DEFAULT_TTL,
      };
      this.memories.set(userId, memory);
    }

    // Adicionar nova mensagem
    memory.messages.push({
      role,
      content,
      timestamp: now,
    });

    // Manter apenas as últimas MAX_MESSAGES mensagens
    if (memory.messages.length > this.MAX_MESSAGES) {
      memory.messages = memory.messages.slice(-this.MAX_MESSAGES);
    }

    // Atualizar última atividade
    memory.lastActivity = now;
  }

  /**
   * Limpa o histórico de um usuário específico
   */
  clearHistory(userId: string): void {
    this.memories.delete(userId);
  }

  /**
   * Limpa todos os históricos expirados
   */
  cleanupExpired(): void {
    const now = Date.now();
    const expiredUsers: string[] = [];

    for (const [userId, memory] of this.memories.entries()) {
      if (now - memory.lastActivity > memory.ttl) {
        expiredUsers.push(userId);
      }
    }

    expiredUsers.forEach(userId => this.memories.delete(userId));
  }

  /**
   * Limpa todo o histórico (útil para testes ou reset)
   */
  clearAll(): void {
    this.memories.clear();
  }

  /**
   * Retorna estatísticas do serviço
   */
  getStats(): { totalUsers: number; totalMessages: number } {
    let totalMessages = 0;
    for (const memory of this.memories.values()) {
      totalMessages += memory.messages.length;
    }
    return {
      totalUsers: this.memories.size,
      totalMessages,
    };
  }
}

// Instância singleton
export const memoryService = new MemoryService();

// Limpeza automática a cada 5 minutos
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    memoryService.cleanupExpired();
  }, 5 * 60 * 1000);
}

