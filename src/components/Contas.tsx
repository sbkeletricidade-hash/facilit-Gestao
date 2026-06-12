import React, { useState } from "react";
import { 
  DollarSign, Plus, CheckCircle, AlertTriangle, Clock, 
  ArrowUpRight, ArrowDownLeft, Trash2, Check, Search, Calendar, Tag, X
} from "lucide-react";
import { BillReceivable, BillPayable } from "../types";

interface ContasProps {
  receivables: BillReceivable[];
  payables: BillPayable[];
  canEdit: boolean;
  onAddReceivable: (bill: BillReceivable) => void;
  onAddPayable: (bill: BillPayable) => void;
  onUpdateReceivable: (bill: BillReceivable) => void;
  onUpdatePayable: (bill: BillPayable) => void;
  onDeleteReceivable: (id: string) => void;
  onDeletePayable: (id: string) => void;
}

export default function Contas({
  receivables,
  payables,
  canEdit,
  onAddReceivable,
  onAddPayable,
  onUpdateReceivable,
  onUpdatePayable,
  onDeleteReceivable,
  onDeletePayable
}: ContasProps) {
  const [activeTab, setActiveTab] = useState<"receber" | "pagar">("receber");
  const [search, setSearch] = useState("");
  const [isAddingBill, setIsAddingBill] = useState(false);

  // Form states
  const [personName, setPersonName] = useState(""); // client or supplier name
  const [valor, setValor] = useState(0);
  const [vencimento, setVencimento] = useState("");
  const [categoria, setCategoria] = useState("Materiais"); // Only for payables

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(val);
  };

  // Financial calculations
  const totalRecebido = receivables
    .filter(r => r.status === "Recebido")
    .reduce((sum, r) => sum + r.valor, 0);

  const totalPendente = receivables
    .filter(r => r.status === "Pendente")
    .reduce((sum, r) => sum + r.valor, 0) + 
    payables
    .filter(p => p.status === "Pendente")
    .reduce((sum, p) => sum + p.valor, 0); // combining all pending liabilities/assets

  const totalVencido = receivables
    .filter(r => r.status === "Vencido")
    .reduce((sum, r) => sum + r.valor, 0);

  // Filtered lists
  const filteredReceivables = receivables.filter(r => 
    r.cliente.toLowerCase().includes(search.toLowerCase())
  );

  const filteredPayables = payables.filter(p => 
    p.fornecedor.toLowerCase().includes(search.toLowerCase()) || 
    p.categoria.toLowerCase().includes(search.toLowerCase())
  );

  const handleSaveBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName || valor <= 0 || !vencimento) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    if (activeTab === "receber") {
      const newRec: BillReceivable = {
        id: `rec_${Date.now()}`,
        cliente: personName,
        valor,
        vencimento,
        status: "Pendente"
      };
      onAddReceivable(newRec);
    } else {
      const newPay: BillPayable = {
        id: `pay_${Date.now()}`,
        fornecedor: personName,
        valor,
        vencimento,
        categoria,
        status: "Pendente"
      };
      onAddPayable(newPay);
    }

    // Reset Form
    setPersonName("");
    setValor(0);
    setVencimento("");
    setCategoria("Materiais");
    setIsAddingBill(false);
  };

  return (
    <div id="financial-module" className="p-4 md:p-6 space-y-6">
      {/* Header and Add action button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-950 flex items-center gap-2">
            <DollarSign className="text-brand-blue" />
            Movimentação & Fluxo de Contas
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Controle de lucros, faturamento líquido, parcelamentos ativos e contas a pagar/receber
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => setIsAddingBill(true)}
            id="btn-add-bill"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-blue text-white font-semibold rounded-xl text-sm shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            {activeTab === "receber" ? "Lançar Lançamento a Receber" : "Cadastrar Conta a Pagar"}
          </button>
        )}
      </div>

      {/* Financial cards widget layout row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Recebido */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 text-xs font-bold uppercase tracking-wider block">Total Recebido</span>
            <span className="text-2xl font-extrabold text-green-600 block">{formatCurrency(totalRecebido)}</span>
            <span className="text-[10px] text-gray-400">Total liquidado na conta</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
            <ArrowUpRight size={24} />
          </div>
        </div>

        {/* Total Pendente Geral */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 text-xs font-bold uppercase tracking-wider block">Total Ativo Pendente</span>
            <span className="text-2xl font-extrabold text-brand-orange block">{formatCurrency(totalPendente)}</span>
            <span className="text-[10px] text-gray-400 font-medium text-amber-600">A vencer no período comercial</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-brand-orange">
            <Clock size={24} />
          </div>
        </div>

        {/* Total Vencido */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 text-xs font-bold uppercase tracking-wider block">Total Inadimplência Vencido</span>
            <span className="text-2xl font-extrabold text-brand-red block">{formatCurrency(totalVencido)}</span>
            <span className="text-[10px] text-brand-red font-semibold">Prejuízo a cobrar</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-brand-red">
            <AlertTriangle size={24} />
          </div>
        </div>
      </div>

      {/* Main Container Tabs */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Toggle Headings */}
        <div className="flex border-b">
          <button
            onClick={() => {
              setActiveTab("receber");
              setSearch("");
            }}
            className={`flex-1 text-center py-4 text-xs font-bold uppercase tracking-widest border-b-2 transition ${
              activeTab === "receber"
                ? "border-brand-blue text-brand-blue bg-blue-50/20"
                : "border-transparent text-gray-500 hover:bg-gray-50"
            }`}
          >
            💰 Contas a Receber (Ativos)
          </button>
          <button
            onClick={() => {
              setActiveTab("pagar");
              setSearch("");
            }}
            className={`flex-1 text-center py-4 text-xs font-bold uppercase tracking-widest border-b-2 transition ${
              activeTab === "pagar"
                ? "border-brand-orange text-brand-orange bg-orange-50/20"
                : "border-transparent text-gray-500 hover:bg-gray-50"
            }`}
          >
            📉 Contas a Pagar (Passivos)
          </button>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full max-w-sm">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={16} className="text-gray-400" />
            </span>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={activeTab === "receber" ? "Buscar por cliente..." : "Buscar por fornecedor ou categoria..."}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2"
            />
          </div>
        </div>

        {/* Listings content */}
        <div className="overflow-x-auto">
          {activeTab === "receber" ? (
            <table className="w-full text-left text-xs text-gray-700 min-w-[500px]">
              <thead>
                <tr className="bg-gray-50 border-b text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="p-4">Cliente devedor</th>
                  <th className="p-4">Valor Previsto</th>
                  <th className="p-4">Vencimento</th>
                  <th className="p-4">Status de Transação</th>
                  {canEdit && <th className="p-4 text-right">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredReceivables.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400 italic">Nenhum recebimento registrado nas buscas</td>
                  </tr>
                ) : (
                  filteredReceivables.map(rec => (
                    <tr key={rec.id} className="hover:bg-gray-50">
                      <td className="p-4 font-bold text-gray-900">{rec.cliente}</td>
                      <td className="p-4 font-extrabold text-brand-blue text-sm">{formatCurrency(rec.valor)}</td>
                      <td className="p-4 font-medium text-gray-500 flex items-center gap-1">
                        <Calendar size={13} className="text-gray-400" />
                        {rec.vencimento}
                      </td>
                      <td className="p-4">
                        {rec.status === "Recebido" ? (
                          <span className="bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded font-bold uppercase">✔ Pago</span>
                        ) : rec.status === "Vencido" ? (
                          <span className="bg-red-100 text-brand-red text-[10px] px-2 py-0.5 rounded font-bold uppercase animate-pulse">✖ Vencido</span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded font-bold uppercase">⏱ Pendente</span>
                        )}
                      </td>
                      {canEdit && (
                        <td className="p-4 text-right space-x-2">
                          {rec.status !== "Recebido" && (
                            <button
                              onClick={() => onUpdateReceivable({ ...rec, status: "Recebido" })}
                              className="px-2 py-1 bg-green-50 text-green-700 font-bold hover:bg-green-100 rounded text-[10px]"
                            >
                              Dar Baixa / Receber
                            </button>
                          )}
                          <button
                            onClick={() => onDeleteReceivable(rec.id)}
                            className="p-1 hover:bg-red-50 text-brand-red rounded inline-block"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs text-gray-700 min-w-[500px]">
              <thead>
                <tr className="bg-gray-50 border-b text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="p-4">Fornecedor Credor</th>
                  <th className="p-4">Categoria de Despesa</th>
                  <th className="p-4 font-bold">Valor da Fatura</th>
                  <th className="p-4">Vencimento</th>
                  <th className="p-4">Situação</th>
                  {canEdit && <th className="p-4 text-right">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPayables.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-400 italic">Nenhuma despesa ou fatura cadastrada</td>
                  </tr>
                ) : (
                  filteredPayables.map(pay => (
                    <tr key={pay.id} className="hover:bg-gray-50">
                      <td className="p-4 font-bold text-gray-900">{pay.fornecedor}</td>
                      <td className="p-4">
                        <span className="bg-slate-100 text-gray-700 text-[11px] font-medium px-2 py-0.5 rounded flex items-center gap-1 w-max">
                          <Tag size={10} className="text-gray-400" />
                          {pay.categoria}
                        </span>
                      </td>
                      <td className="p-4 font-extrabold text-brand-red text-sm">{formatCurrency(pay.valor)}</td>
                      <td className="p-4 text-gray-500 font-medium">{pay.vencimento}</td>
                      <td className="p-4">
                        {pay.status === "Pago" ? (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-bold uppercase">✔ LIQUIDADO</span>
                        ) : (
                          <span className="bg-red-50 text-brand-red border border-red-200 text-[10px] px-2 py-0.5 rounded font-bold uppercase">✖ A PAGAR</span>
                        )}
                      </td>
                      {canEdit && (
                        <td className="p-4 text-right space-x-2">
                          {pay.status !== "Pago" && (
                            <button
                              onClick={() => onUpdatePayable({ ...pay, status: "Pago" })}
                              className="px-2.5 py-1 bg-emerald-600 text-white font-bold hover:bg-emerald-700 rounded text-[10px]"
                            >
                              Pagar Fatura
                            </button>
                          )}
                          <button
                            onClick={() => onDeletePayable(pay.id)}
                            className="p-1 hover:bg-red-50 text-brand-red rounded inline-block"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Slide-in adding overlay */}
      {isAddingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleSaveBill} className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-gray-950 text-sm uppercase">
                {activeTab === "receber" ? "Lançar Ativo Financeiro" : "Incluir Passivo / Gasto"}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddingBill(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-1">
                  {activeTab === "receber" ? "Nome do Cliente" : "Nome do Fornecedor / Credor"} *
                </label>
                <input
                  type="text"
                  required
                  value={personName}
                  onChange={e => setPersonName(e.target.value)}
                  placeholder={activeTab === "receber" ? "Ex: Padaria Pão de Ouro" : "Ex: Distribuidora Siemens"}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-1">Valor da Conta (R$)</label>
                  <input
                    type="number"
                    required
                    value={valor}
                    onChange={e => setValor(Math.max(0, parseFloat(e.target.value) || 0))}
                    placeholder="0.00"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none text-right"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-1">Vencimento</label>
                  <input
                    type="date"
                    required
                    value={vencimento}
                    onChange={e => setVencimento(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  />
                </div>
              </div>

              {activeTab === "pagar" && (
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-1">Categoria do Gasto</label>
                  <select
                    value={categoria}
                    onChange={e => setCategoria(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  >
                    <option value="Materiais">Materiais de Instalação</option>
                    <option value="Ferramentas">Ferramentas técnicas</option>
                    <option value="Veículos">Combustível ou Manutenção Frotas</option>
                    <option value="Impostos">Tributos Federais / DAS</option>
                    <option value="Marketing">Tráfego pago / Logomarca</option>
                    <option value="Infraestrutura">TI / Celular / Aluguel</option>
                  </select>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-4 justify-end">
              <button
                type="button"
                onClick={() => setIsAddingBill(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 font-semibold rounded-lg text-xs"
              >
                Voltar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-brand-blue text-white hover:bg-blue-600 font-semibold rounded-lg text-xs shadow-sm"
              >
                Confirmar Lançamento
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
