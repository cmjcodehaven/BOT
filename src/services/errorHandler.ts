export class ErrorHandler {
  // Tratar erros de validação
  static handleValidationError(errors: string[]): string {
    if (errors.length === 1) {
      return `❌ ${errors[0]}`;
    }
    
    let message = '❌ Encontrei alguns problemas:\n\n';
    errors.forEach((error, index) => {
      message += `${index + 1}) ${error}\n`;
    });
    message += '\nPor favor, corrija e tente novamente.';
    
    return message;
  }

  // Tratar erros de API
  static handleApiError(error: any): string {
    console.error('Erro de API:', error);
    
    if (error.code === 'ECONNREFUSED') {
      return '❌ Serviço temporariamente indisponível. Tente novamente em alguns minutos.';
    }
    
    if (error.code === 'ETIMEDOUT') {
      return '❌ A operação demorou muito para responder. Tente novamente.';
    }
    
    if (error.response?.status === 404) {
      return '❌ Recurso não encontrado. Verifique os dados e tente novamente.';
    }
    
    if (error.response?.status === 500) {
      return '❌ Erro interno do servidor. Tente novamente mais tarde.';
    }
    
    if (error.response?.status >= 400 && error.response?.status < 500) {
      return '❌ Dados inválidos. Verifique as informações e tente novamente.';
    }
    
    return '❌ Ocorreu um erro inesperado. Tente novamente mais tarde.';
  }

  // Tratar erros de rede
  static handleNetworkError(error: any): string {
    console.error('Erro de rede:', error);
    
    if (error.code === 'ENOTFOUND') {
      return '❌ Problema de conexão. Verifique sua internet e tente novamente.';
    }
    
    if (error.code === 'ECONNRESET') {
      return '❌ Conexão interrompida. Tente novamente.';
    }
    
    return '❌ Problema de conexão. Tente novamente em alguns minutos.';
  }

  // Tratar erros de timeout
  static handleTimeoutError(): string {
    return '⏰ A operação demorou muito para responder. Tente novamente.';
  }

  // Tratar erros de validação de dados
  static handleDataValidationError(field: string, value: any): string {
    const suggestions: { [key: string]: string } = {
      'telefone': 'Use o formato: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX',
      'email': 'Use o formato: exemplo@email.com',
      'nome': 'Use apenas letras, espaços, hífens e apostrofes',
      'codigo': 'Use apenas números (3 a 6 dígitos)'
    };
    
    const suggestion = suggestions[field] || 'Verifique o formato e tente novamente';
    
    return `❌ ${field} inválido(a). ${suggestion}`;
  }

  // Tratar erros de estado do usuário
  static handleUserStateError(step: string): string {
    const messages: { [key: string]: string } = {
      'anuncie_nome': 'Por favor, digite seu nome completo para continuar.',
      'anuncie_telefone': 'Por favor, digite seu telefone para continuar.',
      'anuncie_email': 'Por favor, digite seu email para continuar.',
      'busca_codigo': 'Por favor, digite o código do imóvel para continuar.'
    };
    
    return messages[step] || 'Por favor, complete a operação atual antes de continuar.';
  }

  // Tratar erros de rate limit
  static handleRateLimitError(): string {
    return '⏰ Muitas interações! Aguarde alguns segundos antes de continuar.';
  }

  // Tratar erros de permissão
  static handlePermissionError(): string {
    return '❌ Você não tem permissão para realizar esta ação.';
  }

  // Tratar erros de callback duplicado
  static handleDuplicateCallbackError(): string {
    return '⚠️ Ação já processada. Aguarde um momento antes de tentar novamente.';
  }

  // Tratar erros de dados não encontrados
  static handleNotFoundError(resource: string): string {
    const messages: { [key: string]: string } = {
      'imovel': '😔 Imóvel não encontrado. Verifique o código e tente novamente.',
      'usuario': 'Usuário não encontrado.',
      'dados': 'Dados não encontrados.'
    };
    
    return messages[resource] || 'Recurso não encontrado.';
  }

  // Tratar erros de sistema
  static handleSystemError(error: any): string {
    console.error('Erro de sistema:', error);
    
    // Log do erro para monitoramento
    this.logError(error);
    
    return '❌ Erro interno do sistema. Nossa equipe foi notificada. Tente novamente mais tarde.';
  }

  // Log de erros para monitoramento
  private static logError(error: any): void {
    const errorLog = {
      timestamp: new Date().toISOString(),
      error: {
        message: error.message,
        stack: error.stack,
        code: error.code,
        status: error.status || error.response?.status
      },
      context: {
        type: 'system_error'
      }
    };
    
    // Aqui você pode integrar com serviços de monitoramento como Sentry, LogRocket, etc.
    console.error('ERROR_LOG:', JSON.stringify(errorLog, null, 2));
  }

  // Tratar erros de validação de formulário
  static handleFormValidationError(field: string, value: any, rule: string): string {
    const fieldNames: { [key: string]: string } = {
      'nome': 'Nome',
      'telefone': 'Telefone',
      'email': 'Email',
      'obs': 'Descrição do imóvel'
    };
    
    const fieldName = fieldNames[field] || field;
    
    const ruleMessages: { [key: string]: string } = {
      'required': `${fieldName} é obrigatório.`,
      'min_length': `${fieldName} deve ter pelo menos 2 caracteres.`,
      'max_length': `${fieldName} muito longo.`,
      'format': `${fieldName} tem formato inválido.`,
      'pattern': `${fieldName} não atende aos critérios.`
    };
    
    return `❌ ${ruleMessages[rule] || 'Campo inválido'}`;
  }

  // Tratar erros de integração com APIs externas
  static handleExternalApiError(service: string, error: any): string {
    console.error(`Erro na API ${service}:`, error);
    
    const serviceMessages: { [key: string]: string } = {
      'wit_ai': 'Serviço de IA temporariamente indisponível. Use os botões para navegar.',
      'telegram': 'Problema com o Telegram. Tente novamente.',
      'corretora_api': 'Sistema da corretora temporariamente indisponível.'
    };
    
    return `❌ ${serviceMessages[service] || 'Serviço externo indisponível'}. Tente novamente mais tarde.`;
  }
}
