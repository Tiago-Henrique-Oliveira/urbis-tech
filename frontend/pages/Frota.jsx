import React, { useState } from 'react';
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bus,
  Wrench,
  Fuel,
  MapPin,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Search,
  Filter
} from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Frota() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");

  const { data: veiculos = [], isLoading } = useQuery({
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

  const filteredVeiculos = veiculos.filter(v => {
    const matchSearch = v.codigo?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                       v.placa?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === "todos" || v.status_operacional === statusFilter;
    return matchSearch && matchStatus;
  });

  const estatisticas = {
    total: veiculos.length,
    emOperacao: veiculos.filter(v => v.status_operacional === 'em_operacao').length,
    manutencao: veiculos.filter(v => v.status_operacional === 'manutencao').length,
    parado: veiculos.filter(v => v.status_operacional === 'parado').length,
    offline: veiculos.filter(v => v.status_operacional === 'offline').length,
  };

  const dadosManutencao = veiculos.slice(0, 10).map(v => ({
    codigo: v.codigo,
    km: v.km_rodados || 0,
    consumo: v.consumo_combustivel || 0
  }));

  const getStatusColor = (status) => {
    const colors = {
      em_operacao: "bg-green-100 text-green-800 border-green-300",
      manutencao: "bg-orange-100 text-orange-800 border-orange-300",
      parado: "bg-red-100 text-red-800 border-red-300",
      offline: "bg-gray-100 text-gray-800 border-gray-300"
    };
    return colors[status] || colors.offline;
  };

  const getStatusLabel = (status) => {
    const labels = {
      em_operacao: "Em Operação",
      manutencao: "Manutenção",
      parado: "Parado",
      offline: "Offline"
    };
    return labels[status] || status;
  };

  const getLotacaoColor = (lotacao, maxima) => {
    const percentual = (lotacao / maxima) * 100;
    if (percentual < 40) return "text-green-600";
    if (percentual < 70) return "text-orange-600";
    return "text-red-600";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Gestão de Frota</h1>
          <p className="text-gray-600 mt-1">Monitoramento e controle completo dos veículos</p>
        </div>

        {/* Estatísticas Gerais */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="border-none shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Bus className="w-8 h-8 text-blue-600" />
                <Badge variant="outline">{estatisticas.total}</Badge>
              </div>
              <p className="text-sm text-gray-600">Total de Veículos</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <Badge className="bg-green-600">{estatisticas.emOperacao}</Badge>
              </div>
              <p className="text-sm text-gray-600">Em Operação</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Wrench className="w-8 h-8 text-orange-600" />
                <Badge className="bg-orange-600">{estatisticas.manutencao}</Badge>
              </div>
              <p className="text-sm text-gray-600">Manutenção</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-red-50 to-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <AlertTriangle className="w-8 h-8 text-red-600" />
                <Badge className="bg-red-600">{estatisticas.parado}</Badge>
              </div>
              <p className="text-sm text-gray-600">Parados</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-gray-50 to-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Clock className="w-8 h-8 text-gray-600" />
                <Badge variant="outline">{estatisticas.offline}</Badge>
              </div>
              <p className="text-sm text-gray-600">Offline</p>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos de Performance */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Quilometragem por Veículo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosManutencao}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="codigo" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="km" fill="#3b82f6" name="KM Rodados" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Fuel className="w-5 h-5 text-green-600" />
                Consumo de Combustível (km/L)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dadosManutencao}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="codigo" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="consumo" stroke="#10b981" strokeWidth={2} name="Consumo" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Filtros e Busca */}
        <Card className="border-none shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Buscar por código ou placa..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={statusFilter === "todos" ? "default" : "outline"}
                  onClick={() => setStatusFilter("todos")}
                  className="flex items-center gap-2"
                >
                  <Filter className="w-4 h-4" />
                  Todos
                </Button>
                <Button
                  variant={statusFilter === "em_operacao" ? "default" : "outline"}
                  onClick={() => setStatusFilter("em_operacao")}
                >
                  Operando
                </Button>
                <Button
                  variant={statusFilter === "manutencao" ? "default" : "outline"}
                  onClick={() => setStatusFilter("manutencao")}
                >
                  Manutenção
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de Veículos */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVeiculos.map((veiculo) => (
            <Card key={veiculo.id} className="border-none shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{veiculo.codigo}</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">{veiculo.placa}</p>
                  </div>
                  <Badge variant="outline" className={getStatusColor(veiculo.status_operacional)}>
                    {getStatusLabel(veiculo.status_operacional)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Rota
                  </span>
                  <span className="font-semibold">{veiculo.rota_id || 'N/A'}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    <Bus className="w-4 h-4" />
                    Lotação
                  </span>
                  <span className={`font-semibold ${getLotacaoColor(veiculo.lotacao_atual || 0, veiculo.lotacao_maxima || 40)}`}>
                    {veiculo.lotacao_atual || 0}/{veiculo.lotacao_maxima || 40}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    <Fuel className="w-4 h-4" />
                    Consumo
                  </span>
                  <span className="font-semibold">{veiculo.consumo_combustivel || 0} km/L</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Próxima Manutenção
                  </span>
                  <span className="font-semibold">
                    {veiculo.proxima_manutencao ? new Date(veiculo.proxima_manutencao).toLocaleDateString('pt-BR') : 'N/A'}
                  </span>
                </div>

                {veiculo.km_rodados && (
                  <div className="pt-3 border-t">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>KM Rodados</span>
                      <span className="font-semibold">{veiculo.km_rodados.toLocaleString()} km</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredVeiculos.length === 0 && (
          <Card className="border-none shadow-lg">
            <CardContent className="p-12 text-center">
              <Bus className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum veículo encontrado</h3>
              <p className="text-gray-500">Tente ajustar os filtros de busca</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}