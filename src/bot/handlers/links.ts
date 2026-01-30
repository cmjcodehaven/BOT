import { Context } from 'telegraf';
import { Markup } from 'telegraf';
import { CompanyData } from '../../infra/dataLoader';

export function linksHandler(data: CompanyData, tipo: string) {
  return (ctx: Context) => {
    let message = '';
    let url = '';
    let keyboard;

    switch (tipo) {
      case 'lancamentos':
        message = `🏗️ *Lançamentos*\n\n` +
          `Descubra os mais novos empreendimentos e oportunidades exclusivas!\n\n` +
          `*O que você encontra:*\n` +
          `• Apartamentos em construção\n` +
          `• Casas em lançamento\n` +
          `• Condomínios fechados\n` +
          `• Oportunidades de investimento\n` +
          `• Condições especiais\n\n` +
          `*Vantagens dos lançamentos:*\n` +
          `✅ Preços promocionais\n` +
          `✅ Financiamento facilitado\n` +
          `✅ Localização estratégica\n` +
          `✅ Projetos modernos\n` +
          `✅ Garantia de entrega`;
        url = 'https://corretoramontealegre.com.br/lancamentos.asp';
        break;

      case 'documentos':
        message = `🧾 *Documentos Necessários*\n\n` +
          `Lista completa dos documentos para compra, venda e locação de imóveis.\n\n` +
          `*Para Compradores:*\n` +
          `• RG e CPF\n` +
          `• Comprovante de renda\n` +
          `• Comprovante de residência\n` +
          `• Declaração de imposto de renda\n` +
          `• Aprovação de financiamento\n\n` +
          `*Para Locatários:*\n` +
          `• RG e CPF\n` +
          `• Comprovante de renda\n` +
          `• Comprovante de residência\n` +
          `• Referências pessoais\n` +
          `• Fiador (se necessário)\n\n` +
          `*Para Vendedores:*\n` +
          `• Documentos do imóvel\n` +
          `• Comprovante de quitação\n` +
          `• IPTU em dia\n` +
          `• Certidões negativas`;
        url = 'https://corretoramontealegre.com.br/documentacao.asp';
        break;

      case 'indicadores':
        message = `🧠 *Indicadores do Mercado*\n\n` +
          `Acompanhe as tendências e indicadores do mercado imobiliário.\n\n` +
          `*Informações disponíveis:*\n` +
          `• Preços médios por região\n` +
          `• Tendências de mercado\n` +
          `• Análise de investimentos\n` +
          `• Relatórios mensais\n` +
          `• Comparativos de preços\n` +
          `• Projeções futuras\n\n` +
          `*Dados atualizados regularmente para ajudar em suas decisões!*`;
        url = 'https://corretoramontealegre.com.br/indicadores.asp';
        break;

      case 'noticias':
        message = `📰 *Notícias e Novidades*\n\n` +
          `Fique por dentro das últimas notícias do mercado imobiliário.\n\n` +
          `*O que você encontra:*\n` +
          `• Novidades do mercado\n` +
          `• Dicas para investidores\n` +
          `• Tendências imobiliárias\n` +
          `• Eventos e lançamentos\n` +
          `• Artigos especializados\n` +
          `• Entrevistas e depoimentos\n\n` +
          `*Mantenha-se informado sobre o mundo imobiliário!*`;
        url = 'https://corretoramontealegre.com.br/blog.asp';
        break;

      default:
        message = `🔗 *Link Externo*\n\nAcesse nosso site para mais informações.`;
        url = data.contact.website;
    }

    keyboard = Markup.inlineKeyboard([
      [Markup.button.url('🌐 Acessar no Site', url)],
      [Markup.button.callback('🔙 VOLTAR AO MENU', 'start')]
    ]);

    return ctx.reply(message, {
      parse_mode: 'Markdown',
      ...keyboard
    });
  };
}
