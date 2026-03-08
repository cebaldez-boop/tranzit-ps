import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";
import { fetchProducts, fetchExchangeRate, getWhatsAppUrl } from "../lib/api";

interface Product {
  id: number;
  name: string;
  category: string;
  price_usd: number;
  image: string;
  description: string;
  weight_kg: number;
  popular: boolean;
}

const CATEGORIES = [
  { value: "", label: "Todas" },
  { value: "eletronicos", label: "Eletronicos" },
  { value: "cosmeticos", label: "Cosmeticos" },
  { value: "suplementos", label: "Suplementos" },
  { value: "moda", label: "Moda" },
  { value: "casa", label: "Casa" },
];

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [rate, setRate] = useState(5.15);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchExchangeRate().then((d) => setRate(d.rate)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (category) params.category = category;
    if (search) params.search = search;
    fetchProducts(params).then((d) => {
      setProducts(d.products);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [category, search]);

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    if (cat) {
      setSearchParams({ category: cat });
    } else {
      setSearchParams({});
    }
  };

  const handleWhatsApp = (product: Product) => {
    const priceBrl = (product.price_usd * rate).toFixed(2);
    const msg = `Oi! Tenho interesse no produto:\n\n*${product.name}*\nPreco EUA: $${product.price_usd.toFixed(2)}\nPreco estimado: R$ ${priceBrl}\n\nPoderia me enviar um orcamento completo?`;
    window.open(getWhatsAppUrl(msg), "_blank");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-slate-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Nossos Produtos</h1>
          <p className="text-slate-400">Encontre os melhores produtos americanos com precos exclusivos.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar produtos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none bg-white"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="sm:hidden flex items-center gap-2 px-4 py-3 border border-gray-200 rounded-xl text-sm bg-white"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filtros
          </button>
          <div className={`${showFilters ? "flex" : "hidden"} sm:flex flex-wrap gap-2`}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => handleCategoryChange(cat.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  category === cat.value
                    ? "text-white"
                    : "bg-white border border-gray-200 text-slate-600 hover:bg-gray-50"
                }`}
                style={category === cat.value ? { backgroundColor: "#c9a96e" } : {}}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-20 text-slate-400">Carregando produtos...</div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-slate-400">Nenhum produto encontrado.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all group">
                <div className="aspect-square overflow-hidden bg-gray-100">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-5">
                  <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-slate-600 capitalize">{product.category}</span>
                  <h3 className="font-bold text-slate-900 mt-2 mb-1">{product.name}</h3>
                  <p className="text-xs text-slate-500 mb-3 line-clamp-2">{product.description}</p>
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-lg font-bold" style={{ color: "#c9a96e" }}>R$ {(product.price_usd * rate).toFixed(2)}</span>
                    <span className="text-sm text-slate-400">US$ {product.price_usd.toFixed(2)}</span>
                  </div>
                  <button
                    onClick={() => handleWhatsApp(product)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-white transition-colors bg-green-500 hover:bg-green-600"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
                    Solicitar Orcamento
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-center text-xs text-slate-400 mt-8">
          * Precos em BRL sao estimativas baseadas na cotacao atual (1 USD = R$ {rate.toFixed(2)}). O valor final inclui taxa de servico, frete e impostos.
        </p>
      </div>
    </div>
  );
}
