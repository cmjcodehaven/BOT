import { Telegraf } from 'telegraf';
import { ReminderTimer } from '../types';
import { reminderKeyboard } from './keyboards';

export class ReminderService {
  private reminders = new Map<number, ReminderTimer>();
  private bot: Telegraf;
  private reminderMessages = [
    "Oi! 😊 Ainda estou aqui para te ajudar! Que tal escolher uma opção?",
    "Olá! 👋 Vimos que você ainda não selecionou um canal de atendimento. Posso te ajudar?",
    "Oi! 😉 Estou esperando você! Escolha uma opção ou digite um número (1 a 9).",
    "Olá! 🤗 Não se esqueça que estou aqui para te ajudar com seus imóveis!",
    "Oi! 😊 Que tal continuar nossa conversa? Estou aqui para te ajudar!"
  ];

  constructor(bot: Telegraf) {
    this.bot = bot;
  }

  // Criar lembrete para um usuário
  criarLembrete(chatId: number): void {
    // Cancelar lembrete existente se houver
    this.cancelarLembrete(chatId);

    const timeout = setTimeout(() => {
      this.enviarLembrete(chatId);
    }, 5 * 60 * 1000); // 5 minutos

    this.reminders.set(chatId, {
      chatId,
      timeout,
      sent: false
    });
  }

  // Cancelar lembrete existente
  cancelarLembrete(chatId: number): void {
    const reminder = this.reminders.get(chatId);
    if (reminder) {
      clearTimeout(reminder.timeout);
      this.reminders.delete(chatId);
    }
  }

  // Enviar lembrete
  private async enviarLembrete(chatId: number): Promise<void> {
    const reminder = this.reminders.get(chatId);
    if (!reminder || reminder.sent) return;

    try {
      // Escolher mensagem aleatória
      const randomMessage = this.reminderMessages[
        Math.floor(Math.random() * this.reminderMessages.length)
      ];

      await this.bot.telegram.sendMessage(
        chatId,
        randomMessage + '\n\n' +
        'Toque em \'📋 Canais de Atendimento\' ou digite um número (1 a 9). 😉',
        { ...reminderKeyboard() }
      );

      reminder.sent = true;
    } catch (error) {
      console.error('Erro ao enviar lembrete:', error);
    }
  }

  // Atualizar atividade do usuário (cancelar lembrete)
  atualizarAtividade(chatId: number): void {
    this.cancelarLembrete(chatId);
    this.criarLembrete(chatId);
  }

  // Limpar todos os lembretes
  limparTodos(): void {
    for (const [chatId, reminder] of this.reminders) {
      clearTimeout(reminder.timeout);
    }
    this.reminders.clear();
  }
}

