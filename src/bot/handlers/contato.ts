import { Context } from 'telegraf';
import { Markup } from 'telegraf';
import { CompanyData } from '../../infra/dataLoader';

export function contatoHandler(data: CompanyData) {
  return (ctx: Context) => {
    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    return ctx.reply(
      `📞 *Informações de Contato*\n\n` +
      `🏢 *${data.company.name}*\n\n` +
      `📍 *Endereço:*\n` +
      `${data.address.street}\n` +
      `${data.address.neighborhood}\n` +
      `${data.address.city} - ${data.address.state}\n` +
      `CEP: ${data.address.zipcode}\n\n` +
      `📞 *Telefone:* ${data.contact.phone}\n` +
      `📱 *WhatsApp:* ${data.contact.whatsapp}\n` +
      `📧 *Email:* ${data.contact.email}\n\n` +
      `🌐 *Website:* ${data.contact.website}\n\n` +
      `*Redes Sociais:*\n` +
      `🔗 Facebook: facebook.com/corretoramontealegre.alfenas\n` +
      `📷 Instagram: @corretoramontealegre\n` +
      `🎥 YouTube: Corretora Monte Alegre\n` +
      `💼 LinkedIn: monte-alegre\n\n` +
      `*Links Úteis:*\n` +
      `📍 Google Maps: https://maps.google.com/?q=Rua+Pres.+Artur+Bernardes,+1047,+Parque+das+Nações,+Alfenas+-+MG\n` +
      `📱 WhatsApp: https://wa.me/5535984093108\n` +
      `📧 Email: mailto:${data.contact.email}`,
      {
        parse_mode: 'Markdown',
        ...keyboard
      }
    );
  };
}
