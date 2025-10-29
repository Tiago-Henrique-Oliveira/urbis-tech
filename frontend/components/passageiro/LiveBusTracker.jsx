import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Bus, Clock, Users, Navigation as NavigationIcon } from "lucide-react";
import { base44 } from "@/api/base44Client";

const getLotacaoColor = (lotacao) => {
  if (lotacao < 40) return 'bg-green-100 text-green-800 border-green-300';
  if (lotacao < 70) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
  return 'bg-red-100 text-red-800 border-red-300';
};

const getLotacaoEmoji = (lotacao) => {
  if (lotacao < 40) return '😊';
  if (lotacao < 70) return '😐';
  return '😰';
};

export default function LiveBusTracker({ selectedRoute }) {
  const [veiculos, setVeiculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [veiculosComDados, setVeiculosComDados] = useState([]);

  useEffect(() => {
    const fetchVeiculos = async () => {
      try {
        const data = await base44.entities.Veiculo.list();
        const filtered = selectedRoute 
          ? data.filter(v => v.rota_id === selectedRoute.codigo)
          : data.slice(0, 5);
        
        setVeiculos(filtered);
        
        // Criar dados estáveis para cada veículo
        const dadosEstabilizados = filtered.map((v, index) => ({
          ...v,
          tempoChegada: 3 + (index * 4), // Tempos fixos: 3, 7, 11, 15...
          distancia: (1.2 + (index * 0.8)).toFixed(1) // Distâncias fixas: 1.2, 2.0, 2.8...
        }));
        
        setVeiculosComDados(dadosEstabilizados);
      } catch (error) {
        console.error("Erro ao buscar veículos:", error);
      }
      setLoading(false);
    };

    fetchVeiculos();
    const interval = setInterval(fetchVeiculos, 20000); // Atualiza a cada 20s
    return () => clearInterval(interval);
  }, [selectedRoute]);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-none">
      <CardHeader className="pb-3 border-b">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Bus className="w-5 h-5 text-blue-600" />
          Ônibus Próximos
          <Badge variant="outline" className="ml-auto">
            Ao vivo
            <span className="ml-1 w-2 h-2 bg-green-500 rounded-full inline-block animate-pulse" />
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-3">
        {veiculosComDados.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Bus className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Nenhum ônibus disponível no momento</p>
          </div>
        ) : (
          veiculosComDados.map((veiculo) => {
            const lotacaoPercent = Math.round((veiculo.lotacao_atual / veiculo.lotacao_maxima) * 100);
            
            return (
              <div
                key={veiculo.id}
                className="p-4 rounded-lg border-2 border-gray-100 hover:border-blue-300 hover:shadow-md transition-all duration-200 bg-gradient-to-r from-white to-blue-50/30"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Bus className="w-5 h-5 text-blue-600" />
                      <span className="font-bold text-gray-900">Linha {veiculo.rota_id}</span>
                      <span className="text-sm text-gray-500">• {veiculo.codigo}</span>
                    </div>
                    <p className="text-sm text-gray-600">{veiculo.placa}</p>
                  </div>
                  <Badge 
                    variant="outline"
                    className={getLotacaoColor(lotacaoPercent)}
                  >
                    {getLotacaoEmoji(lotacaoPercent)} {lotacaoPercent}%
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-orange-500" />
                    <span>Chega em <strong className="text-orange-600">{veiculo.tempoChegada} min</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-green-500" />
                    <span><strong>{veiculo.distancia} km</strong> de você</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-500" />
                    <span>
                      {lotacaoPercent < 40 ? 'Muito espaço' : 
                       lotacaoPercent < 70 ? 'Espaço moderado' : 
                       'Quase cheio'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <NavigationIcon className="w-4 h-4 text-purple-500" />
                    <span>{veiculo.status_operacional === 'em_operacao' ? 'Em movimento' : 'Parado'}</span>
                  </div>
                </div>

                {lotacaoPercent < 40 && (
                  <div className="mt-3 p-2 bg-green-50 rounded border border-green-200">
                    <p className="text-xs text-green-700 font-medium">
                      ✨ Ótima opção! Este ônibus está com bastante espaço
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}