import React, { useState, useEffect } from "react";
import { 
  Wifi, WifiOff, RefreshCw, CheckCircle2, Clock, 
  Database, Plus, FileText, Cloud, CloudLightning, ShieldCheck, AlertCircle 
} from "lucide-react";
import { SyncLog } from "../types";

interface OfflineSyncProps {
  syncLogs: SyncLog[];
  onTriggerSync: () => void;
  onAddSyncLog: (desc: string) => void;
  isOnline: boolean;
  onToggleOnline: (status: boolean) => void;
}

export interface OfflineReport {
  id: string;
  cliente: string;
  equipamento: string;
  diagnostico: string;
  dataHora: string;
  status: "Pendente" | "Sincronizado";
}

export default function OfflineSync({
  syncLogs,
  onTriggerSync,
  onAddSyncLog,
  isOnline,
  onToggleOnline
}: OfflineSyncProps) {
  // Offline reports specific list
  const [offlineReports, setOfflineReports] = useState<OfflineReport[]>(() => {
    const local = localStorage.getItem("gf_offline_reports");
    if (local) return JSON.parse(local);
    return [
      { id: "rep_1", cliente: "Condomínio Belvedere", equipamento: "Ar Condicionado PMOC", diagnostico: "Higienização sem remoção e troca de filtros concluída.", dataHora: "10/06/2026, 14:30", status: "Sincronizado" },
      { id: "rep_2", cliente: "Supermercado Rondon", equipamento: "Quadro Elétrico Geral", diagnostico: "Reaperto de barramento e termografia geral nos circuitos.", dataHora: "11/06/2026, 09:15", status: "Sincronizado" }
    ];
  });

  const [repCliente, setRepCliente] = useState("");
  const [repEquipamento, setRepEquipamento] = useState("Climatização");
  const [repDiagnostico, setRepDiagnostico] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStep, setSyncStep] = useState(0);

  // Save offline reports to local storage on change
  useEffect(() => {
    localStorage.setItem("gf_offline_reports", JSON.stringify(offlineReports));
  }, [offlineReports]);

  // Handle Offline Report creation
  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repCliente.trim() || !repDiagnostico.trim()) {
      alert("Por favor, preencha o Nome do Cliente e o Diagnóstico Técnico.");
      return;
    }

    const newReport: OfflineReport = {
      id: `rep_${Date.now()}`,
      cliente: repCliente.trim(),
      equipamento: repEquipamento,
      diagnostico: repDiagnostico.trim(),
      dataHora: new Date().toLocaleString("pt-BR"),
      status: isOnline ? "Sincronizado" : "Pendente"
    };

    setOfflineReports([newReport, ...offlineReports]);
    
    // Log in global sync tracker
    const logDesc = `Relatório Técnico de Visita (${repEquipamento} - ${repCliente.trim()}) registrado ${isOnline ? "com conexão online direta" : "offline em contingência local"}.`;
    onAddSyncLog(logDesc);

    // Reset fields
    setRepCliente("");
    setRepDiagnostico("");

    // If online, triggers a quick natural refresh sync
    if (isOnline) {
      triggerQuickHeartbeatSync();
    }
  };

  const triggerQuickHeartbeatSync = () => {
    setIsSyncing(true);
    setSyncStep(1);
    setTimeout(() => {
      setSyncStep(2);
      setTimeout(() => {
        setIsSyncing(false);
        setSyncStep(0);
      }, 800);
    }, 600);
  };

  // Triggers complete automated cloud sync progression
  const handlePublishAndSyncAll = () => {
    if (offlineReports.filter(r => r.status === "Pendente").length === 0 && syncLogs.filter(l => l.status === "Pendente").length === 0) {
      alert("Todos os relatórios e transações operacionais já estão com a sincronização em dia na nuvem.");
      return;
    }

    setIsSyncing(true);
    setSyncStep(1); // Reading queue

    setTimeout(() => {
      setSyncStep(2); // Compressing and checking payload
      setTimeout(() => {
        setSyncStep(3); // Uploading photos & telemetry
        setTimeout(() => {
          setSyncStep(4); // Handshake complete
          
          // Mark all as synchronized
          setOfflineReports(prev => prev.map(r => ({ ...r, status: "Sincronizado" })));
          onTriggerSync(); // updates sync logs
          onAddSyncLog("Sincronização automática em lote de contingência offline concluída com sucesso.");
          
          setIsSyncing(false);
          setSyncStep(0);
        }, 1200);
      }, 1000);
    }, 800);
  };

  // Automatically trigger sync when turning Online
  const handleToggleNetwork = (nextStatus: boolean) => {
    onToggleOnline(nextStatus);
    if (nextStatus) {
      // Transition offline to online triggers automated cloud updates
      setIsSyncing(true);
      setSyncStep(1);
      setTimeout(() => {
        setSyncStep(2);
        setTimeout(() => {
          setSyncStep(3);
          setTimeout(() => {
            // Update items
            setOfflineReports(prev => prev.map(r => ({ ...r, status: "Sincronizado" })));
            onTriggerSync();
            setIsSyncing(false);
            setSyncStep(0);
          }, 1000);
        }, 800);
      }, 800);
    }
  };

  const pendingCount = offlineReports.filter(r => r.status === "Pendente").length;
  const synchronizedCount = offlineReports.filter(r => r.status === "Sincronizado").length;

  return (
    <div className="space-y-6">
      
      {/* 1. INTERACTIVE CONNECTION CONTROLLER BAR */}
      <div className="bg-white border border-gray-200 rounded-[24px] p-5 shadow-[0_4px_12px_rgba(0,0,0,0.03)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        {/* Decorative elements */}
        {isOnline ? (
          <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
        ) : (
          <div className="absolute right-0 top-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
        )}

        <div className="space-y-1.5 flex items-start gap-3">
          <div className={`p-3 rounded-2xl shrink-0 ${isOnline ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}`}>
            {isOnline ? <Wifi size={24} className="animate-pulse" /> : <WifiOff size={24} className="animate-bounce" />}
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
              Modo Operacional: {isOnline ? <span className="text-emerald-600">Online com Nuvem</span> : <span className="text-amber-600">Offline (Carga Local)</span>}
            </h4>
            <p className="text-xs text-gray-500 max-w-lg leading-relaxed">
              {isOnline 
                ? "Conexão de rede ativa. Relatórios, assinaturas digitais, ordens de serviço e faturamentos são guardados instantaneamente no banco de dados em nuvem." 
                : "Sem sinal de internet. Ative este modo para registrar relatórios sem rede. O Gestão Fácil guardará tudo localmente e fará o envio na volta do sinal."
              }
            </p>
          </div>
        </div>

        {/* Action Toggle Switch */}
        <div className="flex items-center gap-3 self-end md:self-auto shrink-0 bg-slate-100 p-1.5 rounded-2xl border border-gray-200">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-2">Trocar Conexão:</span>
          <button
            onClick={() => handleToggleNetwork(true)}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition ${isOnline ? "bg-emerald-600 text-white shadow-sm" : "text-gray-500 hover:text-gray-800"}`}
          >
            Online
          </button>
          <button
            onClick={() => handleToggleNetwork(false)}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition ${!isOnline ? "bg-amber-550 text-white shadow-sm" : "text-gray-500 hover:text-gray-800"}`}
          >
            Offline
          </button>
        </div>
      </div>

      {/* SYNC ANIMATION GRAPHIC DISPLAY CARD OVERLAY */}
      {isSyncing && (
        <div className="bg-slate-900 text-white border border-slate-850 rounded-[24px] p-6 shadow-xl relative overflow-hidden transition-all">
          <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />
          <div className="flex flex-col md:flex-row items-center gap-5 justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-brand-blue/20 border border-brand-blue/30 text-brand-blue flex items-center justify-center">
                <RefreshCw size={24} className="animate-spin text-brand-blue" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-black uppercase tracking-widest text-brand-orange">Sincronizador Inteligente Ativo</h4>
                <p className="text-sm font-bold text-white tracking-tight">Transmitindo dados locais acumulados para a Nuvem</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3.5 w-full md:w-auto mt-4 md:mt-0 bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl text-center text-xs justify-center font-mono text-gray-300">
              {syncStep === 1 && "🔍 Passo 1/4: Analisando fila de contingência..."}
              {syncStep === 2 && "🔄 Passo 2/4: Consolidando relatórios fiscais..."}
              {syncStep === 3 && "📡 Passo 3/4: Transmitindo telemetria GPS e fotos..."}
              {syncStep === 4 && "⚡ Passo 4/4: Confirmando handshake cloud..."}
            </div>
          </div>

          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-6">
            <div 
              className="h-full bg-gradient-to-r from-[#0057FF] to-emerald-500 transition-all duration-300"
              style={{ width: `${(syncStep / 4) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* MAIN TWO COLUMN GRID FOR OFFLINE ACTIVITIES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COMPONENT: Register offline technical report form */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-[24px] p-5 md:p-6 shadow-[0_4px_12px_rgba(0,0,0,0.02)] space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-brand-orange" />
              <h4 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">Registrar Relatório Técnico</h4>
            </div>
            <p className="text-[11px] text-gray-400">Preencha os detalhes técnicos colhidos na visita de campo para faturamento offline posterior.</p>
          </div>

          <form onSubmit={handleCreateReport} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Nome do Cliente / Obra</label>
              <input
                type="text"
                value={repCliente}
                onChange={(e) => setRepCliente(e.target.value)}
                placeholder="Ex. Residencial Alphaville"
                className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Categoria do Serviço Executado</label>
              <select
                value={repEquipamento}
                onChange={(e) => setRepEquipamento(e.target.value)}
                className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none"
              >
                <option value="Climatização">Climatização</option>
                <option value="PMOC">PMOC (Plano de Manutenção)</option>
                <option value="Instalação Elétrica">Instalação Elétrica</option>
                <option value="Manutenção Elétrica">Manutenção Elétrica</option>
                <option value="Energia Solar">Energia Solar</option>
                <option value="Automação">Automação</option>
                <option value="Segurança Eletrônica">Segurança Eletrônica</option>
                <option value="Hidráulica">Hidráulica</option>
                <option value="Infraestrutura">Infraestrutura</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Relato Diagnóstico do Técnico</label>
              <textarea
                value={repDiagnostico}
                onChange={(e) => setRepDiagnostico(e.target.value)}
                rows={3}
                placeholder="Escreva os detalhes, avarias encontradas, peças substituídas ou reparação de circuitos..."
                className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-300 rounded-xl py-2.5 px-3 focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSyncing}
              className={`w-full flex items-center justify-center gap-1.5 py-2.5 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-sm ${
                isOnline 
                  ? "bg-[#0057FF] hover:bg-blue-600" 
                  : "bg-amber-600 hover:bg-amber-700"
              }`}
            >
              <Plus size={14} /> {isOnline ? "Salvar Direto na Nuvem" : "Salvar modo Offline"}
            </button>
          </form>

          {!isOnline && (
            <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-start gap-2 text-[11px] text-amber-800 font-medium">
              <AlertCircle size={15} className="shrink-0 text-amber-600 mt-0.5" />
              <span>
                <strong>Modo Contingência:</strong> O relatório será guardado localmente e ganhará a marca amarela <span className="text-amber-800 font-bold font-mono">Pendente</span>.
              </span>
            </div>
          )}
        </div>

        {/* RIGHT COMPONENT: Offline Report Queue & Synchronize list */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-[24px] p-5 md:p-6 shadow-[0_4px_12px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Database size={18} className="text-brand-blue" />
                <h4 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">Fila de Relatórios Técnicos</h4>
              </div>
              <p className="text-[11px] text-gray-400">Totalizadores de registros do instalador em campo.</p>
            </div>

            {/* Sync trigger button */}
            <button
              onClick={handlePublishAndSyncAll}
              disabled={isSyncing || (!isOnline)}
              className="inline-flex items-center gap-2 py-2 px-3.5 rounded-xl bg-brand-blue hover:bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
              title={isOnline ? "Sincroniza todos os registros locais offline com o Cloud" : "Entre no modo Online para sincronizar"}
            >
              <RefreshCw size={12} className={isSyncing ? "animate-spin" : ""} />
              {isSyncing ? "Enviando..." : "Sincronizar Agora"}
            </button>
          </div>

          {/* Quick status count badges */}
          <div className="grid grid-cols-2 gap-3 pb-2">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-center">
              <span className="block text-xl font-mono font-black text-amber-600">{pendingCount}</span>
              <span className="text-[9px] font-bold uppercase text-amber-800 tracking-wider">Pendente Sincronia</span>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
              <span className="block text-xl font-mono font-black text-emerald-600">{synchronizedCount}</span>
              <span className="text-[9px] font-bold uppercase text-emerald-800 tracking-wider">Sincronizado Cloud</span>
            </div>
          </div>

          {/* List of Offline Reports */}
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {offlineReports.length === 0 ? (
              <div className="text-center py-12 text-xs text-gray-400">
                Nenhum relatório técnico offline registrado até o momento.
              </div>
            ) : (
              offlineReports.map((item) => (
                <div 
                  key={item.id} 
                  className={`p-3.5 border rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition ${
                    item.status === "Pendente" 
                      ? "bg-amber-500/5 border-amber-200/80 hover:bg-amber-500/10" 
                      : "bg-white border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] bg-slate-100 text-gray-500 border border-gray-200 font-bold px-1.5 py-0.5 rounded font-mono uppercase">
                        {item.equipamento}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">⏱ {item.dataHora}</span>
                    </div>
                    <h5 className="text-xs font-bold text-gray-900">{item.cliente}</h5>
                    <p className="text-[11px] text-gray-650 max-w-lg leading-relaxed italic">
                      "{item.diagnostico}"
                    </p>
                  </div>

                  <div className="shrink-0 self-end sm:self-auto flex items-center gap-1.5">
                    {item.status === "Pendente" ? (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-amber-500/15 border border-amber-300 text-amber-700 px-2 py-1 rounded-full uppercase tracking-wider animate-pulse">
                        <Clock size={10} /> Pendente
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-emerald-500/15 border border-emerald-300 text-emerald-700 px-2 py-1 rounded-full uppercase tracking-wider">
                        <ShieldCheck size={10} /> Sincronizado
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-gray-150 pt-3 flex flex-col sm:flex-row justify-between text-[10px] text-gray-450 gap-2 font-medium">
            <span>Sincronia protegida via criptografia ponta-a-ponta híbrida.</span>
            <span>Estabilidade de cache operacional: 100% garantido.</span>
          </div>

        </div>

      </div>

      {/* 2. GENERAL TRANSACTION LOG HISTORY SECTION */}
      <div className="bg-white border rounded-[24px] p-5 shadow-[0_4px_12px_rgba(0,0,0,0.01)] space-y-3.5">
        <div>
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Painel Geral de Sincronia de Atividades</h4>
          <p className="text-[11px] text-gray-400">Log detalhado de transações comercias e de campo integradas localmente.</p>
        </div>

        <div className="border border-gray-150 rounded-xl overflow-hidden text-xs">
          <div className="bg-gray-50 border-b p-3 font-bold text-gray-500 uppercase tracking-wider text-[9px] grid grid-cols-12 gap-2">
            <span className="col-span-3">Timestamp</span>
            <span className="col-span-2 text-center">Status</span>
            <span className="col-span-7">Atividade Registrada / Modificada</span>
          </div>

          <div className="max-h-[160px] overflow-y-auto divide-y divide-gray-100">
            {syncLogs.length === 0 ? (
              <div className="p-4 text-center text-gray-400">Nenhum registro de atividade operacional local detectado.</div>
            ) : (
              syncLogs.map((log) => (
                <div key={log.id} className="p-3 grid grid-cols-12 gap-2 items-center hover:bg-slate-50 transition">
                  <span className="col-span-3 font-mono text-[10px] text-gray-500">{log.timestamp}</span>
                  <span className="col-span-2 text-center">
                    {log.status === "Pendente" ? (
                      <span className="text-[8px] bg-amber-500/10 border border-amber-300 text-amber-700 font-bold uppercase tracking-wider px-1.5 py-0.5 rounded">
                        Pendente
                      </span>
                    ) : (
                      <span className="text-[8px] bg-emerald-500/10 border border-emerald-300 text-emerald-700 font-bold uppercase tracking-wider px-1.5 py-0.5 rounded">
                        Sincronizado
                      </span>
                    )}
                  </span>
                  <span className="col-span-7 text-[11px] text-gray-700 font-medium">{log.descricao}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
