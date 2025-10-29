
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card } from "@/components/ui/card";
import { Bell, MapPin, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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

const patineteIcon = L.divIcon({
  html: `<div style="background: #8b5cf6; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"><span style="font-size: 14px;">🛴</span></div>`,
  className: '',
  iconSize: [28, 28]
});

// Componente para forçar atualização do mapa
function MapUpdater({ center, zoom }) {
    const map = useMap();

    useEffect(() => {
      if (center) {
        map.setView(center, zoom);
        }
    }, [center, zoom, map]);

    return null;
}

// Função para gerar coordenadas de rota entre dois pontos de forma mais realista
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

// Rotas predefinidas para Sorocaba com coordenadas reais
const ROTAS_COORDENADAS = {
    "101": {
        origem: [-23.5085, -47.4601],
        destino: [-23.4920, -47.4503],
        pontos: 15
    },
    "102": {
        origem: [-23.5015, -47.4526],
        destino: [-23.5123, -47.4589],
        pontos: 12
    },
    "103": {
        origem: [-23.4856, -47.4712],
        destino: [-23.4998, -47.4734],
        pontos: 10
    },
    "104": {
        origem: [-23.5123, -47.4589],
        destino: [-23.5015, -47.4526],
        pontos: 12
    },
    "105": {
        origem: [-23.5050, -47.4680],
        destino: [-23.4920, -47.4503],
        pontos: 14
    }
};

export default function PassageiroApp() {
    const [veiculos, setVeiculos] = useState([]);
    const [pontos, setPontos] = useState([]);
    const [patinetes, setPatinetes] = useState([]);
    const [notificacoes, setNotificacoes] = useState([]);
    const [selectedRoute, setSelectedRoute] = useState(null);
    const [userLocation] = useState([-23.5015, -47.4526]);
    const [veiculosLotados, setVeiculosLotados] = useState([]);
    const [rotaSelecionadaCoord, setRotaSelecionadaCoord] = useState(null);
    const [mapKey, setMapKey] = useState(0);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [veiculosRotaSelecionada, setVeiculosRotaSelecionada] = useState([]);
    const [mostrarLegenda, setMostrarLegenda] = useState(true);
    const [mostrarInfoRota, setMostrarInfoRota] = useState(true);

    // Atualizar relógio em tempo real
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [veiculosData, pontosData, notifsData, patinetesData] = await Promise.all([
          base44.entities.Veiculo.list(),
          base44.entities.PontoParada.list(),
          base44.entities.NotificacaoUsuario.list(),
          base44.entities.Patinete.list()
        ]);
        
        setPontos(pontosData);
        setNotificacoes(notifsData.filter(n => !n.lida));
        setPatinetes(patinetesData.filter(p => p.status === 'disponivel'));

        // Simular lotação de forma mais realista baseada em horário
        const hora = currentTime.getHours();
        
        // Horários de pico: 6h-9h e 17h-19h
        const isPicoManha = hora >= 6 && hora <= 9;
        const isPicoTarde = hora >= 17 && hora <= 19;
        const isPico = isPicoManha || isPicoTarde;

        const veiculosAtualizados = veiculosData.map(v => {
          const lotacaoBase = v.lotacao_atual || 20;
          let lotacaoAjustada = lotacaoBase;
          
          // Durante horário de pico, 30% de chance de estar lotado
          if (isPico && Math.random() > 0.7) {
            lotacaoAjustada = Math.min(40, lotacaoBase + Math.random() * 15);
          } else {
            // Fora de pico, lotação normal (20-40%)
            lotacaoAjustada = 20 + Math.random() * 20;
          }
          
          return {
            ...v,
            lotacao_atual: Math.round(lotacaoAjustada)
          };
        });

        setVeiculos(veiculosAtualizados);

        // Detectar veículos lotados APENAS da rota selecionada (85% ou mais)
        if (selectedRoute) {
          const veiculosRota = veiculosAtualizados.filter(v => v.rota_id === selectedRoute.codigo);
          setVeiculosRotaSelecionada(veiculosRota);
          
          // Calcular percentual real de lotação
          const lotados = veiculosRota.filter(v => {
            const percentual = (v.lotacao_atual / (v.lotacao_maxima || 40)) * 100;
            return percentual >= 85;
          });
          
          console.log(`Rota ${selectedRoute.codigo}: ${veiculosRota.length} veículos, ${lotados.length} lotados`);
          setVeiculosLotados(lotados);
        } else {
          setVeiculosRotaSelecionada([]);
          setVeiculosLotados([]);
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [selectedRoute, currentTime]);

  // Atualizar coordenadas da rota quando uma rota for selecionada
  useEffect(() => {
    console.log("=== ATUALIZAÇÃO DE ROTA ===");
    console.log("Selected Route:", selectedRoute);
    
    if (selectedRoute && selectedRoute.codigo) {
      console.log("Código da rota:", selectedRoute.codigo);
      const rotaConfig = ROTAS_COORDENADAS[selectedRoute.codigo];
      console.log("Config encontrada:", rotaConfig);
      
      if (rotaConfig) {
        const coords = gerarRotaCoord(
          rotaConfig.origem,
          rotaConfig.destino,
          rotaConfig.pontos
        );
        console.log("✓ Coordenadas geradas:", coords.length, "pontos");
        setRotaSelecionadaCoord(coords);
        setMapKey(prev => prev + 1);
        setMostrarInfoRota(true);
      } else {
        console.log("✗ Configuração não encontrada para rota:", selectedRoute.codigo);
        setRotaSelecionadaCoord(null);
      }
    } else {
      console.log("✗ Nenhuma rota selecionada");
      setRotaSelecionadaCoord(null);
      setVeiculosLotados([]);
      setVeiculosRotaSelecionada([]);
    }
  }, [selectedRoute]);

  const getBusIcon = (lotacao, maxima) => {
    const percentual = (lotacao / maxima) * 100;
    if (percentual < 40) return busIconVazio;
    if (percentual < 70) return busIconModerado;
    return busIconLotado;
  };

  // Formatar data e hora
  const formatarDataHora = () => {
    const diasSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    
    const diaSemana = diasSemana[currentTime.getDay()];
    const dia = currentTime.getDate();
    const mes = meses[currentTime.getMonth()];
    const hora = currentTime.toLocaleTimeString('pt-BR');
    
    return {
      data: `${diaSemana}, ${dia} ${mes}`,
      hora: hora
    };
  };

  const { data, hora } = formatarDataHora();

  // Verificar se é horário de pico
  const horaAtual = currentTime.getHours();
  const isPicoManha = horaAtual >= 6 && horaAtual <= 9;
  const isPicoTarde = horaAtual >= 17 && horaAtual <= 19;
  const isPico = isPicoManha || isPicoTarde;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header com Relógio em Tempo Real */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              Urbis Tech Passageiro
            </h1>
            <p className="text-gray-600 mt-1">Transporte inteligente em tempo real</p>
          </div>
          <div className="flex items-center gap-4">
            {/* Relógio em Tempo Real */}
            <Card className="border-none shadow-md bg-white">
              <div className="p-4 flex items-center gap-3">
                <Clock className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-xs text-gray-500">{data}</p>
                  <p className="text-lg font-bold text-gray-900">{hora}</p>
                  {isPico && (
                    <Badge className="mt-1 bg-orange-600 text-white text-xs">
                      ⚠️ Horário de Pico
                    </Badge>
                  )}
                </div>
              </div>
            </Card>
            {notificacoes.length > 0 && (
              <Badge variant="destructive" className="flex items-center gap-2">
                <Bell className="w-4 h-4" />
                {notificacoes.length}
              </Badge>
            )}
          </div>
        </div>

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
          {/* Coluna Esquerda: Planejamento e Rastreamento */}
          <div className="lg:col-span-2 space-y-6">
            {/* Busca de Destino */}
            <SearchDestination 
              onRouteSelect={(route) => {
                console.log("🎯 Nova rota selecionada:", route);
                setSelectedRoute(route);
              }}
              userLocation={userLocation}
            />

            {/* Alternativas de Transporte - SEMPRE MOSTRA quando há rota selecionada */}
            {selectedRoute && (
              <AlternativasTransporte 
                rota={selectedRoute}
                veiculosLotados={veiculosLotados}
                veiculosRotaSelecionada={veiculosRotaSelecionada}
                distanciaKm={selectedRoute.distancia_km}
                horarioPico={isPico}
                patinetes={patinetes}
                userLocation={userLocation}
              />
            )}

            {/* Mapa ao Vivo */}
            <Card className="overflow-hidden shadow-lg border-none">
              <div className="h-[500px] relative">
                <MapContainer 
                  center={userLocation} 
                  zoom={13} 
                  style={{ height: '100%', width: '100%' }}
                  key={mapKey}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap contributors'
                  />
                  
                  <MapUpdater center={userLocation} zoom={13} />
                  
                  {/* Localização do Usuário */}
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

                  {/* Desenhar rota selecionada */}
                  {rotaSelecionadaCoord && rotaSelecionadaCoord.length > 0 && (
                    <>
                      <Polyline
                        positions={rotaSelecionadaCoord}
                        pathOptions={{
                          color: '#3b82f6',
                          weight: 6,
                          opacity: 0.8
                        }}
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

                  {/* Ônibus */}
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
                            <p className="text-xs text-gray-500 mt-2">Última atualização: {hora}</p>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                  {/* Pontos de Parada */}
                  {pontos.map((ponto) => (
                    <Marker
                      key={ponto.id}
                      position={[ponto.latitude, ponto.longitude]}
                      icon={stopIcon}
                    >
                      <Popup>
                        <div>
                          <strong>{ponto.nome}</strong>
                          <p className="text-sm text-gray-600">{ponto.endereco}</p>
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                  {/* Patinetes Disponíveis */}
                  {patinetes.map((patinete) => (
                    <Marker
                      key={patinete.id}
                      position={[patinete.latitude, patinete.longitude]}
                      icon={patineteIcon}
                    >
                      <Popup>
                        <div className="min-w-[180px]">
                          <strong className="text-lg flex items-center gap-2">
                            <span>🛴</span> {patinete.operadora}
                          </strong>
                          <p className="text-sm text-gray-600 mt-1">Código: {patinete.codigo}</p>
                          <div className="mt-2 space-y-1 text-sm">
                            <p><strong>Bateria:</strong> {patinete.bateria}%</p>
                            <p><strong>Desbloqueio:</strong> R$ {patinete.preco_desbloqueio.toFixed(2)}</p>
                            <p><strong>Por minuto:</strong> R$ {patinete.preco_por_minuto.toFixed(2)}</p>
                            <Badge className="mt-2 bg-purple-600 text-white w-full justify-center">
                              Disponível
                            </Badge>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>

                {/* Legenda do Mapa com botão fechar */}
                {mostrarLegenda && (
                  <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur p-3 rounded-lg shadow-lg z-[1000]">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-sm">Legenda:</p>
                      <button
                        onClick={() => setMostrarLegenda(false)}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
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
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-purple-500 rounded-full" />
                        <span>Patinetes Disponíveis</span>
                      </div>
                      {rotaSelecionadaCoord && (
                        <div className="flex items-center gap-2 pt-2 border-t">
                          <div style={{ width: '20px', height: '4px', background: '#3b82f6', borderRadius: '2px' }} />
                          <span className="font-semibold text-blue-600">Rota Selecionada</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Botão para reabrir legenda se estiver fechada */}
                {!mostrarLegenda && (
                  <button
                    onClick={() => setMostrarLegenda(true)}
                    className="absolute bottom-4 left-4 bg-white/95 backdrop-blur p-3 rounded-lg shadow-lg z-[1000] hover:bg-white transition-colors"
                    title="Mostrar legenda"
                  >
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                )}

                {/* Info da Rota Selecionada com botão fechar */}
                {selectedRoute && mostrarInfoRota && (
                  <div className="absolute top-4 left-4 bg-white/95 backdrop-blur p-4 rounded-lg shadow-lg z-[1000] max-w-xs">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold text-gray-900">📍 Rota Selecionada</h3>
                      <button
                        onClick={() => setMostrarInfoRota(false)}
                        className="text-gray-500 hover:text-gray-700 transition-colors ml-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-sm text-gray-700">
                      <strong>Linha {selectedRoute.codigo}:</strong> {selectedRoute.nome}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      🚏 {selectedRoute.origem} → {selectedRoute.destino}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      📏 Distância: {selectedRoute.distancia_km} km • ⏱️ Tempo: ~{selectedRoute.tempo_medio_viagem} min
                    </p>
                    {veiculosRotaSelecionada.length > 0 && (
                      <div className="mt-2">
                        <Badge variant="outline">
                          {veiculosRotaSelecionada.length} {veiculosRotaSelecionada.length === 1 ? 'ônibus' : 'ônibus'} nesta linha
                        </Badge>
                      </div>
                    )}
                    {rotaSelecionadaCoord && (
                      <Badge className="mt-2 bg-blue-600 text-white">
                        ✓ Rota visível no mapa
                      </Badge>
                    )}
                    {veiculosLotados.length > 0 && (
                      <Badge className="mt-2 bg-red-600 text-white w-full justify-center animate-pulse">
                        ⚠️ {veiculosLotados.length} ônibus lotado(s)
                      </Badge>
                    )}
                  </div>
                )}

                {/* Botão para reabrir info da rota se estiver fechada */}
                {selectedRoute && !mostrarInfoRota && (
                  <button
                    onClick={() => setMostrarInfoRota(true)}
                    className="absolute top-4 left-4 bg-white/95 backdrop-blur p-3 rounded-lg shadow-lg z-[1000] hover:bg-white transition-colors"
                    title="Mostrar informações da rota"
                  >
                    <MapPin className="w-5 h-5 text-blue-600" />
                  </button>
                )}
              </div>
            </Card>
          </div>

          {/* Coluna Direita: Ônibus Próximos */}
          <div>
            <LiveBusTracker selectedRoute={selectedRoute} />
          </div>
        </div>
      </div>
    </div>
  );
}