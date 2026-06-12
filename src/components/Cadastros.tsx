import React, { useState } from "react";
import { 
  Users, Briefcase, Box, ShieldCheck, Plus, Search, Edit2, 
  Trash2, Mail, Phone, MapPin, Award, Layers, DollarSign,
  AlertOctagon, Check, X, FileText, ChevronRight
} from "lucide-react";
import { Client, CatalogService, CatalogMaterial, OS, Estimate } from "../types";

interface CadastrosProps {
  clients: Client[];
  services: CatalogService[];
  materials: CatalogMaterial[];
  osList: OS[];
  estimates: Estimate[];
  canEdit: boolean;
  onAddClient: (cli: Client) => void;
  onUpdateClient: (cli: Client) => void;
  onDeleteClient: (id: string) => void;
  onAddService: (srv: CatalogService) => void;
  onUpdateService: (srv: CatalogService) => void;
  onDeleteService: (id: string) => void;
  onAddMaterial: (mat: CatalogMaterial) => void;
  onUpdateMaterial: (mat: CatalogMaterial) => void;
  onDeleteMaterial: (id: string) => void;
  technicians: any[];
  onAddTechnician: (tech: any) => void;
  onUpdateTechnician: (tech: any) => void;
  onDeleteTechnician: (id: string) => void;
  requestDeleteConfirm: (title: string, message: string, onConfirm: () => void) => void;
}

export default function Cadastros({
  clients,
  services,
  materials,
  osList,
  estimates,
  canEdit,
  onAddClient,
  onUpdateClient,
  onDeleteClient,
  onAddService,
  onUpdateService,
  onDeleteService,
  onAddMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
  technicians,
  onAddTechnician,
  onUpdateTechnician,
  onDeleteTechnician,
  requestDeleteConfirm
}: CadastrosProps) {
  const [activeCatalogTab, setActiveCatalogTab] = useState<"clientes" | "servicos" | "materiais" | "tecnicos">("clientes");
  const [search, setSearch] = useState("");

  // Modal or Add item States
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  // Client Selected History Drawer State
  const [activeHistoryClient, setActiveHistoryClient] = useState<Client | null>(null);

  // Form inputs Clientes
  const [cliTipo, setCliTipo] = useState<"PF" | "PJ">("PF");
  const [cliNome, setCliNome] = useState("");
  const [cliCpf, setCliCpf] = useState("");
  const [cliRg, setCliRg] = useState("");
  const [cliRazao, setCliRazao] = useState("");
  const [cliFantasia, setCliFantasia] = useState("");
  const [cliCnpj, setCliCnpj] = useState("");
  const [cliResponsavel, setCliResponsavel] = useState("");
  const [cliTelefone, setCliTelefone] = useState("");
  const [cliWhatsApp, setCliWhatsApp] = useState("");
  const [cliEndereco, setCliEndereco] = useState("");

  // Form inputs Serviços
  const [srvCodigo, setSrvCodigo] = useState("");
  const [srvNome, setSrvNome] = useState("");
  const [srvCategoria, setSrvCategoria] = useState("Elétrica");
  const [srvDescricao, setSrvDescricao] = useState("");
  const [srvPreco, setSrvPreco] = useState(0);
  const [srvTempo, setSrvTempo] = useState("2 horas");

  // Form inputs Materiais
  const [matCodigo, setMatCodigo] = useState("");
  const [matNome, setMatNome] = useState("");
  const [matMarca, setMatMarca] = useState("");
  const [matUnidade, setMatUnidade] = useState("un");
  const [matQtd, setMatQtd] = useState(0);
  const [matMin, setMatMin] = useState(0);
  const [matCompra, setMatCompra] = useState(0);
  const [matVenda, setMatVenda] = useState(0);

  const [techNome, setTechNome] = useState("");
  const [techCargo, setTechCargo] = useState("");
  const [techWhatsApp, setTechWhatsApp] = useState("");
  const [techEspecialidade, setTechEspecialidade] = useState("");
  const [techCredencial, setTechCredencial] = useState("");

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(val);
  };

  const handleOpenAddForm = () => {
    setEditingItem(null);
    setIsAdding(true);

    if (activeCatalogTab === "clientes") {
      setCliTipo("PF"); setCliNome(""); setCliCpf(""); setCliRg(""); setCliRazao(""); setCliFantasia(""); setCliCnpj(""); setCliResponsavel(""); setCliTelefone(""); setCliWhatsApp(""); setCliEndereco("");
    } else if (activeCatalogTab === "servicos") {
      setSrvCodigo(`SRV-${Math.floor(100 + Math.random() * 900)}`); setSrvNome(""); setSrvCategoria("Elétrica"); setSrvDescricao(""); setSrvPreco(0); setSrvTempo("2 horas");
    } else if (activeCatalogTab === "materiais") {
      setMatCodigo(`MAT-${Math.floor(100 + Math.random() * 900)}`); setMatNome(""); setMatMarca(""); setMatUnidade("un"); setMatQtd(10); setMatMin(5); setMatCompra(0); setMatVenda(0);
    } else if (activeCatalogTab === "tecnicos") {
      setTechNome(""); setTechCargo(""); setTechWhatsApp(""); setTechEspecialidade(""); setTechCredencial("");
    }
  };

  const handleOpenEditForm = (item: any) => {
    setEditingItem(item);
    setIsAdding(true);

    if (activeCatalogTab === "clientes") {
      setCliTipo(item.tipo);
      setCliNome(item.nome || "");
      setCliCpf(item.cpf || "");
      setCliRg(item.rg || "");
      setCliRazao(item.razaoSocial || "");
      setCliFantasia(item.nomeFantasia || "");
      setCliCnpj(item.cnpj || "");
      setCliResponsavel(item.responsavel || "");
      setCliTelefone(item.telefone || "");
      setCliWhatsApp(item.whatsApp || "");
      setCliEndereco(item.endereco || "");
    } else if (activeCatalogTab === "servicos") {
      setSrvCodigo(item.codigo);
      setSrvNome(item.nome);
      setSrvCategoria(item.categoria);
      setSrvDescricao(item.descricao);
      setSrvPreco(item.precoPadrao);
      setSrvTempo(item.tempoEstimado);
    } else if (activeCatalogTab === "materiais") {
      setMatCodigo(item.codigo);
      setMatNome(item.nome);
      setMatMarca(item.marca);
      setMatUnidade(item.unidade);
      setMatQtd(item.quantidade);
      setMatMin(item.estoqueMinimo);
      setMatCompra(item.valorCompra);
      setMatVenda(item.valorVenda);
    } else if (activeCatalogTab === "tecnicos") {
      setTechNome(item.nome);
      setTechCargo(item.cargo);
      setTechWhatsApp(item.whatsapp);
      setTechEspecialidade(item.especialidade);
      setTechCredencial(item.credencial);
    }
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeCatalogTab === "clientes") {
      const finalClient: Client = {
        id: editingItem ? editingItem.id : `cli_${Date.now()}`,
        tipo: cliTipo,
        nome: cliTipo === "PF" ? cliNome : cliFantasia || cliRazao,
        cpf: cliTipo === "PF" ? cliCpf : undefined,
        rg: cliTipo === "PF" ? cliRg : undefined,
        razaoSocial: cliTipo === "PJ" ? cliRazao : undefined,
        nomeFantasia: cliTipo === "PJ" ? cliFantasia : undefined,
        cnpj: cliTipo === "PJ" ? cliCnpj : undefined,
        responsavel: cliTipo === "PJ" ? cliResponsavel : undefined,
        telefone: cliTelefone,
        whatsApp: cliWhatsApp || cliTelefone,
        endereco: cliEndereco,
        dataCadastro: editingItem ? editingItem.dataCadastro : new Date().toISOString().split("T")[0]
      };

      if (editingItem) onUpdateClient(finalClient);
      else onAddClient(finalClient);

    } else if (activeCatalogTab === "servicos") {
      const finalService: CatalogService = {
        id: editingItem ? editingItem.id : `srv_${Date.now()}`,
        codigo: srvCodigo,
        nome: srvNome,
        categoria: srvCategoria,
        descricao: srvDescricao,
        precoPadrao: srvPreco,
        tempoEstimado: srvTempo
      };

      if (editingItem) onUpdateService(finalService);
      else onAddService(finalService);

    } else if (activeCatalogTab === "materiais") {
      const finalMaterial: CatalogMaterial = {
        id: editingItem ? editingItem.id : `mat_${Date.now()}`,
        codigo: matCodigo,
        nome: matNome,
        marca: matMarca,
        unidade: matUnidade,
        quantidade: matQtd,
        estoqueMinimo: matMin,
        valorCompra: matCompra,
        valorVenda: matVenda
      };

      if (editingItem) onUpdateMaterial(finalMaterial);
      else onAddMaterial(finalMaterial);

    } else if (activeCatalogTab === "tecnicos") {
      if (editingItem) {
        onUpdateTechnician({
          ...editingItem,
          nome: techNome,
          cargo: techCargo,
          whatsapp: techWhatsApp,
          especialidade: techEspecialidade,
          credencial: techCredencial
        });
      } else {
        onAddTechnician({
          id: `tech_${Date.now()}`,
          nome: techNome,
          cargo: techCargo,
          whatsapp: techWhatsApp,
          especialidade: techEspecialidade,
          credencial: techCredencial,
          status: "Disponível"
        });
      }
    }

    setIsAdding(false);
  };

  const handleDeleteItem = (id: string) => {
    if (activeCatalogTab === "clientes") onDeleteClient(id);
    else if (activeCatalogTab === "servicos") onDeleteService(id);
    else if (activeCatalogTab === "materiais") onDeleteMaterial(id);
    else if (activeCatalogTab === "tecnicos") onDeleteTechnician(id);
  };

  // History calculation helper for a single client
  const getClientHistory = (clientId: string) => {
    const clientOS = osList.filter(os => os.clienteId === clientId);
    const clientEstimates = estimates.filter(est => est.clienteId === clientId);
    return { os: clientOS, estimates: clientEstimates };
  };

  return (
    <div id="registers-workspace" className="p-4 md:p-6 space-y-6">
      {/* Upper toggle subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setActiveCatalogTab("clientes"); setSearch(""); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase transition ${
              activeCatalogTab === "clientes" ? "bg-brand-blue text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Users size={16} /> Clientes PF/PJ
          </button>
          <button
            onClick={() => { setActiveCatalogTab("servicos"); setSearch(""); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase transition ${
              activeCatalogTab === "servicos" ? "bg-brand-blue text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Briefcase size={16} /> Catálogo Serviços
          </button>
          <button
            onClick={() => { setActiveCatalogTab("materiais"); setSearch(""); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase transition ${
              activeCatalogTab === "materiais" ? "bg-brand-blue text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Box size={16} /> Almoxarifado / Estoque
          </button>
          <button
            onClick={() => { setActiveCatalogTab("tecnicos"); setSearch(""); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase transition ${
              activeCatalogTab === "tecnicos" ? "bg-brand-blue text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <ShieldCheck size={16} /> Equipe Técnica
          </button>
        </div>

        {canEdit && (
          <button
            onClick={handleOpenAddForm}
            id="btn-add-catalog"
            className="px-4 py-2 bg-brand-orange hover:bg-orange-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-1"
          >
            <Plus size={16} /> Cadastrar Novo
          </button>
        )}
      </div>

      {/* Internal searches */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm">
        <div className="relative w-full max-w-sm">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={16} className="text-gray-400" />
          </span>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={`Buscar por termo ou código...`}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue"
          />
        </div>
      </div>

      {/* CORE ACTIVE TABLE SWITCH AREA */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        {/* TAB 1: CLIENTS PF CODE */}
        {activeCatalogTab === "clientes" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <th className="p-4">Tipo</th>
                  <th className="p-4">Nome completo / Fantasia</th>
                  <th className="p-4">CPF / CNPJ</th>
                  <th className="p-4">Contato / WhatsApp</th>
                  <th className="p-4">Endereço Principal</th>
                  <th className="p-4 text-center">Contratos</th>
                  <th className="p-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {clients.filter(c => c.nome.toLowerCase().includes(search.toLowerCase()) || c.endereco.toLowerCase().includes(search.toLowerCase())).map(c => {
                  const history = getClientHistory(c.id);
                  return (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="p-4">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          c.tipo === "PF" ? "bg-indigo-100 text-indigo-800" : "bg-purple-100 text-purple-800"
                        }`}>
                          {c.tipo}
                        </span>
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-gray-950 uppercase">{c.tipo === "PF" ? c.nome : c.nomeFantasia || c.razaoSocial}</p>
                        {c.tipo === "PJ" && <p className="text-[10px] text-gray-400 font-medium">Razão: {c.razaoSocial}</p>}
                      </td>
                      <td className="p-4 font-mono text-gray-500">{c.tipo === "PF" ? c.cpf : c.cnpj}</td>
                      <td className="p-4 font-semibold text-gray-700">{c.telefone}</td>
                      <td className="p-4 text-gray-500 line-clamp-1 max-w-xs">{c.endereco}</td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => setActiveHistoryClient(c)}
                          className="bg-gray-100 hover:bg-brand-blue hover:text-white px-2 py-1 rounded text-[10px] font-bold transition flex items-center gap-1 mx-auto"
                        >
                          <FileText size={12} /> {history.os.length + history.estimates.length} Docs
                        </button>
                      </td>
                      <td className="p-4 text-right space-x-1">
                        <button
                          onClick={() => handleOpenEditForm(c)}
                          className="p-1 text-brand-blue hover:bg-blue-50 rounded"
                          title="Editar"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(c.id)}
                          className="p-1 text-brand-red hover:bg-red-50 rounded"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: SERVICES DIRECT CODE */}
        {activeCatalogTab === "servicos" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <th className="p-4">SKU Code</th>
                  <th className="p-4">Especialidade / Categoria</th>
                  <th className="p-4">Descrição de Atividades</th>
                  <th className="p-4">Tempo Planejado</th>
                  <th className="p-4 text-right">Preço de Balcão</th>
                  <th className="p-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {services.filter(s => s.nome.toLowerCase().includes(search.toLowerCase()) || s.categoria.toLowerCase().includes(search.toLowerCase())).map(s => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="p-4 font-mono font-bold text-gray-900">{s.codigo}</td>
                    <td className="p-4">
                      <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-semibold text-[10px]">
                        {s.categoria}
                      </span>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-gray-950">{s.nome}</p>
                      <p className="text-[10px] text-gray-400 line-clamp-1">{s.descricao}</p>
                    </td>
                    <td className="p-4 font-medium text-gray-500">{s.tempoEstimado}</td>
                    <td className="p-4 text-right font-black text-brand-blue text-sm">{formatCurrency(s.precoPadrao)}</td>
                    <td className="p-4 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEditForm(s)}
                        className="p-1 text-brand-blue hover:bg-blue-50 rounded"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(s.id)}
                        className="p-1 text-brand-red hover:bg-red-50 rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: MATERIALS ALMOXARIFADO */}
        {activeCatalogTab === "materiais" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <th className="p-4">Cod SKUs</th>
                  <th className="p-4">Item Descrição</th>
                  <th className="p-4">Marca</th>
                  <th className="p-4 text-center">Unidade</th>
                  <th className="p-4 text-center">Quantidade Estoque</th>
                  <th className="p-4 text-right">Compra</th>
                  <th className="p-4 text-right">Venda Direta</th>
                  <th className="p-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {materials.filter(m => m.nome.toLowerCase().includes(search.toLowerCase()) || m.marca.toLowerCase().includes(search.toLowerCase())).map(m => {
                  const isLowStock = m.quantidade <= m.estoqueMinimo;
                  return (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="p-4 font-mono font-bold text-gray-500">{m.codigo}</td>
                      <td className="p-4">
                        <p className="font-bold text-gray-900">{m.nome}</p>
                        {isLowStock ? (
                          <span className="text-[9px] bg-red-100 text-brand-red font-medium px-1.5 py-0.2 rounded inline-block animate-pulse">
                            ⚠️ Reabastecer: estoque menor que o mínimo ({m.estoqueMinimo})
                          </span>
                        ) : (
                          <span className="text-[9px] bg-green-50 text-green-700 px-1.5 py-0.2 rounded inline-block">
                            Estoque saudável
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-gray-500 italic">{m.marca}</td>
                      <td className="p-4 text-center text-gray-600 font-semibold">{m.unidade}</td>
                      <td className="p-4 text-center">
                        <span className={`font-bold py-1 px-2.5 rounded-full ${isLowStock ? "bg-red-50 text-brand-red" : "bg-gray-100 text-gray-800"}`}>
                          {m.quantidade}
                        </span>
                      </td>
                      <td className="p-4 text-right text-gray-400">{formatCurrency(m.valorCompra)}</td>
                      <td className="p-4 text-right font-extrabold text-brand-orange">{formatCurrency(m.valorVenda)}</td>
                      <td className="p-4 text-right space-x-1">
                        <button
                          onClick={() => handleOpenEditForm(m)}
                          className="p-1 text-brand-blue hover:bg-blue-50 rounded"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(m.id)}
                          className="p-1 text-brand-red hover:bg-red-50 rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: PRIVATE TEAM */}
        {activeCatalogTab === "tecnicos" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-50 border-b text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <th className="p-4">Técnico Operador</th>
                  <th className="p-4">Cargo ocupado Eng/Tec</th>
                  <th className="p-4">Especialidade operacional</th>
                  <th className="p-4">WhatsApp Direto</th>
                  <th className="p-4">Registro / CFT / CREA</th>
                  <th className="p-4 text-center">Alocação</th>
                  <th className="p-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {technicians.filter(t => t.nome.toLowerCase().includes(search.toLowerCase())).map(t => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="p-4 font-bold text-gray-950 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-150 flex items-center justify-center font-bold text-brand-blue text-[11px] border">
                        {t.nome.split(" ").map(n => n[0]).join("")}
                      </div>
                      {t.nome}
                    </td>
                    <td className="p-4 text-gray-600 font-medium">{t.cargo}</td>
                    <td className="p-4">
                      <span className="bg-orange-50 text-brand-orange border border-orange-100 rounded px-2 py-0.5 font-semibold text-[10px]">
                        {t.especialidade}
                      </span>
                    </td>
                    <td className="p-4 text-gray-500 font-mono">{t.whatsapp}</td>
                    <td className="p-4 text-gray-500 italic font-medium">{t.credencial}</td>
                    <td className="p-4 text-center">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        t.status === "Em campo" ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEditForm(t)}
                        className="p-1 text-brand-blue hover:bg-blue-50 rounded"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(t.id)}
                        className="p-1 text-brand-red hover:bg-red-50 rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DRAWER FOR CLIENT HISTORICAL SERVICES & PROPOSALS */}
      {activeHistoryClient && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-white shadow-2xl p-6 overflow-y-auto flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center pb-4 border-b">
              <div>
                <h3 className="font-bold text-gray-950 text-lg uppercase">Histórico Integral do Cliente</h3>
                <p className="text-xs text-brand-blue mt-0.5">{activeHistoryClient.nome}</p>
              </div>
              <button
                onClick={() => setActiveHistoryClient(null)}
                className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* General diagnostics list */}
            <div className="mt-6 space-y-6">
              {/* OS Log */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#FF6B00] border-l-2 border-brand-orange pl-2 mb-3">
                  Ordens de Serviço Prestadas ({getClientHistory(activeHistoryClient.id).os.length})
                </h4>
                {getClientHistory(activeHistoryClient.id).os.length === 0 ? (
                  <p className="text-xs italic text-gray-400 py-2">Nenhuma Ordem de Serviço cadastrada para este cliente.</p>
                ) : (
                  <div className="space-y-2">
                    {getClientHistory(activeHistoryClient.id).os.map(os => (
                      <div key={os.id} className="bg-gray-50 border rounded-xl p-3 text-xs flex justify-between items-start">
                        <div>
                          <span className="font-mono font-bold text-gray-900">{os.numero}</span>
                          <p className="text-gray-500 font-medium">{os.tipoServico}</p>
                          <p className="text-[10px] text-gray-400 mt-1">Realizado em: {os.dataExecucao || "Aguardando"}</p>
                        </div>
                        <span className="text-[10px] font-bold uppercase text-brand-orange">{os.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Estimates Log */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest text-brand-blue border-l-2 border-brand-blue pl-2 mb-3">
                  Propostas e Orçamentos Comerciados ({getClientHistory(activeHistoryClient.id).estimates.length})
                </h4>
                {getClientHistory(activeHistoryClient.id).estimates.length === 0 ? (
                  <p className="text-xs italic text-gray-400 py-2">Nenhuma proposta comercial encaminhada.</p>
                ) : (
                  <div className="space-y-2">
                    {getClientHistory(activeHistoryClient.id).estimates.map(est => (
                      <div key={est.id} className="bg-gray-50 border rounded-xl p-3 text-xs flex justify-between items-center">
                        <div>
                          <span className="font-mono font-bold text-gray-900">{est.numero}</span>
                          <p className="text-[10px] text-gray-400">Criado em: {est.dataCriacao}</p>
                          <p className="font-black text-brand-blue mt-0.5">{formatCurrency(est.valorTotal)}</p>
                        </div>
                        <span className="text-[10px] font-bold bg-white text-gray-700 px-2.5 py-1 rounded-full border">{est.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t mt-6">
            <button
              onClick={() => setActiveHistoryClient(null)}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold uppercase tracking-wider rounded-xl transition"
            >
              Fechar Histórico
            </button>
          </div>
        </div>
      )}

      {/* POPUP / OVERLAY FOR GENERAL CREATING WORKFLOWS */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
          <form onSubmit={handleSaveForm} className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl my-8">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-bold text-gray-950 text-sm uppercase">
                {editingItem ? "Editar Cadastro" : "Criar Novo Cadastro"}
              </h3>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="p-1 hover:bg-gray-150 rounded"
              >
                <X size={18} />
              </button>
            </div>

            {/* FORM CONDITIONAL FOR CLIENTS */}
            {activeCatalogTab === "clientes" && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Tipo de Personalidade</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCliTipo("PF")}
                      className={`flex-1 py-1 px-3 border rounded-xl font-bold uppercase text-[10px] ${cliTipo === "PF" ? "bg-brand-blue text-white" : "bg-white text-gray-600"}`}
                    >
                      Pessoa Física (PF)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCliTipo("PJ")}
                      className={`flex-1 py-1 px-3 border rounded-xl font-bold uppercase text-[10px] ${cliTipo === "PJ" ? "bg-brand-blue text-white" : "bg-white text-gray-600"}`}
                    >
                      Pessoa Jurídica (PJ)
                    </button>
                  </div>
                </div>

                {cliTipo === "PF" ? (
                  <>
                    <div>
                      <label className="block mb-1 font-semibold text-gray-700">Nome do Cliente *</label>
                      <input type="text" required value={cliNome} onChange={e => setCliNome(e.target.value)} placeholder="Nome completo" className="w-full border rounded-xl px-3 py-2" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block mb-1 font-semibold text-gray-700">CPF</label>
                        <input type="text" value={cliCpf} onChange={e => setCliCpf(e.target.value)} placeholder="000.000.000-00" className="w-full border rounded-xl px-3 py-2" />
                      </div>
                      <div>
                        <label className="block mb-1 font-semibold text-gray-700">RG</label>
                        <input type="text" value={cliRg} onChange={e => setCliRg(e.target.value)} placeholder="00.000.000-0" className="w-full border rounded-xl px-3 py-2" />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block mb-1 font-semibold text-gray-700">Razão Social *</label>
                        <input type="text" required value={cliRazao} onChange={e => setCliRazao(e.target.value)} placeholder="Empresa e Cia Ltda" className="w-full border rounded-xl px-3 py-2" />
                      </div>
                      <div>
                        <label className="block mb-1 font-semibold text-gray-700">Nome Fantasia</label>
                        <input type="text" value={cliFantasia} onChange={e => setCliFantasia(e.target.value)} placeholder="Nome fantasia" className="w-full border rounded-xl px-3 py-2" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block mb-1 font-semibold text-gray-700">CNPJ</label>
                        <input type="text" value={cliCnpj} onChange={e => setCliCnpj(e.target.value)} placeholder="00.000.000/0001-00" className="w-full border rounded-xl px-3 py-2" />
                      </div>
                      <div>
                        <label className="block mb-1 font-semibold text-gray-700">Responsável Tecnico / Contato</label>
                        <input type="text" value={cliResponsavel} onChange={e => setCliResponsavel(e.target.value)} placeholder="Nome de contato na empresa" className="w-full border rounded-xl px-3 py-2" />
                      </div>
                    </div>
                  </>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Telefone</label>
                    <input type="text" value={cliTelefone} onChange={e => setCliTelefone(e.target.value)} placeholder="(11) 3322-1100" className="w-full border rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">WhatsApp</label>
                    <input type="text" value={cliWhatsApp} onChange={e => setCliWhatsApp(e.target.value)} placeholder="(11) 98888-7777" className="w-full border rounded-xl px-3 py-2" />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 font-semibold text-gray-700">Endereço Principal</label>
                  <input type="text" value={cliEndereco} onChange={e => setCliEndereco(e.target.value)} placeholder="Rua, Número, Complemento, Bairro - Cidade / SP" className="w-full border rounded-xl px-3 py-2" />
                </div>
              </div>
            )}

            {/* FORM CONDITIONAL FOR CATALOG SERVICES */}
            {activeCatalogTab === "servicos" && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Código de SKU</label>
                    <input type="text" value={srvCodigo} onChange={e => setSrvCodigo(e.target.value)} className="w-full border rounded-xl px-3 py-2 bg-gray-50" />
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Especialidade / Segmento</label>
                    <select value={srvCategoria} onChange={e => setSrvCategoria(e.target.value)} className="w-full border rounded-xl px-3 py-2">
                      <option value="Elétrica">Elétrica</option>
                      <option value="Climatização">Climatização</option>
                      <option value="Automação">Automação</option>
                      <option value="Segurança Eletrônica">Segurança Eletrônica</option>
                      <option value="Energia Solar">Energia Solar</option>
                      <option value="Hidraulica">Hidráulica</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block mb-1 font-semibold text-gray-700">Nome do Serviço *</label>
                  <input type="text" required value={srvNome} onChange={e => setSrvNome(e.target.value)} placeholder="Nome descritivo" className="w-full border rounded-xl px-3 py-2" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Custo Base Praticado (R$)</label>
                    <input type="number" value={srvPreco} onChange={e => setSrvPreco(parseFloat(e.target.value) || 0)} className="w-full border rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Tempo de Execução Médio</label>
                    <input type="text" value={srvTempo} onChange={e => setSrvTempo(e.target.value)} placeholder="Ex: 4 horas, 1 dia" className="w-full border rounded-xl px-3 py-2" />
                  </div>
                </div>

                <div>
                  <label className="block mb-1 font-semibold text-gray-700">Ementa de Atividade / Descrição Técnica</label>
                  <textarea value={srvDescricao} onChange={e => setSrvDescricao(e.target.value)} rows={3} placeholder="Descreva os itens inclusos no padrão de qualidade" className="w-full border rounded-xl px-3 py-2" />
                </div>
              </div>
            )}

            {/* FORM CONDITIONAL FOR CATALOG MATERIALS */}
            {activeCatalogTab === "materiais" && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Código SKU</label>
                    <input type="text" value={matCodigo} onChange={e => setMatCodigo(e.target.value)} className="w-full border rounded-xl px-3 py-2 bg-gray-50" />
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Marca / Fabricante</label>
                    <input type="text" value={matMarca} onChange={e => setMatMarca(e.target.value)} placeholder="Ex: Siemens" className="w-full border rounded-xl px-3 py-2" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block mb-1 font-semibold text-gray-700">Nome do Material/Equipamento *</label>
                    <input type="text" required value={matNome} onChange={e => setMatNome(e.target.value)} placeholder="Ex: Fio Cobre 2.5mm" className="w-full border rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Unidade</label>
                    <select value={matUnidade} onChange={e => setMatUnidade(e.target.value)} className="w-full border rounded-xl px-3 py-2">
                      <option value="un">un (Unidade)</option>
                      <option value="m">m (Metro)</option>
                      <option value="par">par</option>
                      <option value="cx">cx (Caixa)</option>
                      <option value="rolo">rolo (100m)</option>
                      <option value="pct">pct (Pacote)</option>
                      <option value="barra">barra (6m)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Quantidade Atual</label>
                    <input type="number" value={matQtd} onChange={e => setMatQtd(parseInt(e.target.value) || 0)} className="w-full border rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Estoque Mínimo de Alerta</label>
                    <input type="number" value={matMin} onChange={e => setMatMin(parseInt(e.target.value) || 0)} className="w-full border rounded-xl px-3 py-2" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Preço de Compra Fornecedor (R$)</label>
                    <input type="number" value={matCompra} onChange={e => setMatCompra(parseFloat(e.target.value) || 0)} className="w-full border rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Preço de Venda Final (R$)</label>
                    <input type="number" value={matVenda} onChange={e => setMatVenda(parseFloat(e.target.value) || 0)} className="w-full border rounded-xl px-3 py-2 text-brand-orange font-bold" />
                  </div>
                </div>
              </div>
            )}

            {/* FORM CONDITIONAL FOR STATIC TEAM TECH LIST */}
            {activeCatalogTab === "tecnicos" && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">Nome do Técnico *</label>
                  <input type="text" required value={techNome} onChange={e => setTechNome(e.target.value)} placeholder="Ex: André Silva" className="w-full border rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">Cargo / Função técnica</label>
                  <input type="text" value={techCargo} onChange={e => setTechCargo(e.target.value)} placeholder="Ex: Instalador Sênior" className="w-full border rounded-xl px-3 py-2" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Especialidade operacional</label>
                    <input type="text" value={techEspecialidade} onChange={e => setTechEspecialidade(e.target.value)} placeholder="Ex: Solar Fotovoltaica" className="w-full border rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold text-gray-700">Conselho/CFT/CREA/RG</label>
                    <input type="text" value={techCredencial} onChange={e => setTechCredencial(e.target.value)} placeholder="Ex: CFT: 124578" className="w-full border rounded-xl px-3 py-2" />
                  </div>
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">WhatsApp Móvel</label>
                  <input type="text" value={techWhatsApp} onChange={e => setTechWhatsApp(e.target.value)} placeholder="(11) 90000-0000" className="w-full border rounded-xl px-3 py-2" />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4 border-t">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 font-semibold rounded-lg text-xs"
              >
                Voltar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-brand-orange text-white hover:bg-orange-600 font-semibold rounded-lg text-xs shadow-sm"
              >
                Confirmar Salvamento
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
