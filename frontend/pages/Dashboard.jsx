import React, { useState, useEffect } from 'react';
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Bus, 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  MapPin,
  Clock,
  Activity,
  Leaf,
  DollarSign,
  BarChart3,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Dashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const { data: veiculos = [], isLoading: loadingVeiculos } = useQuery({
    queryKey: ['veiculos'],
    queryFn: () => base44.entities.Veiculo.list(),
    initialData: [],
    refetchInterval: 20000,
  });

  const { data: rotas = [] } = useQuery({
    queryKey: ['rotas'],
    queryFn: () => base44.entities.Rota.list(),
    initialData: [],
  });

  const { data: alertas = [] } = useQuery({
    queryKey: ['alertas'],
    queryFn: () => base44.entities.Alerta.list(),
    initialData: [],
    refetchInterval: 30000,
  });

  const { data: previsoes = [] } = useQuery({
    queryKey: ['previsoes'],
    queryFn: () => base44.entities.PrevisaoDemanda.list(),
    initialData: [],
  });

  const { data: kpis = [] } = useQuery({
    queryKey: ['kpis'],
    queryFn: () => base44.entities.KPI.list(),
    initialData: [],
  });

  // Cálculos de estatísticas
  const veiculosAtivos = veiculos.filter(v => v.status_operacional === 'em_operacao').length;
  const veiculosTotal = veiculos.length;
  const alertasAtivos = alertas.filter(a => a.status === 'ativo').length;
  const alertasCriticos = alertas.filter(a => a.status === 'ativo' && (a.prioridade === 'critica' || a.prioridade === 'alta')).length;
  
  const lotacaoMedia = veiculos.length > 0 
    ? Math.round(veiculos.reduce((acc, v) => acc + (v.lotacao_atual || 0), 0) / veiculos.length / (veiculos[0]?.lotacao_maxima || 40) * 100)
    : 0;

  const passageirosDia = previsoes.reduce((acc, p) => acc + (p.passageiros_previstos || 0), 0);

  // Dados para gráficos
  const dadosFluxoHora = [
    { hora: '06:00', passageiros: 850, previsao: 920 },
    { hora: '08:00', passageiros: 2340, previsao: 2280 },
    { hora: '10:00', passageiros: 1560, previsao: 1620 },
    { hora: '12:00', passageiros: 1890, previsao: 1850 },
    { hora: '14:00', passageiros: 1420, previsao: 1480 },
    { hora: '16:00', passageiros: 1780, previsao: 1750 },
    { hora: '18:00', passageiros: 2650, previsao: 2580 },
    { hora: '20:00', passageiros: 1230, previsao: 1280 },
  ];

  const dadosStatusFrota = [
    { nome: 'Em Operação', valor: veiculosAtivos },
    { nome: 'Manutenção', valor: veiculos.filter(v => v.status_operacional === 'manutencao').length },
    { nome: 'Parado', valor: veiculos.filter(v => v.status_operacional === 'parado').length },
    { nome: 'Offline', valor: veiculos.filter(v => v.status_operacional === 'offline').length },
  ];

  const kpiCards = [
    {
      title: "Frota Ativa",
      value: `${veiculosAtivos}/${veiculosTotal}`,
      icon: Bus,
      color: "blue",
      trend: "up",
      trendValue: "+3",
      subtitle: "ônibus em operação"
    },
    {
      title: "Passageiros Hoje",
      value: passageirosDia.toLocaleString(),
      icon: Users,
      color: "green",
      trend: "up",
      trendValue: "+8%",
      subtitle: "vs ontem"
    },
    {
      title: "Lotação Média",
      value: `${lotacaoMedia}%`,
      icon: Activity,
      color: lotacaoMedia > 70 ? "red" : lotacaoMedia > 50 ? "orange" : "green",
      trend: lotacaoMedia > 70 ? "down" : "up",
      trendValue: lotacaoMedia > 70 ? "-5%" : "+2%",
      subtitle: "da capacidade"
    },
    {
      title: "Alertas Ativos",
      value: alertasAtivos.toString(),
      icon: AlertTriangle,
      color: alertasCriticos > 0 ? "red" : "yellow",
      trend: "down",
      trendValue: "-2",
      subtitle: `${alertasCriticos} críticos`
    }
  ];

  const getColorClass = (color) => {
    const colors = {
      blue: "from-blue-500 to-blue-600",
      green: "from-green-500 to-green-600",
      orange: "from-orange-500 to-orange-600",
      red: "from-red-500 to-red-600",
      yellow: "from-yellow-500 to-yellow-600",
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 p-4 md:p-8">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Header com hora */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
              Dashboard Urbis Tech
            </h1>
            <p className="text-gray-600 mt-1">
              Sistema de Gestão Inteligente de Transporte Público • Sorocaba-SP
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Card className="border-none shadow-md bg-white/80 backdrop-blur">
              <CardContent className="p-4 flex items-center gap-3">
                <Clock className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-500">Atualização em Tempo Real</p>
                  <p className="text-lg font-bold text-gray-900">
                    {currentTime.toLocaleTimeString('pt-BR')}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpiCards.map((kpi, idx) => (
            <Card key={idx} className="border-none shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
              <div className={`h-1 bg-gradient-to-r ${getColorClass(kpi.color)}`} />
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${getColorClass(kpi.color)} shadow-lg`}>
                    <kpi.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                    kpi.trend === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {kpi.trend === 'up' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                    {kpi.trendValue}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{kpi.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mb-1">{kpi.value}</p>
                  <p className="text-xs text-gray-500">{kpi.subtitle}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Gráficos e Alertas */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Fluxo de Passageiros */}
          <Card className="lg:col-span-2 border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                Fluxo de Passageiros - Tempo Real vs Previsão IA
              </CardTitle>
              <p className="text-sm text-gray-500">Comparação entre dados reais e previsões do sistema</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dadosFluxoHora}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hora" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="passageiros" 
                    stackId="1"
                    stroke="#3b82f6" 
                    fill="#3b82f6" 
                    fillOpacity={0.6}
                    name="Real"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="previsao" 
                    stackId="2"
                    stroke="#10b981" 
                    fill="#10b981" 
                    fillOpacity={0.3}
                    strokeDasharray="5 5"
                    name="Previsão IA"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Alertas Recentes */}
          <Card className="border-none shadow-lg">
            <CardHeader className="border-b">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                  Alertas Ativos
                </CardTitle>
                {alertasCriticos > 0 && (
                  <Badge variant="destructive" className="animate-pulse">
                    {alertasCriticos} Críticos
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-3 max-h-[320px] overflow-y-auto">
              {alertas.filter(a => a.status === 'ativo').slice(0, 5).map((alerta) => (
                <div
                  key={alerta.id}
                  className={`p-3 rounded-lg border-l-4 ${
                    alerta.prioridade === 'critica' ? 'border-red-500 bg-red-50' :
                    alerta.prioridade === 'alta' ? 'border-orange-500 bg-orange-50' :
                    'border-yellow-500 bg-yellow-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-1">
                    <p className="font-semibold text-sm text-gray-900">{alerta.titulo}</p>
                    <Badge variant="outline" className="text-xs">
                      {alerta.tipo}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">{alerta.descricao}</p>
                  {alerta.localizacao && (
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <MapPin className="w-3 h-3" />
                      {alerta.localizacao}
                    </div>
                  )}
                </div>
              ))}
              {alertas.filter(a => a.status === 'ativo').length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>Nenhum alerta ativo no momento</p>
                  <p className="text-xs mt-1">Sistema operando normalmente ✓</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Status da Frota e Ações Rápidas */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Status da Frota */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bus className="w-5 h-5 text-blue-600" />
                Status da Frota em Tempo Real
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={dadosStatusFrota} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="nome" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="valor" fill="#3b82f6" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-xs text-gray-600">Taxa de Operação</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {veiculosTotal > 0 ? Math.round((veiculosAtivos / veiculosTotal) * 100) : 0}%
                  </p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-xs text-gray-600">Disponibilidade</p>
                  <p className="text-2xl font-bold text-green-600">Alta</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ações Rápidas */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle>Acesso Rápido</CardTitle>
              <p className="text-sm text-gray-500">Navegue para as principais funcionalidades</p>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <Link to={createPageUrl("Passageiro")}>
                <Button className="w-full h-20 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 flex-col gap-2">
                  <Users className="w-6 h-6" />
                  <span className="text-sm">App Passageiro</span>
                </Button>
              </Link>
              <Link to={createPageUrl("IAOperacional")}>
                <Button className="w-full h-20 bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 flex-col gap-2">
                  <Activity className="w-6 h-6" />
                  <span className="text-sm">IA Preditiva</span>
                </Button>
              </Link>
              <Link to={createPageUrl("Frota")}>
                <Button className="w-full h-20 bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 flex-col gap-2">
                  <Bus className="w-6 h-6" />
                  <span className="text-sm">Gestão Frota</span>
                </Button>
              </Link>
              <Link to={createPageUrl("GestoresPublicos")}>
                <Button className="w-full h-20 bg-gradient-to-br from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 flex-col gap-2">
                  <BarChart3 className="w-6 h-6" />
                  <span className="text-sm">BI Executivo</span>
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}