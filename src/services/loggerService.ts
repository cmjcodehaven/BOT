export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: any;
  userId?: number;
  action?: string;
  error?: any;
}

export class LoggerService {
  private static instance: LoggerService;
  private logs: LogEntry[] = [];
  private maxLogs = 1000;
  private currentLevel = LogLevel.INFO;

  private constructor() {}

  static getInstance(): LoggerService {
    if (!LoggerService.instance) {
      LoggerService.instance = new LoggerService();
    }
    return LoggerService.instance;
  }

  // Configurar nível de log
  setLevel(level: LogLevel): void {
    this.currentLevel = level;
  }

  // Log de debug
  debug(message: string, context?: any, userId?: number, action?: string): void {
    this.log(LogLevel.DEBUG, message, context, userId, action);
  }

  // Log de informação
  info(message: string, context?: any, userId?: number, action?: string): void {
    this.log(LogLevel.INFO, message, context, userId, action);
  }

  // Log de aviso
  warn(message: string, context?: any, userId?: number, action?: string): void {
    this.log(LogLevel.WARN, message, context, userId, action);
  }

  // Log de erro
  error(message: string, error?: any, context?: any, userId?: number, action?: string): void {
    this.log(LogLevel.ERROR, message, context, userId, action, error);
  }

  // Log fatal
  fatal(message: string, error?: any, context?: any, userId?: number, action?: string): void {
    this.log(LogLevel.FATAL, message, context, userId, action, error);
  }

  // Método principal de log
  private log(
    level: LogLevel, 
    message: string, 
    context?: any, 
    userId?: number, 
    action?: string, 
    error?: any
  ): void {
    if (level < this.currentLevel) return;

    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      userId,
      action,
      error
    };

    this.logs.push(logEntry);

    // Manter apenas os últimos logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Log no console com cores
    this.logToConsole(logEntry);
  }

  // Log no console com cores
  private logToConsole(entry: LogEntry): void {
    const levelNames = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'];
    const colors = {
      [LogLevel.DEBUG]: '\x1b[36m', // Cyan
      [LogLevel.INFO]: '\x1b[32m',  // Green
      [LogLevel.WARN]: '\x1b[33m',  // Yellow
      [LogLevel.ERROR]: '\x1b[31m', // Red
      [LogLevel.FATAL]: '\x1b[35m'  // Magenta
    };
    const reset = '\x1b[0m';

    const levelName = levelNames[entry.level];
    const color = colors[entry.level];
    const timestamp = entry.timestamp;
    const userId = entry.userId ? ` [User: ${entry.userId}]` : '';
    const action = entry.action ? ` [Action: ${entry.action}]` : '';
    const context = entry.context ? ` [Context: ${JSON.stringify(entry.context)}]` : '';
    const error = entry.error ? ` [Error: ${JSON.stringify(entry.error)}]` : '';

    console.log(
      `${color}[${timestamp}] ${levelName}${reset}${userId}${action}${context}${error} ${entry.message}`
    );
  }

  // Obter logs por nível
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter(log => log.level === level);
  }

  // Obter logs por usuário
  getLogsByUser(userId: number): LogEntry[] {
    return this.logs.filter(log => log.userId === userId);
  }

  // Obter logs por ação
  getLogsByAction(action: string): LogEntry[] {
    return this.logs.filter(log => log.action === action);
  }

  // Obter logs recentes
  getRecentLogs(count: number = 100): LogEntry[] {
    return this.logs.slice(-count);
  }

  // Obter logs por período
  getLogsByPeriod(startTime: Date, endTime: Date): LogEntry[] {
    return this.logs.filter(log => {
      const logTime = new Date(log.timestamp);
      return logTime >= startTime && logTime <= endTime;
    });
  }

  // Obter estatísticas de logs
  getLogStats(): {
    totalLogs: number;
    logsByLevel: { [key: string]: number };
    logsByUser: { [key: number]: number };
    logsByAction: { [key: string]: number };
    errorRate: number;
  } {
    const logsByLevel: { [key: string]: number } = {};
    const logsByUser: { [key: number]: number } = {};
    const logsByAction: { [key: string]: number } = {};
    let errorCount = 0;

    this.logs.forEach(log => {
      const levelName = LogLevel[log.level];
      logsByLevel[levelName] = (logsByLevel[levelName] || 0) + 1;

      if (log.userId) {
        logsByUser[log.userId] = (logsByUser[log.userId] || 0) + 1;
      }

      if (log.action) {
        logsByAction[log.action] = (logsByAction[log.action] || 0) + 1;
      }

      if (log.level >= LogLevel.ERROR) {
        errorCount++;
      }
    });

    const errorRate = this.logs.length > 0 ? (errorCount / this.logs.length) * 100 : 0;

    return {
      totalLogs: this.logs.length,
      logsByLevel,
      logsByUser,
      logsByAction,
      errorRate
    };
  }

  // Limpar logs antigos
  cleanupOldLogs(hours: number = 24): void {
    const cutoffTime = new Date(Date.now() - (hours * 60 * 60 * 1000));
    this.logs = this.logs.filter(log => new Date(log.timestamp) > cutoffTime);
  }

  // Exportar logs
  exportLogs(): LogEntry[] {
    return [...this.logs];
  }

  // Log de interação do usuário
  logUserInteraction(userId: number, action: string, success: boolean, context?: any): void {
    const level = success ? LogLevel.INFO : LogLevel.ERROR;
    const message = `User interaction: ${action} - ${success ? 'SUCCESS' : 'FAILED'}`;
    
    this.log(level, message, context, userId, action);
  }

  // Log de erro de sistema
  logSystemError(error: any, context?: any): void {
    this.error('System error occurred', error, context);
  }

  // Log de performance
  logPerformance(action: string, duration: number, userId?: number): void {
    const message = `Performance: ${action} took ${duration}ms`;
    this.info(message, { duration }, userId, action);
  }

  // Log de métricas
  logMetrics(metrics: any, userId?: number): void {
    this.info('Metrics update', metrics, userId, 'metrics');
  }
}

// Exportar instância singleton
export const loggerService = LoggerService.getInstance();
