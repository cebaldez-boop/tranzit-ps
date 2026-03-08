import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, FileText, CreditCard, ShoppingBag, Package, CheckCircle, ChevronDown, ChevronUp, Calculator, MapPin, Star, Quote } from "lucide-react";
import { fetchExchangeRate, calculateCosts } from "../lib/api";

const HERO_IMG = "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=80";

const CATEGORIES = [
  { name: "Cosmeticos", desc: "Skincare, maquiagem e perfumes", img: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400", slug: "cosmeticos" },
  { name: "Suplementos", desc: "Vitaminas, whey e saude", img: "https://images.unsplash.com/photo-1593095948071-474c5cc2c129?w=400", slug: "suplementos" },
  { name: "Moda", desc: "Roupas, calcados e acessorios", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400", slug: "moda" },
  { name: "Casa", desc: "Decoracao, cozinha e utilidades", img: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400", slug: "casa" },
];

const HOW_IT_WORKS = [
  { icon: Search, num: "01", title: "Escolha o Produto", desc: "Envie o link do produto que deseja ou descreva o que procura." },
  { icon: FileText, num: "02", title: "Receba o Orcamento", desc: "Calculamos o valor total: produto + taxa de servico + frete estimado." },
  { icon: CreditCard, num: "03", title: "Faca o Pagamento", desc: "Pague via Pix ou cartao de credito. Rapido e seguro." },
  { icon: ShoppingBag, num: "04", title: "Compramos para Voce", desc: "Realizamos a compra nas lojas oficiais americanas." },
  { icon: Package, num: "05", title: "Embalamos e Enviamos", desc: "Embalagem segura com possibilidade de consolidacao de pedidos." },
  { icon: CheckCircle, num: "06", title: "Receba no Brasil", desc: "Acompanhe pelo rastreamento e receba em casa." },
];

const FAQS = [
  { q: "Os produtos sao originais?", a: "Sim! Compramos apenas em lojas oficiais e autorizadas nos Estados Unidos, como Apple Store, Sephora, Amazon, Nike e outras." },
  { q: "Como funciona o pagamento?", a: "Aceitamos Pix e transferencia bancaria. O pagamento e feito em reais (BRL) com a cotacao do dia." },
  { q: "Quanto tempo demora para receber?", a: "Frete Standard: 20-30 dias uteis. Frete Express: 7-15 dias uteis. O prazo depende da modalidade escolhida." },
  { q: "Voces enviam eletronicos?", a: "Sim! Enviamos iPhones, MacBooks, iPads, AirPods, PlayStations e muito mais. Todos com nota fiscal americana." },
  { q: "E os impostos de importacao?", a: "O imposto de importacao (60% + ICMS 17%) pode incidir sobre encomendas acima de USD 50. Incluimos uma estimativa no orcamento." },
  { q: "Como faco um pedido?", a: "Basta nos enviar o link do produto pelo WhatsApp! Respondemos em ate 2 horas durante horario comercial." },
  { q: "Posso consolidar varios pedidos?", a: "Sim! Juntamos varias compras em um unico envio para economizar no frete internacional." },
  { q: "Qual o valor do servico?", a: "Cobramos uma taxa de 15% sobre o valor do produto. Frete e impostos sao calculados separadamente." },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-xl">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-5 text-left">
        <span className="font-medium text-slate-900">{q}</span>
        {open ? <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
      </button>
      {open && <div className="px-5 pb-5 text-slate-600 text-sm leading-relaxed">{a}</div>}
    </div>
  );
}

function MiniCalculator() {
  const [price, setPrice] = useState("");
  const [weight, setWeight] = useState("0.5");
  const [result, setResult] = useState<Record<string, number> | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCalc = async () => {
    if (!price) return;
    setLoading(true);
    try {
      const data = await calculateCosts({ price_usd: parseFloat(price), weight_kg: parseFloat(weight) || 0.5, cep: "" });
      setResult(data);
    } catch { /* ignore */ }
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
          <Calculator className="w-5 h-5 text-amber-600" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">Calculadora Rapida</h3>
      </div>
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-700 mb-1 block">Preco do produto (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="199.99" className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700 mb-1 block">Peso estimado (kg)</label>
          <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="0.5" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none" />
        </div>
        <button onClick={handleCalc} disabled={loading || !price} className="w-full bg-slate-900 text-white py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors disabled:opacity-50">
          {loading ? "Calculando..." : "Calcular Total"}
        </button>
        {result && (
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Produto</span><span className="font-medium">R$ {result.price_brl?.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Taxa de servico (15%)</span><span className="font-medium">R$ {result.service_fee_brl?.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Frete estimado</span><span className="font-medium">R$ {result.shipping_brl?.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Imposto importacao</span><span className="font-medium">R$ {result.import_tax_brl?.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">ICMS (17%)</span><span className="font-medium">R$ {result.icms_brl?.toFixed(2)}</span></div>
            <div className="border-t pt-2 flex justify-between text-base"><span className="font-bold text-slate-900">Total Estimado</span><span className="font-bold text-amber-600">R$ {result.total_brl?.toFixed(2)}</span></div>
            <p className="text-xs text-slate-400 mt-2">Cotacao: 1 USD = R$ {result.exchange_rate?.toFixed(2)}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [rate, setRate] = useState<number | null>(null);
  useEffect(() => {
    fetchExchangeRate().then((d) => setRate(d.rate)).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[600px] md:min-h-[700px] flex items-center" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)" }}>
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `url(${HERO_IMG})`, backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
              <MapPin className="w-4 h-4 text-amber-400" />
              <span className="text-white/90 text-sm">EUA &rarr; Todo o Brasil</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-2 leading-tight">
              Seu Personal Shopper
            </h1>
            <h2 className="text-4xl md:text-6xl font-bold mb-6 leading-tight" style={{ color: "#c9a96e" }}>
              nos Estados Unidos
            </h2>
            <p className="text-lg text-white/70 mb-8 max-w-lg">
              Compramos produtos diretamente das melhores lojas americanas e enviamos para voce em qualquer lugar do Brasil.
            </p>
            {rate && (
              <p className="text-sm text-white/50 mb-6">Cotacao atual: 1 USD = R$ {rate.toFixed(2)}</p>
            )}
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="https://wa.me/5521990156971?text=Oi!%20Quero%20solicitar%20um%20orcamento" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-medium transition-colors" style={{ backgroundColor: "#c9a96e", color: "#0f172a" }}>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
                Solicite um Orcamento
              </a>
              <a href="#como-funciona" className="inline-flex items-center justify-center px-6 py-3 border border-white/30 text-white rounded-full font-medium hover:bg-white/10 transition-colors">
                Como Funciona
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="como-funciona" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: "#c9a96e" }}>PASSO A PASSO</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Como Funciona</h2>
            <p className="text-slate-500 mt-3">Seu processo de compra nos EUA simplificado em 6 passos.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((step) => (
              <div key={step.num} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                <span className="text-sm font-bold" style={{ color: "#c9a96e" }}>{step.num}</span>
                <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center my-3">
                  <step.icon className="w-5 h-5 text-slate-700" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="servicos" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: "#c9a96e" }}>O QUE OFERECEMOS</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Nossos Servicos</h2>
            <p className="text-slate-500 mt-3">Tres formas de trazer os melhores produtos americanos para voce.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-8 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-4"><ShoppingBag className="w-6 h-6 text-slate-700" /></div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Compra sob Encomenda</h3>
              <p className="text-slate-500 text-sm mb-4">Voce escolhe, nos compramos. Encontre qualquer produto nas lojas oficiais dos EUA e deixe o resto com a gente.</p>
              <ul className="space-y-2 text-sm text-slate-500">
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />Compras em qualquer loja dos EUA</li>
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />Orcamento sem compromisso</li>
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />Produtos 100% originais</li>
              </ul>
            </div>
            <div className="bg-white rounded-2xl p-8 border-2 hover:shadow-lg transition-shadow relative" style={{ borderColor: "#c9a96e" }}>
              <div className="absolute -top-3 right-6 px-3 py-1 text-xs font-semibold text-white rounded-full" style={{ backgroundColor: "#c9a96e" }}>Mais Popular</div>
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mb-4"><Package className="w-6 h-6" style={{ color: "#c9a96e" }} /></div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Redirecionamento de Pacotes</h3>
              <p className="text-slate-500 text-sm mb-4">Compre direto no site americano e envie para nosso endereco nos EUA. Nos recebemos e encaminhamos para o Brasil.</p>
              <ul className="space-y-2 text-sm text-slate-500">
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />Endereco nos EUA disponivel</li>
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />Conferencia do produto na chegada</li>
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />Fotos do pacote recebido</li>
              </ul>
            </div>
            <div className="bg-white rounded-2xl p-8 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-4"><Package className="w-6 h-6 text-slate-700" /></div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Frete Consolidado</h3>
              <p className="text-slate-500 text-sm mb-4">Junte varias compras em um unico envio e economize no frete internacional.</p>
              <ul className="space-y-2 text-sm text-slate-500">
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />Combine multiplos pedidos</li>
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />Economia significativa no frete</li>
                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />Embalagem reforcada</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="produtos" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: "#c9a96e" }}>CATEGORIAS</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Produtos Populares</h2>
            <p className="text-slate-500 mt-3">As categorias mais pedidas pelos nossos clientes.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {CATEGORIES.map((cat) => (
              <Link key={cat.slug} to={`/produtos?category=${cat.slug}`} className="group">
                <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all">
                  <div className="aspect-square overflow-hidden">
                    <img src={cat.img} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-slate-900">{cat.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">{cat.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/produtos" className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-full font-medium hover:bg-slate-800 transition-colors">
              Ver Todos os Produtos
            </Link>
          </div>
        </div>
      </section>

      {/* Shipping */}
      <section id="frete" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: "#c9a96e" }}>ENVIO INTERNACIONAL</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Frete e Prazos</h2>
            <p className="text-slate-500 mt-3">Duas opcoes de envio para atender sua necessidade.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl p-8 border border-gray-200">
              <div className="flex items-center gap-2 mb-4"><Package className="w-5 h-5 text-slate-700" /><h3 className="text-xl font-bold">Standard</h3></div>
              <p className="text-3xl font-bold mb-6" style={{ color: "#c9a96e" }}>20-30 dias uteis</p>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" />Rastreamento incluso</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" />Embalagem reforcada</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" />Ideal para compras sem urgencia</li>
              </ul>
              <p className="mt-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">MELHOR CUSTO-BENEFICIO</p>
            </div>
            <div className="bg-white rounded-2xl p-8 border-2 relative" style={{ borderColor: "#c9a96e" }}>
              <div className="absolute -top-3 right-6 px-3 py-1 text-xs font-semibold text-white rounded-full" style={{ backgroundColor: "#c9a96e" }}>Recomendado</div>
              <div className="flex items-center gap-2 mb-4"><svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg><h3 className="text-xl font-bold">Express</h3></div>
              <p className="text-3xl font-bold mb-6" style={{ color: "#c9a96e" }}>7-15 dias uteis</p>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" />Rastreamento incluso</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" />Embalagem reforcada</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" />Ideal para presentes e urgencias</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500 shrink-0" />Prioridade no despacho</li>
              </ul>
              <p className="mt-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">ENTREGA MAIS RAPIDA</p>
            </div>
          </div>
          <p className="text-center text-xs text-slate-400 mt-6">Valor calculado por peso e dimensao. Consolidacao de pacotes disponivel para economia no frete.</p>
        </div>
      </section>

      {/* Mini Calculator */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: "#c9a96e" }}>SIMULE SEU PEDIDO</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Calculadora de Custos</h2>
            <p className="text-slate-500 mt-3">Descubra quanto custa trazer seu produto dos EUA.</p>
          </div>
          <MiniCalculator />
          <div className="text-center mt-6">
            <Link to="/calculadora" className="text-sm font-medium hover:underline" style={{ color: "#c9a96e" }}>
              Ver calculadora completa &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: "#c9a96e" }}>DEPOIMENTOS</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">O que nossos clientes dizem</h2>
            <p className="text-slate-500 mt-3">Centenas de brasileiros ja compraram com a TRANZIT.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Maria Oliveira", city: "Sao Paulo, SP", text: "Economizei R$ 800 no iPhone 15 Pro! O atendimento pelo WhatsApp foi super rapido e recebi em 14 dias.", product: "iPhone 15 Pro", stars: 5 },
              { name: "Joao Santos", city: "Rio de Janeiro, RJ", text: "Recebi meu MacBook Air M3 em 12 dias, tudo perfeito e lacrado. Ja estou fazendo meu segundo pedido!", product: "MacBook Air M3", stars: 5 },
              { name: "Ana Carolina", city: "Belo Horizonte, MG", text: "Encontrei produtos da Sephora que nao achava no Brasil por nenhum preco. A TRANZIT resolveu minha vida!", product: "Kit Sephora", stars: 5 },
              { name: "Pedro Lima", city: "Curitiba, PR", text: "Whey Protein Gold Standard por metade do preco que pagava aqui. Frete consolidado economizou muito!", product: "Whey Protein 5lb", stars: 5 },
              { name: "Fernanda Costa", city: "Salvador, BA", text: "Minha Dyson Airwrap chegou perfeita! Muito mais barato que importar por conta propria.", product: "Dyson Airwrap", stars: 5 },
            ].map((t, i) => (
              <div key={i} className={`bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-shadow ${i >= 3 ? "hidden md:block" : ""} ${i >= 4 ? "md:hidden lg:block" : ""}`}>
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <Quote className="w-6 h-6 text-gray-200 mb-2" />
                <p className="text-slate-600 text-sm mb-4">{t.text}</p>
                <div className="border-t pt-3">
                  <p className="font-semibold text-slate-900 text-sm">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.city} &middot; Comprou: {t.product}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: "#c9a96e" }}>DUVIDAS</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Perguntas Frequentes</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => <FAQItem key={i} q={faq.q} a={faq.a} />)}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section id="contato" className="py-20" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: "#c9a96e" }}>VAMOS CONVERSAR</p>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Pronto para comprar nos Estados Unidos?</h2>
              <p className="text-slate-400 mb-6">Entre em contato pelo WhatsApp para receber um orcamento personalizado. Resposta rapida e sem compromisso.</p>
              <div className="space-y-3 text-slate-300 text-sm">
                <p className="flex items-center gap-3"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>+55 21 99015-6971</p>
                <p className="flex items-center gap-3"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0z"/></svg>@tranzitusabr</p>
                <p className="flex items-center gap-3"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>contato@tranzitps.com</p>
              </div>
            </div>
            <div className="flex justify-center">
              <a href="https://wa.me/5521990156971?text=Oi!%20Quero%20saber%20mais%20sobre%20a%20TRANZIT" target="_blank" rel="noopener noreferrer" className="bg-white rounded-2xl p-8 text-center hover:shadow-xl transition-shadow">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Fale Conosco pelo WhatsApp</h3>
                <p className="text-sm text-slate-500">Resposta em ate 2 horas durante horario comercial</p>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
