# Configurar DNS Namecheap para tranzitps.com

## Passo 1: Obter valores DNS no Vercel (quando usar Vercel)

Se hospedar no Vercel futuramente:
1. Acesse https://vercel.com/dashboard
2. Selecione o projeto TRANZIT
3. Va em Settings > Domains
4. Adicione `tranzitps.com`
5. O Vercel mostrara os valores DNS necessarios

## Passo 2: Configurar no Namecheap

1. Acesse https://www.namecheap.com/myaccount/login/
2. Clique em **Domain List** no menu lateral
3. Encontre `tranzitps.com` e clique em **Manage**
4. Clique na aba **Advanced DNS**
5. Remova todos os registros existentes (se houver)

### Adicionar registros:

| Tipo | Host | Valor | TTL |
|------|------|-------|-----|
| A Record | @ | 76.76.21.21 | Automatic |
| CNAME Record | www | cname.vercel-dns.com | Automatic |

6. Clique no checkmark verde para salvar cada registro.

## Passo 3: Verificar no Vercel

1. Volte ao Vercel > Settings > Domains
2. O dominio deve mostrar "Valid Configuration"
3. SSL/HTTPS e habilitado automaticamente
4. Aguarde 5-30 minutos para propagacao

## Passo 4: Testar propagacao

### Via browser:
- Acesse https://www.whatsmydns.net/
- Digite: `tranzitps.com`
- Tipo: A
- Resultado esperado: IP do Vercel em verde (propagado)

### Via terminal:
```bash
dig tranzitps.com +short
# Esperado: 76.76.21.21

dig www.tranzitps.com +short
# Esperado: cname.vercel-dns.com
```

## Configuracao Atual (devinapps.com)

O site esta atualmente hospedado em:
- **Frontend**: https://personal-shopping-app-fs627478.devinapps.com
- **Backend API**: https://app-zpyivjfy.fly.dev

Para apontar tranzitps.com para o deploy atual (devinapps.com):

| Tipo | Host | Valor | TTL |
|------|------|-------|-----|
| CNAME Record | @ | personal-shopping-app-fs627478.devinapps.com | Automatic |
| CNAME Record | www | personal-shopping-app-fs627478.devinapps.com | Automatic |

**Nota**: Nem todos os provedores DNS suportam CNAME no root (@). 
Se Namecheap nao aceitar, use um servico como Cloudflare (gratuito) como proxy DNS.
