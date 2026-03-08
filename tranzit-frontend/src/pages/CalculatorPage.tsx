import { useState } from "react";
import { Calculator, ArrowRight } from "lucide-react";
import { calculateCosts, getWhatsAppUrl } from "../lib/api";

export default function CalculatorPage() {
  const [price, setPrice] = useState("");
  const [weight, setWeight] = useState("0.5");
  const [cep, setCep] = useState("");
  const [result, setResult] = useState<Record<string, number> | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCalc = async () => {
    if (!price) return;
    setLoading(true);
    try {
      const data = await calculateCosts({
        price_usd: parseFloat(price),
        weight_kg: parseFloat(weight) || 0.5,
        cep: cep,
      });
      setResult(data);
    } catch {
      /* ignore */
    }
    setLoading(false);
  };

  const handleWhatsApp = () => {
    if (!result) return;
    const msg = `Oi! Fiz uma simulacao na calculadora:\n\nProduto: $${result.price_usd}\nTotal estimado: R$ ${result.total_brl?.toFixed(2)}\n\nGostaria de prosseguir com o pedido!`;
    window.open(getWhatsAppUrl(msg), "_blank");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-slate-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Calculadora de Custos</h1>
          <p className="text-slate-400">Descubra o custo total para trazer seu produto dos EUA para o Brasil.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <Calculator className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Simule seu Pedido</h2>
              <p className="text-sm text-slate-500">Preencha os dados abaixo para calcular o custo estimado.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">Preco do produto (USD) *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="199.99"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">Peso estimado (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="0.5"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-slate-700 mb-2 block">CEP de destino (opcional)</label>
              <input
                type="text"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                placeholder="01310-100"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <button
            onClick={handleCalc}
            disabled={loading || !price}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-white font-medium bg-slate-900 hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            {loading ? "Calculando..." : "Calcular Custo Total"}
            {!loading && <ArrowRight className="w-5 h-5" />}
          </button>

          {result && (
            <div className="mt-10">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Resultado da Simulacao</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-slate-600">Preco do produto</span>
                  <div className="text-right">
                    <span className="font-semibold text-slate-900">R$ {result.price_brl?.toFixed(2)}</span>
                    <span className="text-xs text-slate-400 ml-2">(${result.price_usd?.toFixed(2)})</span>
                  </div>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-slate-600">Taxa de servico ({result.service_fee_percent}%)</span>
                  <div className="text-right">
                    <span className="font-semibold text-slate-900">R$ {result.service_fee_brl?.toFixed(2)}</span>
                    <span className="text-xs text-slate-400 ml-2">(${result.service_fee_usd?.toFixed(2)})</span>
                  </div>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-slate-600">Frete internacional estimado</span>
                  <div className="text-right">
                    <span className="font-semibold text-slate-900">R$ {result.shipping_brl?.toFixed(2)}</span>
                    <span className="text-xs text-slate-400 ml-2">(${result.shipping_usd?.toFixed(2)})</span>
                  </div>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-slate-600">Imposto importacao ({result.import_tax_percent}%)</span>
                  <div className="text-right">
                    <span className="font-semibold text-slate-900">R$ {result.import_tax_brl?.toFixed(2)}</span>
                    <span className="text-xs text-slate-400 ml-2">(${result.import_tax_usd?.toFixed(2)})</span>
                  </div>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                  <span className="text-slate-600">ICMS ({result.icms_percent}%)</span>
                  <div className="text-right">
                    <span className="font-semibold text-slate-900">R$ {result.icms_brl?.toFixed(2)}</span>
                    <span className="text-xs text-slate-400 ml-2">(${result.icms_usd?.toFixed(2)})</span>
                  </div>
                </div>
                <div className="flex justify-between items-center py-4 bg-slate-50 rounded-xl px-4 mt-4">
                  <span className="text-lg font-bold text-slate-900">Total Estimado</span>
                  <div className="text-right">
                    <span className="text-2xl font-bold" style={{ color: "#c9a96e" }}>R$ {result.total_brl?.toFixed(2)}</span>
                    <p className="text-xs text-slate-400">(${result.total_usd?.toFixed(2)})</p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400 mt-4 text-center">
                Cotacao utilizada: 1 USD = R$ {result.exchange_rate?.toFixed(2)} | Valores estimados, sujeitos a alteracao.
              </p>

              <button
                onClick={handleWhatsApp}
                className="w-full mt-6 flex items-center justify-center gap-2 py-4 rounded-xl text-white font-medium bg-green-500 hover:bg-green-600 transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
                Solicitar Orcamento pelo WhatsApp
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
