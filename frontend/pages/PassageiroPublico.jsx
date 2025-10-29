import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card } from "@/components/ui/card";
import { Bell, MapPin, Menu, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";

import SearchDestination from "../components/passageiro/SearchDestination";
import LiveBusTracker from "../components/passageiro/LiveBusTracker";
import AlternativasTransporte from "../components/passageiro/AlternativasTransporte";

const busIconVazio = L.divIcon({
  html: `<div style="background: #10b981; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"><span style="font-size: 16px;">🚌</span></div>`,
  className: '',
  iconSize: [32, 32]
});

const busIconModerado = L.divIcon({
  html: `<div style="background: #f59e0b; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"><span style="font-size: 16px;">🚌</span></div>`,
  className: '',
  iconSize: [32, 32]
});

const busIconLotado = L.divIcon({
  html: `<div style="background: #ef4444; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"><span style="font-size: 16px;">🚌</span></div>`,
  className: '',
  iconSize: [32, 32]
});

const stopIcon = L.divIcon({
  html: `<div style="background: #3b82f6; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"><span style="font-size: 12px;">📍</span></div>`,
  className: '',
  iconSize: [24, 24]
});

const gerarRotaCoord = (origem, destino, pontos = 15) => {
  const coords = [];
  for (let i = 0; i <= pontos; i++) {
    const t = i / pontos;
    const curvatura = Math.sin(t * Math.PI) * 0.008;
    const lat = origem[0] + (destino[0] - origem[0]) * t + curvatura;
    const lng = origem[1] + (destino[1] - origem[1]) * t + curvatura * 0.5;
    coords.push([lat, lng]);
  }
  return coords;
};

const ROTAS_COORDENADAS = {
  "101": { origem: [-23.5085, -47.4601], destino: [-23.4920, -47.4503], pontos: 15 },
  "102": { origem: [-23.5015, -47.4526], destino: [-23.5123, -47.4589], pontos: 12 },
  "103": { origem: [-23.4856, -47.4712], destino: [-23.4998, -47.4734], pontos: 10 },
  "104": { origem: [-23.5123, -47.4589], destino: [-23.5015, -47.4526], pontos: 12 },
  "105": { origem: [-23.5050, -47.4680], destino: [-23.4920, -47.4503], pontos: 14 }
};

export default function PassageiroPublicoApp() {
  const [veiculos, setVeiculos] = useState([]);
  const [pontos, setPontos] = useState([]);
  const [notificacoes, setNotificacoes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [userLocation] = useState([-23.5015, -47.4526]);
  const [veiculosLotados, setVeiculosLotados] = useState([]);
  const [rotaSelecionadaCoord, setRotaSelecionadaCoord] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [veiculosData, pontosData, notifsData] = await Promise.all([
          base44.entities.Veiculo.list(),
          base44.entities.PontoParada.list(),
          base44.entities.NotificacaoUsuario.list()
        ]);
        setVeiculos(veiculosData);
        setPontos(pontosData);
        setNotificacoes(notifsData.filter(n => !n.lida));

        const lotados = veiculosData.filter(v => {
          const percentual = (v.lotacao_atual / v.lotacao_maxima) * 100;
          return percentual >= 85;
        });
        setVeiculosLotados(lotados);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 20000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedRoute && selectedRoute.codigo) {
      const rotaConfig = ROTAS_COORDENADAS[selectedRoute.codigo];
      if (rotaConfig) {
        const coords = gerarRotaCoord(rotaConfig.origem, rotaConfig.destino, rotaConfig.pontos);
        setRotaSelecionadaCoord(coords);
      }
    } else {
      setRotaSelecionadaCoord(null);
    }
  }, [selectedRoute]);

  const getBusIcon = (lotacao, maxima) => {
    const percentual = (lotacao / maxima) * 100;
    if (percentual < 40) return busIconVazio;
    if (percentual < 70) return busIconModerado;
    return busIconLotado;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header Standalone */}
      <header className="bg-white/95 backdrop-blur-xl border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-white text-2xl">🚌</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                  Urbis Tech Passageiro
                </h1>
                <p className="text-sm text-gray-600">Transporte inteligente em tempo real</p>
              </div>
            </div>
            
            {notificacoes.length > 0 && (
              <Badge variant="destructive" className="flex items-center gap-2">
                <Bell className="w-4 h-4" />
                {notificacoes.length}
              </Badge>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        {/* Notificações Ativas */}
        {notificacoes.length > 0 && (
          <div className="space-y-2">
            {notificacoes.slice(0, 2).map((notif) => (
              <Card key={notif.id} className="p-4 border-l-4 border-orange-500 bg-orange-50">
                <div className="flex items-start gap-3">
                  <Bell className="w-5 h-5 text-orange-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{notif.titulo}</p>
                    <p className="text-sm text-gray-700 mt-1">{notif.mensagem}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Coluna Esquerda */}
          <div className="lg:col-span-2 space-y-6">
            <SearchDestination 
              onRouteSelect={setSelectedRoute}
              userLocation={userLocation}
            />

            {selectedRoute && veiculosLotados.length > 0 && (
              <AlternativasTransporte 
                rota={selectedRoute}
                veiculosLotados={veiculosLotados}
                distanciaKm={selectedRoute.distancia_km || 10}
              />
            )}

            {/* Mapa */}
            <Card className="overflow-hidden shadow-lg border-none">
              <div className="h-[500px] relative">
                <MapContainer 
                  center={userLocation} 
                  zoom={13} 
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap contributors'
                  />
                  
                  <Marker position={userLocation}>
                    <Popup>
                      <div className="text-center">
                        <MapPin className="w-6 h-6 mx-auto text-blue-600 mb-2" />
                        <strong>Você está aqui</strong>
                      </div>
                    </Popup>
                  </Marker>
                  <Circle 
                    center={userLocation} 
                    radius={300} 
                    pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.1 }}
                  />

                  {rotaSelecionadaCoord && rotaSelecionadaCoord.length > 0 && (
                    <>
                      <Polyline
                        positions={rotaSelecionadaCoord}
                        pathOptions={{ color: '#3b82f6', weight: 6, opacity: 0.8 }}
                      />
                      <Marker position={rotaSelecionadaCoord[0]}>
                        <Popup>
                          <strong>Origem</strong>
                          <p className="text-sm">{selectedRoute?.origem}</p>
                        </Popup>
                      </Marker>
                      <Marker position={rotaSelecionadaCoord[rotaSelecionadaCoord.length - 1]}>
                        <Popup>
                          <strong>Destino</strong>
                          <p className="text-sm">{selectedRoute?.destino}</p>
                        </Popup>
                      </Marker>
                    </>
                  )}

                  {veiculos.map((veiculo) => (
                    <Marker
                      key={veiculo.id}
                      position={[veiculo.latitude, veiculo.longitude]}
                      icon={getBusIcon(veiculo.lotacao_atual || 0, veiculo.lotacao_maxima || 40)}
                    >
                      <Popup>
                        <div className="min-w-[200px]">
                          <strong className="text-lg">Linha {veiculo.rota_id}</strong>
                          <p className="text-sm text-gray-600">{veiculo.codigo}</p>
                          <div className="mt-2 space-y-1 text-sm">
                            <p><strong>Lotação:</strong> {veiculo.lotacao_atual || 0}/{veiculo.lotacao_maxima || 40} ({Math.round((veiculo.lotacao_atual / veiculo.lotacao_maxima) * 100)}%)</p>
                            <p><strong>Status:</strong> {veiculo.status_operacional === 'em_operacao' ? 'Em movimento' : 'Parado'}</p>
                            {((veiculo.lotacao_atual / veiculo.lotacao_maxima) * 100) >= 85 && (
                              <p className="text-red-600 font-semibold mt-2">⚠️ Ônibus lotado - Considere alternativas</p>
                            )}
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                  {pontos.map((ponto) => (
                    <Marker key={ponto.id} position={[ponto.latitude, ponto.longitude]} icon={stopIcon}>
                      <Popup>
                        <strong>{ponto.nome}</strong>
                        <p className="text-sm text-gray-600">{ponto.endereco}</p>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>

                <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur p-3 rounded-lg shadow-lg z-[1000]">
                  <p className="font-semibold text-sm mb-2">Legenda:</p>
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-green-500 rounded-full" />
                      <span>Ônibus Vazio (&lt;40%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-orange-500 rounded-full" />
                      <span>Moderado (40-70%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-red-500 rounded-full" />
                      <span>Lotado (&gt;70%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-blue-500 rounded-full" />
                      <span>Pontos de Parada</span>
                    </div>
                    {rotaSelecionadaCoord && (
                      <div className="flex items-center gap-2 pt-2 border-t">
                        <div style={{ width: '20px', height: '4px', background: '#3b82f6', borderRadius: '2px' }} />
                        <span className="font-semibold text-blue-600">Rota Selecionada</span>
                      </div>
                    )}
                  </div>
                </div>

                {selectedRoute && (
                  <div className="absolute top-4 left-4 bg-white/95 backdrop-blur p-4 rounded-lg shadow-lg z-[1000] max-w-xs">
                    <h3 className="font-bold text-gray-900 mb-2">📍 Rota Selecionada</h3>
                    <p className="text-sm text-gray-700">
                      <strong>Linha {selectedRoute.codigo}:</strong> {selectedRoute.nome}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      🚏 {selectedRoute.origem} → {selectedRoute.destino}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      📏 Distância: {selectedRoute.distancia_km} km • ⏱️ Tempo: ~{selectedRoute.tempo_medio_viagem} min
                    </p>
                    {rotaSelecionadaCoord && (
                      <Badge className="mt-2 bg-blue-600 text-white">
                        ✓ Rota visível no mapa
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div>
            <LiveBusTracker selectedRoute={selectedRoute} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-600">
          <p>© 2024 Urbis Tech • Mobilidade Inteligente para Sorocaba</p>
        </div>
      </footer>
    </div>
  );
}