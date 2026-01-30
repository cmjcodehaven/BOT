export interface UserInteraction {
  userId: number;
  action: string;
  timestamp: number;
  success: boolean;
  error?: string;
  metadata?: any;
}

export interface BotMetrics {
  totalUsers: number;
  totalInteractions: number;
  successfulInteractions: number;
  failedInteractions: number;
  mostUsedFeatures: { [key: string]: number };
  hourlyStats: { [key: string]: number };
  dailyStats: { [key: string]: number };
  errorRate: number;
  averageResponseTime: number;
}

export class MetricsService {
  private interactions: UserInteraction[] = [];
  private users = new Set<number>();
  private responseTimes: number[] = [];
  private startTime = Date.now();

  // Registrar interação do usuário
  recordInteraction(
    userId: number, 
    action: string, 
    success: boolean, 
    error?: string, 
    metadata?: any
  ): void {
    const interaction: UserInteraction = {
      userId,
      action,
      timestamp: Date.now(),
      success,
      error,
      metadata
    };

    this.interactions.push(interaction);
    this.users.add(userId);

    // Manter apenas as últimas 1000 interações para performance
    if (this.interactions.length > 1000) {
      this.interactions = this.interactions.slice(-1000);
    }
  }

  // Registrar tempo de resposta
  recordResponseTime(responseTime: number): void {
    this.responseTimes.push(responseTime);
    
    // Manter apenas os últimos 100 tempos de resposta
    if (this.responseTimes.length > 100) {
      this.responseTimes = this.responseTimes.slice(-100);
    }
  }

  // Obter métricas gerais
  getMetrics(): BotMetrics {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);
    const oneDayAgo = now - (24 * 60 * 60 * 1000);

    // Filtrar interações por período
    const recentInteractions = this.interactions.filter(i => i.timestamp >= oneHourAgo);
    const dailyInteractions = this.interactions.filter(i => i.timestamp >= oneDayAgo);

    // Contar interações por ação
    const actionCounts: { [key: string]: number } = {};
    this.interactions.forEach(interaction => {
      actionCounts[interaction.action] = (actionCounts[interaction.action] || 0) + 1;
    });

    // Estatísticas por hora
    const hourlyStats: { [key: string]: number } = {};
    recentInteractions.forEach(interaction => {
      const hour = new Date(interaction.timestamp).getHours();
      hourlyStats[hour.toString()] = (hourlyStats[hour.toString()] || 0) + 1;
    });

    // Estatísticas por dia
    const dailyStats: { [key: string]: number } = {};
    dailyInteractions.forEach(interaction => {
      const day = new Date(interaction.timestamp).toDateString();
      dailyStats[day] = (dailyStats[day] || 0) + 1;
    });

    // Calcular métricas
    const totalInteractions = this.interactions.length;
    const successfulInteractions = this.interactions.filter(i => i.success).length;
    const failedInteractions = totalInteractions - successfulInteractions;
    const errorRate = totalInteractions > 0 ? (failedInteractions / totalInteractions) * 100 : 0;
    const averageResponseTime = this.responseTimes.length > 0 
      ? this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length 
      : 0;

    return {
      totalUsers: this.users.size,
      totalInteractions,
      successfulInteractions,
      failedInteractions,
      mostUsedFeatures: actionCounts,
      hourlyStats,
      dailyStats,
      errorRate,
      averageResponseTime
    };
  }

  // Obter estatísticas de um usuário específico
  getUserStats(userId: number): {
    totalInteractions: number;
    successfulInteractions: number;
    failedInteractions: number;
    mostUsedActions: { [key: string]: number };
    lastActivity: number;
  } {
    const userInteractions = this.interactions.filter(i => i.userId === userId);
    const successfulInteractions = userInteractions.filter(i => i.success).length;
    const failedInteractions = userInteractions.length - successfulInteractions;

    const actionCounts: { [key: string]: number } = {};
    userInteractions.forEach(interaction => {
      actionCounts[interaction.action] = (actionCounts[interaction.action] || 0) + 1;
    });

    const lastActivity = userInteractions.length > 0 
      ? Math.max(...userInteractions.map(i => i.timestamp))
      : 0;

    return {
      totalInteractions: userInteractions.length,
      successfulInteractions,
      failedInteractions,
      mostUsedActions: actionCounts,
      lastActivity
    };
  }

  // Obter estatísticas de performance
  getPerformanceStats(): {
    averageResponseTime: number;
    maxResponseTime: number;
    minResponseTime: number;
    uptime: number;
    interactionsPerMinute: number;
  } {
    const now = Date.now();
    const uptime = now - this.startTime;
    const uptimeMinutes = uptime / (1000 * 60);
    const interactionsPerMinute = uptimeMinutes > 0 ? this.interactions.length / uptimeMinutes : 0;

    return {
      averageResponseTime: this.responseTimes.length > 0 
        ? this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length 
        : 0,
      maxResponseTime: this.responseTimes.length > 0 ? Math.max(...this.responseTimes) : 0,
      minResponseTime: this.responseTimes.length > 0 ? Math.min(...this.responseTimes) : 0,
      uptime,
      interactionsPerMinute
    };
  }

  // Obter relatório de erros
  getErrorReport(): {
    totalErrors: number;
    errorsByType: { [key: string]: number };
    recentErrors: UserInteraction[];
    errorRate: number;
  } {
    const failedInteractions = this.interactions.filter(i => !i.success);
    const errorTypes: { [key: string]: number } = {};
    
    failedInteractions.forEach(interaction => {
      const errorType = interaction.error || 'unknown';
      errorTypes[errorType] = (errorTypes[errorType] || 0) + 1;
    });

    const recentErrors = failedInteractions
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 10);

    const errorRate = this.interactions.length > 0 
      ? (failedInteractions.length / this.interactions.length) * 100 
      : 0;

    return {
      totalErrors: failedInteractions.length,
      errorsByType: errorTypes,
      recentErrors,
      errorRate
    };
  }

  // Limpar dados antigos (manter apenas últimos 7 dias)
  cleanupOldData(): void {
    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    this.interactions = this.interactions.filter(i => i.timestamp >= sevenDaysAgo);
  }

  // Exportar dados para análise
  exportData(): {
    interactions: UserInteraction[];
    metrics: BotMetrics;
    performance: any;
    errors: any;
  } {
    return {
      interactions: this.interactions,
      metrics: this.getMetrics(),
      performance: this.getPerformanceStats(),
      errors: this.getErrorReport()
    };
  }

  // Obter estatísticas em tempo real
  getRealTimeStats(): {
    activeUsers: number;
    interactionsLastHour: number;
    errorRateLastHour: number;
    averageResponseTime: number;
  } {
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    const recentInteractions = this.interactions.filter(i => i.timestamp >= oneHourAgo);
    const recentErrors = recentInteractions.filter(i => !i.success).length;
    const errorRateLastHour = recentInteractions.length > 0 
      ? (recentErrors / recentInteractions.length) * 100 
      : 0;

    return {
      activeUsers: this.users.size,
      interactionsLastHour: recentInteractions.length,
      errorRateLastHour,
      averageResponseTime: this.responseTimes.length > 0 
        ? this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length 
        : 0
    };
  }
}
