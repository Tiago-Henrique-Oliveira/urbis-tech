import React, { useState } from 'react';
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  MapPin,
  Bus,
  Wrench,
  CloudRain,
  XCircle,
  Filter
} from "lucide-react";

export default function Alertas() {
  const [filtro, setFiltro] = useState("todos");
  const queryClient = useQueryClient();

  const { data: alertas = [], isLoading } = useQuery({
    queryKey: ['alertas'],
    queryFn: () => base44.entities.Alerta.list('-created_date'),
    initialData: [],
    refetchInterval: 15000,
  });

  const resolverAlerta = useMutation({
    mutationFn: async (alertaId) => {
      await base44.entities.Alerta.update(alertaId, {
        status: 'resolvido',
        data_resolucao: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alertas'] });
    },
  });

  const alertasFiltrados = alertas.filter(a => {
    if (filtro === "todos") return true;
    if (filtro === "ativos") return a.status === "ativo";
    if (filtro === "criticos") return (a.prioridade === "critica" || a.prioridade === "alta") && a.status === "ativo";
    if (filtro === "resolvidos") return a.status === "resolvido";
    return true;
  });

  const estatisticas = {
    total: alertas.length,
    ativos: alertas.filter(a => a.status === 'ativo').length,
    criticos: alertas.filter(a => (a.prioridade === 'critica' || a.prioridade === 'alta') && a.status === 'ativo').length,
    resolvidos: alertas.filter(a => a.status === 'resolvido').length,
  };

  const getIconeTipo = (tipo) => {
    const icons = {
      manutencao: Wrench,
      atraso: Clock,
      superlotacao: Bus,
      acidente: XCircle,
      clima: CloudRain,
      outro: AlertTriangle
    };
    return icons[tipo] || AlertTriangle;
  };

  const getCorPrioridade = (prioridade) => {
    const cores = {
      critica: "border-red-500 bg-red-50",
      alta: "border-orange-500 bg-orange-50",
      media: "border-yellow-500 bg-yellow-50",
      baixa: "border-blue-500 bg-blue-50"
    };
    return cores[prioridade] || cores.media;
  };

  const getBadgePrioridade = (prioridade) => {
    const badges = {
      critica: "bg-red-600 text-white",
      alta: "bg-orange-600 text-white",
      media: "bg-yellow-600 text-white",
      baixa: "bg-blue-600 text-white"
    };
    return badges[prioridade] || badges.media;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Central de Alertas</h1>
            <p className="text-gray-600 mt-1">Monitoramento e gestão de incidentes em tempo real</p>
          </div>
          {estatisticas.criticos > 0 && (
            <Badge className="bg-red-600 text-white text-lg px-4 py-2 animate-pulse">
              <AlertTriangle className="w-5 h-5 mr-2" />
              {estatisticas.criticos} Alertas Críticos
            </Badge>
          )}
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-none shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <AlertTriangle className="w-8 h-8 text-gray-600" />
                <Badge variant="outline">{estatisticas.total}</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{estatisticas.total}</p>
              <p className="text-sm text-gray-600 mt-1">Total de Alertas</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Clock className="w-8 h-8 text-orange-600" />
                <Badge className="bg-orange-600">{estatisticas.ativos}</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{estatisticas.ativos}</p>
              <p className="text-sm text-gray-600 mt-1">Alertas Ativos</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-red-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <AlertTriangle className="w-8 h-8 text-red-600" />
                <Badge className="bg-red-600">{estatisticas.criticos}</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{estatisticas.criticos}</p>
              <p className="text-sm text-gray-600 mt-1">Alta Prioridade</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <Badge className="bg-green-600">{estatisticas.resolvidos}</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{estatisticas.resolvidos}</p>
              <p className="text-sm text-gray-600 mt-1">Resolvidos</p>
            </CardContent>
          </Card>
        </div>

        {/* Filtros */}
        <Card className="border-none shadow-lg">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-2">
              <Button
                variant={filtro === "todos" ? "default" : "outline"}
                onClick={() => setFiltro("todos")}
                className="flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                Todos ({alertas.length})
              </Button>
              <Button
                variant={filtro === "ativos" ? "default" : "outline"}
                onClick={() => setFiltro("ativos")}
              >
                Ativos ({estatisticas.ativos})
              </Button>
              <Button
                variant={filtro === "criticos" ? "default" : "outline"}
                onClick={() => setFiltro("criticos")}
              >
                Críticos ({estatisticas.criticos})
              </Button>
              <Button
                variant={filtro === "resolvidos" ? "default" : "outline"}
                onClick={() => setFiltro("resolvidos")}
              >
                Resolvidos ({estatisticas.resolvidos})
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Lista de Alertas */}
        <div className="space-y-4">
          {alertasFiltrados.map((alerta) => {
            const IconeTipo = getIconeTipo(alerta.tipo);
            
            return (
              <Card 
                key={alerta.id} 
                className={`border-l-4 ${getCorPrioridade(alerta.prioridade)} hover:shadow-lg transition-all duration-300`}
              >
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-4 mb-3">
                        <div className={`p-3 rounded-lg ${
                          alerta.prioridade === 'critica' ? 'bg-red-100' :
                          alerta.prioridade === 'alta' ? 'bg-orange-100' :
                          alerta.prioridade === 'media' ? 'bg-yellow-100' :
                          'bg-blue-100'
                        }`}>
                          <IconeTipo className={`w-6 h-6 ${
                            alerta.prioridade === 'critica' ? 'text-red-600' :
                            alerta.prioridade === 'alta' ? 'text-orange-600' :
                            alerta.prioridade === 'media' ? 'text-yellow-600' :
                            'text-blue-600'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-bold text-gray-900">{alerta.titulo}</h3>
                            <Badge className={getBadgePrioridade(alerta.prioridade)}>
                              {alerta.prioridade?.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">
                              {alerta.tipo}
                            </Badge>
                          </div>
                          <p className="text-gray-700 mb-3">{alerta.descricao}</p>
                          
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            {alerta.localizacao && (
                              <div className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                <span>{alerta.localizacao}</span>
                              </div>
                            )}
                            {alerta.veiculo_id && (
                              <div className="flex items-center gap-1">
                                <Bus className="w-4 h-4" />
                                <span>Veículo: {alerta.veiculo_id}</span>
                              </div>
                            )}
                            {alerta.rota_id && (
                              <div className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                <span>Rota: {alerta.rota_id}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{new Date(alerta.created_date).toLocaleString('pt-BR')}</span>
                            </div>
                          </div>

                          {alerta.status === 'resolvido' && alerta.acao_tomada && (
                            <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                              <p className="text-sm text-green-800">
                                <strong>Ação tomada:</strong> {alerta.acao_tomada}
                              </p>
                              {alerta.data_resolucao && (
                                <p className="text-xs text-green-600 mt-1">
                                  Resolvido em: {new Date(alerta.data_resolucao).toLocaleString('pt-BR')}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {alerta.status === 'ativo' && (
                      <div className="flex gap-2">
                        <Button
                          onClick={() => resolverAlerta.mutate(alerta.id)}
                          disabled={resolverAlerta.isPending}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Marcar como Resolvido
                        </Button>
                      </div>
                    )}

                    {alerta.status === 'resolvido' && (
                      <Badge className="bg-green-600 text-white">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Resolvido
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {alertasFiltrados.length === 0 && (
          <Card className="border-none shadow-lg">
            <CardContent className="p-12 text-center">
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {filtro === "ativos" ? "Nenhum alerta ativo no momento" : "Nenhum alerta encontrado"}
              </h3>
              <p className="text-gray-500">
                {filtro === "ativos" ? "Sistema operando normalmente ✓" : "Tente ajustar os filtros"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}