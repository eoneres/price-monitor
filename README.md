# 📊 Price Monitor - Scraping de Preços da Amazon

Sistema completo de monitoramento de preços da Amazon com suporte a múltiplos produtos, scraping real, histórico em SQLite, alertas por e-mail e agendamento automático.

## ✨ Funcionalidades

- ✅ **Múltiplos produtos** – Adicione quantos produtos da Amazon quiser.
- ✅ **Controle individual** – Ative/desative o monitoramento por produto.
- ✅ **Scraping real** – Extrai o preço atual diretamente da Amazon (respeitando `robots.txt`).
- ✅ **Agendamento automático** – Verifica preços a cada 24h (via `node-cron`).
- ✅ **Histórico persistente** – Armazena todos os preços em SQLite com gráficos.
- ✅ **Alertas por e-mail** – Dispara e-mail (via Ethereal, fake SMTP) quando o preço cai abaixo do limite.
- ✅ **Dashboard interativo** – Gráfico de evolução, lista de produtos, limite global.
- ✅ **Deploy pronto** – Compatível com **Koyeb**, **Zeabur**, **Render** e **Oracle Cloud**.

## 🛠️ Tecnologias

- **Next.js 15** (App Router)
- **TypeScript**
- **SQLite3** (via `better-sqlite3`)
- **Axios + Cheerio** (scraping)
- **Node-cron** (agendador)
- **Nodemailer** (e-mails)
- **Recharts** (gráficos)

## 📦 Instalação Local

### Pré-requisitos
- Node.js 20+
- npm ou yarn

### Passos

# Clone o repositório
git clone https://github.com/seu-usuario/price-monitor.git
cd price-monitor

# Instale as dependências
npm install

# Configure as variáveis de ambiente (opcional)
cp .env.example .env.local  # se existir

# Execute em modo desenvolvimento
npm run dev

Acesse http://localhost:3000.

🧪 Como Testar o Scraping
Adicione um produto com uma URL válida da Amazon (ex.: https://www.amazon.com/dp/B08N5WRWNW).

Clique em "Salvar URL".

Clique em "Scrape Agora (todos ativos)".

Verifique o terminal – o preço extraído aparecerá nos logs.

O gráfico será atualizado automaticamente.

📁 Estrutura do Projeto
text
price-monitor/
├── app/
│   ├── api/
│   │   ├── products/          # CRUD de produtos
│   │   ├── scrape/            # Scraping manual
│   │   ├── threshold/         # Limite global
│   │   └── send-test-email/
│   ├── page.tsx               # Dashboard principal
│   └── layout.tsx
├── lib/
│   ├── db.ts                  # SQLite + funções
│   ├── scraper.ts             # Extração da Amazon
│   ├── email.ts               # Envio de e-mails
│   └── scheduler.ts           # Agendador node-cron
├── instrumentation.ts         # Inicia o scheduler
├── next.config.js
├── package.json
└── price-monitor.db           # (criado automaticamente)

🤔 Limitações e Boas Práticas
Scraping da Amazon – Pode ser bloqueado se feito com muita frequência. Este sistema respeita um intervalo mínimo de 24h. Em produção, considere usar a Product Advertising API da Amazon.


📄 Licença
MIT

👨‍💻 Autor
Filipe Neres Fernandes - filipeneresfernandes@gmail.com
