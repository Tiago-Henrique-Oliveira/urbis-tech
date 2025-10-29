import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Navigation, Clock, Users, TrendingUp } from "lucide-react";
import { base44 } from "@/api/base44Client";

const DESTINOS_POPULARES = [
  { nome: "Shopping Iguatemi", lat: -23.4920, lng: -47.4503, rota_id: "101" },
  { nome: "Centro de Sorocaba", lat: -23.5015, lng: -47.4526, rota_id: "102" },
  { nome: "Parque Campolim", lat: -23.4856, lng: -47.4712, rota_id: "103" },
  { nome: "Terminal Santo Antônio", lat: -23.5085, lng: -47.4601, rota_id: "101" },
  { nome: "UNISO", lat: -23.5123, lng: -47.4589, rota_id: "102" },
  { nome: "Hospital Santa Lucinda", lat: -23.4998, lng: -47.4734, rota_id: "103" }
];

export default function SearchDestination({ onRouteSelect, userLocation }) {
  const [origem, setOrigem] = useState("");
  const [destino, setDestino] = useState("");
  const [loading, setLoading] = useState(false);
  const [sugestoes, setSugestoes] = useState([]);

  const buscarRotas = async () => {
    if (!destino) return;
    
    setLoading(true);
    try {
      const rotas = await base44.entities.Rota.list();
      const veiculos = await base44.entities.Veiculo.list();
      const previsoes = await base44.entities.PrevisaoDemanda.list();
      
      // Simular análise inteligente de rotas
      const rotasComScore = rotas.map(rota => {
        const veiculosRota = veiculos.filter(v => v.rota_id === rota.codigo);
        const previsaoRota = previsoes.find(p => p.rota_id === rota.codigo);
        
        // Score baseado em: lotação, tempo de espera, previsão de demanda
        const lotacaoMedia = veiculosRota.length > 0 
          ? veiculosRota.reduce((acc, v) => acc + ((v.lotacao_atual / v.lotacao_maxima) * 100), 0) / veiculosRota.length
          : 0;
        const tempoEspera = 5 + Math.random() * 10; // Simulação
        const fatorDemanda = previsaoRota ? (previsaoRota.passageiros_previstos / 100) : 1;
        
        const score = (100 - lotacaoMedia) * 0.4 + (20 - tempoEspera) * 0.3 + (1 / fatorDemanda) * 0.3;
        
        return {
          ...rota,
          score,
          lotacaoMedia,
          tempoEspera: Math.round(tempoEspera),
          veiculosDisponiveis: veiculosRota.length,
          proximoOnibus: veiculosRota[0]
        };
      });
      
      // Ordenar por score (melhor rota primeiro)
      const rotasOrdenadas = rotasComScore
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
      
      setSugestoes(rotasOrdenadas);
      if (rotasOrdenadas.length > 0 && onRouteSelect) {
        onRouteSelect(rotasOrdenadas[0]);
      }
    } catch (error) {
      console.error("Erro ao buscar rotas:", error);
    }
    setLoading(false);
  };

  const selecionarDestinoPopular = async (destino) => {
    setDestino(destino.nome);
    
    // Buscar a rota específica e selecionar
    try {
      const rotas = await base44.entities.Rota.list();
      const rotaSelecionada = rotas.find(r => r.codigo === destino.rota_id);
      if (rotaSelecionada && onRouteSelect) {
        onRouteSelect(rotaSelecionada);
      }
    } catch (error) {
      console.error("Erro ao selecionar destino:", error);
    }
  };

  return (
    <Card className="shadow-lg border-none bg-white/95 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Navigation className="w-5 h-5 text-blue-600" />
          Planejamento Inteligente de Viagem
        </CardTitle>
        <p className="text-sm text-gray-500">Encontre a melhor rota para seu destino</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Campo de Origem */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <MapPin className="w-4 h-4 text-green-600" />
            Sua Localização
          </label>
          <Input
            placeholder="Digite sua origem ou use localização atual"
            value={origem}
            onChange={(e) => setOrigem(e.target.value)}
            className="border-gray-300"
          />
        </div>

        {/* Campo de Destino */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <MapPin className="w-4 h-4 text-red-600" />
            Para onde você vai?
          </label>
          <div className="flex gap-2">
            <Input
              placeholder="Digite seu destino"
              value={destino}
              onChange={(e) => setDestino(e.target.value)}
              className="border-gray-300"
            />
            <Button 
              onClick={buscarRotas}
              disabled={loading || !destino}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Search className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Destinos Populares */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">Destinos Populares:</label>
          <div className="flex flex-wrap gap-2">
            {DESTINOS_POPULARES.slice(0, 6).map((dest, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors"
                onClick={() => selecionarDestinoPopular(dest)}
              >
                {dest.nome}
              </Badge>
            ))}
          </div>
        </div>

        {/* Sugestões de Rotas */}
        {sugestoes.length > 0 && (
          <div className="space-y-3 pt-4 border-t">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-600" />
              Melhores Opções para Você
            </h3>
            {sugestoes.map((rota, idx) => (
              <Card key={idx} className={`${idx === 0 ? 'border-green-500 border-2 bg-green-50/50' : 'border-gray-200'}`}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-lg text-blue-600">Linha {rota.codigo}</span>
                        {idx === 0 && (
                          <Badge className="bg-green-600">Recomendado</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{rota.nome}</p>
                    </div>
                    <Badge 
                      variant="outline"
                      className={`
                        ${rota.lotacaoMedia < 40 ? 'bg-green-100 text-green-800 border-green-300' : 
                          rota.lotacaoMedia < 70 ? 'bg-yellow-100 text-yellow-800 border-yellow-300' : 
                          'bg-red-100 text-red-800 border-red-300'}
                      `}
                    >
                      {rota.lotacaoMedia < 40 ? '😊 Vazio' : 
                       rota.lotacaoMedia < 70 ? '😐 Moderado' : 
                       '😰 Lotado'}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span>Chega em <strong>{rota.tempoEspera} min</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span>Lotação: <strong>{Math.round(rota.lotacaoMedia)}%</strong></span>
                    </div>
                  </div>

                  {idx === 0 && (
                    <p className="text-xs text-green-700 mt-3 font-medium">
                      ✨ Esta é a melhor opção considerando tempo e conforto
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}