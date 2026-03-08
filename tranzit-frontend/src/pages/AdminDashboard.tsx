import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Package, DollarSign, TrendingUp, Users, LogOut, RefreshCw } from "lucide-react";
import { fetchOrders, fetchAdminStats, updateOrderStatus } from "../lib/api";

const STATUS_LABELS: Record<string, string> = {
  aguardando_compra: "Aguardando",
  comprado: "Comprado",
  despachado: "Despachado",
  entregue: "Entregue",
  cancelado: "Cancelado",
};

const STATUS_COLORS: Record<string, string> = {
  aguardando_compra: "#eab308",
  comprado: "#3b82f6",
  despachado: "#8b5cf6",
  entregue: "#22c55e",
  cancelado: "#ef4444",
};

const NEXT_STATUS: Record<string, string> = {
  aguardando_compra: "comprado",
  comprado: "despachado",
  despachado: "entregue",
};

interface Order {
  id: number;
  tracking_code: string;
  customer_name: string;
  customer_phone: string;
  products: Array<{ name: string; price_usd: number; quantity: number }>;
  total_usd: number;
  total_brl: number;
  service_fee: number;
  status: string;
  created_at: string;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [period, setPeriod] = useState("all");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);

  const adminName = localStorage.getItem("admin_name") || "Admin";
  const adminToken = localStorage.getItem("admin_token");

  useEffect(() => {
    if (!adminToken) {
      navigate("/admin/login");
      return;
    }
    loadData();
  }, [period, statusFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersData, statsData] = await Promise.all([
        fetchOrders(statusFilter || undefined),
        fetchAdminStats(period),
      ]);
      setOrders(ordersData.orders);
      setStats(statsData);
    } catch {
      /* ignore */
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      await loadData();
    } catch {
      /* ignore */
    }
    setUpdating(null);
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_name");
    localStorage.removeItem("admin_role");
    navigate("/admin/login");
  };

  const statusCounts = stats?.status_counts as Record<string, number> || {};
  const categoryRevenue = stats?.category_revenue as Record<string, number> || {};

  const pieData = Object.entries(statusCounts).map(([k, v]) => ({
    name: STATUS_LABELS[k] || k,
    value: v,
    color: STATUS_COLORS[k] || "#94a3b8",
  }));

  const barData = Object.entries(categoryRevenue).map(([k, v]) => ({
    name: k.charAt(0).toUpperCase() + k.slice(1),
    revenue: v,
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <header className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="text-slate-900 font-bold text-sm">T</span>
            </div>
            <div>
              <span className="font-bold">TRANZIT Admin</span>
              <p className="text-xs text-slate-400">Ola, {adminName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={loadData} className="p-2 hover:bg-slate-800 rounded-lg transition-colors" title="Atualizar">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 bg-slate-800 rounded-lg text-sm hover:bg-slate-700 transition-colors">
              <LogOut className="w-4 h-4" /> Sair
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl p-5 border border-gray-100">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center"><Package className="w-5 h-5 text-blue-600" /></div>
                <span className="text-sm text-slate-500">Pedidos</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{stats.total_orders as number}</p>
            </div>
            <div className="bg-white rounded-xl p-5 border border-gray-100">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center"><DollarSign className="w-5 h-5 text-green-600" /></div>
                <span className="text-sm text-slate-500">Receita BRL</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">R$ {((stats.total_revenue_brl as number) || 0).toLocaleString("pt-BR", { minimumFractionDigits: 0 })}</p>
            </div>
            <div className="bg-white rounded-xl p-5 border border-gray-100">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center"><TrendingUp className="w-5 h-5 text-amber-600" /></div>
                <span className="text-sm text-slate-500">Taxas Ganhas</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">$ {((stats.total_fees_earned as number) || 0).toFixed(2)}</p>
            </div>
            <div className="bg-white rounded-xl p-5 border border-gray-100">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center"><Users className="w-5 h-5 text-purple-600" /></div>
                <span className="text-sm text-slate-500">Receita USD</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">$ {((stats.total_revenue_usd as number) || 0).toFixed(2)}</p>
            </div>
          </div>
        )}

        {/* Period Filter & Charts */}
        <div className="flex flex-wrap gap-2 mb-6">
          {["all", "day", "week", "month"].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${period === p ? "bg-slate-900 text-white" : "bg-white border border-gray-200 text-slate-600"}`}
            >
              {p === "all" ? "Todos" : p === "day" ? "Hoje" : p === "week" ? "Semana" : "Mes"}
            </button>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-100">
            <h3 className="font-bold text-slate-900 mb-4">Receita por Categoria (USD)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#c9a96e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100">
            <h3 className="font-bold text-slate-900 mb-4">Status dos Pedidos</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="font-bold text-slate-900 text-lg">Pedidos</h3>
              <div className="flex flex-wrap gap-2">
                {["", "aguardando_compra", "comprado", "despachado", "entregue"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${statusFilter === s ? "bg-slate-900 text-white" : "bg-gray-100 text-slate-600"}`}
                  >
                    {s ? STATUS_LABELS[s] : "Todos"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="p-10 text-center text-slate-400">Carregando...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Codigo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Cliente</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Produtos</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Taxa</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Acao</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-mono text-xs">{order.tracking_code}</td>
                      <td className="px-6 py-4">
                        <p className="font-medium">{order.customer_name}</p>
                        <p className="text-xs text-slate-400">{order.customer_phone}</p>
                      </td>
                      <td className="px-6 py-4">
                        {order.products.map((p, i) => (
                          <p key={i} className="text-xs">{p.quantity}x {p.name}</p>
                        ))}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium">R$ {order.total_brl.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
                        <p className="text-xs text-slate-400">${order.total_usd.toFixed(2)}</p>
                      </td>
                      <td className="px-6 py-4 text-xs">${order.service_fee.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: STATUS_COLORS[order.status] + "20", color: STATUS_COLORS[order.status] }}>
                          {STATUS_LABELS[order.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {NEXT_STATUS[order.status] && (
                          <button
                            onClick={() => handleStatusUpdate(order.id, NEXT_STATUS[order.status])}
                            disabled={updating === order.id}
                            className="px-3 py-1.5 bg-slate-900 text-white text-xs rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
                          >
                            {updating === order.id ? "..." : `Marcar ${STATUS_LABELS[NEXT_STATUS[order.status]]}`}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
