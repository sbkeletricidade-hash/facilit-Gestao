import React, { useState } from "react";
import { 
  FileText, Plus, Search, Edit2, Copy, Trash2, 
  Share2, ChevronDown, Check, X, FileCheck, Calendar, 
  DollarSign, MapPin, CreditCard, ChevronRight, Download, Send, Phone
} from "lucide-react";
import { Estimate, Client, CatalogService, CatalogMaterial, EstimateTemplate, EstimateStatus, CompanySettings } from "../types";

interface OrçamentosProps {
  estimates: Estimate[];
  clients: Client[];
  services: CatalogService[];
  materials: CatalogMaterial[];
  company: CompanySettings;
  canEdit: boolean;
  onAdd: (estimate: Estimate) => void;
  onUpdate: (estimate: Estimate) => void;
  onDelete: (id: string) => void;
}

export default function Orçamentos({
  estimates,
  clients,
  services,
  materials,
  company,
  canEdit,
  onAdd,
  onUpdate,
  onDelete
}: OrçamentosProps) {
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState<EstimateStatus | "Todos">("Todos");
  const [search, setSearch] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState<"todos" | "mes_atual" | "3_meses" | "ano">("todos");
  const [editingEstimate, setEditingEstimate] = useState<Estimate | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [previewingEstimate, setPreviewingEstimate] = useState<Estimate | null>(null);

  // Form states
  const [clientSelected, setClientSelected] = useState("");
  const [enderecoExecucao, setEnderecoExecucao] = useState("");
  const [validade, setValidade] = useState("");
  const [selectedServices, setSelectedServices] = useState<{ servicoId: string; quantidade: number; preco: number }[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<{ materialId: string; quantidade: number; preco: number }[]>([]);
  const [desconto, setDesconto] = useState(0);
  const [formaPagamento, setFormaPagamento] = useState<Estimate["formaPagamento"]>("À vista no Pix");
  const [observacoes, setObservacoes] = useState("");
  const [template, setTemplate] = useState<EstimateTemplate>("Template 1");
  const [signatureData, setSignatureData] = useState("");
  const [isDrawing, setIsDrawing] = useState(false);
  const [isCanvasEmpty, setIsCanvasEmpty] = useState(true);

  // Sharing states
  const [showShareModal, setShowShareModal] = useState<Estimate | null>(null);
  const [sharingType, setSharingType] = useState<"whatsapp" | "email" | "link" | "pdf" | null>(null);

  // Helper selectors
  const getClientName = (id: string) => {
    const client = clients.find(c => c.id === id);
    if (!client) return "Cliente Não Encontrado";
    return client.tipo === "PF" ? client.nome : client.nomeFantasia || client.razaoSocial || client.nome;
  };

  const getClient = (id: string) => clients.find(c => c.id === id);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(val);
  };

  // Canvas drawing ref-less implementation
  let canvasRef: HTMLCanvasElement | null = null;
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef) return;
    const ctx = canvasRef.getContext("2d");
    if (!ctx) return;

    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0057FF";

    const rect = canvasRef.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ("touches" in e) {
      clientX = e.touches[0].clientX - rect.left;
      clientY = e.touches[0].clientY - rect.top;
    } else {
      clientX = e.clientX - rect.left;
      clientY = e.clientY - rect.top;
    }

    if (isCanvasEmpty) {
      ctx.beginPath();
      ctx.moveTo(clientX, clientY);
      setIsCanvasEmpty(false);
    } else {
      ctx.lineTo(clientX, clientY);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (canvasRef && !isCanvasEmpty) {
      setSignatureData(canvasRef.toDataURL());
    }
  };

  const clearCanvas = () => {
    if (canvasRef) {
      const ctx = canvasRef.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.width, canvasRef.height);
        setIsCanvasEmpty(true);
        setSignatureData("");
      }
    }
  };

  // Form submit
  const handleSave = () => {
    if (!clientSelected) {
      alert("Por favor, selecione um cliente.");
      return;
    }

    const calcTotal = () => {
      const servSum = selectedServices.reduce((sum, item) => sum + (item.quantidade * item.preco), 0);
      const matSum = selectedMaterials.reduce((sum, item) => sum + (item.quantidade * item.preco), 0);
      return Math.max(0, servSum + matSum - desconto);
    };

    const finalServices = selectedServices.map((item, index) => {
      const srvObj = services.find(s => s.id === item.servicoId);
      return {
        id: `srv_item_${Date.now()}_${index}`,
        servicoId: item.servicoId,
        nome: srvObj?.nome || "Serviço Adicional",
        descricao: srvObj?.descricao || "",
        preco: item.preco,
        quantidade: item.quantidade
      };
    });

    const finalMaterials = selectedMaterials.map((item, index) => {
      const matObj = materials.find(m => m.id === item.materialId);
      return {
        id: `mat_item_${Date.now()}_${index}`,
        materialId: item.materialId,
        nome: matObj?.nome || "Material Adicional",
        marca: matObj?.marca || "",
        quantidade: item.quantidade,
        valorOriginal: matObj?.valorVenda || item.preco,
        valorCobrado: item.preco
      };
    });

    if (editingEstimate) {
      const updated: Estimate = {
        ...editingEstimate,
        clienteId: clientSelected,
        enderecoExecucao,
        validade,
        servicos: finalServices,
        materiais: finalMaterials,
        desconto,
        valorTotal: calcTotal(),
        formaPagamento,
        observacoes,
        template,
        assinaturaDigital: signatureData || editingEstimate.assinaturaDigital
      };
      onUpdate(updated);
      setEditingEstimate(null);
    } else {
      const numOrç = `ORC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const created: Estimate = {
        id: `est_${Date.now()}`,
        numero: numOrç,
        clienteId: clientSelected,
        enderecoExecucao,
        dataCriacao: new Date().toISOString().split("T")[0],
        validade,
        servicos: finalServices,
        materiais: finalMaterials,
        desconto,
        valorTotal: calcTotal(),
        formaPagamento,
        observacoes,
        template,
        status: "Pendente",
        assinaturaDigital: signatureData
      };
      onAdd(created);
      setIsCreating(false);
    }

    // Reset forms
    resetForm();
  };

  const resetForm = () => {
    setClientSelected("");
    setEnderecoExecucao("");
    setValidade("");
    setSelectedServices([]);
    setSelectedMaterials([]);
    setDesconto(0);
    setFormaPagamento("À vista no Pix");
    setObservacoes("");
    setTemplate("Template 1");
    setSignatureData("");
    setIsCanvasEmpty(true);
  };

  const openCreateForm = () => {
    resetForm();
    setIsCreating(true);
    setEditingEstimate(null);
    // Presets 7 days validity
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 15);
    setValidade(nextWeek.toISOString().split("T")[0]);
  };

  const openEditForm = (est: Estimate) => {
    setEditingEstimate(est);
    setClientSelected(est.clienteId);
    setEnderecoExecucao(est.enderecoExecucao || "");
    setValidade(est.validade || "");
    setDesconto(est.desconto || 0);
    setFormaPagamento(est.formaPagamento);
    setObservacoes(est.observacoes || "");
    setTemplate(est.template || "Template 1");
    setSignatureData(est.assinaturaDigital || "");
    
    setSelectedServices(est.servicos.map(s => ({
      servicoId: s.servicoId,
      quantidade: s.quantidade,
      preco: s.preco
    })));

    setSelectedMaterials(est.materiais.map(m => ({
      materialId: m.materialId || "",
      quantidade: m.quantidade,
      preco: m.valorCobrado
    })));

    setIsCreating(true);
  };

  const duplicateEstimate = (est: Estimate) => {
    const numOrç = `ORC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const duplicated: Estimate = {
      ...est,
      id: `est_${Date.now()}`,
      numero: numOrç,
      dataCriacao: new Date().toISOString().split("T")[0],
      status: "Pendente",
      assinaturaDigital: ""
    };
    onAdd(duplicated);
  };

  const addServiceField = () => {
    if (services.length > 0) {
      setSelectedServices([...selectedServices, { servicoId: services[0].id, quantidade: 1, preco: services[0].precoPadrao }]);
    }
  };

  const addMaterialField = () => {
    if (materials.length > 0) {
      setSelectedMaterials([...selectedMaterials, { materialId: materials[0].id, quantidade: 1, preco: materials[0].valorVenda }]);
    }
  };

  const removeServiceField = (index: number) => {
    const updated = [...selectedServices];
    updated.splice(index, 1);
    setSelectedServices(updated);
  };

  const removeMaterialField = (index: number) => {
    const updated = [...selectedMaterials];
    updated.splice(index, 1);
    setSelectedMaterials(updated);
  };

  const handleServiceChange = (index: number, srvId: string) => {
    const srv = services.find(s => s.id === srvId);
    const updated = [...selectedServices];
    updated[index].servicoId = srvId;
    updated[index].preco = srv ? srv.precoPadrao : 0;
    setSelectedServices(updated);
  };

  const handleMaterialChange = (index: number, matId: string) => {
    const mat = materials.find(m => m.id === matId);
    const updated = [...selectedMaterials];
    updated[index].materialId = matId;
    updated[index].preco = mat ? mat.valorVenda : 0;
    setSelectedMaterials(updated);
  };

  const updateServiceQty = (index: number, qty: number) => {
    const updated = [...selectedServices];
    updated[index].quantidade = Math.max(1, qty);
    setSelectedServices(updated);
  };

  const updateMaterialQty = (index: number, qty: number) => {
    const updated = [...selectedMaterials];
    updated[index].quantidade = Math.max(1, qty);
    setSelectedMaterials(updated);
  };

  const updateServicePrice = (index: number, price: number) => {
    const updated = [...selectedServices];
    updated[index].preco = price;
    setSelectedServices(updated);
  };

  const updateMaterialPrice = (index: number, price: number) => {
    const updated = [...selectedMaterials];
    updated[index].preco = price;
    setSelectedMaterials(updated);
  };

  const filteredEstimates = estimates.filter(est => {
    const clientName = getClientName(est.clienteId).toLowerCase();
    const estNum = est.numero.toLowerCase();
    const matchSearch = clientName.includes(search.toLowerCase()) || estNum.includes(search.toLowerCase());
    
    const matchStatus = activeTab === "Todos" ? true : est.status === activeTab;

    let matchPeriod = true;
    if (est.dataCriacao) {
      const now = new Date();
      const estDate = new Date(est.dataCriacao + "T12:00:00");
      if (selectedPeriod === "mes_atual") {
        matchPeriod = estDate.getMonth() === now.getMonth() && estDate.getFullYear() === now.getFullYear();
      } else if (selectedPeriod === "3_meses") {
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(now.getMonth() - 3);
        matchPeriod = estDate >= threeMonthsAgo && estDate <= now;
      } else if (selectedPeriod === "ano") {
        matchPeriod = estDate.getFullYear() === now.getFullYear();
      }
    }

    return matchSearch && matchStatus && matchPeriod;
  });

  const getStatusBadge = (status: EstimateStatus) => {
    switch (status) {
      case "Pendente":
        return <span className="bg-yellow-100 text-yellow-800 text-xs px-2.5 py-1 rounded-full font-medium">Pendente</span>;
      case "Enviado":
        return <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-full font-medium">Enviado</span>;
      case "Aprovado":
        return <span className="bg-green-100 text-green-800 text-xs px-2.5 py-1 rounded-full font-medium">Aprovado</span>;
      case "Finalizado":
        return <span className="bg-purple-100 text-purple-800 text-xs px-2.5 py-1 rounded-full font-medium">Finalizado</span>;
      case "Reprovado":
        return <span className="bg-red-100 text-red-800 text-xs px-2.5 py-1 rounded-full font-medium">Reprovado</span>;
    }
  };

  const triggerShareAction = (est: Estimate, type: "whatsapp" | "email" | "link" | "pdf") => {
    setSharingType(type);
    setShowShareModal(est);
    setTimeout(() => {
      // simulate copy or redirect
      if (type === "whatsapp") {
        const url = `https://api.whatsapp.com/send?phone=${company.whatsApp}&text=Olá! Segue o Orçamento ${est.numero} da empresa ${company.nomeFantasia} no valor total de ${formatCurrency(est.valorTotal)}. Visualize o PDF de forma rápida: ${window.location.origin}/share/estimate/${est.id}`;
        window.open(url, "_blank");
      } else if (type === "email") {
        const clientObj = getClient(est.clienteId);
        const emailTo = (clientObj as any)?.email || company.email;
        const mailto = `mailto:${emailTo}?subject=Orçamento ${est.numero} - ${company.nomeFantasia}&body=Prezado(a), enviamos em anexo o Orçamento ${est.numero} referente aos serviços técnicos contratados. Total: ${formatCurrency(est.valorTotal)}.`;
        window.open(mailto, "_blank");
      } else if (type === "link") {
        navigator.clipboard.writeText(`${window.location.href}/share/estimate/${est.id}`);
        // show brief notification
      }
    }, 1000);
  };

  return (
    <div id="orcamentos-module" className="p-4 md:p-6 space-y-6">
      {/* Header and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="text-brand-blue" />
            Gestão de Orçamentos
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Crie, configure e compartilhe propostas comerciais altamente profissionais
          </p>
        </div>

        {canEdit && (
          <button
            onClick={openCreateForm}
            id="btn-create-estimate"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-blue text-white font-medium rounded-xl hover:bg-blue-700 transition"
          >
            <Plus size={18} />
            Novo Orçamento
          </button>
        )}
      </div>

      {/* Main Layout: List or Form Formats */}
      {!isCreating ? (
        <>
          {/* Filters & Search */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="flex flex-col md:flex-row items-center gap-4 w-full xl:w-auto">
              <div className="relative w-full md:w-80">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={18} className="text-gray-400" />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Buscar orçamento ou cliente..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>

              {/* Period filter buttons */}
              <div className="flex items-center gap-2 w-full md:w-auto md:border-l md:pl-4 border-gray-250">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0">Período:</span>
                <div className="flex gap-1">
                  {(["todos", "mes_atual", "3_meses", "ano"] as const).map(p => (
                    <button
                      type="button"
                      key={p}
                      onClick={() => setSelectedPeriod(p)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        selectedPeriod === p
                          ? "bg-brand-blue text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {p === "todos" ? "Todos" : p === "mes_atual" ? "Mês Atual" : p === "3_meses" ? "3 Meses" : "Ano"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 border-t pt-3 xl:border-t-0 xl:pt-0 border-gray-100 w-full xl:w-auto">
              {(["Todos", "Pendente", "Enviado", "Aprovado", "Finalizado", "Reprovado"] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeTab === tab
                      ? "bg-brand-blue text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* List Table/Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEstimates.length === 0 ? (
              <div className="col-span-full py-16 bg-white rounded-3xl border border-gray-100 flex flex-col items-center justify-center text-gray-400">
                <FileText size={48} className="mb-3" />
                <p className="font-medium text-gray-500">Nenhum orçamento cadastrado ou localizado</p>
                <p className="text-xs text-gray-400 mt-1">Experimente remover os filtros de busca</p>
              </div>
            ) : (
              filteredEstimates.map(est => {
                const clientObj = getClient(est.clienteId);
                return (
                  <div
                    key={est.id}
                    id={`estimate-${est.id}`}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs font-mono text-gray-400">{est.numero}</span>
                          <h3 className="font-semibold text-gray-900 mt-0.5 line-clamp-1">{getClientName(est.clienteId)}</h3>
                        </div>
                        {getStatusBadge(est.status)}
                      </div>

                      <div className="mt-4 space-y-2 text-xs text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={14} className="text-gray-400" />
                          <span>Criado em: {est.dataCriacao} | Validade: {est.validade}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin size={14} className="text-gray-400" />
                          <span className="line-clamp-1">{est.enderecoExecucao}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <CreditCard size={14} className="text-gray-400" />
                          <span>{est.formaPagamento}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <FileCheck size={14} className="text-gray-400" />
                          <span>{est.servicos.length} Serviços e {est.materiais.length} Materiais</span>
                        </div>
                        {est.observacoes && (
                          <div className="bg-gray-50 rounded-lg p-2 mt-2 text-[11px] italic text-gray-600 line-clamp-2">
                            "{est.observacoes}"
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-gray-100 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 text-xs">Valor Total:</span>
                        <span className="text-brand-blue font-bold text-lg">{formatCurrency(est.valorTotal)}</span>
                      </div>

                      <div className="flex flex-wrap gap-2 justify-end mt-2">
                        {/* Status updates for flow simulation */}
                        {canEdit && (
                          <div className="flex gap-1">
                            {(["Aprovado", "Reprovado", "Finalizado"] as EstimateStatus[]).includes(est.status) ? null : (
                              <>
                                <button
                                  onClick={() => onUpdate({ ...est, status: "Aprovado" })}
                                  title="Aprovar"
                                  className="p-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition text-[10px]"
                                >
                                  Aprovar
                                </button>
                                <button
                                  onClick={() => onUpdate({ ...est, status: "Reprovado" })}
                                  title="Reprovar"
                                  className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-[10px]"
                                >
                                  Recusar
                                </button>
                              </>
                            )}
                          </div>
                        )}

                        <div className="flex gap-1 ml-auto">
                          <button
                            onClick={() => setPreviewingEstimate(est)}
                            title="Visualizar PDF"
                            className="p-1.5 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                          >
                            <FileText size={16} />
                          </button>

                          {canEdit && (
                            <>
                              <button
                                onClick={() => openEditForm(est)}
                                title="Editar"
                                className="p-1.5 bg-blue-50 text-brand-blue rounded-lg hover:bg-blue-100 transition"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                onClick={() => duplicateEstimate(est)}
                                title="Duplicar Orçamento"
                                className="p-1.5 bg-teal-50 text-teal-600 rounded-lg hover:bg-teal-100 transition"
                              >
                                <Copy size={16} />
                              </button>
                              <button
                                onClick={() => onDelete(est.id)}
                                title="Excluir"
                                className="p-1.5 bg-red-50 text-brand-red rounded-lg hover:bg-red-100 transition"
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}

                          <button
                            onClick={() => triggerShareAction(est, "whatsapp")}
                            title="Compartilhar WhatsApp"
                            className="p-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition"
                          >
                            <Phone size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        /* Create/Edit Form */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-950">
              {editingEstimate ? `Editar Orçamento ${editingEstimate.numero}` : "Novo Orçamento Técnico"}
            </h2>
            <button
              onClick={() => {
                setIsCreating(false);
                resetForm();
              }}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Column 1: Client Selection & Config */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Cliente *</label>
                <select
                  value={clientSelected}
                  onChange={e => {
                    setClientSelected(e.target.value);
                    const cli = clients.find(c => c.id === e.target.value);
                    if (cli) setEnderecoExecucao(cli.endereco);
                  }}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                >
                  <option value="">Selecione um cliente...</option>
                  {clients.map(cli => (
                    <option key={cli.id} value={cli.id}>
                      {cli.tipo === "PF" ? `[PF] ${cli.nome}` : `[PJ] ${cli.nomeFantasia || cli.razaoSocial}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Endereço de Execução *</label>
                <input
                  type="text"
                  value={enderecoExecucao}
                  onChange={e => setEnderecoExecucao(e.target.value)}
                  placeholder="Endereço onde o serviço será realizado"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Validade</label>
                  <input
                    type="date"
                    value={validade}
                    onChange={e => setValidade(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Modelo de Template PDF</label>
                  <select
                    value={template}
                    onChange={e => setTemplate(e.target.value as EstimateTemplate)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  >
                    <option value="Template 1">Template 1 - Direto ao ponto</option>
                    <option value="Template 2">Template 2 - Duas Páginas</option>
                    <option value="Template 3">Template 3 - Capa Completa</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Condições de Pagamento</label>
                <select
                  value={formaPagamento}
                  onChange={e => setFormaPagamento(e.target.value as Estimate["formaPagamento"])}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                >
                  <option value="À vista no Pix">À vista no Pix</option>
                  <option value="50% sinal + 50% na entrega">50% sinal + 50% na entrega</option>
                  <option value="Até 12x no cartão">Até 12x no cartão</option>
                  <option value="Iniciais de 30 dias após entrega">Iniciais de 30 dias após entrega</option>
                  <option value="A combinar">A combinar</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Observações / Garantias</label>
                <textarea
                  value={observacoes}
                  onChange={e => setObservacoes(e.target.value)}
                  placeholder="Ex: Garantia de 1 ano nos equipamentos. Formas de parcelamento."
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>
            </div>

            {/* Column 2: Items Grid */}
            <div className="space-y-4">
              {/* Dynamic Services Selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-brand-blue uppercase tracking-wider">Mão de Obra / Serviços</label>
                  <button
                    type="button"
                    onClick={addServiceField}
                    className="flex items-center gap-1 text-xs hover:text-blue-700 text-brand-blue font-medium"
                  >
                    <Plus size={14} /> Adicionar Serviço
                  </button>
                </div>

                <div className="space-y-2 max-h-52 overflow-y-auto border border-gray-100 p-2 rounded-xl">
                  {selectedServices.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-4">Nenhum serviço técnico adicionado</p>
                  ) : (
                    selectedServices.map((selSrv, idx) => (
                      <div key={idx} className="flex gap-2 items-center bg-gray-50 p-2 rounded-lg">
                        <select
                          value={selSrv.servicoId}
                          onChange={e => handleServiceChange(idx, e.target.value)}
                          className="flex-1 bg-white border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none"
                        >
                          {services.map(s => (
                            <option key={s.id} value={s.id}>
                              {s.nome} ({formatCurrency(s.precoPadrao)})
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="1"
                          value={selSrv.quantidade}
                          onChange={e => updateServiceQty(idx, parseInt(e.target.value) || 1)}
                          className="w-12 bg-white border border-gray-200 rounded px-1.5 py-1 text-xs text-center"
                        />
                        <input
                          type="number"
                          value={selSrv.preco}
                          onChange={e => updateServicePrice(idx, parseFloat(e.target.value) || 0)}
                          className="w-20 bg-white border border-gray-200 rounded px-1.5 py-1 text-xs text-right"
                        />
                        <button
                          type="button"
                          onClick={() => removeServiceField(idx)}
                          className="text-brand-red p-1 hover:bg-red-50 rounded"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Dynamic Materials Selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-brand-orange uppercase tracking-wider">Materiais Especiais</label>
                  <button
                    type="button"
                    onClick={addMaterialField}
                    className="flex items-center gap-1 text-xs hover:text-orange-700 text-brand-orange font-medium"
                  >
                    <Plus size={14} /> Adicionar Material
                  </button>
                </div>

                <div className="space-y-2 max-h-52 overflow-y-auto border border-gray-100 p-2 rounded-xl">
                  {selectedMaterials.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-4">Nenhum material adicionado</p>
                  ) : (
                    selectedMaterials.map((selMat, idx) => (
                      <div key={idx} className="flex gap-2 items-center bg-gray-50 p-2 rounded-lg">
                        <select
                          value={selMat.materialId}
                          onChange={e => handleMaterialChange(idx, e.target.value)}
                          className="flex-1 bg-white border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none"
                        >
                          {materials.map(m => (
                            <option key={m.id} value={m.id}>
                              {m.nome} (Estoque: {m.quantidade} | {formatCurrency(m.valorVenda)})
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="1"
                          value={selMat.quantidade}
                          onChange={e => updateMaterialQty(idx, parseInt(e.target.value) || 1)}
                          className="w-12 bg-white border border-gray-200 rounded px-1.5 py-1 text-xs text-center"
                        />
                        <input
                          type="number"
                          value={selMat.preco}
                          onChange={e => updateMaterialPrice(idx, parseFloat(e.target.value) || 0)}
                          className="w-20 bg-white border border-gray-200 rounded px-1.5 py-1 text-xs text-right"
                        />
                        <button
                          type="button"
                          onClick={() => removeMaterialField(idx)}
                          className="text-brand-red p-1 hover:bg-red-50 rounded"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Discount selection and summary calculation */}
              <div className="bg-gray-50 p-4 rounded-2xl flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-700">Subtotal de Serviços:</span>
                  <span className="text-xs text-gray-900 font-medium">
                    {formatCurrency(selectedServices.reduce((acc, current) => acc + (current.preco * current.quantidade), 0))}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-700">Subtotal de Materiais:</span>
                  <span className="text-xs text-gray-900 font-medium">
                    {formatCurrency(selectedMaterials.reduce((acc, current) => acc + (current.preco * current.quantidade), 0))}
                  </span>
                </div>
                <div className="flex items-center gap-4 justify-between">
                  <span className="text-xs font-semibold text-gray-700">Desconto Especial (R$):</span>
                  <input
                    type="number"
                    value={desconto}
                    onChange={e => setDesconto(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-24 bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs text-right focus:outline-none"
                  />
                </div>
                <hr className="border-gray-200" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-950">Valor Total do Orçamento:</span>
                  <span className="text-lg font-bold text-brand-blue">
                    {formatCurrency(
                      Math.max(0, 
                        selectedServices.reduce((acc, current) => acc + (current.preco * current.quantidade), 0) +
                        selectedMaterials.reduce((acc, current) => acc + (current.preco * current.quantidade), 0) -
                        desconto
                      )
                    )}
                  </span>
                </div>
              </div>

              {/* Digital Signature Canvas Block */}
              <div className="border border-gray-200 rounded-2xl p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider block">Assinatura Digital Técnico</label>
                  {signatureData && (
                    <span className="text-green-600 text-[10px] bg-green-50 px-2 py-0.5 rounded font-medium">Assinado</span>
                  )}
                </div>
                <div className="bg-gray-100 rounded-xl relative overflow-hidden h-32 flex justify-center">
                  <canvas
                    width={350}
                    height={128}
                    ref={el => { canvasRef = el; }}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="absolute inset-0 w-full h-full cursor-crosshair"
                  />
                  {isCanvasEmpty && !signatureData && (
                    <span className="absolute inset-0 flex items-center justify-center text-xs text-gray-400 pointer-events-none">
                      Assine ou desenhe o carimbo aqui
                    </span>
                  )}
                  {signatureData && isCanvasEmpty && (
                    <img src={signatureData} alt="Assinatura" className="h-full object-contain pointer-events-none bg-white w-full" />
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="px-2.5 py-1 text-[10px] bg-gray-200 hover:bg-gray-300 font-semibold rounded text-gray-700"
                  >
                    Recomeçar Assinatura
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
            <button
              onClick={() => {
                setIsCreating(false);
                resetForm();
              }}
              className="px-5 py-2.5 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl text-sm font-semibold transition"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2.5 bg-brand-blue text-white hover:bg-blue-700 rounded-xl text-sm font-semibold transition"
            >
              Confirmar e Salvar
            </button>
          </div>
        </div>
      )}

      {/* Sharing Details Prompt / Tooltip Overlay Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-brand-blue">
              <Share2 />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Compartilhando Proposta</h3>
              <p className="text-xs text-gray-500 mt-1">
                Processando link seguro do Orçamento <span className="font-mono">{showShareModal.numero}</span>
              </p>
            </div>
            <div className="bg-gray-50 border border-gray-100 p-3 rounded-lg text-xs font-mono select-all">
              {window.location.origin}/share/estimate/{showShareModal.id}
            </div>
            <div className="text-[11px] text-green-600 bg-green-50 p-2 rounded">
              ✔ Link temporário e PDF gerados com sucesso na nuvem com dados da empresa!
            </div>
            <button
              onClick={() => setShowShareModal(null)}
              className="w-full bg-brand-blue text-white py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition"
            >
              Fechar Janela
            </button>
          </div>
        </div>
      )}

      {/* PDF HIGH QUALITY MOCKUP PREVIEW MODAL */}
      {previewingEstimate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto print-modal-parent">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 md:p-8 space-y-4 shadow-2xl my-8 print-modal-content">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100 print:hidden">
              <h3 className="font-bold text-gray-950 text-lg flex items-center gap-2">
                <FileCheck className="text-brand-blue" />
                Visualizador de Proposta ({previewingEstimate.template})
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => alert("Simulando download do arquivo PDF comprimido da assinatura...")}
                  className="px-3 py-1.5 bg-brand-blue text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                >
                  <Download size={14} /> Download PDF
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                >
                  Imprimir Proposta
                </button>
                <button
                  onClick={() => setPreviewingEstimate(null)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Simulated Document Pages Layout */}
            <div className="border border-gray-300 p-6 bg-gray-50 rounded-xl overflow-y-auto max-h-[500px] print-scrollable-container">
              <div className="bg-white border text-gray-800 p-8 shadow-sm space-y-6 mx-auto max-w-[210mm] min-h-[297mm] printable-paper-a4">
                
                {/* ---------- TEMPLATE 1 (DIRETO AO PONTO) ---------- */}
                {previewingEstimate.template === "Template 1" && (
                  <div className="space-y-6">
                    {/* HEADER */}
                    <div className="flex flex-col sm:flex-row justify-between gap-4 border-b-2 border-brand-blue pb-4 text-xs">
                      <div className="space-y-1">
                        {company.logoUrl ? (
                          <img src={company.logoUrl} alt="Logo" className="h-10 object-contain" />
                        ) : (
                          <span className="text-base font-bold text-brand-blue flex items-center gap-1">🛠 {company.nomeFantasia}</span>
                        )}
                        <p className="font-semibold">{company.razaoSocial}</p>
                        <p>CNPJ: {company.cnpj}</p>
                        <p>{company.endereco}</p>
                        <p>Fone: {company.telefone} | WhatsApp: {company.whatsApp}</p>
                        <p>E-mail: {company.email}</p>
                      </div>
                      <div className="text-right space-y-1 sm:max-w-[40%]">
                        <h4 className="text-brand-blue font-bold text-sm tracking-wider uppercase">Orçamento</h4>
                        <p className="font-mono font-bold text-gray-950">{previewingEstimate.numero}</p>
                        <p className="text-[10px] text-gray-400">Data: {previewingEstimate.dataCriacao}</p>
                        <p className="text-[10px] text-gray-400">Válido até: {previewingEstimate.validade}</p>
                        <p className="text-[10px] text-green-700 font-semibold uppercase">{previewingEstimate.status}</p>
                      </div>
                    </div>

                    {/* CLIENT & ADDRESS INFO */}
                    <div className="bg-gray-50 p-4 rounded-xl space-y-2 text-xs">
                      <h4 className="text-gray-900 font-bold uppercase tracking-wider text-[10px]">Dados do Cliente Receptor</h4>
                      {getClient(previewingEstimate.clienteId)?.tipo === "PJ" ? (
                        <>
                          <p className="font-semibold text-gray-950">{getClient(previewingEstimate.clienteId)?.razaoSocial} ({getClient(previewingEstimate.clienteId)?.nomeFantasia})</p>
                          <p>CNPJ: {getClient(previewingEstimate.clienteId)?.cnpj} | Responsável: {getClient(previewingEstimate.clienteId)?.responsavel}</p>
                        </>
                      ) : (
                        <>
                          <p className="font-semibold text-gray-950">{getClient(previewingEstimate.clienteId)?.nome}</p>
                          <p>CPF: {getClient(previewingEstimate.clienteId)?.cpf} | RG: {getClient(previewingEstimate.clienteId)?.rg}</p>
                        </>
                      )}
                      <p>Contato: {getClient(previewingEstimate.clienteId)?.telefone} | WhatsApp: {getClient(previewingEstimate.clienteId)?.whatsApp}</p>
                      <p className="text-[11px] text-gray-600 font-medium">📍 Endereço de Execução: {previewingEstimate.enderecoExecucao}</p>
                    </div>

                    {/* SERVICES & MATERIALS GRID */}
                    <div className="space-y-4">
                      <h4 className="text-brand-blue font-bold text-xs uppercase tracking-wider border-b pb-1">Discriminação de Serviços e Escopo</h4>
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-gray-100 text-gray-700 uppercase tracking-widest text-[9px] font-bold">
                            <th className="p-2 border">Código</th>
                            <th className="p-2 border">Descrição do Serviço / Mão de Obra</th>
                            <th className="p-2 border text-center">Qtd</th>
                            <th className="p-2 border text-right">Preço Unit.</th>
                            <th className="p-2 border text-right">Preço Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {previewingEstimate.servicos.map((s, idx) => (
                            <tr key={idx} className="border-b hover:bg-gray-50">
                              <td className="p-2 border font-mono text-[10px] text-gray-500">SRV-{idx+1}</td>
                              <td className="p-2 border font-medium text-gray-900">{s.nome}</td>
                              <td className="p-2 border text-center">{s.quantidade}</td>
                              <td className="p-2 border text-right">{formatCurrency(s.preco)}</td>
                              <td className="p-2 border text-right font-semibold">{formatCurrency(s.preco * s.quantidade)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {previewingEstimate.materiais.length > 0 && (
                        <>
                          <h4 className="text-brand-orange font-bold text-xs uppercase tracking-wider border-b pb-1 pt-2">Materiais de Aplicação</h4>
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-gray-100 text-gray-700 uppercase tracking-widest text-[9px] font-bold">
                                <th className="p-2 border">Especificação</th>
                                <th className="p-2 border">Marca</th>
                                <th className="p-2 border text-center">Qtd</th>
                                <th className="p-2 border text-right">Investimento</th>
                                <th className="p-2 border text-right">Total</th>
                              </tr>
                            </thead>
                            <tbody>
                              {previewingEstimate.materiais.map((m, idx) => (
                                <tr key={idx} className="border-b hover:bg-gray-50">
                                  <td className="p-2 border font-medium text-gray-900">{m.nome}</td>
                                  <td className="p-2 border text-gray-500 italic">{m.marca || "Híbrida"}</td>
                                  <td className="p-2 border text-center">{m.quantidade}</td>
                                  <td className="p-2 border text-right">{formatCurrency(m.valorCobrado)}</td>
                                  <td className="p-2 border text-right font-semibold">{formatCurrency(m.valorCobrado * m.quantidade)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </>
                      )}
                    </div>

                    {/* PRICING & PAYMENT */}
                    <div className="flex flex-col sm:flex-row justify-between gap-6 pt-4 border-t-2 border-brand-blue text-xs">
                      <div className="space-y-1 sm:max-w-[60%]">
                        <p className="font-bold text-gray-900">Formulação Comercial:</p>
                        <p className="text-gray-600">Forma de Pagamento: <span className="font-semibold text-brand-blue">{previewingEstimate.formaPagamento}</span></p>
                        <p className="text-gray-600">Prazo de Validade Comercial: <span className="font-semibold">{previewingEstimate.validade}</span></p>
                        {previewingEstimate.observacoes && (
                          <p className="text-[10px] text-gray-500 italic mt-2">Observações: "{previewingEstimate.observacoes}"</p>
                        )}
                      </div>
                      <div className="space-y-1.5 text-right sm:min-w-[30%]">
                        <div className="flex justify-between gap-4 text-gray-600">
                          <span>Subtotal Itens:</span>
                          <span>
                            {formatCurrency(
                              previewingEstimate.servicos.reduce((a, b) => a + (b.preco * b.quantidade), 0) +
                              previewingEstimate.materiais.reduce((a, b) => a + (b.valorCobrado * b.quantidade), 0)
                            )}
                          </span>
                        </div>
                        {previewingEstimate.desconto > 0 && (
                          <div className="flex justify-between gap-4 text-brand-red font-semibold">
                            <span>Desconto Especial:</span>
                            <span>-{formatCurrency(previewingEstimate.desconto)}</span>
                          </div>
                        )}
                        <div className="flex justify-between gap-4 font-bold text-gray-900 text-sm border-t pt-1">
                          <span>Total Geral:</span>
                          <span className="text-brand-blue text-base font-extrabold">{formatCurrency(previewingEstimate.valorTotal)}</span>
                        </div>
                      </div>
                    </div>

                    {/* DIGITAL SIGNATURE PANEL */}
                    <div className="grid grid-cols-2 gap-8 pt-10 text-center">
                      <div className="space-y-2 border-t pt-2">
                        {previewingEstimate.assinaturaDigital ? (
                          <img src={previewingEstimate.assinaturaDigital} alt="Assinatura" className="mx-auto h-12 object-contain bg-white border rounded" />
                        ) : (
                          <div className="h-12 border-b border-dashed border-gray-300"></div>
                        )}
                        <p className="text-[11px] font-bold text-gray-900">{company.nomeFantasia}</p>
                        <p className="text-[9px] text-gray-400">Responsável Emissor</p>
                      </div>
                      
                      <div className="space-y-2 border-t pt-2 justify-self-center w-full max-w-xs">
                        <div className="h-12 border-b border-dashed border-gray-300"></div>
                        <p className="text-[11px] font-bold text-gray-900">{getClientName(previewingEstimate.clienteId)}</p>
                        <p className="text-[9px] text-gray-400">Assinatura do Cliente Contratante</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------- TEMPLATE 2 (DESCRIÇÃO PRIMEIRA PAGINA E ITENS NA SEGUNDA) ---------- */}
                {previewingEstimate.template === "Template 2" && (
                  <div className="space-y-6">
                    {/* PAGINA 1: IDENTIFICAÇÃO E ESCOPO */}
                    <div className="space-y-6 min-h-[260mm] flex flex-col justify-between">
                      <div className="space-y-6">
                        {/* HEADER */}
                        <div className="flex flex-col sm:flex-row justify-between gap-4 border-b-2 border-brand-blue pb-4 text-xs">
                          <div className="space-y-1">
                            {company.logoUrl ? (
                              <img src={company.logoUrl} alt="Logo" className="h-10 object-contain" />
                            ) : (
                              <span className="text-base font-bold text-brand-blue flex items-center gap-1">🛠 {company.nomeFantasia}</span>
                            )}
                            <p className="font-semibold">{company.razaoSocial}</p>
                            <p>CNPJ: {company.cnpj}</p>
                            <p>{company.endereco}</p>
                            <p>Fone: {company.telefone} | WhatsApp: {company.whatsApp}</p>
                            <p>E-mail: {company.email}</p>
                          </div>
                          <div className="text-right space-y-1 sm:max-w-[40%]">
                            <h4 className="text-brand-blue font-bold text-sm tracking-wider uppercase">Orçamento</h4>
                            <p className="font-mono font-bold text-gray-950">{previewingEstimate.numero}</p>
                            <p className="text-[10px] text-gray-400">Data: {previewingEstimate.dataCriacao}</p>
                            <p className="text-[10px] text-gray-400">Válido até: {previewingEstimate.validade}</p>
                            <p className="text-[10px] text-green-700 font-semibold uppercase">{previewingEstimate.status}</p>
                          </div>
                        </div>

                        {/* CLIENT & ADDRESS INFO */}
                        <div className="bg-gray-50 p-4 rounded-xl space-y-2 text-xs">
                          <h4 className="text-gray-900 font-bold uppercase tracking-wider text-[10px]">Dados do Cliente Receptor</h4>
                          {getClient(previewingEstimate.clienteId)?.tipo === "PJ" ? (
                            <>
                              <p className="font-semibold text-gray-950">{getClient(previewingEstimate.clienteId)?.razaoSocial} ({getClient(previewingEstimate.clienteId)?.nomeFantasia})</p>
                              <p>CNPJ: {getClient(previewingEstimate.clienteId)?.cnpj} | Responsável: {getClient(previewingEstimate.clienteId)?.responsavel}</p>
                            </>
                          ) : (
                            <>
                              <p className="font-semibold text-gray-950">{getClient(previewingEstimate.clienteId)?.nome}</p>
                              <p>CPF: {getClient(previewingEstimate.clienteId)?.cpf} | RG: {getClient(previewingEstimate.clienteId)?.rg}</p>
                            </>
                          )}
                          <p>Contato: {getClient(previewingEstimate.clienteId)?.telefone} | WhatsApp: {getClient(previewingEstimate.clienteId)?.whatsApp}</p>
                          <p className="text-[11px] text-gray-600 font-medium">📍 Endereço de Execução: {previewingEstimate.enderecoExecucao}</p>
                        </div>

                        {/* DETAILED SCOPE ON FIRST PAGE */}
                        <div className="space-y-3 text-xs border border-gray-100 p-5 rounded-2xl bg-[#FAFAFA] shadow-sm">
                          <h4 className="text-brand-orange font-extrabold uppercase tracking-wider text-[10px]">Escopo Detalhado da Prestação de Serviços</h4>
                          <p className="text-gray-700 leading-relaxed text-[11px] whitespace-pre-line">
                            {previewingEstimate.observacoes || "Este orçamento compreende o desenvolvimento integral das atividades técnicas listadas. Os serviços serão executados dentro das normas técnicas vigentes (ABNT/NR-10/NR-33/NR-35), assegurando a máxima integridade estrutural e segurança operacional do estabelecimento do contratante."}
                          </p>
                        </div>
                      </div>

                      <div className="text-center font-mono text-[9px] text-gray-400 pt-4 border-t border-dashed">
                        Continua na próxima página - Discriminação de Valores & Assinatura
                      </div>
                    </div>

                    {/* PAGE BREAK */}
                    <div className="page-break-preview-divider print-break-after" />

                    {/* PAGINA 2: TABELAS, VALORES E ASSINATURA */}
                    <div className="space-y-6 pt-4">
                      {/* MINI HEADER */}
                      <div className="flex justify-between items-center text-[10px] text-gray-400 border-b pb-2 mb-4 font-mono">
                        <span>{company.nomeFantasia} - Proposta Técnica {previewingEstimate.numero}</span>
                        <span>Página 2/2</span>
                      </div>

                      {/* SERVICES & MATERIALS GRID */}
                      <div className="space-y-4">
                        <h4 className="text-brand-blue font-bold text-xs uppercase tracking-wider border-b pb-1">Tabela de Planejamento Técnico e Financeiro</h4>
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-gray-100 text-gray-700 uppercase tracking-widest text-[9px] font-bold">
                              <th className="p-2 border">Código</th>
                              <th className="p-2 border">Serviço Técnico / Mão de Obra</th>
                              <th className="p-2 border text-center">Qtd</th>
                              <th className="p-2 border text-right">Preço Unit.</th>
                              <th className="p-2 border text-right">Preço Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {previewingEstimate.servicos.map((s, idx) => (
                              <tr key={idx} className="border-b hover:bg-gray-50">
                                <td className="p-2 border font-mono text-[10px] text-gray-500">SRV-{idx+1}</td>
                                <td className="p-2 border font-medium text-gray-900">{s.nome}</td>
                                <td className="p-2 border text-center">{s.quantidade}</td>
                                <td className="p-2 border text-right">{formatCurrency(s.preco)}</td>
                                <td className="p-2 border text-right font-semibold">{formatCurrency(s.preco * s.quantidade)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>

                        {previewingEstimate.materiais.length > 0 && (
                          <>
                            <h4 className="text-brand-orange font-bold text-xs uppercase tracking-wider border-b pb-1 pt-2">Detalhamento dos Insumos e Materiais Aplicados</h4>
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-gray-100 text-gray-700 uppercase tracking-widest text-[9px] font-bold">
                                  <th className="p-2 border">Especificação</th>
                                  <th className="p-2 border">Marca</th>
                                  <th className="p-2 border text-center">Qtd</th>
                                  <th className="p-2 border text-right">Investimento</th>
                                  <th className="p-2 border text-right">Total</th>
                                </tr>
                              </thead>
                              <tbody>
                                {previewingEstimate.materiais.map((m, idx) => (
                                  <tr key={idx} className="border-b hover:bg-gray-50">
                                    <td className="p-2 border font-medium text-gray-900">{m.nome}</td>
                                    <td className="p-2 border text-gray-500 italic">{m.marca || "Híbrida"}</td>
                                    <td className="p-2 border text-center">{m.quantidade}</td>
                                    <td className="p-2 border text-right">{formatCurrency(m.valorCobrado)}</td>
                                    <td className="p-2 border text-right font-semibold">{formatCurrency(m.valorCobrado * m.quantidade)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </>
                        )}
                      </div>

                      {/* PRICING & PAYMENT */}
                      <div className="flex flex-col sm:flex-row justify-between gap-6 pt-4 border-t-2 border-brand-blue text-xs pt-4">
                        <div className="space-y-1 sm:max-w-[60%]">
                          <p className="font-bold text-gray-900">Formulação Comercial:</p>
                          <p className="text-gray-600">Forma de Pagamento: <span className="font-semibold text-brand-blue">{previewingEstimate.formaPagamento}</span></p>
                          <p className="text-gray-600">Prazo de Validade Comercial: <span className="font-semibold">{previewingEstimate.validade}</span></p>
                        </div>
                        <div className="space-y-1.5 text-right sm:min-w-[30%]">
                          <div className="flex justify-between gap-4 text-gray-600">
                            <span>Subtotal Itens:</span>
                            <span>
                              {formatCurrency(
                                previewingEstimate.servicos.reduce((a, b) => a + (b.preco * b.quantidade), 0) +
                                previewingEstimate.materiais.reduce((a, b) => a + (b.valorCobrado * b.quantidade), 0)
                              )}
                            </span>
                          </div>
                          {previewingEstimate.desconto > 0 && (
                            <div className="flex justify-between gap-4 text-brand-red font-semibold">
                              <span>Desconto Especial:</span>
                              <span>-{formatCurrency(previewingEstimate.desconto)}</span>
                            </div>
                          )}
                          <div className="flex justify-between gap-4 font-bold text-gray-900 text-sm border-t pt-1">
                            <span>Total Geral:</span>
                            <span className="text-brand-blue text-base font-extrabold">{formatCurrency(previewingEstimate.valorTotal)}</span>
                          </div>
                        </div>
                      </div>

                      {/* DIGITAL SIGNATURE PANEL */}
                      <div className="grid grid-cols-2 gap-8 pt-10 text-center">
                        <div className="space-y-2 border-t pt-2">
                          {previewingEstimate.assinaturaDigital ? (
                            <img src={previewingEstimate.assinaturaDigital} alt="Assinatura" className="mx-auto h-12 object-contain bg-white border rounded" />
                          ) : (
                            <div className="h-12 border-b border-dashed border-gray-300"></div>
                          )}
                          <p className="text-[11px] font-bold text-gray-900">{company.nomeFantasia}</p>
                          <p className="text-[9px] text-gray-400">Responsável Emissor</p>
                        </div>
                        
                        <div className="space-y-2 border-t pt-2 justify-self-center w-full max-w-xs">
                          <div className="h-12 border-b border-dashed border-gray-300"></div>
                          <p className="text-[11px] font-bold text-gray-900">{getClientName(previewingEstimate.clienteId)}</p>
                          <p className="text-[9px] text-gray-400">Assinatura do Cliente Contratante</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ---------- TEMPLATE 3 (CAPA , DESCRIÇÃO, E VALORES EM PÁGINAS SEPARADAS) ---------- */}
                {previewingEstimate.template === "Template 3" && (
                  <div className="space-y-6">
                    {/* PAGINA 1: CAPA COMERCIAL ELEGANTE */}
                    <div className="text-center py-12 space-y-12 min-h-[265mm] flex flex-col justify-between">
                      <div>
                        {company.logoUrl ? (
                          <img src={company.logoUrl} alt="Logo" className="mx-auto h-20 object-contain" />
                        ) : (
                          <div className="w-16 h-16 bg-brand-blue text-white rounded-3xl mx-auto flex items-center justify-center font-bold text-2xl shadow-xl">GF</div>
                        )}
                        <h1 className="text-3xl font-extrabold text-brand-blue mt-6">{company.nomeFantasia}</h1>
                        <p className="text-xs text-gray-400 uppercase tracking-widest mt-1 font-semibold">{company.razaoSocial}</p>
                      </div>

                      <div className="space-y-4 max-w-lg mx-auto bg-gray-50 border border-gray-100 p-8 rounded-3xl shadow-sm">
                        <h2 className="text-[20px] font-black text-gray-900 uppercase tracking-wider">PROPOSTA COMERCIAL E ACORDO DE SERVIÇOS TÉCNICOS</h2>
                        <div className="h-1 w-20 bg-brand-orange mx-auto my-3"></div>
                        <p className="text-xs font-semibold font-mono text-gray-600 uppercase">Proposta: {previewingEstimate.numero}</p>
                        <p className="text-xs text-gray-500 font-bold uppercase mt-2">Destinatário: {getClientName(previewingEstimate.clienteId)}</p>
                        <p className="text-[11px] text-gray-400">Emissão: {previewingEstimate.dataCriacao} | Vigência Comercial: {previewingEstimate.validade}</p>
                      </div>

                      <div className="space-y-1 text-xs text-gray-500 max-w-md mx-auto italic">
                        <p>"Oferecemos infraestrutura integrada, engenharia e manutenção capacitada com as melhores marcas do mercado, atendendo a todas as diretrizes de segurança, economia e sustentabilidade."</p>
                        <p className="text-[9px] font-bold text-brand-blue uppercase tracking-widest mt-4">Documento Confidencial com Preservação de Direitos</p>
                      </div>
                    </div>

                    {/* PAGE BREAK */}
                    <div className="page-break-preview-divider print-break-after" />

                    {/* PAGINA 2: PORTFLIO SOBRE NOS & ESCOPO */}
                    <div className="space-y-6 min-h-[265mm] flex flex-col justify-between pt-4">
                      <div className="space-y-6">
                        {/* MINI HEADER */}
                        <div className="flex justify-between items-center text-[10px] text-gray-400 border-b pb-2 mb-4 font-mono">
                          <span>{company.nomeFantasia} - Introdução Institucional</span>
                          <span>Página 2/3</span>
                        </div>

                        {/* SOBRE NOS */}
                        <div className="space-y-3 text-xs border border-gray-150 p-6 rounded-2xl bg-gradient-to-br from-brand-blue/5 to-transparent">
                          <h4 className="text-brand-blue font-extrabold uppercase tracking-wider text-[11px]">Nossa Empresa & Diferencial Técnico</h4>
                          <p className="text-gray-700 leading-relaxed text-[11px]">
                            A <strong>{company.nomeFantasia}</strong> é formada por engenheiros e técnicos dedicados à realização de serviços técnicos de alto escalão. Executamos instalações com alto padrão estético-funcional, manutenção preditiva, de climatização operacional (PMOC) e automação integrada. Nossa equipe atende aos rigorosos critérios das normas de segurança da ABNT e do Ministério do Trabalho, garantindo processos homologados e duradouros.
                          </p>
                        </div>

                        {/* DETAILED SCOPE */}
                        <div className="space-y-3 text-xs border border-gray-100 p-6 rounded-2xl bg-white shadow-sm">
                          <h4 className="text-brand-orange font-extrabold uppercase tracking-wider text-[11px]">Escopo Detalhado da Proposta de Trabalho</h4>
                          <p className="text-gray-700 leading-relaxed text-[11px] whitespace-pre-line">
                            {previewingEstimate.observacoes || "Este orçamento compreende o desenvolvimento integral das atividades técnicas listadas. Os serviços serão executados dentro das normas técnicas vigentes (ABNT/NR-10/NR-33/NR-35), assegurando a máxima integridade estrutural e segurança operacional do estabelecimento do contratante."}
                          </p>
                        </div>
                      </div>

                      {/* FOOTER P2 */}
                      <div className="bg-gray-50 p-4 rounded-xl text-[10px] text-gray-500 space-y-1">
                        <p className="font-bold">📍 Endereço de Execução Contratual:</p>
                        <p>{previewingEstimate.enderecoExecucao}</p>
                      </div>
                    </div>

                    {/* PAGE BREAK */}
                    <div className="page-break-preview-divider print-break-after" />

                    {/* PAGINA 3: TABELAS, PLANILHA DE CUSTO & ASSINATURAS */}
                    <div className="space-y-6 pt-4">
                      {/* MINI HEADER */}
                      <div className="flex justify-between items-center text-[10px] text-gray-400 border-b pb-2 mb-4 font-mono">
                        <span>{company.nomeFantasia} - Tabela Financeira {previewingEstimate.numero}</span>
                        <span>Página 3/3</span>
                      </div>

                      {/* SERVICES & MATERIALS GRID */}
                      <div className="space-y-4">
                        <h4 className="text-brand-blue font-bold text-xs uppercase tracking-wider border-b pb-1">Anexo Técnico-Orçamentário de Itens</h4>
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-gray-100 text-gray-700 uppercase tracking-widest text-[9px] font-bold">
                              <th className="p-2 border">Código</th>
                              <th className="p-2 border">Serviço Técnico / Mão de Obra</th>
                              <th className="p-2 border text-center">Qtd</th>
                              <th className="p-2 border text-right">Preço Unit.</th>
                              <th className="p-2 border text-right">Preço Total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {previewingEstimate.servicos.map((s, idx) => (
                              <tr key={idx} className="border-b hover:bg-gray-50">
                                <td className="p-2 border font-mono text-[10px] text-gray-500">SRV-{idx+1}</td>
                                <td className="p-2 border font-medium text-gray-900">{s.nome}</td>
                                <td className="p-2 border text-center">{s.quantidade}</td>
                                <td className="p-2 border text-right">{formatCurrency(s.preco)}</td>
                                <td className="p-2 border text-right font-semibold">{formatCurrency(s.preco * s.quantidade)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>

                        {previewingEstimate.materiais.length > 0 && (
                          <>
                            <h4 className="text-brand-orange font-bold text-xs uppercase tracking-wider border-b pb-1 pt-2">Detalhamento dos Insumos Aplicados</h4>
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-gray-100 text-gray-700 uppercase tracking-widest text-[9px] font-bold">
                                  <th className="p-2 border">Especificação</th>
                                  <th className="p-2 border">Marca</th>
                                  <th className="p-2 border text-center">Qtd</th>
                                  <th className="p-2 border text-right">Investimento</th>
                                  <th className="p-2 border text-right">Total</th>
                                </tr>
                              </thead>
                              <tbody>
                                {previewingEstimate.materiais.map((m, idx) => (
                                  <tr key={idx} className="border-b hover:bg-gray-50">
                                    <td className="p-2 border font-medium text-gray-900">{m.nome}</td>
                                    <td className="p-2 border text-gray-500 italic">{m.marca || "Híbrida"}</td>
                                    <td className="p-2 border text-center">{m.quantidade}</td>
                                    <td className="p-2 border text-right">{formatCurrency(m.valorCobrado)}</td>
                                    <td className="p-2 border text-right font-semibold">{formatCurrency(m.valorCobrado * m.quantidade)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </>
                        )}
                      </div>

                      {/* PRICING & PAYMENT */}
                      <div className="flex flex-col sm:flex-row justify-between gap-6 pt-4 border-t-2 border-brand-blue text-xs pt-4">
                        <div className="space-y-1 sm:max-w-[60%]">
                          <p className="font-bold text-gray-900">Formulação Comercial:</p>
                          <p className="text-gray-600">Forma de Pagamento: <span className="font-semibold text-brand-blue">{previewingEstimate.formaPagamento}</span></p>
                          <p className="text-gray-600">Prazo de Validade Comercial: <span className="font-semibold">{previewingEstimate.validade}</span></p>
                        </div>
                        <div className="space-y-1.5 text-right sm:min-w-[30%]">
                          <div className="flex justify-between gap-4 text-gray-600">
                            <span>Subtotal Itens:</span>
                            <span>
                              {formatCurrency(
                                previewingEstimate.servicos.reduce((a, b) => a + (b.preco * b.quantidade), 0) +
                                previewingEstimate.materiais.reduce((a, b) => a + (b.valorCobrado * b.quantidade), 0)
                              )}
                            </span>
                          </div>
                          {previewingEstimate.desconto > 0 && (
                            <div className="flex justify-between gap-4 text-brand-red font-semibold">
                              <span>Desconto Especial:</span>
                              <span>-{formatCurrency(previewingEstimate.desconto)}</span>
                            </div>
                          )}
                          <div className="flex justify-between gap-4 font-bold text-gray-900 text-sm border-t pt-1">
                            <span>Total Geral:</span>
                            <span className="text-brand-blue text-base font-extrabold">{formatCurrency(previewingEstimate.valorTotal)}</span>
                          </div>
                        </div>
                      </div>

                      {/* DIGITAL SIGNATURE PANEL */}
                      <div className="grid grid-cols-2 gap-8 pt-10 text-center">
                        <div className="space-y-2 border-t pt-2">
                          {previewingEstimate.assinaturaDigital ? (
                            <img src={previewingEstimate.assinaturaDigital} alt="Assinatura" className="mx-auto h-12 object-contain bg-white border rounded" />
                          ) : (
                            <div className="h-12 border-b border-dashed border-gray-300"></div>
                          )}
                          <p className="text-[11px] font-bold text-gray-900">{company.nomeFantasia}</p>
                          <p className="text-[9px] text-gray-400">Responsável Emissor</p>
                        </div>
                        
                        <div className="space-y-2 border-t pt-2 justify-self-center w-full max-w-xs">
                          <div className="h-12 border-b border-dashed border-gray-300"></div>
                          <p className="text-[11px] font-bold text-gray-900">{getClientName(previewingEstimate.clienteId)}</p>
                          <p className="text-[9px] text-gray-400">Assinatura do Cliente Contratante</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>

            <div className="flex justify-end pt-2 border-t print:hidden">
              <button
                onClick={() => setPreviewingEstimate(null)}
                className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl text-sm transition"
              >
                Retornar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
