import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

export default function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const links = [
    { href: "/#como-funciona", label: "COMO FUNCIONA" },
    { href: "/#servicos", label: "SERVICOS" },
    { href: "/produtos", label: "PRODUTOS" },
    { href: "/calculadora", label: "CALCULADORA" },
    { href: "/#faq", label: "FAQ" },
    { href: "/#contato", label: "CONTATO" },
  ];

  const handleClick = (href: string) => {
    setOpen(false);
    if (href.startsWith("/#") && location.pathname === "/") {
      const el = document.getElementById(href.slice(2));
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
              <span className="text-amber-400 font-bold text-sm">T</span>
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">TRANZIT</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {links.map((l) => (
              <Link
                key={l.href}
                to={l.href}
                onClick={() => handleClick(l.href)}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 tracking-wider transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="https://wa.me/5521990156971?text=Oi!%20Quero%20fazer%20um%20pedido"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.5.5 0 00.612.616l4.52-1.474A11.955 11.955 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.352 0-4.55-.723-6.365-1.96l-.444-.307-2.865.935.96-2.836-.332-.462A9.935 9.935 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
              Fale Conosco
            </a>
            <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t border-gray-100 py-4">
          <div className="max-w-7xl mx-auto px-4 space-y-3">
            {links.map((l) => (
              <Link
                key={l.href}
                to={l.href}
                onClick={() => handleClick(l.href)}
                className="block text-sm font-medium text-slate-600 hover:text-slate-900 py-2"
              >
                {l.label}
              </Link>
            ))}
            <a
              href="https://wa.me/5521990156971?text=Oi!%20Quero%20fazer%20um%20pedido"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center bg-slate-900 text-white px-4 py-3 rounded-full text-sm font-medium"
            >
              Fale Conosco pelo WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
