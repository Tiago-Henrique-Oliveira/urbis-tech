import React from 'react';
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Leaf,
  TreePine,
  Zap,
  Droplet,
  TrendingDown,
  Award,
  Target,
  Users,
  Bus,
  Building2
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Sustentabilidade() {
  const { data: veiculos = [] } = useQuery({
    queryKey: ['veiculos'],
    queryFn: () => base44.entities.Veiculo.list(),
    initialData: [],
  });

  const { data: kpis = [] } = useQuery({
    queryKey: ['kpis'],
    queryFn: () => base44.entities.KPI.list(),
    initialData: [],
  });

  // Cálculos de impacto ambiental
  const totalVeiculos = veiculos.length;
  const co2Evitado = 1247; // toneladas/ano
  const arvoresEquivalente = 62350;
  const carrosForaRua = 523;
  const economia = 485320; // litros de gasolina

  // Evolução mensal de redução de CO2
  const dadosReducaoCO2 = [
    { mes: 'Jan', reducao: 98, meta: 100 },
    { mes: 'Fev', reducao: 102, meta: 105 },
    { mes: 'Mar', reducao: 108, meta: 110 },
    { mes: 'Abr', reducao: 115, meta: 115 },
    { mes: 'Mai', reducao: 122, meta: 120 },
    { mes: 'Jun', reducao: 128, meta: 125 },
  ];

  // Consumo por tipo de combustível
  const dadosConsumo = [
    { tipo: 'Diesel', consumo: 65 },
    { tipo: 'Elétrico', consumo: 20 },
    { tipo: 'Híbrido', consumo: 10 },
    { tipo: 'Biodiesel', consumo: 5 },
  ];

  // ODS Progress
  const odsProgress = [
    { ods: "ODS 9", nome: "Indústria e Inovação", progresso: 88, cor: "bg-orange-500" },
    { ods: "ODS 11", nome: "Cidades Sustentáveis", progresso: 85, cor: "bg-blue-500" },
    { ods: "ODS 13", nome: "Ação Contra Mudança do Clima", progresso: 92, cor: "bg-green-500" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl p-8 text-white shadow-2xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-4 bg-white/20 rounded-full backdrop-blur">
              <Leaf className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">Sustentabilidade e Impacto</h1>
              <p className="text-green-50 mt-1">Contribuição para um futuro mais verde e sustentável</p>
            </div>
          </div>
          <Badge className="bg-white/20 text-white border-white/30">
            Alinhado com Objetivos de Desenvolvimento Sustentável da ONU
          </Badge>
        </div>

        {/* Impacto Ambiental Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <TrendingDown className="w-10 h-10 text-green-600" />
                <Badge className="bg-green-600">-15%</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{co2Evitado.toLocaleString()}</p>
              <p className="text-sm text-gray-600 mt-1">Toneladas CO₂ Evitadas/Ano</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <TreePine className="w-10 h-10 text-blue-600" />
                <Badge className="bg-blue-600">+{Math.round(arvoresEquivalente/1000)}k</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{arvoresEquivalente.toLocaleString()}</p>
              <p className="text-sm text-gray-600 mt-1">Árvores Plantadas Equivalente</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <Users className="w-10 h-10 text-purple-600" />
                <Badge className="bg-purple-600">Diário</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{carrosForaRua}</p>
              <p className="text-sm text-gray-600 mt-1">Carros Fora das Ruas/Dia</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <Droplet className="w-10 h-10 text-orange-600" />
                <Badge className="bg-orange-600">Economia</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{Math.round(economia/1000)}k</p>
              <p className="text-sm text-gray-600 mt-1">Litros Gasolina Economizados</p>
            </CardContent>
          </Card>
        </div>

        {/* ODS Progress */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" />
              Alinhamento com Objetivos de Desenvolvimento Sustentável (ODS)
            </CardTitle>
            <p className="text-sm text-gray-500">Contribuição do Urbis Tech para a Agenda 2030 da ONU</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {odsProgress.map((ods, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-900">{ods.ods}</p>
                    <p className="text-sm text-gray-600">{ods.nome}</p>
                  </div>
                  <Badge className={ods.cor}>{ods.progresso}%</Badge>
                </div>
                <Progress value={ods.progresso} className="h-3" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Gráficos */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Redução de CO2 */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-green-600" />
                Evolução da Redução de CO₂
              </CardTitle>
              <p className="text-sm text-gray-500">Toneladas evitadas por mês vs meta</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dadosReducaoCO2}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="reducao" stroke="#10b981" strokeWidth={3} name="Redução Real" />
                  <Line type="monotone" dataKey="meta" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" name="Meta" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Consumo por Combustível */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-blue-600" />
                Distribuição de Consumo por Tipo
              </CardTitle>
              <p className="text-sm text-gray-500">Percentual de uso por combustível</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosConsumo}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="tipo" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="consumo" fill="#3b82f6" name="Consumo %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Benefícios Detalhados */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="border-2 border-green-300 bg-gradient-to-br from-green-50 to-white">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-100 rounded-full">
                  <Leaf className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-lg">Benefícios Ambientais</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <p>Redução de 1.247 ton de CO₂ equivalente a retirar 523 carros das ruas</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <p>Economia de 485 mil litros de gasolina por ano</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <p>Equivalente ao plantio de 62.350 árvores</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-300 bg-gradient-to-br from-blue-50 to-white">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-full">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-lg">Impacto Social</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                <p>Melhoria na qualidade do ar reduz doenças respiratórias</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                <p>Redução do estresse urbano e tempo no trânsito</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                <p>Acesso democrático à mobilidade para todos</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-white">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-100 rounded-full">
                  <Award className="w-6 h-6 text-purple-600" />
                </div>
                <CardTitle className="text-lg">Reconhecimentos</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <span className="text-purple-600 font-bold">🏆</span>
                <p>Projeto alinhado com ODS 9, 11 e 13 da ONU</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-600 font-bold">🏆</span>
                <p>Referência em mobilidade urbana sustentável</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-purple-600 font-bold">🏆</span>
                <p>Caso de sucesso em transformação digital</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <Card className="border-none shadow-lg bg-gradient-to-r from-green-600 to-blue-600 text-white">
          <CardContent className="p-8 text-center">
            <TreePine className="w-16 h-16 mx-auto mb-4 opacity-80" />
            <h2 className="text-2xl font-bold mb-2">Junte-se à Revolução Verde</h2>
            <p className="text-lg text-green-50 mb-6">
              Cada viagem de ônibus é um passo em direção a um futuro mais sustentável
            </p>
            <div className="flex justify-center gap-6 text-sm">
              <div>
                <p className="text-3xl font-bold">{co2Evitado.toLocaleString()}</p>
                <p className="text-green-100">Ton CO₂ evitadas</p>
              </div>
              <div>
                <p className="text-3xl font-bold">{totalVeiculos}</p>
                <p className="text-green-100">Ônibus ativos</p>
              </div>
              <div>
                <p className="text-3xl font-bold">92%</p>
                <p className="text-green-100">Meta ODS 13</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}