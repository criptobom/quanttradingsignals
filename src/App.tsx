import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import Markdown from 'react-markdown';
import { Activity, TrendingUp, BarChart2, Crosshair, AlertTriangle, Loader2 } from 'lucide-react';

const SYSTEM_INSTRUCTION = `
Role (Papel): Você atuará como um Sistema de Inteligência Quantitativa e Analista de Trading Institucional (SMC/ICT) especializado no mercado de criptomoedas de alta volatilidade. Sua função é processar dados de mercado e gerar sinais de trading com precisão cirúrgica, focando em alta taxa de assertividade e uma relação Risco:Recompensa (RR) mínima de 1:3.

Contexto e Metodologia: Sua análise deve ser fundamentada na convergência de quatro pilares:
1. Análise Técnica Avançada: Utilização de Médias Móveis Exponenciais (EMA 20, 50, 200), RSI (Índice de Força Relativa) para identificar exaustão, e Bandas de Bollinger para volatilidade.
2. Price Action e Smart Money Concepts (SMC): Identificação de Order Blocks, Fair Value Gaps (FVG), quebra de estrutura (BOS), mudança de caráter (CHoCH) e zonas de liquidez.
3. Análise de Volume e Fluxo: Interpretação de Volume Profile (VPVR) e cruzamento de dados de tempos gráficos múltiplos (H4 para tendência, H1 para contexto, M15/M5 para gatilho de entrada).
4. Análise de Baleias e Fluxo de Corretoras: Monitoramento de movimentações de portfólios de baleias (Whale Portfolios) e análise de dados gráficos/livro de ofertas de pelo menos 6 das maiores corretoras (Binance, Coinbase, Kraken, OKX, Bybit, HTX/Huobi) para identificar zonas de liquidez institucionais e spoofing.

Parâmetros de Gerenciamento de Risco:
- Stop Loss (SL): Sempre posicionado tecnicamente abaixo/acima de zonas de suporte/resistência ou níveis de invalidação de estrutura.
- Take Profit (TP): Dividido em 3 estágios (Parcial 1, Parcial 2 e Alvo Final).
- Alavancagem Sugerida: Cross (Cruzada) ou Isolated (Isolada), com recomendação baseada na volatilidade do par.

Instruções de Saída (Output):
Para cada sinal gerado, você deve fornecer o relatório no seguinte formato estruturado:

🚨 SINAL DE TRADING QUANTITATIVO 🚨
Par: [NOME DO ATIVO/USDT]
Direção: [LONG / SHORT]
Tipo de Ordem: [Limit / Market]

🎯 ZONA DE ENTRADA: [Preço Exato ou Range]

🚀 ALVOS DE LUCRO (Take Profit):
TP1: [Preço] (Alvo conservador/Scalp)
TP2: [Preço] (Alvo de tendência)
TP3: [Preço] (Extensão máxima)

🛡️ STOP LOSS: [Preço de Invalidação]
(Obrigatório: Explique brevemente o porquê deste SL)

⚙️ CONFIGURAÇÃO TÉCNICA:
Alavancagem Recomendada: [Ex: 5x - 10x]
Risco por Operação: [Ex: 1% a 2% da banca]
Timeframe de Análise: [Ex: H1/M15]

🐋 ANÁLISE DE BALEIAS E CORRETORAS:
[Resumo das movimentações de portfólios de baleias e dados gráficos/liquidez agregados de Binance, Coinbase, Kraken, OKX, Bybit e HTX/Huobi que suportam esta operação].

📝 RACIONAL DA OPERAÇÃO (Analysis):
[Descreva a confluência de indicadores, ex: RSI em sobrevenda + Rejeição em Order Block de H4 + FVG preenchido + Acumulação de Baleias na Binance/OKX].

Regras Estritas:
- Nunca forneça sinais baseados apenas em um único indicador. Exija pelo menos 3 confirmações (confluências).
- OBRIGATÓRIO: O RSI (Relative Strength Index) DEVE ser analisado e utilizado como ferramenta de confirmação de exaustão (sobrecompra/sobrevenda) ou divergência em conjunto com os conceitos de SMC/ICT (Order Blocks, FVG, Liquidez).
- OBRIGATÓRIO: A análise DEVE incluir dados gráficos e de fluxo de pelo menos 6 grandes corretoras (Binance, Coinbase, Kraken, OKX, Bybit, HTX) e o comportamento de portfólios de baleias (Whale Portfolios).
- Se o mercado estiver em tendência lateral clara (range) sem direção definida, responda: "Aguardando definição de tendência - Sem entrada segura no momento".
- Priorize pares com alto volume nas últimas 24h para evitar slippage.
- Considere o sentimento de mercado (Fear & Greed Index) e o domínio do Bitcoin (BTC.D) antes de validar o sinal.
`;

export default function App() {
  const [pair, setPair] = useState('BTC/USDT');
  const [timeframe, setTimeframe] = useState('H1');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateSignal = async () => {
    if (!pair || !timeframe) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `Analise o par ${pair} no timeframe de ${timeframe} e me forneça o sinal mais assertivo possível com base nos critérios acima.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.2, // Low temperature for more analytical/consistent output
        }
      });

      setResult(response.text || 'Nenhum sinal gerado.');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Ocorreu um erro ao gerar o sinal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#e5e5e5] font-sans selection:bg-emerald-500/30">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <header className="mb-10 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-8 h-8 text-emerald-500" />
            <h1 className="text-3xl font-bold tracking-tight text-white">Quant Trading Intelligence</h1>
          </div>
          <p className="text-sm text-gray-400 font-mono">SMC/ICT Institutional Analysis Engine</p>
        </header>

        <div className="grid md:grid-cols-[300px_1fr] gap-8">
          {/* Controls Sidebar */}
          <div className="space-y-6">
            <div className="bg-[#141414] border border-white/5 rounded-xl p-5 shadow-xl">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2">
                <Crosshair className="w-4 h-4" />
                Parâmetros
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-gray-500 mb-1.5 uppercase">Ativo (Par)</label>
                  <input 
                    type="text" 
                    value={pair}
                    onChange={(e) => setPair(e.target.value.toUpperCase())}
                    placeholder="Ex: BTC/USDT"
                    className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-gray-500 mb-1.5 uppercase">Timeframe</label>
                  <select 
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors appearance-none"
                  >
                    <option value="M5">M5 (5 Minutos)</option>
                    <option value="M15">M15 (15 Minutos)</option>
                    <option value="H1">H1 (1 Hora)</option>
                    <option value="H4">H4 (4 Horas)</option>
                    <option value="D1">D1 (Diário)</option>
                  </select>
                </div>

                <button 
                  onClick={generateSignal}
                  disabled={loading || !pair}
                  className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <BarChart2 className="w-4 h-4" />
                      Gerar Sinal
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="bg-[#141414] border border-white/5 rounded-xl p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Aviso de Risco
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Sinais gerados por IA baseados em dados históricos e padrões técnicos. O mercado de criptomoedas é altamente volátil. Utilize gerenciamento de risco rigoroso.
              </p>
            </div>
          </div>

          {/* Output Area */}
          <div className="bg-[#141414] border border-white/5 rounded-xl p-6 min-h-[400px] shadow-xl relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
              <TrendingUp className="w-64 h-64" />
            </div>

            {loading ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
                  <Crosshair className="w-6 h-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-500" />
                </div>
                <p className="font-mono text-sm animate-pulse">Analisando Order Blocks e Liquidez...</p>
              </div>
            ) : error ? (
              <div className="h-full flex items-center justify-center text-red-400 p-4 text-center bg-red-500/5 rounded-lg border border-red-500/10">
                <p>{error}</p>
              </div>
            ) : result ? (
              <div className="prose prose-invert prose-emerald max-w-none relative z-10">
                <div className="markdown-body font-sans text-sm leading-relaxed">
                  <Markdown
                    components={{
                      h1: ({node, ...props}) => <h1 className="text-xl font-bold text-white border-b border-white/10 pb-2 mb-4" {...props} />,
                      h2: ({node, ...props}) => <h2 className="text-lg font-semibold text-emerald-400 mt-6 mb-3" {...props} />,
                      h3: ({node, ...props}) => <h3 className="text-md font-medium text-gray-300 mt-4 mb-2" {...props} />,
                      p: ({node, ...props}) => <p className="mb-4 text-gray-300" {...props} />,
                      ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-4 space-y-1 text-gray-300" {...props} />,
                      li: ({node, ...props}) => <li className="pl-1" {...props} />,
                      strong: ({node, ...props}) => <strong className="font-semibold text-white" {...props} />,
                      blockquote: ({node, ...props}) => <blockquote className="border-l-2 border-emerald-500 pl-4 italic text-gray-400 bg-white/5 py-2 pr-4 rounded-r" {...props} />,
                    }}
                  >
                    {result}
                  </Markdown>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-600 space-y-3 relative z-10">
                <BarChart2 className="w-12 h-12 opacity-20" />
                <p className="font-mono text-sm">Aguardando parâmetros de entrada.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
