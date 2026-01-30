# 🔧 Como Configurar o Webhook no Meta

## ✅ Passo a Passo Completo

### 1. Acesse o Meta for Developers
- URL: https://developers.facebook.com/
- Faça login com sua conta

### 2. Navegue até WhatsApp
- No menu lateral, clique em **"WhatsApp"**
- Depois clique em **"Configuração da API"**

### 3. Configure o Webhook
- Role até a seção **"Webhooks"**
- Clique em **"Configurar webhooks"** ou **"Editar"**

### 4. Preencha os Dados
- **Callback URL**: `https://uncheering-ayako-jauntingly.ngrok-free.dev/webhook`
  - ⚠️ Se o ngrok gerar uma URL nova, atualize aqui!
- **Verify Token**: `monte-alegre-webhook-verify-2024`
- Clique em **"Verificar e salvar"**
  - ✅ Se aparecer "Verificado", está correto!

### 5. ⚠️ CRÍTICO: Configurar Campos de Assinatura
- Procure por **"Campos de assinatura"** ou **"Subscription fields"**
- **MARQUE**: `messages` ✅
- Clique em **"Salvar"** ou **"Atualizar"**

### 6. Verificar se Funcionou
- Envie uma mensagem para: `+1 555 183 5086`
- No terminal do `npm run dev`, deve aparecer:
  ```
  [INFO] Webhook recebido
  [INFO] Encontradas 1 mensagem(ns) de texto para processar
  [INFO] Processando mensagem WhatsApp
  ```

## ❌ Problemas Comuns

### Problema: Webhook verificado mas não recebe mensagens
**Causa**: Campos de assinatura não configurados
**Solução**: Marque `messages` nos campos de assinatura

### Problema: Erro 404 no webhook
**Causa**: URL do ngrok mudou
**Solução**: Atualize a Callback URL no Meta

### Problema: Erro de verificação
**Causa**: Verify Token incorreto
**Solução**: Use exatamente: `monte-alegre-webhook-verify-2024`

## 📝 Checklist Final

- [ ] Webhook verificado com sucesso
- [ ] Campo `messages` marcado nos campos de assinatura
- [ ] Servidor rodando (`npm run dev`)
- [ ] Ngrok rodando (`ngrok http 3000`)
- [ ] Mensagem de teste enviada
- [ ] Logs aparecendo no terminal

