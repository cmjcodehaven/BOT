export class ValidationService {
  // Validar telefone brasileiro
  static validatePhone(phone: string): { valid: boolean; formatted?: string; error?: string } {
    // Remove todos os caracteres não numéricos
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Verifica se tem 10 ou 11 dígitos
    if (cleanPhone.length < 10 || cleanPhone.length > 11) {
      return {
        valid: false,
        error: 'Telefone deve ter 10 ou 11 dígitos (com DDD)'
      };
    }
    
    // Verifica se começa com DDD válido (11-99)
    const ddd = cleanPhone.substring(0, 2);
    if (parseInt(ddd) < 11 || parseInt(ddd) > 99) {
      return {
        valid: false,
        error: 'DDD inválido. Use um DDD válido (11-99)'
      };
    }
    
    // Formatar telefone
    const formatted = cleanPhone.length === 11 
      ? `(${cleanPhone.substring(0, 2)}) ${cleanPhone.substring(2, 7)}-${cleanPhone.substring(7)}`
      : `(${cleanPhone.substring(0, 2)}) ${cleanPhone.substring(2, 6)}-${cleanPhone.substring(6)}`;
    
    return {
      valid: true,
      formatted
    };
  }

  // Validar email
  static validateEmail(email: string): { valid: boolean; error?: string } {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
      return {
        valid: false,
        error: 'Email inválido. Use o formato: exemplo@email.com'
      };
    }
    
    // Verificar domínios comuns inválidos
    const invalidDomains = ['teste.com', 'exemplo.com', 'email.com'];
    const domain = email.split('@')[1].toLowerCase();
    
    if (invalidDomains.includes(domain)) {
      return {
        valid: false,
        error: 'Por favor, use um email válido e real'
      };
    }
    
    return { valid: true };
  }

  // Validar nome
  static validateName(name: string): { valid: boolean; formatted?: string; error?: string } {
    const trimmedName = name.trim();
    
    if (trimmedName.length < 2) {
      return {
        valid: false,
        error: 'Nome deve ter pelo menos 2 caracteres'
      };
    }
    
    if (trimmedName.length > 100) {
      return {
        valid: false,
        error: 'Nome muito longo. Use no máximo 100 caracteres'
      };
    }
    
    // Verificar se contém apenas letras, espaços e caracteres especiais válidos
    const nameRegex = /^[a-zA-ZÀ-ÿ\s'-]+$/;
    if (!nameRegex.test(trimmedName)) {
      return {
        valid: false,
        error: 'Nome deve conter apenas letras, espaços, hífens e apostrofes'
      };
    }
    
    // Capitalizar primeira letra de cada palavra
    const formatted = trimmedName
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    
    return {
      valid: true,
      formatted
    };
  }

  // Validar código de imóvel
  static validatePropertyCode(code: string): { valid: boolean; cleanCode?: string; error?: string } {
    const cleanCode = code.replace(/\D/g, '');
    
    if (!cleanCode) {
      return {
        valid: false,
        error: 'Código deve conter apenas números'
      };
    }
    
    if (cleanCode.length < 3 || cleanCode.length > 6) {
      return {
        valid: false,
        error: 'Código deve ter entre 3 e 6 dígitos'
      };
    }
    
    // Verificar se não é uma sequência inválida
    const invalidSequences = ['000', '111', '222', '333', '444', '555', '666', '777', '888', '999'];
    if (invalidSequences.includes(cleanCode)) {
      return {
        valid: false,
        error: 'Código inválido. Tente outro código'
      };
    }
    
    return {
      valid: true,
      cleanCode
    };
  }

  // Validar descrição de imóvel
  static validatePropertyDescription(description: string): { valid: boolean; formatted?: string; error?: string } {
    const trimmed = description.trim();
    
    if (trimmed.length > 500) {
      return {
        valid: false,
        error: 'Descrição muito longa. Use no máximo 500 caracteres'
      };
    }
    
    // Verificar se não contém apenas caracteres especiais
    if (trimmed.length > 0 && /^[^a-zA-ZÀ-ÿ0-9]+$/.test(trimmed)) {
      return {
        valid: false,
        error: 'Descrição deve conter pelo menos algumas letras ou números'
      };
    }
    
    return {
      valid: true,
      formatted: trimmed
    };
  }

  // Validar dados completos do anúncio
  static validateAnuncieData(data: {
    nome?: string;
    telefone?: string;
    email?: string;
    obs?: string;
  }): { valid: boolean; errors: string[]; formatted?: any } {
    const errors: string[] = [];
    const formatted: any = {};
    
    // Validar nome
    if (data.nome) {
      const nameValidation = this.validateName(data.nome);
      if (!nameValidation.valid) {
        errors.push(nameValidation.error!);
      } else {
        formatted.nome = nameValidation.formatted;
      }
    } else {
      errors.push('Nome é obrigatório');
    }
    
    // Validar telefone
    if (data.telefone) {
      const phoneValidation = this.validatePhone(data.telefone);
      if (!phoneValidation.valid) {
        errors.push(phoneValidation.error!);
      } else {
        formatted.telefone = phoneValidation.formatted;
      }
    } else {
      errors.push('Telefone é obrigatório');
    }
    
    // Validar email
    if (data.email) {
      const emailValidation = this.validateEmail(data.email);
      if (!emailValidation.valid) {
        errors.push(emailValidation.error!);
      } else {
        formatted.email = data.email.toLowerCase();
      }
    } else {
      errors.push('Email é obrigatório');
    }
    
    // Validar descrição (opcional)
    if (data.obs) {
      const descValidation = this.validatePropertyDescription(data.obs);
      if (!descValidation.valid) {
        errors.push(descValidation.error!);
      } else {
        formatted.obs = descValidation.formatted;
      }
    }
    
    return {
      valid: errors.length === 0,
      errors,
      formatted: errors.length === 0 ? formatted : undefined
    };
  }
}
