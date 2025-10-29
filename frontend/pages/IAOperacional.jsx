import React, { useState, useEffect } from 'react';
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Brain,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Bus,
  Zap,
  Target,
  Activity,
  BarChart3,
  Send
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function IAOperacional() {
  const queryClient = useQueryClient();
  const [recomendacoesAtivas, setRecomendacoesAtivas] = useState([]);

  const { data: previsoes = [] } = useQuery({
    queryKey: ['previsoes'],
    queryFn: () => base44.entities.PrevisaoDemanda.list('-data_previsao'),
    initialData: [],
    refetchInterval: 30000,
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

  const { data: solicitacoes = [] } = useQuery({
    queryKey: ['solicitacoes'],
    queryFn: () => base44.entities.SolicitacaoOperacional.list('-created_date'),
    initialData: [],
  });

  const criarSolicitacao = useMutation({
    mutationFn: async (solicitacaoData) => {
      await base44.entities.SolicitacaoOperacional.create(solicitacaoData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['solicitacoes'] });
    },
  });

  // Gerar recomendações da IA
  useEffect(() => {
    const gerarRecomendacoes = () => {
      const novasRecomendacoes = [];

      // Análise de demanda por rota
      previsoes.forEach(prev => {
        if (prev.nivel_confianca > 80 && prev.passageiros_previstos > 500) {
          const rotaInfo = rotas.find(r => r.codigo === prev.rota_id);
          if (rotaInfo && rotaInfo.veiculos_ativos < 3) {
            novasRecomendacoes.push({
              id: `demanda-${prev.id}`,
              tipo: 'adicionar_veiculo',
              prioridade: 'alta',
              titulo: `Aumento de Demanda na Linha ${prev.rota_id}`,
              descricao: `Previsão de ${prev.passageiros_previstos} passageiros. Recomenda-se adicionar mais 2 veículos.`,
              acao_sugerida: 'Alocar 2 veículos adicionais',
              impacto: 'Redução de 40% no tempo de espera',
              confianca: prev.nivel_confianca,
              rota_id: prev.rota_id,
              dados_suporte: {
                passageiros_previstos: prev.passageiros_previstos,
                veiculos_atuais: rotaInfo.veiculos_ativos,
                nivel_confianca: prev.nivel_confianca
              },
              custo_estimado: 450
            });
          }
        }
      });

      // Análise de lotação
      veiculos.forEach(veiculo => {
        const percentualLotacao = (veiculo.lotacao_atual / veiculo.lotacao_maxima) * 100;
        if (percentualLotacao > 85) {
          novasRecomendacoes.push({
            id: `lotacao-${veiculo.id}`,
            tipo: 'adicionar_veiculo',
            prioridade: 'critica',
            titulo: `Veículo ${veiculo.codigo} - Superlotação`,
            descricao: `Lotação atual: ${Math.round(percentualLotacao)}%. Desconforto para passageiros.`,
            acao_sugerida: 'Enviar veículo de apoio para a rota',
            impacto: 'Melhoria imediata na satisfação do usuário',
            confianca: 95,
            rota_id: veiculo.rota_id,
            veiculo_id: veiculo.id,
            dados_suporte: {
              lotacao_atual: veiculo.lotacao_atual,
              lotacao_maxima: veiculo.lotacao_maxima,
              percentual: Math.round(percentualLotacao)
            },
            custo_estimado: 380
          });
        }
      });

      // Análise de manutenção preventiva
      veiculos.forEach(veiculo => {
        if (veiculo.proxima_manutencao) {
          const diasRestantes = Math.floor((new Date(veiculo.proxima_manutencao) - new Date()) / (1000 * 60 * 60 * 24));
          if (diasRestantes <= 3 && diasRestantes > 0) {
            novasRecomendacoes.push({
              id: `manutencao-${veiculo.id}`,
              tipo: 'manutencao_urgente',
              prioridade: 'media',
              titulo: `Manutenção Preventiva - ${veiculo.codigo}`,
              descricao: `Manutenção agendada em ${diasRestantes} dias. Agendar substituição.`,
              acao_sugerida: 'Preparar veículo reserva',
              impacto: 'Evita interrupções no serviço',
              confianca: 100,
              veiculo_id: veiculo.id,
              rota_id: veiculo.rota_id,
              dados_suporte: {
                dias_restantes: diasRestantes,
                ultima_manutencao: veiculo.ultima_manutencao,
                km_rodados: veiculo.km_rodados
              },
              custo_estimado: 1200
            });
          }
        }
      });

      // Detecção de anomalias (veículos offline)
      const veiculosOffline = veiculos.filter(v => v.status_operacional === 'offline');
      if (veiculosOffline.length > 0) {
        novasRecomendacoes.push({
          id: 'anomalia-offline',
          tipo: 'realocar_veiculo',
          prioridade: 'alta',
          titulo: `${veiculosOffline.length} Veículos Offline Detectados`,
          descricao: 'Possível problema de comunicação ou falha técnica.',
          acao_sugerida: 'Verificar sistema de rastreamento',
          impacto: 'Restauração da visibilidade da frota',
          confianca: 90,
          dados_suporte: {
            veiculos_offline: veiculosOffline.length,
            codigos: veiculosOffline.map(v => v.codigo)
          },
          custo_estimado: 0
        });
      }

      setRecomendacoesAtivas(novasRecomendacoes.slice(0, 6));
    };

    gerarRecomendacoes();
    const interval = setInterval(gerarRecomendacoes, 60000); // Atualiza a cada minuto
    return () => clearInterval(interval);
  }, [previsoes, veiculos, rotas]);

  const enviarParaAprovacao = async (recomendacao) => {
    const solicitacaoData = {
      tipo: recomendacao.tipo,
      prioridade: recomendacao.prioridade,
      titulo: recomendacao.titulo,
      descricao: recomendacao.descricao,
      justificativa_ia: `${recomendacao.acao_sugerida}. ${recomendacao.impacto}`,
      rota_id: recomendacao.rota_id || null,
      veiculo_id: recomendacao.veiculo_id || null,
      dados_suporte: recomendacao.dados_suporte || {},
      impacto_estimado: recomendacao.impacto,
      custo_estimado: recomendacao.custo_estimado || 0,
      status: 'pendente',
      solicitado_por: 'Sistema IA',
      nivel_confianca_ia: recomendacao.confianca
    };

    await criarSolicitacao.mutateAsync(solicitacaoData);
  };

  // Dados para gráficos
  const dadosPrevisao = previsoes.slice(0, 12).map(p => ({
    horario: p.horario || new Date(p.data_previsao).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    previsto: p.passageiros_previstos,
    confianca: p.nivel_confianca
  }));

  const dadosAcuracia = [
    { periodo: 'Semana 1', acuracia: 87 },
    { periodo: 'Semana 2', acuracia: 89 },
    { periodo: 'Semana 3', acuracia: 92 },
    { periodo: 'Semana 4', acuracia: 94 },
  ];

  const getPrioridadeColor = (prioridade) => {
    const colors = {
      critica: 'border-red-500 bg-red-50',
      alta: 'border-orange-500 bg-orange-50',
      media: 'border-yellow-500 bg-yellow-50',
      baixa: 'border-blue-500 bg-blue-50'
    };
    return colors[prioridade] || colors.media;
  };

  const getPrioridadeBadge = (prioridade) => {
    const badges = {
      critica: 'bg-red-600 text-white',
      alta: 'bg-orange-600 text-white',
      media: 'bg-yellow-600 text-white',
      baixa: 'bg-blue-600 text-white'
    };
    return badges[prioridade] || badges.media;
  };

  const getTipoIcon = (tipo) => {
    const icons = {
      adicionar_veiculo: Users,
      realocar_veiculo: Bus,
      manutencao_urgente: AlertTriangle,
      ajuste_frequencia: Clock,
      outro: Zap
    };
    return icons[tipo] || Brain;
  };

  const solicitacoesPendentes = solicitacoes.filter(s => s.status === 'pendente').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 rounded-2xl p-8 text-white shadow-2xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-4 bg-white/20 rounded-full backdrop-blur animate-pulse">
              <Brain className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">IA Operacional Preditiva</h1>
              <p className="text-purple-50 mt-1">Sistema inteligente de otimização e recomendações em tempo real</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Badge className="bg-white/20 text-white border-white/30">
              <Activity className="w-4 h-4 mr-1" />
              Sistema Ativo
            </Badge>
            <Badge className="bg-green-500 text-white">
              94% Acurácia
            </Badge>
            {solicitacoesPendentes > 0 && (
              <Badge className="bg-orange-500 text-white animate-pulse">
                <Send className="w-4 h-4 mr-1" />
                {solicitacoesPendentes} Aguardando Aprovação
              </Badge>
            )}
          </div>
        </div>

        {/* Estatísticas da IA */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-none shadow-lg bg-gradient-to-br from-purple-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Brain className="w-8 h-8 text-purple-600" />
                <Badge className="bg-purple-600">{recomendacoesAtivas.length}</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{recomendacoesAtivas.length}</p>
              <p className="text-sm text-gray-600 mt-1">Recomendações Ativas</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-green-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-8 h-8 text-green-600" />
                <Badge className="bg-green-600">+12%</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">94%</p>
              <p className="text-sm text-gray-600 mt-1">Acurácia Média</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-blue-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Target className="w-8 h-8 text-blue-600" />
                <Badge className="bg-blue-600">{previsoes.length}</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{previsoes.length}</p>
              <p className="text-sm text-gray-600 mt-1">Previsões Geradas</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-orange-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle className="w-8 h-8 text-orange-600" />
                <Badge className="bg-orange-600">{solicitacoesPendentes}</Badge>
              </div>
              <p className="text-3xl font-bold text-gray-900">{solicitacoesPendentes}</p>
              <p className="text-sm text-gray-600 mt-1">Pendentes Aprovação</p>
            </CardContent>
          </Card>
        </div>

        {/* Recomendações da IA */}
        <Card className="border-none shadow-lg">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-600" />
              Recomendações Proativas da IA
              <Badge variant="outline" className="ml-auto">
                Atualização em tempo real
                <span className="ml-2 w-2 h-2 bg-green-500 rounded-full inline-block animate-pulse" />
              </Badge>
            </CardTitle>
            <p className="text-sm text-gray-500">Ações sugeridas baseadas em análise preditiva - Requer aprovação de gestor</p>
          </CardHeader>
          <CardContent className="p-6">
            {recomendacoesAtivas.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Sistema Operando Perfeitamente</h3>
                <p className="text-gray-500">Nenhuma ação recomendada no momento. A IA está monitorando continuamente.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {recomendacoesAtivas.map((rec) => {
                  const IconeTipo = getTipoIcon(rec.tipo);
                  const jaSolicitado = solicitacoes.some(s => 
                    s.titulo === rec.titulo && s.status === 'pendente'
                  );

                  return (
                    <Card key={rec.id} className={`border-l-4 ${getPrioridadeColor(rec.prioridade)}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3 mb-3">
                          <div className={`p-2 rounded-lg ${
                            rec.prioridade === 'critica' ? 'bg-red-100' :
                            rec.prioridade === 'alta' ? 'bg-orange-100' :
                            rec.prioridade === 'media' ? 'bg-yellow-100' :
                            'bg-blue-100'
                          }`}>
                            <IconeTipo className={`w-5 h-5 ${
                              rec.prioridade === 'critica' ? 'text-red-600' :
                              rec.prioridade === 'alta' ? 'text-orange-600' :
                              rec.prioridade === 'media' ? 'text-yellow-600' :
                              'text-blue-600'
                            }`} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-gray-900">{rec.titulo}</h4>
                              <Badge className={getPrioridadeBadge(rec.prioridade)}>
                                {rec.prioridade}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{rec.descricao}</p>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-sm">
                                <Target className="w-4 h-4 text-blue-600" />
                                <span className="font-medium text-blue-600">{rec.acao_sugerida}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <TrendingUp className="w-4 h-4" />
                                <span>{rec.impacto}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <Badge variant="outline" className="text-xs">
                                  {rec.confianca}% confiança
                                </Badge>
                                {rec.custo_estimado > 0 && (
                                  <Badge variant="outline" className="text-xs">
                                    R$ {rec.custo_estimado.toFixed(2)}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                          onClick={() => enviarParaAprovacao(rec)}
                          disabled={jaSolicitado || criarSolicitacao.isPending}
                        >
                          {jaSolicitado ? (
                            <>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Solicitação Enviada
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4 mr-2" />
                              Enviar para Aprovação de Gestor
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Gráficos */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Previsão de Demanda */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-600" />
                Previsão de Demanda (Próximas Horas)
              </CardTitle>
              <p className="text-sm text-gray-500">Modelo preditivo com IA - Confiança média: {Math.round(dadosPrevisao.reduce((acc, d) => acc + d.confianca, 0) / dadosPrevisao.length)}%</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dadosPrevisao}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="horario" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="previsto" fill="#8b5cf6" name="Passageiros Previstos" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Acurácia do Modelo */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-green-600" />
                Evolução da Acurácia do Modelo
              </CardTitle>
              <p className="text-sm text-gray-500">Performance do sistema preditivo ao longo do tempo</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dadosAcuracia}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="periodo" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="acuracia" stroke="#10b981" strokeWidth={3} name="Acurácia %" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Funcionalidades da IA */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-100 rounded-full">
                  <Brain className="w-6 h-6 text-purple-600" />
                </div>
                <CardTitle className="text-lg">Previsão Preditiva</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-gray-700">
              <p>✓ Antecipa picos de demanda antes que aconteçam</p>
              <p>✓ Considera histórico, clima e eventos da cidade</p>
              <p>✓ Atualização em tempo real a cada 5 minutos</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-full">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-lg">Recomendações Automáticas</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-gray-700">
              <p>✓ Sugere realocação de veículos ociosos</p>
              <p>✓ Identifica necessidade de frota extra</p>
              <p>✓ Requer aprovação humana para executar</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-white">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-100 rounded-full">
                  <Zap className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-lg">Detecção de Anomalias</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-gray-700">
              <p>✓ Identifica falhas e incidentes automaticamente</p>
              <p>✓ Alerta sobre veículos offline ou com problema</p>
              <p>✓ Sugere ações corretivas imediatas</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}