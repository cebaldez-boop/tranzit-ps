import { useState } from "react";
import { Search, Package, CheckCircle, Truck, ShoppingBag } from "lucide-react";
import { fetchOrder } from "../lib/api";

const STATUS_MAP: Record<string, { label: string; color: string; icon: React.ElementType; step: number }> = {
  aguardando_compra: { label: "Aguardando Compra", color: "text-yellow-600 bg-yellow-50", icon: ShoppingBag, step: 1 },
  comprado: { label: "Comprado", color: "text-blue-600 bg-blue-50", icon: Package, step: 2 },
  despachado: { label: "Despachado", color: "text-purple-600 bg-purple-50", icon: Truck, step: 3 },
  entregue: { label: "Entregue", color: "text-green-600 bg-green-50", icon: CheckCircle, step: 4 },
};

export default function TrackingPage() {
  const [code, setCode] = useState("");
  const [order, setOrder] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!code) return;
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const data = await fetchOrder(code);
      if (data.detail) {
        setError("Pedido nao encontrado. Verifique o codigo.");
      } else {
        setOrder(data);
      }
    } catch {
      setError("Erro ao buscar pedido.");
    }
    setLoading(false);
  };

  const status = order ? STATUS_MAP[order.status as string] : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-slate-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Rastreamento</h1>
          <p className="text-slate-400">Acompanhe o status do seu pedido.</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10">
          <div className="flex gap-3 mb-8">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Ex: TRZ-2024-ABC123"
              className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <button onClick={handleSearch} disabled={loading} className="px-6 py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors disabled:opacity-50">
              <Search className="w-5 h-5" />
            </button>
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          {order && status && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-sm text-slate-500 mb-1">Codigo: <span className="font-mono font-bold">{order.tracking_code as string}</span></p>
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${status.color}`}>
                  <status.icon className="w-4 h-4" />
                  {status.label}
                </div>
              </div>

              {/* Progress */}
              <div className="flex items-center justify-between px-4">
                {[1, 2, 3, 4].map((step) => (
                  <div key={step} className="flex flex-col items-center flex-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step <= status.step ? "text-white" : "bg-gray-200 text-gray-400"}`} style={step <= status.step ? { backgroundColor: "#c9a96e" } : {}}>
                      {step}
                    </div>
                    <span className="text-xs text-slate-500 mt-1 text-center">
                      {step === 1 ? "Aguardando" : step === 2 ? "Comprado" : step === 3 ? "Despachado" : "Entregue"}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-6 space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Cliente</span><span className="font-medium">{order.customer_name as string}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Total USD</span><span className="font-medium">${(order.total_usd as number).toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Total BRL</span><span className="font-medium">R$ {(order.total_brl as number).toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Criado em</span><span className="font-medium">{new Date(order.created_at as string).toLocaleDateString("pt-BR")}</span></div>
              </div>
            </div>
          )}

          <div className="mt-8 text-center text-xs text-slate-400">
            <p>Codigos de exemplo para teste: TRZ-2024-ABC123, TRZ-2024-DEF456, TRZ-2024-GHI789</p>
          </div>
        </div>
      </div>
    </div>
  );
}
