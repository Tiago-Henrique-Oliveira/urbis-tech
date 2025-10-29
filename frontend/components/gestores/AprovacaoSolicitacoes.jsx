import React from 'react';
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Users,
  Bus
} from "lucide-react";

export default function AprovacaoSolicitacoes() {
  const queryClient = useQueryClient();
  const [observacoes, setObservacoes] = React.useState({});

  const { data: solicitacoes = [] } = useQuery({
    queryKey: ['solicitacoes'],
    queryFn: () => base44.entities.SolicitacaoOperacional.list('-created_date'),
    initialData: [],
    refetchInterval: 15000,
  });

  const aprovarSolicitacao = useMutation({
    mutationFn: async ({ id, observacoesGestor }) => {
      const user = await base44.auth.me();
      await base44.entities.SolicitacaoOperacional.update(id, {
        status: 'aprovado',
        aprovado_por: user.email,
        data_decisao: new Date().toISOString(),
        observacoes_gestor: observacoesGestor || 'Aprovado'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['solicitacoes'] });
      setObservacoes({});
    },
  });

  const rejeitarSolicitacao = useMutation({
    mutationFn: async ({ id, observacoesGestor }) => {
      const user = await base44.auth.me();
      await base44.entities.SolicitacaoOperacional.update(id, {
        status: 'rejeitado',
        aprovado_por: user.email,
        data_decisao: new Date().toISOString(),
        observacoes_gestor: observacoesGestor || 'Rejeitado'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['solicitacoes'] });
      setObservacoes({});
    },
  });

  const solicitacoesPendentes = solicitacoes.filter(s => s.status === 'pendente');
  const solicitacoesRecentes = solicitacoes.filter(s => s.status !== 'pendente').slice(0, 5);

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
      adicionar_veiculo: Bus,
      realocar_veiculo: Bus,
      manutencao_urgente: AlertTriangle,
      ajuste_frequencia: Clock,
      outro: Users
    };
    return icons[tipo] || Users;
  };

  const getTipoLabel = (tipo) => {
    const labels = {
      adicionar_veiculo: 'Adicionar Veículo',
      realocar_veiculo: 'Realocar Veículo',
      manutencao_urgente: 'Manutenção Urgente',
      ajuste_frequencia: 'Ajuste de Frequência',
      outro: 'Outro'
    };
    return labels[tipo] || tipo;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Solicitações Operacionais</h2>
          <p className="text-gray-600 mt-1">Aprovação de recomendações da IA</p>
        </div>
        {solicitacoesPendentes.length > 0 && (
          <Badge className="bg-orange-600 text-white text-lg px-4 py-2 animate-pulse">
            {solicitacoesPendentes.length} Pendentes
          </Badge>
        )}
      </div>

      {/* Solicitações Pendentes */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-600" />
          Aguardando Sua Aprovação
        </h3>
        
        {solicitacoesPendentes.length === 0 ? (
          <Card className="border-none shadow-lg">
            <CardContent className="p-12 text-center">
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma solicitação pendente</h3>
              <p className="text-gray-500">Todas as recomendações foram processadas</p>
            </CardContent>
          </Card>
        ) : (
          solicitacoesPendentes.map((solicitacao) => {
            const IconeTipo = getTipoIcon(solicitacao.tipo);
            
            return (
              <Card key={solicitacao.id} className={`border-l-4 ${getPrioridadeColor(solicitacao.prioridade)} shadow-lg`}>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Header da Solicitação */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`p-3 rounded-lg ${
                          solicitacao.prioridade === 'critica' ? 'bg-red-100' :
                          solicitacao.prioridade === 'alta' ? 'bg-orange-100' :
                          solicitacao.prioridade === 'media' ? 'bg-yellow-100' :
                          'bg-blue-100'
                        }`}>
                          <IconeTipo className={`w-6 h-6 ${
                            solicitacao.prioridade === 'critica' ? 'text-red-600' :
                            solicitacao.prioridade === 'alta' ? 'text-orange-600' :
                            solicitacao.prioridade === 'media' ? 'text-yellow-600' :
                            'text-blue-600'
                          }`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-lg text-gray-900">{solicitacao.titulo}</h4>
                            <Badge className={getPrioridadeBadge(solicitacao.prioridade)}>
                              {solicitacao.prioridade.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{getTipoLabel(solicitacao.tipo)}</Badge>
                          </div>
                          <p className="text-gray-600 mb-2">{solicitacao.descricao}</p>
                          <p className="text-sm text-gray-500">
                            Solicitado por: <strong>{solicitacao.solicitado_por}</strong> • {new Date(solicitacao.created_date).toLocaleString('pt-BR')}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Detalhes da Solicitação */}
                    <div className="grid md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Justificativa IA</p>
                        <p className="text-sm font-medium text-gray-900">{solicitacao.justificativa_ia}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Impacto Estimado</p>
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-green-600" />
                          <p className="text-sm font-medium text-gray-900">{solicitacao.impacto_estimado}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Custo Estimado</p>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-blue-600" />
                          <p className="text-sm font-medium text-gray-900">
                            R$ {(solicitacao.custo_estimado || 0).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Dados de Suporte */}
                    {solicitacao.dados_suporte && Object.keys(solicitacao.dados_suporte).length > 0 && (
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm font-semibold text-blue-900 mb-2">Dados de Suporte:</p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          {Object.entries(solicitacao.dados_suporte).map(([key, value]) => (
                            <div key={key}>
                              <span className="text-blue-700 font-medium">{key}:</span>{' '}
                              <span className="text-blue-900">
                                {typeof value === 'object' ? JSON.stringify(value) : value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Nível de Confiança */}
                    {solicitacao.nivel_confianca_ia && (
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-sm">
                          Confiança da IA: {solicitacao.nivel_confianca_ia}%
                        </Badge>
                      </div>
                    )}

                    {/* Campo de Observações */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Observações do Gestor (opcional):
                      </label>
                      <Textarea
                        placeholder="Adicione comentários sobre sua decisão..."
                        value={observacoes[solicitacao.id] || ''}
                        onChange={(e) => setObservacoes({...observacoes, [solicitacao.id]: e.target.value})}
                        className="h-20"
                      />
                    </div>

                    {/* Botões de Ação */}
                    <div className="flex gap-3 pt-2">
                      <Button
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => aprovarSolicitacao.mutate({ 
                          id: solicitacao.id, 
                          observacoesGestor: observacoes[solicitacao.id] 
                        })}
                        disabled={aprovarSolicitacao.isPending || rejeitarSolicitacao.isPending}
                      >
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Aprovar Solicitação
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                        onClick={() => rejeitarSolicitacao.mutate({ 
                          id: solicitacao.id, 
                          observacoesGestor: observacoes[solicitacao.id] || 'Rejeitado pelo gestor'
                        })}
                        disabled={aprovarSolicitacao.isPending || rejeitarSolicitacao.isPending}
                      >
                        <XCircle className="w-5 h-5 mr-2" />
                        Rejeitar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Histórico Recente */}
      {solicitacoesRecentes.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Histórico Recente</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {solicitacoesRecentes.map((solicitacao) => (
              <Card key={solicitacao.id} className="border-none shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-gray-900">{solicitacao.titulo}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(solicitacao.data_decisao).toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <Badge className={
                      solicitacao.status === 'aprovado' 
                        ? 'bg-green-600' 
                        : 'bg-red-600'
                    }>
                      {solicitacao.status === 'aprovado' ? 'Aprovado' : 'Rejeitado'}
                    </Badge>
                  </div>
                  {solicitacao.observacoes_gestor && (
                    <p className="text-sm text-gray-600 mt-2">
                      "{solicitacao.observacoes_gestor}"
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    Por: {solicitacao.aprovado_por}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}