import { Context } from 'telegraf';
import { Markup } from 'telegraf';
import { CompanyData } from '../../infra/dataLoader';

export function anuncieHandler(data: CompanyData) {
  return (ctx: Context) => {
    const keyboard = Markup.inlineKeyboard([
      [Markup.button.url('🌐 Formulário no Site', 'https://corretoramontealegre.com.br/administracao-bens.asp')],
      [Markup.button.url('📱 WhatsApp', `https://wa.me/55${data.contact.whatsapp.replace(/\D/g, '')}`)],
      [Markup.button.callback('📞 Contato', 'contato')],
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    return ctx.reply(
      `🏷️ *Anuncie seu Imóvel*\n\n` +
      `📝 *${data.forms.anuncie_seu_imovel.description}*\n\n` +
      `*Dados necessários:*\n` +
      `• Nome completo\n` +
      `• Telefone para contato\n` +
      `• Email\n` +
      `• Descrição do imóvel\n` +
      `• Localização\n` +
      `• Preço desejado\n` +
      `• Fotos (opcional)\n\n` +
      `*Como funciona:*\n` +
      `1️⃣ Envie seus dados\n` +
      `2️⃣ Nossa equipe analisa\n` +
      `3️⃣ Entramos em contato\n` +
      `4️⃣ Avaliamos o imóvel\n` +
      `5️⃣ Iniciamos a divulgação\n\n` +
      `*Vantagens de anunciar conosco:*\n` +
      `✅ Alcance maior de compradores\n` +
      `✅ Marketing profissional\n` +
      `✅ Suporte especializado\n` +
      `✅ Transparência total\n` +
      `✅ Sem custos ocultos\n\n` +
      `*Escolha a melhor forma de contato:*`,
      {
        parse_mode: 'Markdown',
        ...keyboard
      }
    );
  };
}
