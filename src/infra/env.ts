import { config as dotenvConfig } from 'dotenv';
import { z } from 'zod';

// CRÍTICO: Carregar variáveis de ambiente do arquivo .env
dotenvConfig();

const envSchema = z.object({
  TELEGRAM_BOT_TOKEN: z.string().min(1, 'TELEGRAM_BOT_TOKEN é obrigatório').optional(),
  USE_WEBHOOK: z.string().optional().default('false'),
  PORT: z.string().optional().default('3000'),
  NODE_ENV: z.string().optional().default('development'),
  // WhatsApp Cloud API
  WHATSAPP_TOKEN: z.string().optional(),
  WHATSAPP_PHONE_NUMBER_ID: z.string().optional(),
  WHATSAPP_VERIFY_TOKEN: z.string().optional(),
  // OpenAI
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().optional().default('gpt-4o-mini'),
  // Bot config
  BOT_BRAND_NAME: z.string().optional().default('Monte Alegre'),
});

export const env = envSchema.parse(process.env);

export const config = {
  token: env.TELEGRAM_BOT_TOKEN || '8442975816:AAF26GFR8lzwAd2pSv1tTaujgpxoSpEnkwE',
  useWebhook: env.USE_WEBHOOK === 'true',
  port: parseInt(env.PORT),
  isDevelopment: env.NODE_ENV === 'development',
  isProduction: env.NODE_ENV === 'production',
  // WhatsApp
  whatsapp: {
    token: env.WHATSAPP_TOKEN || '',
    phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID || '',
    verifyToken: env.WHATSAPP_VERIFY_TOKEN || '',
  },
  // OpenAI
  openai: {
    apiKey: env.OPENAI_API_KEY || '',
    model: env.OPENAI_MODEL,
  },
  // Bot
  botBrandName: env.BOT_BRAND_NAME,
};
