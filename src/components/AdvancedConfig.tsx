import React, { useState } from "react";
import { 
  Settings, Users, Layers, Scale, CloudLightning,
  CheckCircle, Plus, Trash2, Shield, UserCheck, RefreshCw, X, LogIn,
  Download, Upload, FileCheck
} from "lucide-react";
import { UserRole, CustomCategory, MeasurementUnit, SyncLog } from "../types";

interface AdvancedConfigProps {
  currentRole: UserRole;
  categories: CustomCategory[];
  units: MeasurementUnit[];
  syncLogs: SyncLog[];
  onRoleChange: (role: UserRole) => void;
  onAddCategory: (cat: CustomCategory) => void;
  onDeleteCategory: (id: string) => void;
  onAddUnit: (unit: MeasurementUnit) => void;
  onDeleteUnit: (id: string) => void;
  onTriggerSync: () => void;
  onRestoreBackup: (backup: any) => void;
  clients: any[];
  services: any[];
  materials: any[];
  estimates: any[];
  osList: any[];
  receipts: any[];
  receivables: any[];
  payables: any[];
  sales: any[];
  companySettings: any;
  technicians: any[];
}

export default function AdvancedConfig({
  currentRole,
  categories,
  units,
  syncLogs,
  onRoleChange,
  onAddCategory,
  onDeleteCategory,
  onAddUnit,
  onDeleteUnit,
  onTriggerSync,
  onRestoreBackup,
  clients,
  services,
  materials,
  estimates,
  osList,
  receipts,
  receivables,
  payables,
  sales,
  companySettings,
  technicians
}: AdvancedConfigProps) {
  const [activeSubTab, setActiveSubTab] = useState<"roles" | "categories" | "units" | "sync">("roles");
  
  // Input fields
  const [newCat, setNewCat] = useState("");
  const [newUnitSigla, setNewUnitSigla] = useState("");
  const [newUnitNome, setNewUnitNome] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);

  // Administrative Backup & Safety safeguards
  const handleDownloadBackup = () => {
    const backupObj = {
      clients,
      services,
      materials,
      estimates,
      osList,
      receipts,
      receivables,
      payables,
      sales,
      companySettings,
      technicians,
      categories,
      units
    };
    
    const fileData = JSON.stringify(backupObj, null, 2);
    const blob = new Blob([fileData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `gestaofacil_backup_${new Date().toISOString().split("T")[0]}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        onRestoreBackup(parsed);
      } catch (err) {
        alert("Falha ao ler dados JSON: arquivo corrompido ou formato incompatível.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat) return;
    onAddCategory({ id: `cat_${Date.now()}`, nome: newCat });
    setNewCat("");
  };

  const handleAddUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnitSigla || !newUnitNome) return;
    onAddUnit({ id: `unit_${Date.now()}`, sigla: newUnitSigla, nome: newUnitNome });
    setNewUnitSigla("");
    setNewUnitNome("");
  };

  const triggerCloudSyncSimulation = () => {
    setIsSyncing(true);
    onTriggerSync();
    setTimeout(() => {
      setIsSyncing(false);
      alert("Sincronização executada com sucesso! Todos os registros locais foram consolidados e indexados na nuvem do Gestão Fácil.");
    }, 1500);
  };

  return (
    <div id="advanced-configs-module" className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-950 flex items-center gap-2">
          <Settings className="text-brand-blue" />
          Painel de Configurações Técnicas
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Gerenciamento avançado de permissões, unidades metrológicas, categorias personalizáveis e logs de sincronização offline
        </p>
      </div>

      {/* Sub tabs navigation */}
      <div className="flex border-b border-gray-100 flex-wrap gap-2 pb-2">
        <button
          onClick={() => setActiveSubTab("roles")}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
            activeSubTab === "roles" ? "border-brand-blue text-brand-blue" : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          🔑 Níveis de Acesso (User Roles)
        </button>
        <button
          onClick={() => setActiveSubTab("categories")}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
            activeSubTab === "categories" ? "border-brand-blue text-brand-blue" : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          🏷 Categorias de Atendimento
        </button>
        <button
          onClick={() => setActiveSubTab("units")}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
            activeSubTab === "units" ? "border-brand-blue text-brand-blue" : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          📏 Unidades de Medidas
        </button>
        <button
          onClick={() => setActiveSubTab("sync")}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
            activeSubTab === "sync" ? "border-brand-blue text-brand-blue" : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          🔄 Sincronizador de dados
        </button>
      </div>

      {/* Dynamic SubTabs Layout details */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* SUBTAB 1: USER ROLES GATE SIMULATOR (Cols: 12) */}
        {activeSubTab === "roles" && (
          <div className="md:col-span-12 bg-white rounded-3xl border p-6 shadow-sm space-y-6">
            <div className="space-y-1">
              <h3 className="font-bold text-gray-900 text-sm uppercase flex items-center gap-1.5">
                <Shield className="text-brand-blue" />
                Simulação Multi-usuários e Níveis de Acesso
              </h3>
              <p className="text-xs text-gray-500">Mude o papel simulado atual para visualizar as restrições operacionais ativas nas abas do aplicativo</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Administrator Role card */}
              <div 
                onClick={() => onRoleChange("Administrador")}
                className={`border p-5 rounded-2xl cursor-pointer hover:shadow-md transition text-xs space-y-3 relative overflow-hidden ${
                  currentRole === "Administrador" ? "border-brand-blue bg-blue-50/20 shadow-sm" : "border-gray-200"
                }`}
              >
                {currentRole === "Administrador" && (
                  <span className="absolute top-2 right-2 bg-brand-blue text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <UserCheck size={10} /> Ativo
                  </span>
                )}
                <div className="space-y-1">
                  <h4 className="font-bold text-gray-900 text-sm">Administrador</h4>
                  <p className="text-[10px] text-gray-400">Acesso Total irrestrito</p>
                </div>
                <ul className="text-gray-500 list-disc pl-4 space-y-1">
                  <li>Criação, edição e exclusão de tudo</li>
                  <li>Parâmetros da empresa e preços de estoque</li>
                  <li>Lançamentos de contas (pagar e receber)</li>
                  <li>Módulos de relatórios, lucros e faturamento</li>
                </ul>
              </div>

              {/* Técnico card */}
              <div 
                onClick={() => onRoleChange("Técnico")}
                className={`border p-5 rounded-2xl cursor-pointer hover:shadow-md transition text-xs space-y-3 relative overflow-hidden ${
                  currentRole === "Técnico" ? "border-brand-orange bg-orange-50/10 shadow-sm" : "border-gray-200"
                }`}
              >
                {currentRole === "Técnico" && (
                  <span className="absolute top-2 right-2 bg-brand-orange text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <UserCheck size={10} /> Ativo
                  </span>
                )}
                <div className="space-y-1">
                  <h4 className="font-bold text-gray-900 text-sm">Técnico Operador</h4>
                  <p className="text-[10px] text-gray-400">Restrito a Campo e Clientes</p>
                </div>
                <ul className="text-gray-500 list-disc pl-4 space-y-1">
                  <li>Criação e edição de Ordens de Serviço (OS)</li>
                  <li>Fotos Antes e Depois e Assinaturas digitais de campo</li>
                  <li>Consulta de catálogo de materiais (Visualização)</li>
                  <li><strong className="text-brand-red">⚠️ Bloqueado:</strong> Caixa comercial, contas, fechamento anual</li>
                </ul>
              </div>

              {/* Financeiro Card */}
              <div 
                onClick={() => onRoleChange("Financeiro")}
                className={`border p-5 rounded-2xl cursor-pointer hover:shadow-md transition text-xs space-y-3 relative overflow-hidden ${
                  currentRole === "Financeiro" ? "border-green-600 bg-green-50/20 shadow-sm" : "border-gray-200"
                }`}
              >
                {currentRole === "Financeiro" && (
                  <span className="absolute top-2 right-2 bg-green-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <UserCheck size={10} /> Ativo
                  </span>
                )}
                <div className="space-y-1">
                  <h4 className="font-bold text-gray-900 text-sm">Financeiro</h4>
                  <p className="text-[10px] text-gray-400">Restrito a Caixa e Custos</p>
                </div>
                <ul className="text-gray-500 list-disc pl-4 space-y-1">
                  <li>Acesso total a Caixa, Vendas e Fluxo Financeiro</li>
                  <li>Lançamento de contas a pagar, faturas e impostos</li>
                  <li>Emissão de Recibos de quitação comerciais</li>
                  <li><strong className="text-brand-red">⚠️ Bloqueado:</strong> Edição de templates de OS e equipe de campo</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 2: ATTENDANCE CATEGORIES (Cols: 6) */}
        {activeSubTab === "categories" && (
          <>
            <div className="md:col-span-6 bg-white rounded-3xl border p-5 shadow-sm space-y-4 text-xs">
              <h3 className="font-bold text-gray-900 text-sm uppercase flex items-center gap-1">
                <Layers size={16} className="text-brand-blue" />
                Cadastrar Categoria Técnica Especializada
              </h3>
              <form onSubmit={handleAddCategory} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={newCat}
                  onChange={e => setNewCat(e.target.value)}
                  placeholder="Ex: Refrigeração Comercial, Automação Predial"
                  className="flex-1 border rounded-xl px-3 py-2"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-blue text-white hover:bg-blue-700 font-bold rounded-xl text-xs uppercase"
                >
                  Incluir
                </button>
              </form>
            </div>

            <div className="md:col-span-6 bg-white rounded-3xl border p-5 shadow-sm space-y-4 text-xs">
              <h3 className="font-bold text-gray-900 text-sm uppercase">Categorias Homologadas no Sistema</h3>
              <div className="space-y-1 max-h-56 overflow-y-auto">
                {categories.map(cat => (
                  <div key={cat.id} className="flex items-center justify-between p-2.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs font-semibold text-gray-800">
                    <span>{cat.nome}</span>
                    <button
                      onClick={() => onDeleteCategory(cat.id)}
                      className="text-brand-red hover:bg-red-100 rounded p-1"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* SUBTAB 3: UNITS REGISTRATOR (Cols: 6 + 6) */}
        {activeSubTab === "units" && (
          <>
            <div className="md:col-span-5 bg-white rounded-3xl border p-5 shadow-sm space-y-4 text-xs">
              <h3 className="font-bold text-gray-900 text-sm uppercase flex items-center gap-1.5">
                <Scale size={16} className="text-brand-blue" />
                Criar Unidade de Medida Customizada
              </h3>
              <form onSubmit={handleAddUnit} className="space-y-3">
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">Sigla Curta</label>
                  <input
                    type="text"
                    required
                    value={newUnitSigla}
                    onChange={e => setNewUnitSigla(e.target.value)}
                    placeholder="Ex: barra, kg, m, un"
                    className="w-full border rounded-xl px-3 py-2 font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-gray-700">Nome da Unidade por extenso</label>
                  <input
                    type="text"
                    required
                    value={newUnitNome}
                    onChange={e => setNewUnitNome(e.target.value)}
                    placeholder="Ex: Barra de Alumínio 6 metros"
                    className="w-full border rounded-xl px-3 py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 bg-brand-blue font-bold tracking-wider text-white text-xs uppercase hover:bg-blue-700 rounded-xl"
                >
                  Gravar Unidade Metrológica
                </button>
              </form>
            </div>

            <div className="md:col-span-7 bg-white rounded-3xl border p-5 shadow-sm space-y-4 text-xs">
              <h3 className="font-bold text-gray-900 text-sm uppercase">Unidades Cadastradas em Estoque</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto">
                {units.map(u => (
                  <div key={u.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg text-xs">
                    <div className="space-y-0.5">
                      <span className="font-mono font-bold bg-gray-250 text-brand-blue px-1.5 py-0.5 rounded text-[10px] uppercase">{u.sigla}</span>
                      <p className="font-medium text-gray-600 truncate max-w-[120px]">{u.nome}</p>
                    </div>
                    <button
                      onClick={() => onDeleteUnit(u.id)}
                      className="text-brand-red p-1 hover:bg-red-100 rounded"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* SUBTAB 4: OFFLINE SYNC CONTROLS */}
        {activeSubTab === "sync" && (
          <div className="md:col-span-12 space-y-6">
            <div className="bg-white border rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1.5 text-center sm:text-left text-xs">
                <span className="bg-green-100 border border-green-200 text-green-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase inline-block">
                  Ambiente Híbrido Ativo
                </span>
                <h3 className="text-gray-900 font-bold text-sm uppercase flex items-center gap-1.5 justify-center sm:justify-start">
                  <CloudLightning className="text-brand-blue animate-pulse" />
                  Sincronização Offline Inteligente
                </h3>
                <p className="text-gray-500 font-medium">Balanços e registros são salvos localmente e replicados na nuvem do Gestão Fácil assim que houver internet.</p>
              </div>

              <button
                type="button"
                disabled={isSyncing}
                onClick={triggerCloudSyncSimulation}
                className="px-5 py-3 bg-brand-blue hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl shadow-sm transition flex items-center gap-2"
              >
                <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} />
                {isSyncing ? "Consolidando..." : "Sincronizar Manualmente"}
              </button>
            </div>

            {/* 📥 PORTAL DE BACKUP E PROTEÇÃO REGULAMENTAR - SÓ ADM */}
            <div className="bg-white border select-none rounded-[28px] p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-4 gap-4">
                <div>
                  <h4 className="font-extrabold text-gray-900 text-sm flex items-center gap-1.5 uppercase tracking-wider">
                    <Shield className="text-brand-red animate-pulse" size={16} />
                    Portal de Salvaguarda e Backups
                  </h4>
                  <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">
                    Exporte todos os cadastros comerciais, financeiros e notas para conformidade do banco de dados principal de forma permanente e legível.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="px-4 py-2 hover:bg-slate-50 border border-gray-200 font-bold text-[10px] uppercase tracking-wider rounded-xl transition flex items-center gap-1.5 shadow-xs whitespace-nowrap align-middle cursor-pointer"
                >
                  <Download size={12} />
                  Baixar Backup Completo
                </button>
              </div>

              {currentRole === "Administrador" ? (
                <div className="bg-amber-50/40 border border-amber-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-0.5 max-w-md">
                    <span className="text-[9px] font-black text-amber-700 bg-amber-100/50 uppercase px-2 py-0.5 rounded leading-none">Administração Homologada</span>
                    <p className="font-bold text-gray-800 text-xs mt-1">Carregar / Importar Backup Integrado</p>
                    <p className="text-[10px] text-gray-500 leading-relaxed">
                      Selecione um arquivo de backup homologado (.json) para restaurar todos os cadastros fiscais ativos do empreendimento de forma permanente.
                    </p>
                  </div>
                  <div>
                    <label className="px-4 py-2.5 bg-brand-red hover:bg-red-700 text-white font-black text-[10px] uppercase tracking-widest rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer text-center justify-center whitespace-nowrap">
                      <Upload size={12} />
                      Carregar Arquivo .json
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleFileImport}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center">
                  <p className="text-[11px] font-bold text-gray-400">
                    🔒 Apenas administradores do sistema possuem delegação fiscal para restaurar backups e substituir registros ativos na base de dados.
                  </p>
                </div>
              )}
            </div>

            {/* Offline sync logs list */}
            <div className="bg-white border rounded-3xl p-5 shadow-sm space-y-3 text-xs">
              <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider border-b pb-1.5">Mapeamento de Logs de Sincronização</h4>
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {syncLogs.map(log => (
                  <div key={log.id} className="flex justify-between items-center bg-gray-50 p-2.5 rounded-xl border">
                    <div>
                      <p className="text-[10px] text-gray-400 font-mono">{log.timestamp}</p>
                      <p className="font-bold text-gray-800 text-[11px] mt-0.5">{log.descricao}</p>
                    </div>
                    <span className="bg-green-50 border border-green-200 text-green-700 font-bold text-[9px] uppercase px-2 py-0.5 rounded flex items-center gap-1">
                      <CheckCircle size={10} /> {log.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
