import { useState } from "react";
import { 
  ShoppingCart, Plus, Minus, Trash2, Search, Filter, 
  CheckCircle, Ticket, CreditCard, DollarSign, Package, AlertTriangle, FileText
} from "lucide-react";
import { CatalogMaterial, CatalogService, ProductSale } from "../types";

interface VendasProps {
  materials: CatalogMaterial[];
  services: CatalogService[];
  sales: ProductSale[];
  canEdit: boolean;
  onAddSale: (sale: ProductSale) => void;
  onUpdateMaterialQty: (id: string, qty: number) => void;
  onDeleteSale: (id: string) => void;
}

export default function Vendas({
  materials,
  services,
  sales,
  canEdit,
  onAddSale,
  onUpdateMaterialQty,
  onDeleteSale
}: VendasProps) {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"todos" | "materiais" | "servicos">("todos");
  
  // Checkout Cart States
  const [cart, setCart] = useState<{ id: string; tipo: "Material" | "Serviço"; nome: string; preco: number; qtd: number; stockMax?: number; sku: string }[]>([]);
  const [desconto, setDesconto] = useState(0);
  const [formaPagamento, setFormaPagamento] = useState("Pix");
  const [lastInsertedSale, setLastInsertedSale] = useState<ProductSale | null>(null);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(val);
  };

  const addToCart = (item: any, tipo: "Material" | "Serviço") => {
    const itemId = item.id;
    const exists = cart.find(i => i.id === itemId);

    if (exists) {
      if (tipo === "Material" && exists.stockMax !== undefined && exists.qtd >= exists.stockMax) {
        alert("Quantidade máxima disponível em estoque atingida!");
        return;
      }
      setCart(cart.map(i => i.id === itemId ? { ...i, qtd: i.qtd + 1 } : i));
    } else {
      setCart([...cart, {
        id: itemId,
        tipo,
        nome: item.nome,
        preco: tipo === "Material" ? item.valorVenda : item.precoPadrao,
        qtd: 1,
        stockMax: tipo === "Material" ? item.quantidade : undefined,
        sku: item.codigo
      }]);
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(i => i.id !== id));
  };

  const updateCartQty = (id: string, newQtd: number) => {
    const item = cart.find(i => i.id === id);
    if (!item) return;

    if (newQtd <= 0) {
      removeFromCart(id);
      return;
    }

    if (item.tipo === "Material" && item.stockMax !== undefined && newQtd > item.stockMax) {
      alert(`Quantidade limitada pelo estoque disponível (${item.stockMax} unidades).`);
      return;
    }

    setCart(cart.map(i => i.id === id ? { ...i, qtd: newQtd } : i));
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert("Adicione itens ao carrinho antes de finalizar!");
      return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.preco * item.qtd), 0);
    const finalTotal = Math.max(0, subtotal - desconto);
    const codeVenda = `VEN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newSale: ProductSale = {
      id: `sale_${Date.now()}`,
      codigoVenda: codeVenda,
      data: new Date().toISOString().split("T")[0],
      itens: cart.map(item => ({
        sku: item.sku,
        tipo: item.tipo === "Material" ? "Material" : "Serviço",
        descricao: item.nome,
        quantidade: item.qtd,
        valorUnitario: item.preco,
        valorTotal: item.preco * item.qtd
      })),
      subtotal,
      desconto,
      total: finalTotal,
      pagamento: formaPagamento
    };

    // Deduct stock for materials in checkout
    cart.forEach(item => {
      if (item.tipo === "Material") {
        const currentMat = materials.find(m => m.id === item.id);
        if (currentMat) {
          const updatedQty = Math.max(0, currentMat.quantidade - item.qtd);
          onUpdateMaterialQty(item.id, updatedQty);
        }
      }
    });

    onAddSale(newSale);
    setLastInsertedSale(newSale);
    setCart([]);
    setDesconto(0);
  };

  // Filter lists
  const filteredProducts: { id: string; nome: string; preco: number; codigo: string; qtd?: number; tipo: "Material" | "Serviço" }[] = [];

  if (activeFilter === "todos" || activeFilter === "materiais") {
    materials.forEach(m => {
      if (m.nome.toLowerCase().includes(search.toLowerCase()) || m.codigo.toLowerCase().includes(search.toLowerCase())) {
        filteredProducts.push({
          id: m.id,
          nome: m.nome,
          preco: m.valorVenda,
          codigo: m.codigo,
          qtd: m.quantidade,
          tipo: "Material"
        });
      }
    });
  }

  if (activeFilter === "todos" || activeFilter === "servicos") {
    services.forEach(s => {
      if (s.nome.toLowerCase().includes(search.toLowerCase()) || s.codigo.toLowerCase().includes(search.toLowerCase())) {
        filteredProducts.push({
          id: s.id,
          nome: s.nome,
          preco: s.precoPadrao,
          codigo: s.codigo,
          tipo: "Serviço"
        });
      }
    });
  }

  const currentCartTotal = cart.reduce((sum, item) => sum + (item.preco * item.qtd), 0);

  return (
    <div id="vendas-module" className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-950 flex items-center gap-2">
            <ShoppingCart className="text-brand-blue" />
            Vendas e Saída de Estoque
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Balcão de atendimento inteligente: venda materiais, ordens sob demanda e rebaixe estoque automaticamente
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Store Catalog (Cols: 7) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-60">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={16} className="text-gray-400" />
              </span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar por código ou descrição..."
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div className="flex gap-1.5 w-full md:w-auto">
              <button
                onClick={() => setActiveFilter("todos")}
                className={`flex-1 md:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  activeFilter === "todos" ? "bg-brand-blue text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setActiveFilter("materiais")}
                className={`flex-1 md:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  activeFilter === "materiais" ? "bg-brand-blue text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Materiais
              </button>
              <button
                onClick={() => setActiveFilter("servicos")}
                className={`flex-1 md:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  activeFilter === "servicos" ? "bg-brand-blue text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Serviços
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredProducts.map(p => {
              const isLowStock = p.tipo === "Material" && p.qtd !== undefined && p.qtd <= 4;
              return (
                <div
                  key={p.id}
                  className="bg-white border rounded-2xl p-4 shadow-sm hover:shadow transition flex flex-col justify-between h-44"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-bold text-gray-400">{p.codigo}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        p.tipo === "Material" ? "bg-orange-50 text-brand-orange" : "bg-blue-50 text-brand-blue"
                      }`}>
                        {p.tipo}
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-xs line-clamp-2">{p.nome}</h3>
                    {p.tipo === "Material" && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-gray-500">Qtd Estoque: <strong className="text-gray-800 font-bold">{p.qtd}</strong></span>
                        {isLowStock && (
                          <span className="text-[9px] bg-red-50 border border-red-200 text-brand-red px-1.5 py-0.5 rounded flex items-center font-bold gap-0.5 animate-pulse">
                            <AlertTriangle size={8} /> Estoque Baixo
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="text-brand-blue font-black text-sm">{formatCurrency(p.preco)}</span>
                    <button
                      onClick={() => addToCart(p, p.tipo)}
                      disabled={p.tipo === "Material" && p.qtd !== undefined && p.qtd <= 0}
                      className="px-3 py-1.5 bg-brand-blue disabled:bg-gray-200 text-white hover:bg-blue-700 rounded-xl text-xs font-semibold flex items-center gap-1"
                    >
                      <Plus size={14} /> Vender
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Interactive Checkout Cart (Cols: 5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900 border-b pb-2 flex items-center gap-2">
              <ShoppingCart className="text-brand-orange" />
              Carrinho de Faturamento
            </h2>

            {cart.length === 0 ? (
              <div className="py-12 text-center text-gray-400 space-y-2">
                <ShoppingCart size={32} className="mx-auto text-gray-300" />
                <p className="text-xs font-medium">O carrinho está vazio</p>
                <p className="text-[10px]">Clique em "Vender" nos itens do estoque para iniciar</p>
              </div>
            ) : (
              <>
                {/* Cart list details */}
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {cart.map(item => (
                    <div key={item.id} className="bg-gray-50 p-2.5 rounded-xl border border-gray-100 flex items-center justify-between text-xs gap-3">
                      <div className="flex-1 space-y-0.5">
                        <h4 className="font-bold text-gray-900 line-clamp-1">{item.nome}</h4>
                        <span className="text-[10px] text-gray-400 block font-mono">SKU: {item.sku} | Unitário: {formatCurrency(item.preco)}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updateCartQty(item.id, item.qtd - 1)}
                          className="p-1 hover:bg-gray-200 rounded text-gray-600"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="font-bold text-xs text-center w-6">{item.qtd}</span>
                        <button
                          onClick={() => updateCartQty(item.id, item.qtd + 1)}
                          className="p-1 hover:bg-gray-200 rounded text-gray-600"
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-1 text-brand-red rounded hover:bg-red-50 ml-1"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Subtotals & Payment choices */}
                <div className="bg-slate-50 p-3.5 rounded-xl space-y-2.5 text-xs">
                  <div className="flex justify-between items-center text-gray-600">
                    <span>Subtotal Geral:</span>
                    <span className="font-semibold">{formatCurrency(currentCartTotal)}</span>
                  </div>

                  <div className="flex justify-between items-center gap-4">
                    <span className="text-gray-600">Desconto Extra (R$):</span>
                    <input
                      type="number"
                      value={desconto}
                      onChange={e => setDesconto(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-20 bg-white border rounded px-1.5 py-0.5 text-right font-bold text-gray-900"
                    />
                  </div>

                  <hr className="border-gray-200" />

                  <div>
                    <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Condição de Pagamento</label>
                    <select
                      value={formaPagamento}
                      onChange={e => setFormaPagamento(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none"
                    >
                      <option value="Pix">À vista no Pix</option>
                      <option value="Cartão Débito">Cartão de Débito</option>
                      <option value="Cartão de Crédito">Até 12x no cartão</option>
                      <option value="Faturamento 30 dias">Faturamento 30 dias</option>
                      <option value="Dinheiro">Dinheiro vivo</option>
                    </select>
                  </div>

                  <div className="flex justify-between items-center text-sm font-extrabold text-gray-900 pt-2 border-t border-dashed">
                    <span>Total Líquido:</span>
                    <span className="text-brand-blue text-base font-black">
                      {formatCurrency(Math.max(0, currentCartTotal - desconto))}
                    </span>
                  </div>
                </div>

                {canEdit && (
                  <button
                    onClick={handleCheckout}
                    className="w-full py-3 bg-brand-orange hover:bg-orange-600 shadow-sm text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={16} /> Finalizar e Abater Estoque
                  </button>
                )}
              </>
            )}
          </div>

          {/* Last transaction receipt mockup */}
          {lastInsertedSale && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-xs space-y-2 message-venda animate-bounce">
              <div className="flex items-center justify-between text-green-800">
                <span className="font-bold flex items-center gap-1">✔ Venda Concluída!</span>
                <span className="font-mono text-[9px]">{lastInsertedSale.codigoVenda}</span>
              </div>
              <p className="text-gray-600 text-[10px]">O estoque correspondente foi atualizado na nuvem com sucesso. Transição financeira registrada no caixa.</p>
              <button
                onClick={() => setLastInsertedSale(null)}
                className="text-green-800 underline block text-[9px]"
              >
                Esconder aviso
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sales Transactions listings */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <h2 className="p-4 bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-700 border-b">Histórico das Últimas Vendas Diretas</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-50 border-b text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <th className="p-4">Cód Venda</th>
                <th className="p-4">Data</th>
                <th className="p-4">Descrição de Itens Comprados</th>
                <th className="p-4">Pagamento</th>
                <th className="p-4 text-right">Faturamento Total</th>
                <th className="p-4 text-center">Ações</th>
              </tr>
            </thead>
            <tbody>
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400 italic">Nenhuma venda efetuada no período</td>
                </tr>
              ) : (
                sales.map(sal => (
                  <tr key={sal.id} className="border-b hover:bg-gray-50">
                    <td className="p-4 font-mono font-bold text-gray-900">{sal.codigoVenda}</td>
                    <td className="p-4 text-gray-500">{sal.data}</td>
                    <td className="p-4 text-gray-700">
                      <ul className="list-disc pl-4 space-y-0.5">
                        {sal.itens.map((it, idx) => (
                          <li key={idx} className="line-clamp-1 max-w-sm">
                            {it.quantidade}x - {it.descricao} ({formatCurrency(it.valorUnitario)})
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="p-4">
                      <span className="bg-blue-50 border border-blue-200 text-brand-blue font-semibold px-2 py-0.5 rounded text-[10px]">
                        {sal.pagamento}
                      </span>
                    </td>
                    <td className="p-4 text-right text-brand-blue font-extrabold text-sm">{formatCurrency(sal.total)}</td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => onDeleteSale(sal.id)}
                        className="p-1 text-brand-red hover:bg-red-50 rounded transition duration-150"
                        title="Remover venda definitivamente"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
