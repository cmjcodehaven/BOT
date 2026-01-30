# 🤖 Bot da Imobiliária Monte Alegre

Bot inteligente multi-canal (Telegram + WhatsApp) desenvolvido para a **Corretora Monte Alegre**, especializado em imóveis com funcionalidades avançadas de busca, filtros e atendimento humanizado com IA.

## ✨ Funcionalidades

### 🏠 **Busca de Imóveis**
- **Comprar** e **Alugar** imóveis
- **Filtros inteligentes** por cidade, bairro, tipo e preço
- **Busca por código** de imóvel
- **Seleção contextual** de imóveis específicos

### 🧠 **Inteligência Artificial**
- **OpenAI (ChatGPT)** para respostas inteligentes e contextualizadas
- **Memória de conversa** por usuário (últimas 10 mensagens, TTL 30 min)
- **Respostas humanizadas** e personalizadas
- **Contexto mantido** entre interações

### 📱 **Multi-Canal**
- **Telegram Bot** - Funcionalidades completas de busca e navegação
- **WhatsApp Business API** - Atendimento via WhatsApp com IA

### 🔧 **Funcionalidades Avançadas**
- **Sistema de anúncios** de imóveis
- **Agendamento de visitas** (preparado)
- **Sistema de favoritos** (preparado)
- **Simulação de financiamento** (preparado)
- **Notificações personalizadas** (preparado)

## 🚀 Tecnologias

- **Node.js** + **TypeScript**
- **Telegraf** (framework do Telegram)
- **Express** (servidor HTTP para webhooks)
- **OpenAI API** (ChatGPT para respostas inteligentes)
- **WhatsApp Cloud API** (integração WhatsApp Business)
- **Axios** (requisições HTTP)
- **Zod** (validação de dados)
- **dotenv** (variáveis de ambiente)

## 📦 Instalação

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Token do Bot do Telegram
- Token do WhatsApp Business API (Meta for Developers)
- Chave da API OpenAI
- Conta no Meta for Developers (para WhatsApp)

### Passos

1. **Clone o repositório**
```bash
git clone https://github.com/JuniorSixx/MonteAlegre.git
cd MonteAlegre
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp env.example .env
# Edite o arquivo .env com suas configurações
```

4. **Compile o projeto**
```bash
npm run build
```

5. **Inicie o bot**
```bash
npm run dev    # Desenvolvimento
npm start      # Produção
```

## ⚙️ Configuração

### Variáveis de Ambiente (.env)

```env
# Telegram
TELEGRAM_BOT_TOKEN=seu_token_telegram_aqui

# Servidor
PORT=3000
NODE_ENV=development

# WhatsApp Cloud API
WHATSAPP_TOKEN=seu_token_whatsapp_aqui
WHATSAPP_PHONE_NUMBER_ID=seu_phone_number_id
WHATSAPP_VERIFY_TOKEN=seu_verify_token_aqui

# OpenAI
OPENAI_API_KEY=sua_chave_openai_aqui
OPENAI_MODEL=gpt-4o-mini

# Configurações
BOT_BRAND_NAME=Monte Alegre
API_BASE_URL=https://corretoramontealegre.com.br
```

### Configuração do WhatsApp Webhook

1. **Acesse Meta for Developers**
   - URL: https://developers.facebook.com/
   - Faça login com sua conta

2. **Configure o Webhook**
   - Vá em **WhatsApp > Configuração da API**
   - Role até a seção **"Webhooks"**
   - Clique em **"Configurar webhooks"** ou **"Editar"**

3. **Preencha os Dados**
   - **Callback URL**: `https://seu-dominio.com/webhook` (ou use ngrok para testes locais)
   - **Verify Token**: O mesmo valor de `WHATSAPP_VERIFY_TOKEN` no `.env`
   - Clique em **"Verificar e salvar"**

4. **⚠️ CRÍTICO: Configurar Campos de Assinatura**
   - Procure por **"Campos de assinatura"** ou **"Subscription fields"**
   - **MARQUE**: `messages` ✅
   - Clique em **"Salvar"** ou **"Atualizar"**

5. **Adicionar Números de Teste (Desenvolvimento)**
   - Vá em **WhatsApp > Configuração da API**
   - Role até **"Destinatários de teste"** ou **"Test recipients"**
   - Adicione os números que receberão mensagens durante os testes

### Testando Localmente com ngrok

Para testar o webhook do WhatsApp localmente:

1. **Instale o ngrok**
   ```bash
   npm install -g ngrok
   # ou
   choco install ngrok  # Windows
   ```

2. **Configure o authtoken** (primeira vez)
   ```bash
   ngrok config add-authtoken SEU_TOKEN_AQUI
   ```

3. **Inicie o túnel**
   ```bash
   ngrok http 3000
   ```

4. **Use a URL do ngrok no Meta**
   - Copie a URL HTTPS (ex: `https://abc123.ngrok-free.app`)
   - Use no Callback URL: `https://abc123.ngrok-free.app/webhook`

### Estrutura do Projeto

```
src/
├── app.ts                    # Ponto de entrada principal
├── bot/                      # Código do bot Telegram
│   ├── handlers/             # Handlers de comandos
│   ├── keyboards.ts          # Teclados inline
│   ├── middlewares.ts        # Middlewares do bot
│   └── setup.ts              # Configuração do bot
├── channels/                  # Canais de comunicação
│   └── whatsapp/             # Integração WhatsApp
│       ├── webhook.ts         # Handler do webhook
│       └── sendMessage.ts     # Envio de mensagens
├── services/                  # Serviços
│   ├── openaiService.ts      # Integração OpenAI
│   ├── memoryService.ts       # Memória de conversa
│   ├── loggerService.ts      # Sistema de logs
│   └── ...
├── data/                      # Dados do bot
│   └── monte-alegre-bot-data.json
└── types/                     # Definições TypeScript
    └── index.ts
```

## 🎯 Como Usar

### Telegram

#### Comandos Principais
- `/start` - Iniciar o bot
- Digite **números** (1, 2, 3...) para navegar
- Digite **texto livre** para busca inteligente

#### Exemplos de Conversa
```
Usuário: oi
Bot: Olá! Sou o assistente da Corretora Monte Alegre...

Usuário: quero uma casa
Bot: Que legal! Você quer comprar ou alugar?

Usuário: comprar
Bot: Perfeito! Vou te ajudar a encontrar o imóvel ideal...

Usuário: quero o 1
Bot: 🏠 IMÓVEL SELECIONADO! [detalhes do imóvel]
```

### WhatsApp

O bot responde automaticamente a mensagens de texto no WhatsApp:

```
Usuário: Olá, quero ver imóveis
Bot: Olá! Como posso ajudá-lo hoje? Está procurando um imóvel específico? 😊

Usuário: Quero uma casa em Alfenas
Bot: Ótimo! Para ajudá-lo melhor, você pode me informar em qual bairro está interessado? Além disso, qual é a sua faixa de preço?
```

## 🔍 Funcionalidades Detalhadas

### Busca Inteligente
- **"quero uma casa"** → Pergunta se quer comprar ou alugar
- **"apartamento no centro"** → Mostra apartamentos no centro
- **"terreno no fama"** → Filtra terrenos no bairro Fama
- **"quero o 2"** → Seleciona o segundo imóvel da lista

### Filtros Avançados
- **Por Cidade**: Alfenas, Fama, Varginha, Poços de Caldas
- **Por Bairro**: Centro, Fama, Residencial Floresta, etc.
- **Por Tipo**: Casa, Apartamento, Terreno, Ponto Comercial
- **Por Preço**: Faixas personalizadas para venda e locação

### Contexto de Conversa (WhatsApp)
- **Memória curta**: Últimas 10 mensagens por usuário
- **TTL**: 30 minutos (memória expira após inatividade)
- **Contexto mantido**: O bot lembra da conversa anterior

## 📊 Monitoramento

### Logs Estruturados
- **Interações do usuário** (sem dados sensíveis)
- **Tempo de resposta** das APIs
- **Taxa de sucesso/erro**
- **Métricas de uso**
- **Status de entrega** (WhatsApp)

### Endpoints de Saúde

- **GET /health** - Health check do servidor
- **GET /webhook** - Verificação do webhook (WhatsApp)
- **POST /webhook** - Recebimento de mensagens (WhatsApp)

## 🛠️ Desenvolvimento

### Scripts Disponíveis
```bash
npm run build      # Compilar TypeScript
npm start          # Iniciar em produção
npm run dev        # Iniciar em desenvolvimento
npm run watch      # Compilar em modo watch
npm run typecheck  # Verificar tipos sem compilar
```

### Estrutura de Dados
O bot utiliza um arquivo JSON centralizado (`src/data/monte-alegre-bot-data.json`) com:
- **Imóveis de exemplo** com detalhes completos
- **Filtros disponíveis** (cidades, bairros, tipos, preços)
- **Informações de contato** da imobiliária
- **Textos e mensagens** do bot

## ⚠️ Solução de Problemas

### Bot não responde no Telegram
1. Verificar se o token está correto no `.env`
2. Verificar se o bot está ativo no @BotFather
3. Verificar logs de erro no terminal

### Webhook do WhatsApp não recebe mensagens
1. Verificar se o webhook está verificado no Meta
2. Verificar se o campo `messages` está marcado nos campos de assinatura
3. Verificar se a URL do webhook está acessível (ngrok rodando, se local)
4. Verificar logs no terminal

### Erro 130497 (Restrição geográfica)
- **Causa**: Número de teste dos EUA não pode enviar para o Brasil
- **Solução**: Use um número brasileiro real na API Business ou contate o suporte da Meta

### Mensagens não chegam no WhatsApp
1. Verificar se o número está na lista de destinatários de teste
2. Verificar logs de status (`status: failed` indica problema)
3. Verificar se há restrições na conta Business

## 🚀 Deploy

### Preparação
```bash
# Compilar TypeScript
npm run build

# Verificar se não há erros
npm start
```

### Configurar Servidor
- Instalar Node.js 18+
- Configurar variáveis de ambiente
- Usar PM2 para gerenciar processo
- Configurar HTTPS para webhook (obrigatório em produção)

### Variáveis de Ambiente em Produção
- Use um serviço de gerenciamento de secrets (ex: AWS Secrets Manager)
- Nunca commite o arquivo `.env`
- Configure variáveis de ambiente no servidor

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Contato

**Corretora Monte Alegre**
- **Telefone**: (35) 3291-1234
- **WhatsApp**: (35) 99999-9999
- **Email**: contato@montealegre.com.br
- **Site**: https://corretoramontealegre.com.br

## 🎉 Agradecimentos

- **OpenAI** pela API de ChatGPT
- **Meta** pela WhatsApp Cloud API
- **Telegraf** pelo framework do Telegram
- **Comunidade Node.js** pelo suporte

---

**Desenvolvido com ❤️ para a Corretora Monte Alegre**
