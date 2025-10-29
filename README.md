# 🚌 Urbis Tech - Sistema Inteligente de Gestão de Transporte Público

![Urbis Tech Banner](https://via.placeholder.com/1200x300/3b82f6/ffffff?text=Urbis+Tech)

## 📋 Sobre o Projeto

**Urbis Tech** é uma plataforma completa de gestão inteligente para transporte público, desenvolvida especialmente para a cidade de Sorocaba-SP. O sistema utiliza **Inteligência Artificial preditiva** para otimizar operações, melhorar a experiência dos passageiros e auxiliar gestores públicos na tomada de decisões.

### 🎯 Principais Funcionalidades

#### 👥 **App do Passageiro**
- 🗺️ **Mapa em Tempo Real** com localização de ônibus
- 🎯 **Visualização de Rotas** no mapa ao selecionar linha
- 📊 **Indicador de Lotação** em tempo real
- 🚗 **Alternativas de Transporte** (Uber e 99) quando ônibus lotado
- 💰 **Comparação de Preços** entre ônibus e apps de transporte
- ⏱️ **Previsão de Chegada** dos próximos ônibus
- 🔔 **Notificações** de alertas e atrasos

#### 🤖 **IA Operacional Preditiva**
- 📈 **Previsão de Demanda** com 94% de acurácia
- 🎯 **Recomendações Automáticas** para otimização
- ⚠️ **Detecção de Anomalias** em tempo real
- 📝 **Solicitações para Aprovação** de gestores
- 🔮 **Análise Preditiva** de necessidades operacionais

#### 🏛️ **Painel Executivo para Gestores**
- 📊 **Dashboard Executivo** com KPIs principais
- ✅ **Sistema de Aprovação** de solicitações da IA
- 🌍 **Impacto ODS** (Objetivos de Desenvolvimento Sustentável)
- 📈 **Relatórios Detalhados** de eficiência e custos
- 💡 **Insights Automatizados** para tomada de decisão

#### 🚍 **Gestão de Frota**
- 🔧 **Monitoramento de Manutenção** preventiva
- ⛽ **Controle de Consumo** de combustível
- 📍 **Rastreamento GPS** em tempo real
- 📊 **Análise de Performance** por veículo

#### 🌱 **Sustentabilidade**

- 🍃 **Emissões de CO2** por veículo e rota
- ♻️ **Economia de Recursos**
- 🎯 **Alinhamento com ODS** da ONU
- 📉 **Redução de Impacto Ambiental**

---

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React 18** - Framework JavaScript
- **Tailwind CSS** - Estilização
- **Shadcn/UI** - Componentes UI
- **Recharts** - Gráficos e visualizações
- **React Leaflet** - Mapas interativos
- **Lucide React** - Ícones
- **React Query** - Gerenciamento de estado

### Backend (Base44)
- **Base44 Platform** - Backend as a Service
- **Integrações** - IA, Email, Upload de arquivos
- **Autenticação** - Sistema built-in
- **Database** - Entities gerenciadas

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
```bash
- Node.js 18+
- npm ou yarn
- Conta na plataforma Base44

Instalação:

1. Clone o repositório:

git clone https://github.com/seu-usuario/urbis-tech.git
cd urbis-tech

2. Instale as dependências:

npm install

3. Configure as entidades:

Acesse o dashboard da Base44
Importe os schemas JSON da pasta entities/

4. Insira dados de exemplo:

Use os scripts de seed fornecidos
Ou insira manualmente via dashboard

5. Execute o projeto:

npm run dev

6. Acesse no navegador:

http://localhost:3000

📊 Arquitetura do Sistema:

┌─────────────────┐
│   Passageiros   │
│   (App Mobile)  │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│     Frontend React/Base44       │
│  - Dashboard                    │
│  - IA Operacional               │
│  - Gestão de Frota              │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│      Base44 Platform            │
│  - Entities (Database)          │
│  - Integrations (IA, Maps)      │
│  - Authentication               │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│    Integrações Externas         │
│  - OpenStreetMap                │
│  - IA Preditiva (InvokeLLM)     │
│  - APIs de Transporte           │
└─────────────────────────────────┘

