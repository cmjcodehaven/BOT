# Como Usar o Bot Monte Alegre

**Desenvolvido por:** [CMJ CodeHaven Studio](https://cmjcodehaven.com)

## Primeiros Passos

### 1. Configuração Inicial
```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp env.example .env

# 3. Editar .env com seu token do Telegram
# TELEGRAM_BOT_TOKEN=seu_token_aqui
```

### 2. Executar o Bot
```bash
# Modo desenvolvimento
npm run dev

# Modo produção
npm start
```

## Funcionalidades Principais

### Menu Principal (/start)
- **Comprar**: Imóveis à venda com filtros
- **Alugar**: Imóveis para locação
- **Lançamentos**: Novos empreendimentos
- **Quem Somos**: Informações da empresa
- **Administração de Bens**: Serviços de gestão
- **Contato**: Dados de contato completos
- **Documentos**: Lista de documentos necessários
- **Indicadores**: Dados do mercado imobiliário
- **Notícias**: Últimas novidades
- **Anuncie seu Imóvel**: Formulário de anúncio
- **Buscar por Código**: Busca rápida de imóveis

### Comandos Diretos
- `/start` - Menu principal
- `/help` - Lista de comandos
- `/contato` - Informações de contato
- `/comprar` - Ver imóveis à venda
- `/alugar` - Ver imóveis para locação
- `/quemsomos` - Sobre a empresa
- `/administracao` - Administração de bens
- `/anuncie` - Anuncie seu imóvel
- `/trabalhe` - Trabalhe conosco
- `/codigo 1234` - Buscar imóvel por código

## Personalização

### Modificar Dados da Empresa
Edite o arquivo `src/data/monte-alegre-data.json`:

```json
{
  "company": {
    "name": "Sua Empresa",
    "founded": "2020",
    "description": "Sua descrição..."
  },
  "contact": {
    "phone": "(11) 99999-9999",
    "whatsapp": "(11) 99999-9999",
    "email": "contato@suaempresa.com"
  }
}
```

### Adicionar Novos Handlers
1. Crie um novo arquivo em `src/bot/handlers/`
2. Implemente a função handler
3. Registre no `src/bot/setup.ts`

### Modificar Mensagens
Edite os arquivos em `src/bot/handlers/` para personalizar as mensagens.

## Estrutura de Dados

### Imóveis
```json
{
  "codigo": "1234",
  "bairro": "Centro",
  "preco": "R$ 500.000,00",
  "tipo": "VENDA",
  "thumb": "url_da_imagem",
  "link": "url_do_imovel"
}
```

### Filtros
```json
{
  "cidades": ["Alfenas", "Varginha"],
  "tipos": ["CASA", "APARTAMENTO"],
  "bairros_exemplo": ["Centro", "Jardim América"],
  "faixa_valores_venda": ["R$ 100.000,00", "R$ 200.000,00"]
}
```

## Deploy

### 1. Preparar para Produção
```bash
# Compilar TypeScript
npm run build

# Verificar se não há erros
npm start
```

### 2. Configurar Servidor
- Instalar Node.js 18+
- Configurar variáveis de ambiente
- Usar PM2 para gerenciar processo

### 3. Monitoramento
- Logs em `console.log`
- Verificar status do bot
- Monitorar uso de memória

## Solução de Problemas

### Bot não responde
1. Verificar se o token está correto
2. Verificar se o bot está ativo no @BotFather
3. Verificar logs de erro

### Erro de compilação
1. Verificar versão do Node.js (18+)
2. Executar `npm install` novamente
3. Verificar erros de TypeScript

### Dados não carregam
1. Verificar se `monte-alegre-data.json` existe
2. Verificar sintaxe do JSON
3. Verificar permissões de arquivo

## Suporte

Para suporte técnico:
- **Email**: cmjcodehaven@gmail.com
- **Website**: https://cmjcodehaven.com

## Atualizações

Para atualizar o bot:
1. Fazer backup dos dados
2. Atualizar código
3. Recompilar: `npm run build`
4. Reiniciar: `npm start`

## Próximas Funcionalidades

- [ ] Integração com WhatsApp
- [ ] Painel web de administração
- [ ] Banco de dados para imóveis
- [ ] Sistema de notificações
- [ ] Relatórios de uso
- [ ] Chat com IA

---

**Desenvolvido com excelência pela CMJ CodeHaven Studio**
