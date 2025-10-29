
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Car, 
  Bus, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  Users,
  AlertTriangle,
  Zap,
  ExternalLink,
  Wind,
  Info,
  MapPin,
  X // Added X icon for close button
} from "lucide-react";

// Função para calcular distância entre dois pontos (fórmula de Haversine)
const calcularDistancia = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Raio da Terra em km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distância em km
};

export default function AlternativasTransporte({ 
  rota, 
  veiculosLotados, 
  veiculosRotaSelecionada, 
  distanciaKm, 
  horarioPico,
  patinetes = [],
  userLocation,
  onClose // Added onClose prop for close button functionality
}) {
  const [alternativas, setAlternativas] = useState([]);
  const [patinetesProximos, setPatinetesProximos] = useState([]);

  useEffect(() => {
    if (rota && distanciaKm) {
      // Encontrar patinetes próximos (até 500m)
      if (patinetes && patinetes.length > 0 && userLocation) {
        const proximos = patinetes
          .map(p => ({
            ...p,
            distancia: calcularDistancia(userLocation[0], userLocation[1], p.latitude, p.longitude)
          }))
          .filter(p => p.distancia <= 0.5) // Até 500 metros
          .sort((a, b) => a.distancia - b.distancia)
          .slice(0, 3); // Top 3 mais próximos
        
        setPatinetesProximos(proximos);
      }
      
      calcularAlternativas();
    }
  }, [rota?.codigo, distanciaKm, horarioPico, veiculosLotados?.length, veiculosRotaSelecionada?.length, patinetes, userLocation]);

  const calcularAlternativas = () => {
    const precoOnibus = 4.80;
    const distancia = parseFloat(distanciaKm) || 10;
    const multiplicadorPico = horarioPico ? 1.3 : 1.0;
    
    // Cálculos Uber e 99
    const tarifaBaseUber = 5.00;
    const precoKmUber = 2.20 * multiplicadorPico;
    const tarifaMinimaUber = 8.00;
    
    const tarifaBase99 = 4.50;
    const precoKm99 = 2.10 * multiplicadorPico;
    const tarifaMinima99 = 7.50;

    let precoUber = Math.max(tarifaBaseUber + (distancia * precoKmUber), tarifaMinimaUber);
    let preco99 = Math.max(tarifaBase99 + (distancia * precoKm99), tarifaMinima99);

    // Patinete - pegar o mais barato próximo
    let precoPatinete = null;
    let tempoPatinete = null;
    let operadoraPatinete = null;
    
    if (patinetesProximos.length > 0 && distancia <= 5) {
      const patinete = patinetesProximos[0]; // Mais próximo
      const velocidadeMediaPatinete = 15; // km/h
      const tempoMin = (distancia / velocidadeMediaPatinete) * 60;
      precoPatinete = patinete.preco_desbloqueio + (tempoMin * patinete.preco_por_minuto);
      tempoPatinete = Math.round(tempoMin);
      operadoraPatinete = patinete.operadora;
    }

    // Tempos estimados
    const tempoOnibus = Math.round(distancia * 4);
    const tempoUber = Math.round(distancia * 2.5);
    const tempo99 = Math.round(distancia * 2.5);

    // Diferenças
    const diferencaUber = precoUber - precoOnibus;
    const diferenca99 = preco99 - precoOnibus;
    const diferencaPatinete = precoPatinete ? precoPatinete - precoOnibus : 0;
    
    const percentualUber = Math.round((diferencaUber / precoOnibus) * 100);
    const percentual99 = Math.round((diferenca99 / precoOnibus) * 100);
    const percentualPatinete = precoPatinete ? Math.round((diferencaPatinete / precoOnibus) * 100) : 0;

    // Calcular lotação média REAL dos veículos da rota
    const percentualLotacao = veiculosRotaSelecionada && veiculosRotaSelecionada.length > 0
      ? Math.round((veiculosRotaSelecionada.reduce((acc, v) => acc + ((v.lotacao_atual / (v.lotacao_maxima || 40)) * 100), 0) / veiculosRotaSelecionada.length))
      : 0;

    // Detectar se REALMENTE há veículos lotados (85% ou mais)
    const temVeiculosLotados = veiculosLotados && veiculosLotados.length > 0;

    const opcoes = [
      {
        tipo: 'onibus',
        nome: 'Ônibus',
        icon: Bus,
        preco: precoOnibus,
        tempo: tempoOnibus,
        lotacao: percentualLotacao,
        cor: 'red',
        disponivel: true,
        vantagens: ['Mais econômico', 'Sustentável', 'Rota fixa'],
        desvantagens: temVeiculosLotados 
          ? ['Superlotado', 'Desconfortável', 'Paradas frequentes']
          : ['Paradas frequentes', 'Menos flexível'],
        diferenca: 0,
        economia: 0
      },
      {
        tipo: 'uber',
        nome: 'Uber',
        icon: Car,
        preco: precoUber,
        tempo: tempoUber,
        lotacao: 0,
        cor: 'blue',
        disponivel: true,
        vantagens: ['Confortável', 'Direto ao destino', 'Sem espera', 'Ar condicionado'],
        desvantagens: [`R$ ${diferencaUber.toFixed(2)} mais caro`],
        diferenca: diferencaUber,
        percentual: percentualUber,
        link: 'https://www.uber.com',
        tempoDiferenca: tempoOnibus - tempoUber,
        economiaVsOnibus: -diferencaUber
      },
      {
        tipo: '99',
        nome: '99',
        icon: Car,
        preco: preco99,
        tempo: tempo99,
        lotacao: 0,
        cor: 'green',
        disponivel: true,
        vantagens: ['Confortável', 'Preço competitivo', 'Direto', 'Ar condicionado'],
        desvantagens: [`R$ ${diferenca99.toFixed(2)} mais caro`],
        diferenca: diferenca99,
        percentual: percentual99,
        link: 'https://www.99app.com',
        tempoDiferenca: tempoOnibus - tempo99,
        economiaVsOnibus: -diferenca99
      }
    ];

    // Adicionar patinete se houver disponível
    if (precoPatinete && distancia <= 5) {
      opcoes.push({
        tipo: 'patinete',
        nome: `Patinete ${operadoraPatinete}`,
        icon: Wind,
        preco: precoPatinete,
        tempo: tempoPatinete,
        lotacao: 0,
        cor: 'purple',
        disponivel: true,
        vantagens: ['Ecológico', 'Ágil no trânsito', 'Experiência divertida', 'Sem emissões'],
        desvantagens: distancia > 3 ? [`R$ ${diferencaPatinete.toFixed(2)} mais caro`, 'Pode ser cansativo'] : [`R$ ${diferencaPatinete.toFixed(2)} mais caro`],
        diferenca: diferencaPatinete,
        percentual: percentualPatinete,
        tempoDiferenca: tempoOnibus - tempoPatinete,
        limitaDistancia: 5,
        distanciaPatinete: patinetesProximos[0]?.distancia,
        operadora: operadoraPatinete,
        economiaVsOnibus: -diferencaPatinete
      });
    }

    opcoes.sort((a, b) => a.preco - b.preco);
    setAlternativas(opcoes);
  };

  if (!rota) {
    return null;
  }

  // Verificar REALMENTE se há veículos lotados
  const temVeiculosLotados = veiculosLotados && veiculosLotados.length > 0;
  const melhorAlternativa = alternativas.find(a => a.tipo !== 'onibus' && a.preco === Math.min(...alternativas.filter(x => x.tipo !== 'onibus').map(x => x.preco)));

  console.log("=== ALTERNATIVAS ===");
  console.log("Veículos na rota:", veiculosRotaSelecionada?.length || 0);
  console.log("Veículos lotados:", veiculosLotados?.length || 0);
  console.log("Tem veículos lotados?", temVeiculosLotados);

  return (
    <div className="space-y-4">
      {/* Alerta de Lotação - APENAS se houver veículos lotados */}
      {temVeiculosLotados && (
        <Alert className="border-orange-500 bg-orange-50 border-l-4">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          <AlertDescription className="ml-2">
            <div>
              <p className="font-semibold text-orange-900">⚠️ Ônibus com Alta Lotação Detectado</p>
              <p className="text-sm text-orange-700 mt-1">
                {veiculosLotados.length} {veiculosLotados.length === 1 ? 'veículo está' : 'veículos estão'} operando com mais de 85% de capacidade nesta rota.
              </p>
              <p className="text-sm font-semibold text-orange-900 mt-2">
                💡 Sugestão: Considere as alternativas abaixo para maior conforto e economia de tempo
              </p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Info sobre horário de pico - APENAS se não houver lotação */}
      {horarioPico && !temVeiculosLotados && (
        <Alert className="border-blue-500 bg-blue-50 border-l-4">
          <Info className="w-5 h-5 text-blue-600" />
          <AlertDescription className="ml-2">
            <div>
              <p className="font-semibold text-blue-900">🕐 Horário de Pico</p>
              <p className="text-sm text-blue-700 mt-1">
                Estamos em horário de pico. Preços de aplicativos podem estar mais altos.
              </p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Info sobre patinetes próximos */}
      {patinetesProximos.length > 0 && distanciaKm <= 5 && (
        <Alert className="border-purple-500 bg-purple-50 border-l-4">
          <Wind className="w-5 h-5 text-purple-600" />
          <AlertDescription className="ml-2">
            <div>
              <p className="font-semibold text-purple-900">🛴 {patinetesProximos.length} Patinete(s) Disponível(eis) Próximo a Você!</p>
              <p className="text-sm text-purple-700 mt-1">
                O mais próximo está a apenas {(patinetesProximos[0].distancia * 1000).toFixed(0)}m de distância ({patinetesProximos[0].operadora})
              </p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Close button */}
      {onClose && (
        <div className="flex justify-end -mt-2">
          <Button variant="ghost" onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5 mr-2" /> Fechar
          </Button>
        </div>
      )}

      {/* Comparação de Alternativas */}
      <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-600" />
            Alternativas de Transporte Disponíveis
          </CardTitle>
          <p className="text-sm text-gray-600">
            Comparação de preços e tempos para {rota?.nome || 'seu destino'} ({distanciaKm} km)
            {horarioPico && <span className="text-orange-600 font-semibold"> • Horário de Pico</span>}
            {temVeiculosLotados && <span className="text-red-600 font-semibold"> • {veiculosLotados.length} Ônibus Lotado(s)</span>}
          </p>
        </CardHeader>
        <CardContent>
          {/* Layout em LINHAS (horizontal) */}
          <div className="space-y-3">
            {alternativas.map((opcao, idx) => {
              const Icone = opcao.icon;
              const isRecomendado = opcao.tipo !== 'onibus' && temVeiculosLotados && idx === 1;
              const isMaisBarato = opcao.tipo !== 'onibus' && opcao.preco === Math.min(...alternativas.filter(x => x.tipo !== 'onibus').map(x => x.preco));
              
              return (
                <Card 
                  key={`${opcao.tipo}-${idx}`}
                  className={`relative overflow-hidden transition-all hover:shadow-xl ${
                    opcao.tipo === 'onibus' && temVeiculosLotados
                      ? 'border-2 border-red-300 bg-red-50' 
                      : opcao.tipo === 'onibus'
                      ? 'border-2 border-blue-300 bg-blue-50'
                      : isRecomendado
                      ? 'border-2 border-green-500 bg-gradient-to-r from-green-50 to-white'
                      : isMaisBarato
                      ? 'border-2 border-yellow-400 bg-gradient-to-r from-yellow-50 to-white'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <CardContent className="p-5">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      {/* Parte Esquerda: Ícone e Nome */}
                      <div className="flex items-center gap-4">
                        <div className={`p-4 rounded-xl shadow-md flex-shrink-0 ${
                          opcao.tipo === 'onibus' && temVeiculosLotados
                            ? 'bg-red-100' 
                            : opcao.tipo === 'onibus'
                            ? 'bg-blue-100'
                            : opcao.tipo === 'uber'
                            ? 'bg-black'
                            : opcao.tipo === '99'
                            ? 'bg-green-500'
                            : 'bg-purple-500'
                        }`}>
                          <Icone className={`w-8 h-8 ${
                            opcao.tipo === 'onibus' && temVeiculosLotados
                              ? 'text-red-600' 
                              : opcao.tipo === 'onibus'
                              ? 'text-blue-600'
                              : 'text-white'
                          }`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-xl">{opcao.nome}</h3>
                            {isRecomendado && (
                              <Badge className="bg-green-600 text-white">
                                ⭐ Recomendado
                              </Badge>
                            )}
                            {isMaisBarato && opcao.tipo !== 'onibus' && !isRecomendado && (
                              <Badge className="bg-yellow-600 text-white">
                                💰 Mais Barato
                              </Badge>
                            )}
                            {opcao.tipo === 'onibus' && temVeiculosLotados && (
                              <Badge className="bg-red-600 text-white animate-pulse">
                                ⚠️ Lotado
                              </Badge>
                            )}
                            {opcao.tipo === 'patinete' && parseFloat(distanciaKm) <= 3 && !isRecomendado && (
                              <Badge className="bg-purple-600 text-white">
                                🌟 Ideal
                              </Badge>
                            )}
                          </div>
                          {opcao.tipo !== 'onibus' && (
                            <Badge variant="outline" className="text-xs">
                              {opcao.tipo === 'patinete' ? '🛴' : '🚗'} Disponível agora
                            </Badge>
                          )}
                          {opcao.tipo === 'patinete' && opcao.distanciaPatinete && (
                            <p className="text-xs text-purple-600 font-semibold mt-1">
                              <MapPin className="w-3 h-3 inline" /> {(opcao.distanciaPatinete * 1000).toFixed(0)}m de você
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Parte Central: Preço e Tempo */}
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-xs text-gray-500 mb-1">Preço</p>
                          <p className="text-3xl font-bold text-gray-900">
                            R$ {opcao.preco.toFixed(2)}
                          </p>
                          {opcao.tipo !== 'onibus' ? (
                            <p className={`text-xs font-semibold mt-1 ${opcao.percentual < 100 ? 'text-orange-600' : 'text-red-600'}`}>
                              +R$ {opcao.diferenca.toFixed(2)} ({opcao.percentual}%)
                            </p>
                          ) : (
                            <p className="text-xs text-green-600 font-semibold mt-1">✓ Mais econômico</p>
                          )}
                        </div>

                        <div className="h-12 w-px bg-gray-300" />

                        <div className="text-center">
                          <p className="text-xs text-gray-500 mb-1">Tempo</p>
                          <div className="flex items-center gap-2">
                            <Clock className="w-5 h-5 text-blue-600" />
                            <p className="text-2xl font-bold text-gray-900">~{opcao.tempo} min</p>
                          </div>
                          {opcao.tempoDiferenca > 0 && (
                            <p className="text-xs text-green-600 font-semibold mt-1">
                              ⚡ {opcao.tempoDiferenca} min mais rápido
                            </p>
                          )}
                        </div>

                        {opcao.tipo === 'onibus' && opcao.lotacao > 0 && (
                          <>
                            <div className="h-12 w-px bg-gray-300" />
                            <div className="text-center">
                              <p className="text-xs text-gray-500 mb-1">Lotação</p>
                              <div className="flex items-center gap-2">
                                <Users className={`w-5 h-5 ${temVeiculosLotados ? 'text-red-600' : 'text-blue-600'}`} />
                                <p className={`text-2xl font-bold ${temVeiculosLotados ? 'text-red-600' : 'text-blue-600'}`}>
                                  {opcao.lotacao}%
                                </p>
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Parte Direita: Ação */}
                      <div className="flex-shrink-0">
                        {opcao.tipo !== 'onibus' ? (
                          <Button 
                            className={`${
                              opcao.tipo === 'uber' 
                                ? 'bg-black hover:bg-gray-800' 
                                : opcao.tipo === '99'
                                ? 'bg-green-600 hover:bg-green-700'
                                : 'bg-purple-600 hover:bg-purple-700'
                            }`}
                            onClick={() => window.open(opcao.link || 'https://www.li.me', '_blank')}
                          >
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Abrir {opcao.tipo === 'patinete' ? opcao.operadora : opcao.nome}
                          </Button>
                        ) : (
                          <Button 
                            variant="outline" 
                            className={`${
                              temVeiculosLotados 
                                ? 'border-red-300 text-red-700'
                                : 'border-blue-300 text-blue-700'
                            }`}
                            disabled
                          >
                            <Clock className="w-4 h-4 mr-2" />
                            {temVeiculosLotados ? 'Aguardar' : 'Opção Padrão'}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Vantagens e Desvantagens */}
                    <div className="grid md:grid-cols-2 gap-4 mt-4 pt-4 border-t">
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-2">Vantagens:</p>
                        <div className="space-y-1">
                          {opcao.vantagens.slice(0, 3).map((vantagem, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
                              <span className="text-green-600 font-bold">✓</span>
                              <span>{vantagem}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      {opcao.desvantagens.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-gray-600 mb-2">Desvantagens:</p>
                          <div className="space-y-1">
                            {opcao.desvantagens.slice(0, 2).map((desvantagem, i) => (
                              <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
                                <span className="text-orange-600 font-bold">⚠</span>
                                <span>{desvantagem}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Análise Inteligente - APENAS se houver veículos lotados */}
          {melhorAlternativa && temVeiculosLotados && (
            <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border-2 border-blue-200">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-blue-900 mb-1">💡 Análise Inteligente - Ônibus Lotado</h4>
                  <p className="text-sm text-blue-700 mb-2">
                    Devido à alta lotação, o <strong>{melhorAlternativa.nome}</strong> é uma ótima alternativa.
                    Custa apenas <strong className="text-orange-600">R$ {melhorAlternativa.diferenca.toFixed(2)} a mais</strong> que o ônibus ({melhorAlternativa.percentual}% mais caro).
                  </p>
                  <p className="text-sm text-green-700">
                    <strong>Benefícios:</strong> Você economiza <strong>{melhorAlternativa.tempoDiferenca} minutos</strong> de viagem,  
                    {melhorAlternativa.tipo === 'patinete' ? ' ajuda o meio ambiente' : ' viaja com conforto garantido'}
                    {temVeiculosLotados && ' e evita a superlotação'}.
                  </p>
                  <div className="flex items-center gap-2 mt-3 p-2 bg-white rounded-lg">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span className="text-xs text-gray-700">
                      <strong>Custo-benefício:</strong> R$ {(melhorAlternativa.diferenca / melhorAlternativa.tempoDiferenca).toFixed(2)} por minuto economizado
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Info importante */}
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-800 text-center">
              ⚠️ <strong>Importante:</strong> Preços e tempos são estimativas baseadas em condições normais{horarioPico && ' e ajustadas para horário de pico'}. 
              Valores finais podem variar de acordo com demanda, horário e tráfego.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
