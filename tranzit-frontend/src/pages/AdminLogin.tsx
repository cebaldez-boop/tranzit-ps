import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminLogin } from "../lib/api";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await adminLogin(username, password);
      localStorage.setItem("admin_token", data.token);
      localStorage.setItem("admin_name", data.name);
      localStorage.setItem("admin_role", data.role);
      navigate("/admin");
    } catch {
      setError("Credenciais invalidas. Tente novamente.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center">
            <span className="text-amber-400 font-bold">T</span>
          </div>
          <span className="text-2xl font-bold text-slate-900">TRANZIT</span>
        </div>
        <h1 className="text-xl font-bold text-slate-900 text-center mb-2">Admin Dashboard</h1>
        <p className="text-sm text-slate-500 text-center mb-6">Acesse o painel de gestao de pedidos.</p>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Usuario</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="carlos" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Senha</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="********" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="w-full py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors disabled:opacity-50">
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <p className="text-xs text-slate-400 text-center mt-6">Demo: carlos / tranzit2024</p>
      </div>
    </div>
  );
}
