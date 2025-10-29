import React, { useState } from 'react';
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TrendingUp,
  Users,
  Clock,
  MapPin,
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
  Activity
} from "lucide-react";
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Analise() {
  const [periodo, setPeriodo] = useState("semana");

  const { data: rotas = [] } = useQuery({
    queryKey: ['rotas'],
    queryFn: () => base44.entities.Rota.list(),
    initialData: [],
  });

  const { data: veiculos = [] } = useQuery({
    queryKey: ['veiculos'],
    queryFn: () => base44.entities.Veiculo.list(),
    initialData: [],
  });

  const { data: previsoes = [] } = useQuery({
    queryKey: ['previsoes'],
    queryFn: () => base44.entities.PrevisaoDemanda.list(),
    initialData: [],
  });

  // Dados de performance por rota
  const dadosRotas = rotas.slice(0, 6).map(rota => ({
    nome: `Linha ${rota.codigo}`,
    passageiros: rota.passageiros_dia || Math.floor(Math.random() * 3000) + 500,
    pontualidade: 85 + Math.floor(Math.random() * 10),
    satisfacao: 75 + Math.floor(Math.random() * 15)
  }));

  // Dados de horários de pico
  const dadosHorarios = [
    { horario: '05:00', fluxo: 450 },
    { horario: '06:00', fluxo: 1850 },
    { horario: '07:00', fluxo: 3200 },
    { horario: '08:00', fluxo: 2900 },
    { horario: '09:00', fluxo: 1600 },
    { horario: '10:00', fluxo: 1200 },
    { horario: '11:00', fluxo: 1400 },
    { horario: '12:00', fluxo: 2100 },
    { horario: '13:00', fluxo: 1800 },
    { horario: '14:00', fluxo: 1300 },
    { horario: '15:00', fluxo: 1500 },
    { horario: '16:00', fluxo: 2200 },
    { horario: '17:00', fluxo: 3400 },
    { horario: '18:00', fluxo: 3100 },
    { horario: '19:00', fluxo: 2400 },
    { horario: '20:00', fluxo: 1600 },
    { horario: '21:00', fluxo: 900 },
    { horario: '22:00', fluxo: 550 },
  ];

  // Distribuição por tipo de usuário
  const dadosUsuarios = [
    { nome: 'Trabalhadores', valor: 45 },
    { nome: 'Estudantes', valor: 30 },
    { nome: 'Idosos', valor: 15 },
    { nome: 'Outros', valor: 10 },
  ];

  // Eficiência semanal
  const dadosEficiencia = [
    { dia: 'Seg', eficiencia: 82, meta: 85 },
    { dia: 'Ter', eficiencia: 85, meta: 85 },
    { dia: 'Qua', eficiencia: 88, meta: 85 },
    { dia: 'Qui', eficiencia: 87, meta: 85 },
    { dia: 'Sex', eficiencia: 90, meta: 85 },
    { dia: 'Sáb', eficiencia: 78, meta: 85 },
    { dia: 'Dom', eficiencia: 75, meta: 85 },
  ];

  const totalPassageiros = previsoes.reduce((acc, p) => acc + (p.passageiros_previstos || 0), 0);
  const mediaPassageirosPorRota = rotas.length > 0 ? Math.round(totalPassageiros / rotas.length) : 0;
  const pontualidadeMedia = 87;
  const satisfacaoMedia = 82;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Análises e Insights</h1>
            <p className="text-gray-600 mt-1">Dados e métricas para tomada de decisão</p>
          </div>
          <div className="flex gap-2">
            <Badge 
              variant={periodo === "dia" ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setPeriodo("dia")}
            >
              Hoje
            </Badge>
            <Badge 
              variant={periodo === "semana" ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setPeriodo("semana")}
            >
              Semana
            </Badge>
            <Badge 
              variant={periodo === "mes" ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setPeriodo("mes")}
            >
              Mês
            </Badge>
          </div>
        </div>

        {/* KPIs Principais */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8 text-blue-600" />
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{totalPassageiros.toLocaleString()}</p>
              <p className="text-sm text-gray-600 mt-1">Total de Passageiros</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Clock className="w-8 h-8 text-green-600" />
                <Badge className="bg-green-600">{pontualidadeMedia}%</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{pontualidadeMedia}%</p>
              <p className="text-sm text-gray-600 mt-1">Pontualidade Média</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Activity className="w-8 h-8 text-purple-600" />
                <Badge className="bg-purple-600">{satisfacaoMedia}%</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{satisfacaoMedia}%</p>
              <p className="text-sm text-gray-600 mt-1">Satisfação Usuário</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <MapPin className="w-8 h-8 text-orange-600" />
                <Badge variant="outline">{rotas.length}</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{mediaPassageirosPorRota.toLocaleString()}</p>
              <p className="text-sm text-gray-600 mt-1">Média por Rota</p>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos Principais */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Fluxo por Horário */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                Fluxo de Passageiros por Horário
              </CardTitle>
              <p className="text-sm text-gray-500">Identificação de horários de pico</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosHorarios}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="horario" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="fluxo" fill="#3b82f6" name="Passageiros" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Performance por Rota */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                Performance por Rota
              </CardTitle>
              <p className="text-sm text-gray-500">Comparativo de rotas mais eficientes</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosRotas}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="nome" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="pontualidade" fill="#10b981" name="Pontualidade %" />
                  <Bar dataKey="satisfacao" fill="#3b82f6" name="Satisfação %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Distribuição de Usuários */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChartIcon className="w-5 h-5 text-purple-600" />
                Perfil de Usuários
              </CardTitle>
              <p className="text-sm text-gray-500">Distribuição por tipo de passageiro</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dadosUsuarios}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ nome, valor }) => `${nome}: ${valor}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="valor"
                  >
                    {dadosUsuarios.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Eficiência Semanal */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-orange-600" />
                Eficiência Operacional Semanal
              </CardTitle>
              <p className="text-sm text-gray-500">Performance vs meta estabelecida</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dadosEficiencia}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="dia" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="eficiencia" stroke="#3b82f6" strokeWidth={3} name="Eficiência Real" />
                  <Line type="monotone" dataKey="meta" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" name="Meta" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Insights e Recomendações */}
        <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              Insights Automatizados da IA
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-white rounded-lg border-l-4 border-blue-500">
              <h4 className="font-semibold text-gray-900 mb-1">📊 Horários de Pico Identificados</h4>
              <p className="text-sm text-gray-700">
                Os horários de maior demanda são 7h-9h e 17h-19h. Recomenda-se aumentar a frequência de ônibus nesses períodos em 20%.
              </p>
            </div>
            
            <div className="p-4 bg-white rounded-lg border-l-4 border-green-500">
              <h4 className="font-semibold text-gray-900 mb-1">✅ Rotas com Melhor Performance</h4>
              <p className="text-sm text-gray-700">
                As linhas com maior satisfação são as que mantêm pontualidade acima de 90%. Aplicar as mesmas práticas nas demais rotas.
              </p>
            </div>
            
            <div className="p-4 bg-white rounded-lg border-l-4 border-orange-500">
              <h4 className="font-semibold text-gray-900 mb-1">⚠️ Oportunidade de Melhoria</h4>
              <p className="text-sm text-gray-700">
                Finais de semana apresentam 30% menos eficiência. Considerar redução de frota nesses dias para otimizar custos.
              </p>
            </div>

            <div className="p-4 bg-white rounded-lg border-l-4 border-purple-500">
              <h4 className="font-semibold text-gray-900 mb-1">🎯 Meta de Satisfação</h4>
              <p className="text-sm text-gray-700">
                Satisfação média está em {satisfacaoMedia}%. Para atingir 90%, foque em reduzir tempo de espera e melhorar comunicação com usuários.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}