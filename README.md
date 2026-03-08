# TRANZIT Personal Shopper - E-commerce Site

Site e-commerce completo para servico de Personal Shopper USA -> Brasil.

## Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: FastAPI + Python (in-memory database for MVP)

## Features

1. **Homepage** - Hero, Como Funciona, Servicos, Categorias, Frete/Prazos, FAQ, Contato
2. **Catalogo de Produtos** - Grid com filtros, precos USD/BRL, botao WhatsApp
3. **Calculadora de Custos** - Calculo automatico com taxa de servico, frete, impostos
4. **Rastreamento** - Acompanhamento de pedidos por codigo
5. **Admin Dashboard** - Login, gestao de pedidos, relatorios de vendas

## Setup Local

### Backend
```bash
cd tranzit-backend
poetry install
poetry run fastapi dev app/main.py
# Roda em http://localhost:8000
```

### Frontend
```bash
cd tranzit-frontend
npm install
npm run dev
# Roda em http://localhost:5173
```

## Credenciais Admin (Demo)

| Usuario | Senha | Papel |
|---------|-------|-------|
| carlos | tranzit2024 | admin (40%) |
| irma | tranzit2024 | admin (40%) |
| maria | tranzit2024 | support (20%) |

## API Endpoints

| Metodo | Rota | Descricao |
|--------|------|-----------|
| GET | /healthz | Health check |
| GET | /api/exchange-rate | Cotacao USD->BRL |
| GET | /api/products | Listar produtos |
| GET | /api/products/{id} | Detalhe do produto |
| POST | /api/calculator | Calcular custos |
| POST | /api/orders | Criar pedido |
| GET | /api/orders | Listar pedidos |
| GET | /api/orders/{code} | Buscar por codigo |
| PATCH | /api/orders/{id}/status | Atualizar status |
| POST | /api/admin/login | Login admin |
| GET | /api/admin/stats | Estatisticas |

## Taxas e Impostos

- Taxa de servico: 15%
- Imposto de importacao: 60% (itens > USD 50)
- ICMS: 17%
- Cotacao USD->BRL: AwesomeAPI (tempo real)

## Codigos de Rastreamento (Demo)

- TRZ-2024-ABC123
- TRZ-2024-DEF456
- TRZ-2024-GHI789
- TRZ-2024-JKL012
