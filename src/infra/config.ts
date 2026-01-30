import { config } from 'dotenv';

// Carregar variáveis de ambiente
config();

export const botConfig = {
  token: process.env.TELEGRAM_BOT_TOKEN || '8442975816:AAF26GFR8lzwAd2pSv1tTaujgpxoSpEnkwE',
  apiBaseUrl: process.env.API_BASE_URL || 'https://corretoramontealegre.com.br',
  nodeEnv: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  witToken: process.env.WIT_AI_TOKEN || 'ZLW5DFC2F2P7XO2NYZSDCYNIPYVNRXVE'
};

export const validateConfig = (): boolean => {
  if (!botConfig.token) {
    console.error('❌ TELEGRAM_BOT_TOKEN não encontrado!');
    console.error('   Defina o token no arquivo .env');
    return false;
  }

  if (botConfig.token.length < 10) {
    console.error('❌ Token do Telegram inválido!');
    return false;
  }

  return true;
};
