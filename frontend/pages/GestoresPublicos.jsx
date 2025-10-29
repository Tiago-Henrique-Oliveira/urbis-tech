import React, { useState } from 'react';
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TrendingUp,
  Users,
  DollarSign,
  Clock,
  Zap,
  Building2,
  BarChart3,
  Target,
  Award,
  FileText
} from "lucide-react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

import ODSDashboard from "../components/gestores/ODSDashboard";
import AprovacaoSolicitacoes from "../components/gestores/AprovacaoSolicitacoes";

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function GestoresPublicos() {
  const [activeTab, setActiveTab] = useState("visao-geral");

  const { data: kpis = [] } = useQuery({
    queryKey: ['kpis'],
    queryFn: () => base44.entities.KPI.list('-data'),
    initialData: [],
  });

  const { data: veiculos = [] } = useQuery({
    queryKey: ['veiculos'],
    queryFn: () => base44.entities.Veiculo.list(),
    initialData: [],
  });

  const { data: rotas = [] } = useQuery({
    queryKey: ['rotas'],
    queryFn: () => base44.entities.Rota.list(),
    initialData: [],
  });

  const { data: previsoes = [] } = useQuery({
    queryKey: ['previsoes'],
    queryFn: () => base44.entities.PrevisaoDemanda.list(),
    initialData: [],
  });

  const { data: solicitacoes = [] } = useQuery({
    queryKey: ['solicitacoes'],
    queryFn: () => base44.entities.SolicitacaoOperacional.list(),
    initialData: [],
  });

  // Dados agregados
  const totalPassageiros = previsoes.reduce((acc, p) => acc + (p.passageiros_previstos || 0), 0);
  const eficienciaMedia = kpis.find(k => k.nome === "Eficiência Operacional")?.valor_atual || 87;
  const satisfacaoUsuario = kpis.find(k => k.nome === "Satisfação Usuário")?.valor_atual || 82;
  const economiaAnual = kpis.find(k => k.nome === "Economia Anual")?.valor_atual || 425000;

  // Dados para gráficos
  const dadosEficiencia = [
    { mes: 'Jan', eficiencia: 78, meta: 85 },
    { mes: 'Fev', eficiencia: 82, meta: 85 },
    { mes: 'Mar', eficiencia: 85, meta: 85 },
    { mes: 'Abr', eficiencia: 88, meta: 85 },
    { mes: 'Mai', eficiencia: 91, meta: 85 },
    { mes: 'Jun', eficiencia: 89, meta: 85 },
  ];

  const dadosDistribuicao = rotas.slice(0, 5).map(rota => ({
    nome: `Linha ${rota.codigo}`,
    passageiros: rota.passageiros_dia || Math.floor(Math.random() * 5000) + 1000
  }));

  const dadosCustos = [
    { categoria: 'Combustível', valor: 45 },
    { categoria: 'Manutenção', valor: 25 },
    { categoria: 'Pessoal', valor: 20 },
    { categoria: 'Outros', valor: 10 },
  ];

  const solicitacoesPendentes = solicitacoes.filter(s => s.status === 'pendente').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Executivo */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-2xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">Painel Executivo - Gestores Públicos</h1>
              <p className="text-blue-100 text-lg">Urbis Tech • Transformando o transporte público de Sorocaba</p>
            </div>
            <div className="flex gap-3">
              <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30">
                <Building2 className="w-4 h-4 mr-1" />
                Sorocaba - SP
              </Badge>
              <Badge className="bg-green-500 text-white border-green-400">
                <Zap className="w-4 h-4 mr-1 animate-pulse" />
                Sistema Ativo
              </Badge>
            </div>
          </div>
        </div>

        {/* KPIs Principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Eficiência Operacional</CardTitle>
                <BarChart3 className="w-5 h-5 text-blue-600" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-600">{eficienciaMedia.toFixed(1)}%</p>
              <div className="flex items-center gap-2 mt-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-600 font-medium">+12% vs ano anterior</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Passageiros/Mês</CardTitle>
                <Users className="w-5 h-5 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">{totalPassageiros.toLocaleString()}</p>
              <div className="flex items-center gap-2 mt-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-600 font-medium">+8% este mês</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Satisfação do Usuário</CardTitle>
                <Award className="w-5 h-5 text-purple-600" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-purple-600">{satisfacaoUsuario.toFixed(1)}%</p>
              <div className="flex items-center gap-2 mt-2">
                <TrendingUp className="w-4 h-4 text-purple-600" />
                <span className="text-sm text-purple-600 font-medium">Meta: 85%</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Economia Anual</CardTitle>
                <DollarSign className="w-5 h-5 text-orange-600" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-orange-600">R$ {(economiaAnual / 1000).toFixed(0)}k</p>
              <div className="flex items-center gap-2 mt-2">
                <TrendingUp className="w-4 h-4 text-orange-600" />
                <span className="text-sm text-orange-600 font-medium">vs custo anterior</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs de Conteúdo */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="visao-geral">Visão Geral</TabsTrigger>
            <TabsTrigger value="aprovacoes">
              Aprovações
              {solicitacoesPendentes > 0 && (
                <Badge className="ml-2 bg-orange-600 text-white">
                  {solicitacoesPendentes}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="ods">Impacto ODS</TabsTrigger>
            <TabsTrigger value="relatorios">Relatórios</TabsTrigger>
          </TabsList>

          <TabsContent value="visao-geral" className="space-y-6 mt-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Gráfico de Eficiência */}
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-600" />
                    Evolução da Eficiência Operacional
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dadosEficiencia}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mes" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="eficiencia" stroke="#3b82f6" strokeWidth={3} name="Eficiência Real" />
                      <Line type="monotone" dataKey="meta" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" name="Meta" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Distribuição de Custos */}
              <Card className="border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    Distribuição de Custos Operacionais
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={dadosCustos}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ categoria, valor }) => `${categoria}: ${valor}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="valor"
                      >
                        {dadosCustos.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Passageiros por Rota */}
              <Card className="border-none shadow-lg lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-600" />
                    Distribuição de Passageiros por Linha
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={dadosDistribuicao}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nome" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="passageiros" fill="#8b5cf6" name="Passageiros/Mês" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="aprovacoes" className="mt-6">
            <AprovacaoSolicitacoes />
          </TabsContent>

          <TabsContent value="ods" className="mt-6">
            <ODSDashboard kpis={kpis} />
          </TabsContent>

          <TabsContent value="relatorios" className="mt-6">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  Relatórios Disponíveis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { titulo: "Relatório Mensal de Operações", tipo: "PDF", data: "Jun/2024" },
                    { titulo: "Análise de Eficiência Trimestral", tipo: "Excel", data: "Q2/2024" },
                    { titulo: "Impacto Ambiental Anual", tipo: "PDF", data: "2024" },
                    { titulo: "Satisfação do Usuário", tipo: "PDF", data: "Jun/2024" },
                    { titulo: "Custos Operacionais Detalhados", tipo: "Excel", data: "Jun/2024" },
                    { titulo: "Projeções de Demanda", tipo: "PDF", data: "Jul/2024" },
                  ].map((relatorio, idx) => (
                    <Card key={idx} className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <FileText className="w-8 h-8 text-blue-600" />
                          <Badge variant="outline">{relatorio.tipo}</Badge>
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-1">{relatorio.titulo}</h3>
                        <p className="text-sm text-gray-500">{relatorio.data}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}