import React, { useState } from "react";
import { 
  FileCheck, Plus, Search, Trash2, Printer, Share2, 
  X, Check, DollarSign, Calendar, Landmark, MapPin, User, Eye
} from "lucide-react";
import { Receipt, Client, CompanySettings } from "../types";

interface RecibosProps {
  receipts: Receipt[];
  clients: Client[];
  company: CompanySettings;
  canEdit: boolean;
  onAdd: (receipt: Receipt) => void;
  onDelete: (id: string) => void;
}

export default function Recibos({
  receipts,
  clients,
  company,
  canEdit,
  onAdd,
  onDelete
}: RecibosProps) {
  const [search, setSearch] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [viewingReceipt, setViewingReceipt] = useState<Receipt | null>(null);

  // Form states
  const [clienteSelected, setClienteSelected] = useState("");
  const [clienteNomeManual, setClienteNomeManual] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [servicoExecutado, setServicoExecutado] = useState("");
  const [valorRecebido, setValorRecebido] = useState(0);
  const [formaPagamento, setFormaPagamento] = useState("Pix");
  const [assinaturaDigital, setAssinaturaDigital] = useState("");

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(val);
  };

  const getClientName = (id: string) => {
    const client = clients.find(c => c.id === id);
    if (!client) return "Cliente não encontrado";
    return client.tipo === "PF" ? client.nome : client.nomeFantasia || client.razaoSocial || client.nome;
  };

  const handleSaveReceipt = () => {
    if (!clienteSelected && !clienteNomeManual) {
      alert("Por favor, selecione um cliente ou digite o nome.");
      return;
    }
    if (valorRecebido <= 0 || !servicoExecutado) {
      alert("Insira as informações de serviço e valor.");
      return;
    }

    const selectedCli = clients.find(c => c.id === clienteSelected);
    const resolvedName = selectedCli 
      ? (selectedCli.tipo === "PF" ? selectedCli.nome : selectedCli.nomeFantasia || selectedCli.razaoSocial || selectedCli.nome) 
      : clienteNomeManual;
    const resolvedCpfCnpj = selectedCli 
      ? (selectedCli.tipo === "PF" ? selectedCli.cpf : selectedCli.cnpj) 
      : cpfCnpj;

    const receiptNum = `REC-${new Date().getFullYear()}-${Math.floor(2000 + Math.random() * 8000)}`;

    const newReceipt: Receipt = {
      id: `rcp_${Date.now()}`,
      numero: receiptNum,
      clienteId: clienteSelected || "manual",
      clienteNome: resolvedName || "Cliente Avulso",
      cpfCnpj: resolvedCpfCnpj || "Não informado",
      servicoExecutado,
      valorRecebido,
      formaPagamento,
      data: new Date().toISOString().split("T")[0],
      assinaturaDigital: assinaturaDigital || `Gestor: ${company.nomeFantasia}`
    };

    onAdd(newReceipt);
    setIsCreating(false);
    // Reset Form
    setClienteSelected("");
    setClienteNomeManual("");
    setCpfCnpj("");
    setServicoExecutado("");
    setValorRecebido(0);
    setFormaPagamento("Pix");
    setAssinaturaDigital("");
  };

  const handleWhatsAppShare = (rcp: Receipt) => {
    const text = `Olá! Segue o Recibo Digital de Pagamento n° ${rcp.numero} emitido por ${company.nomeFantasia}.\nCliente: ${rcp.clienteNome}\nValor: ${formatCurrency(rcp.valorRecebido)}\nServiço: ${rcp.servicoExecutado}\nData: ${rcp.data}\nVer no navegador: ${window.location.host}/recibo/${rcp.id}`;
    window.open(`https://api.whatsapp.com/send?phone=${company.whatsApp}&text=${encodeURIComponent(text)}`, "_blank");
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredReceipts = receipts.filter(r => 
    r.clienteNome.toLowerCase().includes(search.toLowerCase()) || 
    r.numero.toLowerCase().includes(search.toLowerCase()) || 
    r.servicoExecutado.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div id="receipts-module" className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-950 flex items-center gap-2">
            <FileCheck className="text-brand-blue" />
            Emissão de Recibos Rápidos
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Gere comprovantes de pagamento instantâneos para serviços técnicos efetuados e venda direta
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => setIsCreating(true)}
            id="btn-create-receipt"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-blue text-white font-semibold rounded-xl hover:bg-blue-700 transition shadow-sm"
          >
            <Plus size={18} />
            Emitir Novo Recibo
          </button>
        )}
      </div>

      {!isCreating ? (
        <>
          {/* Filtering searches */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="relative w-full max-w-md">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} className="text-gray-400" />
              </span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar por cliente, recibo ou serviço..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
              />
            </div>
          </div>

          {/* Cards listings */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReceipts.length === 0 ? (
              <div className="col-span-full py-16 bg-white rounded-3xl border border-gray-100 flex flex-col items-center justify-center text-gray-400">
                <FileCheck size={48} className="mb-3 text-gray-300" />
                <p className="font-semibold text-gray-500">Nenhum recibo emitido anteriormente</p>
                <p className="text-xs text-gray-400 mt-1">Crie recibos rápidos e entregue para os clientes na hora</p>
              </div>
            ) : (
              filteredReceipts.map(rcp => (
                <div
                  key={rcp.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col justify-between hover:shadow-md transition"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-mono text-gray-400">{rcp.numero}</span>
                        <h3 className="font-bold text-gray-950 mt-0.5 line-clamp-1">{rcp.clienteNome}</h3>
                        <p className="text-[10px] text-gray-500">CPF/CNPJ: {rcp.cpfCnpj}</p>
                      </div>
                      <span className="bg-green-50 text-green-700 text-xs px-2 py-0.5 rounded-md font-bold">PAGO</span>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-lg space-y-1 text-xs">
                      <p className="font-bold text-gray-900 uppercase text-[9px] tracking-wider text-gray-400">Referente a:</p>
                      <p className="text-gray-700 line-clamp-2">"{rcp.servicoExecutado}"</p>
                    </div>

                    <div className="text-xs text-gray-500 flex justify-between">
                      <span>Metodo: <strong className="text-gray-700 font-semibold">{rcp.formaPagamento}</strong></span>
                      <span>Data: {rcp.data}</span>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-gray-400 text-[10px] block font-medium">Investimento Recebido:</span>
                      <span className="text-brand-blue font-extrabold text-lg">{formatCurrency(rcp.valorRecebido)}</span>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => setViewingReceipt(rcp)}
                        className="p-2 hover:bg-gray-100 text-gray-600 rounded-lg transition"
                        title="Visualizar Recibo"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        onClick={() => handleWhatsAppShare(rcp)}
                        className="p-2 hover:bg-green-50 text-green-600 rounded-lg transition"
                        title="Compartilhar pelo WhatsApp"
                      >
                        <Share2 size={16} />
                      </button>

                      {canEdit && (
                        <button
                          onClick={() => onDelete(rcp.id)}
                          className="p-2 hover:bg-red-50 text-brand-red rounded-lg transition"
                          title="Remover"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        /* Create Forms */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-950">Emissão de Recibo Pragmático</h2>
            <button
              onClick={() => setIsCreating(false)}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Cliente Cadastrado</label>
                <select
                  value={clienteSelected}
                  onChange={e => {
                    const id = e.target.value;
                    setClienteSelected(id);
                    const cli = clients.find(c => c.id === id);
                    if (id && cli) {
                      setClienteNomeManual(cli.tipo === "PF" ? cli.nome : cli.nomeFantasia || cli.razaoSocial || cli.nome);
                      setCpfCnpj(cli.tipo === "PF" ? cli.cpf || "" : cli.cnpj || "");
                    } else {
                      setClienteNomeManual("");
                      setCpfCnpj("");
                    }
                  }}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                >
                  <option value="">Cliente Avulso (Inserir dados manuais)</option>
                  {clients.map(cli => (
                    <option key={cli.id} value={cli.id}>
                      {cli.tipo === "PF" ? `[PF] ${cli.nome}` : `[PJ] ${cli.nomeFantasia || cli.razaoSocial}`}
                    </option>
                  ))}
                </select>
              </div>

              {!clienteSelected && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Nome Completo / Razão Social</label>
                    <input
                      type="text"
                      value={clienteNomeManual}
                      onChange={e => setClienteNomeManual(e.target.value)}
                      placeholder="Ex: João Silva da Rocha"
                      className="w-full border border-gray-100 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">CPF ou CNPJ</label>
                    <input
                      type="text"
                      value={cpfCnpj}
                      onChange={e => setCpfCnpj(e.target.value)}
                      placeholder="000.000.000-00"
                      className="w-full border border-gray-100 rounded-xl px-4 py-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Valor Recebido (R$)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 text-xs">$</span>
                    <input
                      type="number"
                      value={valorRecebido}
                      onChange={e => setValorRecebido(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full border border-gray-200 rounded-xl pl-8 pr-4 py-2.5 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Forma de Pagamento</label>
                  <select
                    value={formaPagamento}
                    onChange={e => setFormaPagamento(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                  >
                    <option value="Pix">Pix</option>
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="Boleto Bancário">Boleto Bancário</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Cartão de Débito">Cartão de Débito</option>
                    <option value="Transferência (TED)">Transferência (TED)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Serviço/Produto Quitado *</label>
                <textarea
                  value={servicoExecutado}
                  onChange={e => setServicoExecutado(e.target.value)}
                  rows={4}
                  placeholder="Descreva minuciosamente o serviço ou material quitado. Ex: Instalação de kit compressor pneumático de ar condicionado inverter, modelo XF-9000."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Autorização / Assinatura do Emissor</label>
                <input
                  type="text"
                  value={assinaturaDigital}
                  onChange={e => setAssinaturaDigital(e.target.value)}
                  placeholder={`Carimbo digital: Gestor ${company.nomeFantasia}`}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
            <button
              onClick={() => setIsCreating(false)}
              className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold transition"
            >
              Cancelar
            </button>
            <button
              onClick={handleSaveReceipt}
              className="px-5 py-2.5 bg-brand-blue text-white rounded-xl text-sm font-semibold hover:bg-blue-700 shadow-sm transition"
            >
              Emitir e Autenticar Recibo
            </button>
          </div>
        </div>
      )}

      {/* VIEWING RECIBO MODAL CONTAINER DISPLAY */}
      {viewingReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-950 text-lg flex items-center gap-2">
                <FileCheck className="text-brand-blue" />
                Recibo de Pagamento Técnico
              </h3>

              <div className="flex gap-2">
                <button
                  onClick={handlePrint}
                  className="px-3.5 py-1.5 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer size={14} /> Imprimir
                </button>
                <button
                  onClick={() => setViewingReceipt(null)}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Document body printable */}
            <div className="bg-slate-50 p-6 rounded-2xl border">
              <div className="bg-white p-6 md:p-8 border rounded-xl text-gray-800 space-y-6">
                
                {/* Header title */}
                <div className="flex flex-col sm:flex-row justify-between border-b pb-4 gap-2 text-xs text-gray-500">
                  <div>
                    <h2 className="text-lg font-bold text-brand-blue">{company.nomeFantasia}</h2>
                    <p>{company.razaoSocial} | CNPJ: {company.cnpj}</p>
                    <p>WhatsApp: {company.whatsApp} | {company.email}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="bg-green-50 text-green-700 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border border-green-100">
                      RECIBO DE QUITAÇÃO
                    </span>
                    <p className="font-mono text-gray-900 font-bold text-sm mt-1">{viewingReceipt.numero}</p>
                    <p className="text-[10px] text-gray-400">Data de Emissão: {viewingReceipt.data}</p>
                  </div>
                </div>

                {/* Recibo Formula */}
                <div className="space-y-4 text-sm leading-relaxed text-gray-700">
                  <p>
                    Recebemos de <strong className="text-gray-950 font-bold uppercase">{viewingReceipt.clienteNome}</strong>, inscrito no CPF/CNPJ sob o número <strong className="text-gray-900">{viewingReceipt.cpfCnpj}</strong>, a importância líquida de:
                  </p>
                  
                  <div className="bg-gray-50 rounded-2xl p-4 text-center border-l-4 border-brand-blue">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Valor Integrado Quitado</span>
                    <span className="text-2xl font-black text-brand-blue">{formatCurrency(viewingReceipt.valorRecebido)}</span>
                    <p className="text-[10px] text-gray-400 mt-1 uppercase italic">({formaPagamento})</p>
                  </div>

                  <p>
                    Referente ao pagamento geral e irrevogável pela prestação dos seguintes serviços: 
                    <br />
                    <span className="italic text-gray-900 font-mono text-xs block bg-amber-50/50 p-3 rounded-lg border mt-1 font-medium">
                      "{viewingReceipt.servicoExecutado}"
                    </span>
                  </p>

                  <p className="text-xs text-gray-500">
                    E para clareza e firmeza do que foi pactuado, emitimos o presente documento com assinatura digital de validação corporativa.
                  </p>
                </div>

                {/* Date and sign place */}
                <div className="pt-8 text-center text-xs space-y-4 max-w-sm mx-auto">
                  <p className="text-gray-400">{company.endereco.split("-")[1] || "São Paulo"}, {viewingReceipt.data}</p>
                  <div className="border-t pt-2 space-y-1">
                    <p className="font-bold text-brand-blue font-mono">✔ {viewingReceipt.assinaturaDigital}</p>
                    <p className="text-[10px] tracking-wider text-gray-400 uppercase">Assinatura Eletrônica do Emissor</p>
                  </div>
                </div>

              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setViewingReceipt(null)}
                className="px-5 py-2.5 bg-gray-100 hover:bg-gray-300 font-semibold rounded-xl text-gray-700 transition"
              >
                Retornar ao Módulo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
