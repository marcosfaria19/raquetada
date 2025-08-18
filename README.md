# 🎾 Raquetada

<div align="center">

**Plataforma moderna para registrar partidas e acompanhar rankings de Beach Tennis**

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.3-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.7-2D3748?style=for-the-badge&logo=prisma)](https://prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)

[🚀 Demo ao Vivo](https://torneio-faria.vercel.app) • [📖 Documentação](#instalacao) • [🐛 Reportar Bug](https://github.com/marcosfaria19/raquetada/issues)

</div>

---

## 🌟 Sobre o Projeto

O **Raquetada** surgiu da necessidade de organizar um torneio interno de Beach Tennis em família.

Este é um sistema de **registro e acompanhamento** de torneios de Beach Tennis, onde você pode:

- Registrar jogadores e suas habilidades
- Registrar novas partidas entre os jogadores
- Inserir resultados de partidas já realizadas
- Acompanhar classificação e estatísticas em tempo real
- Interagir socialmente com comentários e reações

---

## ✨ Funcionalidades Principais

### 🏐 **Registro de Partidas**

- Cadastro de partidas com data/hora e duplas participantes
- Inserção de resultados no formato oficial do Beach Tennis (sets: 6x4, 7x5, etc.)
- Histórico completo de todas as partidas realizadas

### 📊 **Classificação Inteligente**

- Ranking em tempo real
- Estatísticas detalhadas de vitórias, derrotas e aproveitamento
- Histórico completo de todas as partidas

### 👥 **Perfis de Jogadores**

- Perfis individuais com estatísticas pessoais
- Histórico de confrontos e desempenho

### 💬 **Sistema Social**

- Comentários em tempo real nas partidas
- Sistema de reações com emojis

### 🛠️ **Painel Administrativo**

- Inserção de resultados com formato oficial (sets: 6x4, 7x5, etc.)
- Controle total sobre o campeonato
- Interface intuitiva para administradores

### 🎨 **Interface Moderna**

- Tema claro/escuro
- Cards elegantes para visualização de jogos
- Animações suaves e microinterações
- Tipografia profissional com Inter

---

## 🛠️ Tecnologias Utilizadas

<div align="center">

| Frontend                                                                                                       | Backend                                                                                               | Banco de Dados                                                                                           | Autenticação                                                                                             | Deploy                                                                                       |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| ![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white)                | ![API Routes](https://img.shields.io/badge/API_Routes-000000?style=flat&logo=next.js&logoColor=white) | ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white) | ![Google OAuth](https://img.shields.io/badge/Google_OAuth-4285F4?style=flat&logo=google&logoColor=white) | ![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white) |
| ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)       | ![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat&logo=prisma&logoColor=white)          | ![Neon](https://img.shields.io/badge/Neon-00E599?style=flat&logoColor=white)                             | ![NextAuth.js](https://img.shields.io/badge/NextAuth.js-000000?style=flat&logo=next.js&logoColor=white)  | ![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat&logo=github&logoColor=white) |
| ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white) | ![Node.js](https://img.shields.io/badge/Node.js-43853D?style=flat&logo=node.js&logoColor=white)       |                                                                                                          |                                                                                                          |                                                                                              |
| ![Shadcn/ui](https://img.shields.io/badge/Shadcn/ui-000000?style=flat&logoColor=white)                         |                                                                                                       |                                                                                                          |                                                                                                          |                                                                                              |

</div>

---

## 🚀 Instalação

### 📋 **Pré-requisitos**

- Node.js 18+ instalado
- Git instalado
- Conta Google Cloud (para OAuth)
- Banco PostgreSQL ([Neon](https://neon.tech) gratuito)

### ⚡ **Instalação Rápida**

```bash
# 1. Clone o repositório
git clone https://github.com/marcosfaria19/raquetada.git
cd raquetada

# 2. Instale as dependências
npm install --legacy-peer-deps

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas configurações

# 4. Configure o banco de dados
npx prisma generate
npx prisma db push
npx prisma db seed

# 5. Inicie o servidor de desenvolvimento
npm run dev
```

### 🔧 **Configuração Detalhada**

<details>
<summary><b>📁 Arquivo .env</b></summary>

```env
# Database (Neon recomendado)
DATABASE_URL="postgresql://user:password@host/database"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="seu-jwt-secret"

# Google OAuth
GOOGLE_CLIENT_ID="seu-google-client-id"
GOOGLE_CLIENT_SECRET="seu-google-client-secret"
```

</details>

<details>
<summary><b>🔑 Configurar Google OAuth</b></summary>

1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione existente
3. Vá em **APIs & Services** > **Credentials**
4. Clique **Create Credentials** > **OAuth 2.0 Client ID**
5. Configure as URLs autorizadas:
   - **Authorized JavaScript origins**: `http://localhost:3000`
   - **Authorized redirect URIs**: `http://localhost:3000/api/auth/callback/google`
6. Copie Client ID e Client Secret para o .env
</details>

## 🎮 Como Usar

### 🏐 **Para Jogadores**

1. **Faça Login**

   - Use sua conta Google para acessar
   - Visualize suas próximas partidas

2. **Acompanhe Sua Performance**
   - Veja o histórico de suas partidas
   - Interaja com comentários e reações nas partidas
   - Acompanhe sua posição no ranking geral e estatísticas pessoais

### 🏆 **Para Organizadores**

1. **Configure o Torneio**

   - Cadastre os jogadores participantes (ou use o seed com dados de exemplo)
   - Defina as partidas que serão realizadas (duplas, datas, horários)

2. **Acompanhe e Registre**
   - Organize as partidas fisicamente conforme planejado
   - Acesse `/admin` para inserir os resultados após cada partida
   - Monitore estatísticas e classificação em tempo real

---

## 📱 Screenshots

<div align="center">

### 🏠 **Dashboard Principal**

Interface com cards mostrando todas as partidas  
<img src="./docs/screenshots/main.png" width="600" />

### 🏆 **Classificação em Tempo Real**

Ranking dinâmico com estatísticas detalhadas de cada jogador  
<img src="./docs/screenshots/ranking.png" width="600" />

### 👤 **Perfis Personalizados**

Perfis individuais com histórico completo e estatísticas pessoais  
<img src="./docs/screenshots/profile.png" width="600" />

### 💬 **Sistema Social**

Comentários e reações em tempo real para maior engajamento  
<img src="./docs/screenshots/social.png" width="600" />

### 🛠️ **Painel Admin**

Interface intuitiva para gerenciar resultados e partidas  
<img src="./docs/screenshots/admin.png" width="600" />

</div>

---

## 🗺️ Sugestões de Funcionalidades Futuras - Roadmap

### 🎯 **Versão 2.0**

- [ ] 📸 Galeria de fotos do torneio
- [ ] 📍 Mapa da quadra/local

### 🚀 **Versão 3.0**

- [ ] 🏆 Múltiplos torneios simultâneos
- [ ] ⚡ Matchmaking automático para chaveamento
- [ ] 📚 Regras do Beach Tennis integradas
- [ ] 🌤️ Informações climáticas
- [ ] 📱 App mobile nativo

### 💡 **Futuro**

- [ ] 🌍 Suporte multi-idiomas
- [ ] 💰 Sistema de monetização

---

## 🤝 Contribuindo

Veja como você pode ajudar:

### 🐛 **Reportar Bugs**

Encontrou um bug? [Abra uma issue](https://github.com/marcosfaria19/raquetada/issues) com:

- Descrição detalhada do problema
- Passos para reproduzir
- Screenshots se possível
- Informações do ambiente (browser, OS, etc.)

### ✨ **Sugerir Funcionalidades**

Tem uma ideia? [Abra uma issue](https://github.com/marcosfaria19/raquetada/issues) com:

- Descrição clara da funcionalidade
- Justificativa de por que seria útil
- Mockups ou exemplos se possível

### 👨‍💻 **Contribuir com Código**

```bash
# 1. Fork o projeto
# 2. Crie uma branch para sua feature
git checkout -b feature/minha-nova-funcionalidade

# 3. Commit suas mudanças
git commit -m "Add: nova funcionalidade incrível"

# 4. Push para a branch
git push origin feature/minha-nova-funcionalidade

# 5. Abra um Pull Request
```

### 📝 **Padrões de Código**

- Use TypeScript para tipagem forte
- Siga as convenções do Prettier e Conventional Commits
- Documente componentes complexos

---

## 👨‍💻 Autor

<div align="center">

**Marcos Faria**

[![GitHub](https://img.shields.io/badge/GitHub-marcosfaria19-181717?style=for-the-badge&logo=github)](https://github.com/marcosfaria19)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Marcos_Faria-0077B5?style=for-the-badge&logo=linkedin)](https://linkedin.com/in/marcosfaria19)
[![Email](https://img.shields.io/badge/Email-Contato-D14836?style=for-the-badge&logo=gmail)](mailto:marcos.faria19@gmail.com)

</div>

## 💡 Inspiração

Este projeto nasceu de uma necessidade real: organizar um torneio de Beach Tennis em família de forma mais organizada e divertida. O que começou como uma planilha do Excel evoluiu para esta plataforma completa.

A ideia é simples: facilitar o registro de partidas e tornar o acompanhamento do torneio mais divertido para todos os participantes.

---

<div align="center">

[⬆ Voltar ao topo](#-raquetada)

</div>
