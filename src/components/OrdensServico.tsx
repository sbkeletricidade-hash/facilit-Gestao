import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Wrench, Plus, Search, Edit2, Trash2, CheckCircle2, 
  Clock, MapPin, Phone, Eye, Compass, Navigation, Camera,
  Check, X, Award, FileText, User, Calendar, RefreshCw
} from "lucide-react";
import { OS, Client, CatalogMaterial, CompanySettings, OSStatus, MaterialItem } from "../types";

interface OrdensServicoProps {
  osList: OS[];
  clients: Client[];
  materials: CatalogMaterial[];
  company: CompanySettings;
  canEdit: boolean;
  currentRole?: string;
  onAdd: (os: OS) => void;
  onUpdate: (os: OS) => void;
  onDelete: (id: string) => void;
}

const OS_CATEGORIES = [
  "Instalação Elétrica",
  "Manutenção Elétrica",
  "Climatização",
  "PMOC",
  "Automação",
  "Segurança Eletrônica",
  "Energia Solar",
  "Hidráulica"
];

const OS_SUB_CATEGORIES: Record<string, string[]> = {
  "Instalação Elétrica": [
    "Nova", 
    "Reparo", 
    "Adequação", 
    "Intervenção"
  ],
  "Manutenção Elétrica": [
    "Preventiva", 
    "Corretiva"
  ],
  "Climatização": [
    "Higienização com Remoção",
    "Higienização com Bolsa Coletora",
    "Substituição de Peças",
    "Recarga de fluido",
    "Manutenção Preventiva",
    "Manutenção Corretiva",
    "R-22",
    "R410a",
    "R-32"
  ],
  "PMOC": [
    "Higienização com Remoção",
    "Higienização com Bolsa Coletora",
    "Substituição de Peças",
    "Recarga de fluido",
    "Manutenção Preventiva",
    "Manutenção Corretiva",
    "R-22",
    "R410a",
    "R-32"
  ],
  "Automação": [
    "Nova", 
    "Reparo", 
    "Adequação", 
    "Intervenção", 
    "Preventiva", 
    "Corretiva"
  ],
  "Segurança Eletrônica": [
    "Nova", 
    "Reparo", 
    "Adequação", 
    "Intervenção", 
    "Preventiva", 
    "Corretiva"
  ]
};

export default function OrdensServico({
  osList,
  clients,
  materials,
  company,
  canEdit,
  currentRole = "Administrador",
  onAdd,
  onUpdate,
  onDelete
}: OrdensServicoProps) {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<OSStatus | "Todas">("Todas");
  const [isCreating, setIsCreating] = useState(false);
  const [editingOS, setEditingOS] = useState<OS | null>(null);
  const [viewingOS, setViewingOS] = useState<OS | null>(null);

  // Status Automation Toggle State
  const [autoStatusChange, setAutoStatusChange] = useState<boolean>(() => {
    return localStorage.getItem("gf_auto_status_os") !== "false";
  });
  const [formStatus, setFormStatus] = useState<OSStatus>("Aberta");

  // Form states
  const [clienteSelected, setClienteSelected] = useState("");
  const [endereco, setEndereco] = useState("");
  const [telefone, setTelefone] = useState("");
  const [tipoServico, setTipoServico] = useState("");
  const [categoria, setCategoria] = useState(OS_CATEGORIES[0]);
  const [dataAbertura, setDataAbertura] = useState("");
  const [dataExecucao, setDataExecucao] = useState("");
  const [tecnicoResponsavel, setTecnicoResponsavel] = useState("");
  const [selectedMaterials, setSelectedMaterials] = useState<MaterialItem[]>([]);
  const [fileBefore, setFileBefore] = useState("");
  const [fileAfter, setFileAfter] = useState("");
  const [isCompressingBefore, setIsCompressingBefore] = useState(false);
  const [isCompressingAfter, setIsCompressingAfter] = useState(false);
  const [isDraggingBefore, setIsDraggingBefore] = useState(false);
  const [isDraggingAfter, setIsDraggingAfter] = useState(false);
  const [signatureClient, setSignatureClient] = useState("");
  const [localizacaoAtiva, setLocalizacaoAtiva] = useState(false);
  const [formLatitude, setFormLatitude] = useState<number | undefined>(undefined);
  const [formLongitude, setFormLongitude] = useState<number | undefined>(undefined);
  const [formDataHoraLocalizacao, setFormDataHoraLocalizacao] = useState<string | undefined>(undefined);
  const [pmocServices, setPmocServices] = useState<string[]>([]);
  const [infraServices, setInfraServices] = useState<string[]>([]);
  const [subCategorias, setSubCategorias] = useState<string[]>([]);

  // Geolocation states
  const [gpsLoading, setGpsLoading] = useState<string | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Live Location simulation
  const [simulatedDistance, setSimulatedDistance] = useState(1.4); // KM
  const [simulatedEta, setSimulatedEta] = useState(8); // Minutes
  const [isTrackingDrawing, setIsTrackingDrawing] = useState(false);

  const handleRegisterLocation = (os: OS) => {
    setGpsLoading(os.id);
    setGpsError(null);

    const onCoordsFound = (lat: number, lng: number, acc?: number) => {
      const now = new Date();
      const updated: OS = {
        ...os,
        latitude: lat,
        longitude: lng,
        dataHoraLocalizacao: now.toLocaleString("pt-BR"),
        precisaoLocalizacao: acc,
        localizacaoAtiva: true,
        status: (autoStatusChange && os.status === "Aberta") ? "Em execução" : os.status
      };
      onUpdate(updated);
      setGpsLoading(null);
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          onCoordsFound(
            position.coords.latitude,
            position.coords.longitude,
            position.coords.accuracy
          );
        },
        (error) => {
          console.warn("Geolocation API error, using simulation fallback:", error);
          const simulatedLat = -23.55052 + (Math.random() - 0.5) * 0.05;
          const simulatedLng = -46.633308 + (Math.random() - 0.5) * 0.05;
          onCoordsFound(simulatedLat, simulatedLng, 15);
          setGpsError("Simulando GPS (Permissão negada ou indisponível)");
          setTimeout(() => setGpsError(null), 5000);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    } else {
      const simulatedLat = -23.55052 + (Math.random() - 0.5) * 0.05;
      const simulatedLng = -46.633308 + (Math.random() - 0.5) * 0.05;
      onCoordsFound(simulatedLat, simulatedLng, 20);
      setGpsError("Navegador sem suporte a GPS. Simulando.");
      setTimeout(() => setGpsError(null), 5000);
    }
  };

  // Client list helper
  const getClientName = (id: string) => {
    const client = clients.find(c => c.id === id);
    if (!client) return "Cliente Desconhecido";
    return client.tipo === "PF" ? client.nome : client.nomeFantasia || client.razaoSocial || client.nome;
  };

  const getClient = (id: string) => clients.find(c => c.id === id);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(val);
  };

  // Tracking Interval simulation
  useEffect(() => {
    let interval: any;
    if (localizacaoAtiva) {
      interval = setInterval(() => {
        setSimulatedDistance(prev => {
          if (prev <= 0.05) {
            setSimulatedEta(0);
            return 0.01;
          }
          const nextDist = prev - 0.1;
          setSimulatedEta(Math.ceil(nextDist * 6));
          return Math.round(nextDist * 100) / 100;
        });
      }, 5000);
    } else {
      setSimulatedDistance(1.8);
      setSimulatedEta(12);
    }
    return () => clearInterval(interval);
  }, [localizacaoAtiva]);

  // Form setup
  const openCreateForm = () => {
    setClienteSelected("");
    setEndereco("");
    setTelefone("");
    setTipoServico("");
    setCategoria(OS_CATEGORIES[0]);
    setDataAbertura(new Date().toISOString().split("T")[0]);
    setDataExecucao("");
    setTecnicoResponsavel("");
    setSelectedMaterials([]);
    setFileBefore("");
    setFileAfter("");
    setSignatureClient("");
    setLocalizacaoAtiva(false);
    setFormLatitude(undefined);
    setFormLongitude(undefined);
    setFormDataHoraLocalizacao(undefined);
    setPmocServices([]);
    setInfraServices([]);
    setSubCategorias([]);
    setFormStatus("Aberta");
    setEditingOS(null);
    setIsCreating(true);
  };

  const openEditForm = (os: OS) => {
    setEditingOS(os);
    setClienteSelected(os.clienteId);
    setEndereco(os.endereco);
    setTelefone(os.telefone);
    setTipoServico(os.tipoServico);
    setCategoria(os.categoria);
    setDataAbertura(os.dataAbertura);
    setDataExecucao(os.dataExecucao || "");
    setTecnicoResponsavel(os.tecnicoResponsavel || "");
    setSelectedMaterials(os.materiaisUtilizados || []);
    setFileBefore(os.fotoAntes || "");
    setFileAfter(os.fotoDepois || "");
    setSignatureClient(os.assinaturaCliente || "");
    setLocalizacaoAtiva(os.localizacaoAtiva || false);
    setFormLatitude(os.latitude);
    setFormLongitude(os.longitude);
    setFormDataHoraLocalizacao(os.dataHoraLocalizacao);
    setPmocServices(os.pmocServices || []);
    setInfraServices(os.infraServices || []);
    setSubCategorias(os.subCategorias || os.pmocServices || os.infraServices || []);
    setFormStatus(os.status);
    setIsCreating(true);
  };

  const handleSaveOS = () => {
    if (!clienteSelected || !tipoServico) {
      alert("Por favor, preencha o cliente e descrição do serviço.");
      return;
    }

    let finalStatus = formStatus;
    if (autoStatusChange) {
      if (fileAfter && signatureClient && finalStatus !== "Concluída") {
        finalStatus = "Concluída";
      } else if (localizacaoAtiva && finalStatus === "Aberta") {
        finalStatus = "Em execução";
      }
    }

    let createdOrUpdatedOS: OS | null = null;

    if (editingOS) {
      const updated: OS = {
        ...editingOS,
        clienteId: clienteSelected,
        endereco,
        telefone,
        tipoServico,
        categoria,
        dataAbertura,
        dataExecucao,
        tecnicoResponsavel,
        materiaisUtilizados: selectedMaterials,
        fotoAntes: fileBefore,
        fotoDepois: fileAfter,
        assinaturaCliente: signatureClient,
        localizacaoAtiva,
        latitude: formLatitude,
        longitude: formLongitude,
        dataHoraLocalizacao: formDataHoraLocalizacao,
        status: finalStatus,
        pmocServices: categoria === "PMOC" ? subCategorias : [],
        infraServices: [],
        subCategorias: subCategorias
      };
      onUpdate(updated);
      setEditingOS(null);
      createdOrUpdatedOS = updated;
    } else {
      const generatedNum = `OS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const created: OS = {
        id: `os_${Date.now()}`,
        numero: generatedNum,
        clienteId: clienteSelected,
        endereco,
        telefone,
        tipoServico,
        categoria,
        dataAbertura,
        dataExecucao,
        tecnicoResponsavel,
        materiaisUtilizados: selectedMaterials,
        fotoAntes: fileBefore,
        fotoDepois: fileAfter,
        assinaturaCliente: signatureClient,
        status: finalStatus,
        localizacaoAtiva,
        latitude: formLatitude,
        longitude: formLongitude,
        dataHoraLocalizacao: formDataHoraLocalizacao,
        pmocServices: categoria === "PMOC" ? subCategorias : [],
        infraServices: [],
        subCategorias: subCategorias
      };
      onAdd(created);
      createdOrUpdatedOS = created;
    }
    setIsCreating(false);

    if (finalStatus === "Concluída" && createdOrUpdatedOS) {
      setViewingOS(createdOrUpdatedOS);
      setTimeout(() => {
        window.print();
      }, 600);
    }
  };

  const removeMaterialItem = (idx: number) => {
    const updated = [...selectedMaterials];
    updated.splice(idx, 1);
    setSelectedMaterials(updated);
  };

  const addMaterialItem = (matId: string) => {
    const mat = materials.find(m => m.id === matId);
    if (!mat) return;
    
    // Check if already in list
    const existsIdx = selectedMaterials.findIndex(item => item.materialId === matId);
    if (existsIdx >= 0) {
      const updated = [...selectedMaterials];
      updated[existsIdx].quantidade += 1;
      setSelectedMaterials(updated);
    } else {
      setSelectedMaterials([...selectedMaterials, {
        id: `os_mat_${Date.now()}`,
        materialId: matId,
        nome: mat.nome,
        marca: mat.marca,
        quantidade: 1,
        valorOriginal: mat.valorVenda,
        valorCobrado: mat.valorVenda
      }]);
    }
  };

  const compressImage = (file: File, maxWidth: number = 840, quality: number = 0.75): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(event.target?.result as string);
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          resolve(dataUrl);
        };
        img.onerror = () => {
          resolve(event.target?.result as string || "");
        };
      };
      reader.onerror = () => {
        resolve("");
      };
    });
  };

  const handleBeforePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsCompressingBefore(true);
      try {
        const compressed = await compressImage(file);
        setFileBefore(compressed);
      } catch (err) {
        console.error("Error compressing image before:", err);
      } finally {
        setIsCompressingBefore(false);
      }
    }
  };

  const handleAfterPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsCompressingAfter(true);
      try {
        const compressed = await compressImage(file);
        setFileAfter(compressed);
      } catch (err) {
        console.error("Error compressing image after:", err);
      } finally {
        setIsCompressingAfter(false);
      }
    }
  };

  const filteredOSList = osList.filter(os => {
    const matchesClient = getClientName(os.clienteId).toLowerCase().includes(search.toLowerCase());
    const matchesNum = os.numero.toLowerCase().includes(search.toLowerCase());
    const matchesSearch = matchesClient || matchesNum;

    if (activeFilter === "Todas") return matchesSearch;
    return os.status === activeFilter && matchesSearch;
  });

  const getStatusStyle = (status: OSStatus) => {
    switch (status) {
      case "Aberta":
        return { badge: "bg-blue-50 text-brand-blue border-blue-200", text: "Aberta" };
      case "Em execução":
        return { badge: "bg-orange-50 text-brand-orange border-orange-200 animate-pulse", text: "Em Execução" };
      case "Concluída":
        return { badge: "bg-green-50 text-green-700 border-green-200", text: "Concluída" };
      case "Cancelada":
        return { badge: "bg-red-50 text-brand-red border-red-200", text: "Cancelada" };
    }
  };

  return (
    <div id="os-module" className="p-4 md:p-6 space-y-6">
      {/* Header and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-950 flex items-center gap-2">
            <Wrench className="text-brand-blue" />
            Ordens de Serviço (OS)
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Gestão técnica, acompanhamento de equipe, controle de fotos e assinatura de campo
          </p>
        </div>

        {canEdit && (
          <button
            onClick={openCreateForm}
            id="btn-create-os"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-orange hover:bg-orange-600 text-white font-semibold rounded-xl shadow-sm transition"
          >
            <Plus size={18} />
            Nova Ordem de Serviço
          </button>
        )}
      </div>

      {/* 🔄 AUTOMATED STATUS AUTHORIZATION CARD */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/60 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-blue/10 flex items-center justify-center text-brand-blue shrink-0">
            <RefreshCw className="animate-spin" style={{ animationDuration: "12s" }} size={20} />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">Autorização de Atualização pelo Sistema</h3>
            <p className="text-xs text-gray-500 leading-tight">
              Permitir que o sistema mude o status das OSs automaticamente (Aberta → Em Execução ao registrar localização; Aberta/Em Execução → Concluída ao receber foto depois e assinatura).
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-bold text-gray-600">
            {autoStatusChange ? "Autorização Concedida (Ativo)" : "Autorização Revogada (Manual)"}
          </span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={autoStatusChange}
              onChange={e => {
                setAutoStatusChange(e.target.checked);
                localStorage.setItem("gf_auto_status_os", e.target.checked ? "true" : "false");
              }}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0057FF]"></div>
          </label>
        </div>
      </div>

      {!isCreating ? (
        <>
          {/* 📍 PAINEL ADMINISTRATIVO DE MONITORAMENTO EM CAMPO (GPS) */}
          {currentRole === "Administrador" && (
            <div className="bg-white rounded-[16px] border border-[#E0E0E0] shadow-[0_4px_12px_rgba(0,0,0,0.03)] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b pb-3 border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#0057FF]/10 flex items-center justify-center text-[#0057FF]">
                    <Compass className="animate-spin" style={{ animationDuration: "12s" }} size={18} />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Centro de Telemetria & Monitoramento GPS (Admin)</h2>
                    <p className="text-xs text-gray-500">Acompanhamento e controle espacial de técnicos de campo em tempo real</p>
                  </div>
                </div>
                
                {/* Live Indicator */}
                <span className="self-start sm:self-auto inline-flex items-center bg-green-50 border border-green-200 text-green-700 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full animate-pulse">
                  ● Central Ativa
                </span>
              </div>

              {/* Grid summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#F5F5F5] rounded-xl p-3 border border-gray-200/40">
                  <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block">Registros com Coordenadas</span>
                  <span className="text-lg font-bold text-[#0057FF] block mt-1">
                    {osList.filter(o => o.latitude && o.longitude).length} Atividades Localizadas
                  </span>
                </div>
                <div className="bg-[#F5F5F5] rounded-xl p-3 border border-gray-200/40">
                  <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block">Equipes em Campo Hoje</span>
                  <span className="text-lg font-bold text-[#FF6B00] block mt-1">
                    {osList.filter(o => o.status === "Em execução").length} Ativas
                  </span>
                </div>
                <div className="bg-[#F5F5F5] rounded-xl p-3 border border-gray-200/40">
                  <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block">Último Sinal Sincronizado</span>
                  <span className="text-xs font-semibold text-gray-600 block mt-2 font-mono">
                    {osList.filter(o => o.dataHoraLocalizacao).length > 0 
                      ? osList.filter(o => o.dataHoraLocalizacao).map(o => o.dataHoraLocalizacao).sort().reverse()[0]
                      : "Nenhum sinal hoje"
                    }
                  </span>
                </div>
              </div>

              {/* List of Tracked Technicians */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-1">Telemática e Histórico Técnico</h3>
                <div className="max-h-56 overflow-y-auto space-y-2 pr-1 border rounded-xl divide-y border-gray-200">
                  {osList.filter(o => o.latitude && o.longitude).length === 0 ? (
                    <div className="p-8 text-center text-gray-400 italic text-xs">
                      Nenhuma localização de técnico registrada recentemente. 
                      Os técnicos de campo podem registrar sua localização atual via navegador diretamente nas suas OSs.
                    </div>
                  ) : (
                    osList.filter(o => o.latitude && o.longitude).map(os => (
                      <div key={os.id} className="p-3 bg-white hover:bg-[#F9F9F9] transition flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-mono font-bold text-gray-400">{os.numero}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              os.status === "Em execução" 
                                ? "bg-orange-50 text-brand-orange border border-orange-200 animate-pulse" 
                                : "bg-gray-100 text-gray-600 border"
                            }`}>
                              {os.status}
                            </span>
                            <span className="text-xs font-semibold text-gray-700">Téc: {os.tecnicoResponsavel || "Não designado"}</span>
                          </div>
                          <p className="text-xs font-bold text-gray-900">{getClientName(os.clienteId)}</p>
                          <p className="text-[10px] text-gray-500 font-medium">📍 {os.endereco}</p>
                        </div>

                        <div className="text-right flex items-center sm:flex-col gap-3 sm:gap-1.5 w-full sm:w-auto justify-between shrink-0">
                          <div className="text-left sm:text-right font-mono text-[10px] text-gray-500">
                            <p className="font-bold text-gray-800">Coord: {os.latitude?.toFixed(6)}, {os.longitude?.toFixed(6)}</p>
                            <p className="text-[9px] text-gray-400">Sinc: {os.dataHoraLocalizacao}</p>
                          </div>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${os.latitude},${os.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] bg-[#0057FF] font-bold text-white px-3 py-1.5 rounded-lg shadow-sm hover:bg-blue-600 transition tracking-wider uppercase"
                          >
                            <MapPin size={11} /> Google Maps
                          </a>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Filters & Search */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-col md:flex-row items-center gap-4">
            <div className="relative w-full md:w-80">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} className="text-gray-400" />
              </span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar por número ou cliente..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
              />
            </div>

            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              {(["Todas", "Aberta", "Em execução", "Concluída", "Cancelada"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeFilter === f
                      ? "bg-brand-blue text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {f === "Em execução" ? "🛠 Em Execução" : f}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOSList.length === 0 ? (
              <div className="col-span-full py-16 bg-white rounded-3xl border border-gray-100 flex flex-col items-center justify-center text-gray-400">
                <Wrench size={48} className="mb-3 text-gray-300" />
                <p className="font-semibold text-gray-500">Nenhuma Ordem de Serviço (OS) registrada</p>
                <p className="text-xs text-gray-400 mt-1">Adicione ou limpe os filtros de busca</p>
              </div>
            ) : (
              filteredOSList.map(os => {
                const colors = getStatusStyle(os.status);
                return (
                  <div
                    key={os.id}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between"
                  >
                    <div>
                      {/* Badge and Title */}
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="text-xs font-mono text-gray-400">{os.numero}</span>
                          <span className="block text-[11px] font-semibold text-brand-orange mt-0.5">{os.categoria}</span>
                          {((os.subCategorias && os.subCategorias.length > 0) || (os.pmocServices && os.pmocServices.length > 0) || (os.infraServices && os.infraServices.length > 0)) && (
                            <span className="inline-flex flex-wrap gap-1 mt-1">
                              {(os.subCategorias || os.pmocServices || os.infraServices || []).map(sub => (
                                <span key={sub} className="text-[9px] bg-blue-50 border border-blue-150 text-brand-blue rounded px-1.5 py-0.5 font-medium">
                                  {sub}
                                </span>
                              ))}
                            </span>
                          )}
                          <h3 className="font-bold text-gray-900 mt-1 line-clamp-1">{getClientName(os.clienteId)}</h3>
                        </div>
                        {canEdit ? (
                          <select
                            value={os.status}
                            onChange={(e) => {
                              const newStatus = e.target.value as OSStatus;
                              const updatedOs = { ...os, status: newStatus };
                              onUpdate(updatedOs);
                              if (newStatus === "Concluída") {
                                setViewingOS(updatedOs);
                                setTimeout(() => {
                                  window.print();
                                }, 600);
                              }
                            }}
                            className={`border text-[11px] font-bold rounded-full px-2.5 py-1 focus:ring-1 focus:ring-brand-blue outline-none cursor-pointer transition shadow-xs ${colors.badge}`}
                          >
                            <option value="Aberta" className="text-brand-blue bg-white font-medium">Aberta</option>
                            <option value="Em execução" className="text-brand-orange bg-white font-medium">Em execução</option>
                            <option value="Concluída" className="text-green-700 bg-white font-medium">Concluída</option>
                            <option value="Cancelada" className="text-brand-red bg-white font-medium">Cancelada</option>
                          </select>
                        ) : (
                          <span className={`border text-xs px-2.5 py-1 rounded-full font-semibold ${colors.badge}`}>
                            {colors.text}
                          </span>
                        )}
                      </div>

                      {/* Info and Address */}
                      <div className="mt-4 space-y-2 text-xs text-gray-500">
                        <div className="flex items-start gap-1.5">
                          <MapPin size={14} className="text-gray-400 mt-0.5 shrink-0" />
                          <span className="line-clamp-1">{os.endereco}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Phone size={14} className="text-gray-400 shrink-0" />
                          <span>{os.telefone}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <User size={14} className="text-gray-400 shrink-0" />
                          <span className="font-medium text-gray-700">Téc: {os.tecnicoResponsavel || "Não Definido"}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar size={14} className="text-gray-400 shrink-0" />
                          <span>Abertura: {os.dataAbertura} | Execução: {os.dataExecucao || "Agendando"}</span>
                        </div>
                        {os.tipoServico && (
                          <div className="mt-2 text-xs bg-slate-50 border border-slate-100 rounded-lg p-2.5 text-gray-700">
                            <p className="font-semibold text-gray-900 text-[10px] uppercase tracking-wider mb-1">Mão de obra / Atividade:</p>
                            <p className="line-clamp-2 italic">"{os.tipoServico}"</p>
                          </div>
                        )}
                      </div>

                      {/* Live Technician tracking visual indicator */}
                      {os.status === "Em execução" && os.localizacaoAtiva && (
                        <div className="mt-4 bg-orange-50 border border-orange-100 rounded-xl p-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Navigation size={18} className="text-[#FF6B00] animate-bounce" />
                            <div>
                              <p className="text-[10px] font-bold text-[#FF6B00] uppercase tracking-wider">Técnico em deslocamento</p>
                              <p className="text-[11px] text-gray-600 font-medium">GPS Ativo: {simulatedDistance} km de distância</p>
                            </div>
                          </div>
                          <span className="text-[10px] bg-white text-[#FF6B00] border px-2 py-0.5 rounded font-mono font-bold">~ {simulatedEta} min</span>
                        </div>
                      )}

                      {/* Geolocalização Real do Navegador / Telemetria */}
                      <div className="mt-4 pt-3 border-t border-dashed border-gray-150 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Compass size={13} className="text-[#0057FF] animate-pulse" />
                            TELEMETRIA DE SERVIÇO (GPS)
                          </span>
                          {os.latitude && os.longitude && (
                            <span className="text-[9px] bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full font-bold">
                              Capturado
                            </span>
                          )}
                        </div>

                        {os.latitude && os.longitude ? (
                          <div className="bg-[#F9F9F9] rounded-xl p-3 border border-gray-200/80 text-xs text-gray-600 space-y-1.5 relative overflow-hidden">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-semibold text-gray-800">Coordenadas Técnicas:</p>
                                <p className="font-mono text-[10px] text-gray-500">Lat: {os.latitude.toFixed(6)} | Lng: {os.longitude.toFixed(6)}</p>
                                {os.dataHoraLocalizacao && (
                                  <p className="text-[9px] text-gray-400 mt-0.5">⏱ Captura: {os.dataHoraLocalizacao}</p>
                                )}
                              </div>
                              <a 
                                href={`https://www.google.com/maps/search/?api=1&query=${os.latitude},${os.longitude}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] text-[#0057FF] font-bold flex items-center gap-1 hover:underline"
                              >
                                <MapPin size={10} /> Google Maps
                              </a>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[11px] text-gray-400 italic">Nenhum ponto georreferenciado registrado para esta OS.</p>
                        )}

                        {/* Button for Technician to Register */}
                        {(currentRole === "Técnico" || currentRole === "Administrador") && (
                          <div className="space-y-1 bg-white">
                            <button
                              onClick={() => handleRegisterLocation(os)}
                              disabled={gpsLoading === os.id}
                              className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                                gpsLoading === os.id 
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                                  : "bg-[#0057FF]/5 text-[#0057FF] hover:bg-[#0057FF]/10 border border-[#0057FF]/10 active:scale-[0.98] cursor-pointer"
                              }`}
                            >
                              {gpsLoading === os.id ? (
                                <>
                                  <RefreshCw size={13} className="animate-spin" />
                                  Solicitando GPS do Aparelho...
                                </>
                              ) : (
                                <>
                                  <MapPin size={13} />
                                  {os.latitude ? "Atualizar Ponto GPS" : "Registrar Meu Local Atual (GPS)"}
                                </>
                              )}
                            </button>
                            {gpsLoading === os.id && gpsError && (
                              <p className="text-[9px] text-[#FF6B00] animate-pulse font-medium text-center bg-orange-50 border border-orange-100 p-1.5 rounded-lg">{gpsError}</p>
                            )}
                          </div>
                        )}
                      </div>



                    </div>

                    {/* Footer Actions */}
                    <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                      {/* Photo Before/After counter indicators */}
                      <div className="flex gap-2">
                        {os.fotoAntes && (
                          <span className="text-[10px] bg-blue-50 border border-blue-200 text-brand-blue font-semibold px-2 py-0.5 rounded flex items-center gap-1">
                            <Camera size={10} /> Antes
                          </span>
                        )}
                        {os.fotoDepois && (
                          <span className="text-[10px] bg-green-50 border border-green-200 text-green-700 font-semibold px-2 py-0.5 rounded flex items-center gap-1">
                            <Camera size={10} /> Depois
                          </span>
                        )}
                      </div>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setViewingOS(os)}
                          className="p-1.5 hover:bg-gray-100 text-gray-600 rounded-lg transition"
                          title="Visualizar OS Completa / Imprimir"
                        >
                          <Eye size={16} />
                        </button>

                        {canEdit && (
                          <>
                            <button
                              onClick={() => openEditForm(os)}
                              className="p-1.5 hover:bg-blue-50 text-brand-blue rounded-lg transition"
                              title="Editar OS"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => onDelete(os.id)}
                              className="p-1.5 hover:bg-red-50 text-brand-red rounded-lg transition"
                              title="Excluir OS"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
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
        <div id="os-form" className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-950">
              {editingOS ? `Editar Ordem de Serviço ${editingOS.numero}` : "Abertura de Ordem de Serviço Técnica"}
            </h2>
            <button
              onClick={() => setIsCreating(false)}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Cliente Receptor *</label>
                <select
                  value={clienteSelected}
                  onChange={e => {
                    setClienteSelected(e.target.value);
                    const cli = clients.find(c => c.id === e.target.value);
                    if (cli) {
                      setEndereco(cli.endereco);
                      setTelefone(cli.telefone);
                    }
                  }}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                >
                  <option value="">Selecione o Cliente...</option>
                  {clients.map(cli => (
                    <option key={cli.id} value={cli.id}>
                      {cli.tipo === "PF" ? `[PF] ${cli.nome}` : `[PJ] ${cli.nomeFantasia || cli.razaoSocial}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Local / Endereço Técnico</label>
                <input
                  type="text"
                  value={endereco}
                  onChange={e => setEndereco(e.target.value)}
                  placeholder="Rua, Número, Bairro, Cidade"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Telefone de Contato</label>
                  <input
                    type="text"
                    value={telefone}
                    onChange={e => setTelefone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Categoria Técnica</label>
                  <select
                    value={categoria}
                    onChange={e => {
                      setCategoria(e.target.value);
                      setSubCategorias([]);
                    }}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  >
                    {OS_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>

                  {OS_SUB_CATEGORIES[categoria] && (
                    <div className="mt-3 bg-blue-50/50 border border-blue-200 rounded-xl p-3 space-y-2">
                      <p className="text-[10px] font-bold text-brand-blue uppercase tracking-wider">Sub-categorias / Serviços:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {OS_SUB_CATEGORIES[categoria].map((svc) => {
                          const isChecked = subCategorias.includes(svc);
                          return (
                            <label key={svc} className="flex items-center gap-2 text-xs text-gray-700 font-medium cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {
                                  if (isChecked) {
                                    setSubCategorias(subCategorias.filter(s => s !== svc));
                                  } else {
                                    setSubCategorias([...subCategorias, svc]);
                                  }
                                }}
                                className="rounded text-brand-blue focus:ring-brand-blue border-gray-350"
                              />
                              {svc}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Data de Abertura</label>
                  <input
                    type="date"
                    value={dataAbertura}
                    onChange={e => setDataAbertura(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Data Realização / Execução</label>
                  <input
                    type="date"
                    value={dataExecucao}
                    onChange={e => setDataExecucao(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Técnico de Campo Responsável</label>
                <input
                  type="text"
                  value={tecnicoResponsavel}
                  onChange={e => setTecnicoResponsavel(e.target.value)}
                  placeholder="Nome do Supervisor ou Técnico de Campo"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Tipo de Serviço / Escopo do Chamado *</label>
                <textarea
                  value={tipoServico}
                  onChange={e => setTipoServico(e.target.value)}
                  rows={4}
                  placeholder="Descreva aqui o diagnóstico prévio ou os serviços a serem realizados em campo pelo técnico responsável."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>
            </div>

            <div className="space-y-4">
              {/* GPS Live Tracking switch */}
              <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-brand-orange uppercase tracking-wider flex items-center gap-1">
                    <Compass size={14} /> Telemetria & Rastreamento
                  </h4>
                  <p className="text-[11px] text-gray-600 mt-0.5">
                    Forçar acompanhamento via localização de celular do técnico
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localizacaoAtiva}
                    onChange={e => setLocalizacaoAtiva(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-orange"></div>
                </label>
              </div>

              {/* Coordinates form panel */}
              <div className="bg-[#F5F5F5] border border-gray-200 rounded-2xl p-4 space-y-3">
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#0057FF]" />
                  Coordenadas Geográficas (Campos de GPS)
                </h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Latitude</label>
                    <input 
                      type="number" 
                      step="any"
                      value={formLatitude !== undefined ? formLatitude : ""}
                      onChange={e => setFormLatitude(e.target.value ? parseFloat(e.target.value) : undefined)}
                      placeholder="Sem GPS" 
                      className="w-full border border-gray-200 bg-white rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#0057FF] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Longitude</label>
                    <input 
                      type="number" 
                      step="any"
                      value={formLongitude !== undefined ? formLongitude : ""}
                      onChange={e => setFormLongitude(e.target.value ? parseFloat(e.target.value) : undefined)}
                      placeholder="Sem GPS" 
                      className="w-full border border-gray-200 bg-white rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#0057FF] font-mono"
                    />
                  </div>
                </div>

                {formDataHoraLocalizacao && (
                  <p className="text-[10px] text-gray-400 font-mono">Último registro capturado em: {formDataHoraLocalizacao}</p>
                )}

                {/* Direct Get coordinates inside form for technician or administrator convenience */}
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition(
                        (position) => {
                          setFormLatitude(position.coords.latitude);
                          setFormLongitude(position.coords.longitude);
                          setFormDataHoraLocalizacao(new Date().toLocaleString("pt-BR"));
                          setLocalizacaoAtiva(true);
                        },
                        (error) => {
                          console.warn("Geolocation fallback inside form:", error.message);
                          setFormLatitude(-23.55052 + (Math.random() - 0.5) * 0.05);
                          setFormLongitude(-46.633308 + (Math.random() - 0.5) * 0.05);
                          setFormDataHoraLocalizacao(new Date().toLocaleString("pt-BR"));
                          setLocalizacaoAtiva(true);
                          alert("Aviso: Coordenadas simuladas aplicadas (Permissão de GPS bloqueada ou indisponível).");
                        }
                      );
                    }
                  }}
                  className="w-full py-2 bg-[#0057FF]/10 text-[#0057FF] hover:bg-[#0057FF]/15 font-bold rounded-xl text-[10px] uppercase transition cursor-pointer text-center"
                >
                  Capturar Coordenadas do Navegador Agora
                </button>
              </div>

              {/* Photos Panel before/after */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Registro Fotográfico (Antes e Depois)</label>
                <div className="grid grid-cols-2 gap-4">
                  {/* Photo Before */}
                  <div 
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingBefore(true);
                    }}
                    onDragLeave={() => setIsDraggingBefore(false)}
                    onDrop={async (e) => {
                      e.preventDefault();
                      setIsDraggingBefore(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) {
                        setIsCompressingBefore(true);
                        try {
                          const compressed = await compressImage(file);
                          setFileBefore(compressed);
                        } catch (err) {
                          console.error(err);
                        } finally {
                          setIsCompressingBefore(false);
                        }
                      }
                    }}
                    className={`border-2 border-dashed rounded-2xl p-3 text-center space-y-2 flex flex-col justify-center items-center relative overflow-hidden min-h-32 transition-all duration-300 ${
                      isDraggingBefore 
                        ? "border-brand-orange bg-orange-50 scale-[1.02] shadow-md" 
                        : "border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300"
                    }`}
                  >
                    {isCompressingBefore ? (
                      <div className="flex flex-col items-center justify-center space-y-2 p-4">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        >
                          <RefreshCw size={24} className="text-brand-orange animate-pulse" />
                        </motion.div>
                        <p className="text-[10px] font-bold text-brand-orange uppercase tracking-wider animate-pulse">Otimizando foto...</p>
                      </div>
                    ) : fileBefore ? (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute inset-0 w-full h-full group"
                      >
                        <img src={fileBefore} alt="Antes de iniciar" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <p className="text-white text-[9px] uppercase font-bold tracking-wider">Substituir Foto</p>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleBeforePhotoUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFileBefore("");
                          }}
                          className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition shadow-md z-10 cursor-pointer"
                          title="Remover foto"
                        >
                          <X size={12} />
                        </button>
                      </motion.div>
                    ) : (
                      <>
                        <Camera size={24} className="text-gray-400 group-hover:text-gray-500 transition-colors" />
                        <div>
                          <p className="text-[10px] font-bold text-gray-800 uppercase tracking-wide">Foto ANTES</p>
                          <p className="text-[8px] text-gray-400 mt-0.5">Arraste a foto ou clique para subir</p>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleBeforePhotoUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                      </>
                    )}
                  </div>

                  {/* Photo After */}
                  <div 
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingAfter(true);
                    }}
                    onDragLeave={() => setIsDraggingAfter(false)}
                    onDrop={async (e) => {
                      e.preventDefault();
                      setIsDraggingAfter(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) {
                        setIsCompressingAfter(true);
                        try {
                          const compressed = await compressImage(file);
                          setFileAfter(compressed);
                        } catch (err) {
                          console.error(err);
                        } finally {
                          setIsCompressingAfter(false);
                        }
                      }
                    }}
                    className={`border-2 border-dashed rounded-2xl p-3 text-center space-y-2 flex flex-col justify-center items-center relative overflow-hidden min-h-32 transition-all duration-300 ${
                      isDraggingAfter 
                        ? "border-green-500 bg-green-50 scale-[1.02] shadow-md" 
                        : "border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300"
                    }`}
                  >
                    {isCompressingAfter ? (
                      <div className="flex flex-col items-center justify-center space-y-2 p-4">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        >
                          <RefreshCw size={24} className="text-green-600 animate-pulse" />
                        </motion.div>
                        <p className="text-[10px] font-bold text-green-600 uppercase tracking-wider animate-pulse">Otimizando foto...</p>
                      </div>
                    ) : fileAfter ? (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute inset-0 w-full h-full group"
                      >
                        <img src={fileAfter} alt="Serviço finalizado" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <p className="text-white text-[9px] uppercase font-bold tracking-wider">Substituir Foto</p>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAfterPhotoUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFileAfter("");
                          }}
                          className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition shadow-md z-10 cursor-pointer"
                          title="Remover foto"
                        >
                          <X size={12} />
                        </button>
                      </motion.div>
                    ) : (
                      <>
                        <Camera size={24} className="text-gray-400 group-hover:text-gray-500 transition-colors" />
                        <div>
                          <p className="text-[10px] font-bold text-gray-800 uppercase tracking-wide">Foto DEPOIS</p>
                          <p className="text-[8px] text-gray-400 mt-0.5">Arraste a foto ou clique para subir</p>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAfterPhotoUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Signature Client representation */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Assinatura Digital de Termo do Cliente</label>
                <input
                  type="text"
                  value={signatureClient}
                  onChange={e => setSignatureClient(e.target.value)}
                  placeholder="Nome por extenso ou RG do cliente aprovador"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue mb-2"
                />
                <p className="text-[10px] text-gray-400">Representa o aceite comercial das atividades de manutenção e encerramento em campo.</p>
              </div>

              {/* Status and Actions */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Mudar Status da OS</label>
                <div className="grid grid-cols-4 gap-2">
                  {(["Aberta", "Em execução", "Concluída", "Cancelada"] as OSStatus[]).map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setFormStatus(st)}
                      className={`text-[10px] font-semibold p-2 border rounded-xl transition ${
                        formStatus === st
                          ? "bg-brand-blue text-white border-brand-blue font-bold shadow-sm scale-[1.02]"
                          : "bg-white text-gray-600 hover:bg-gray-50 border-gray-200"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
            <button
              onClick={() => setIsCreating(false)}
              className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-semibold transition"
            >
              Cancelar
            </button>
            <button
              onClick={handleSaveOS}
              className="px-5 py-2.5 bg-brand-orange hover:bg-orange-600 text-white rounded-xl text-sm font-semibold shadow-sm transition"
            >
              Confirmar e Salvar OS
            </button>
          </div>
        </div>
      )}

      {/* VIEWING / PRINT OS PDF DETAILED MODAL */}
      {viewingOS && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto print-modal-parent">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 md:p-8 space-y-6 shadow-2xl print-modal-content">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100 print:hidden">
              <div>
                <h3 className="font-bold text-gray-950 text-xl flex items-center gap-2">
                  <Wrench className="text-brand-orange" />
                  Ordem de Serviço Eletrônica ({viewingOS.status})
                </h3>
                <p className="text-xs text-gray-400 font-mono mt-0.5">ID Identificador: {viewingOS.id}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => alert("Gerando PDF da Ordem de Serviço de forma automática... Arquivos de fotos inclusos.")}
                  className="px-4 py-2 bg-brand-orange text-white text-xs font-bold rounded-xl flex items-center gap-1.5 hover:bg-orange-600"
                >
                  <FileText size={14} /> PDF Automático
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl text-xs font-bold"
                >
                  Imprimir OS
                </button>
                <button
                  onClick={() => setViewingOS(null)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Document Body */}
            <div className="border p-6 bg-slate-50 rounded-2xl overflow-y-auto max-h-[500px] print-scrollable-container">
              <div className="bg-white p-8 border text-gray-800 space-y-6 mx-auto max-w-[210mm] printable-paper-a4">
                
                {/* Header brand */}
                <div className="flex justify-between items-start border-b pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-brand-orange">{company.nomeFantasia}</h2>
                    <p className="text-[10px] text-gray-500">{company.razaoSocial} | CNPJ: {company.cnpj}</p>
                    <p className="text-[10px] text-gray-500">WhatsApp: {company.whatsApp} | Endereço: {company.endereco}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-brand-orange block tracking-widest bg-orange-50 border border-orange-100 rounded px-2 py-0.5">
                      Ordem de Serviço
                    </span>
                    <p className="text-base font-mono font-bold text-gray-950 mt-1">{viewingOS.numero}</p>
                    <p className="text-[10px] text-gray-400">Emissão: {viewingOS.dataAbertura}</p>
                  </div>
                </div>

                {/* Grid stats */}
                <div className="grid grid-cols-2 gap-4 text-xs bg-gray-50 p-4 rounded-xl">
                  <div>
                    <p className="font-bold uppercase tracking-wider text-[9px] text-gray-400">Dados do Cliente receptor</p>
                    <p className="font-semibold text-gray-950 mt-1">{getClientName(viewingOS.clienteId)}</p>
                    <p>Telefone: {viewingOS.telefone}</p>
                    <p>Endereço Execução: {viewingOS.endereco}</p>
                  </div>
                  <div>
                    <p className="font-bold uppercase tracking-wider text-[9px] text-gray-400">Equipe & Cronograma Técnico</p>
                    <p className="font-semibold text-gray-950 mt-1">Responsável: {viewingOS.tecnicoResponsavel || "Não designado"}</p>
                    <p>Agendado para: {viewingOS.dataExecucao || "Parâmetro Aberto"}</p>
                    <p>Categoria do Equipamento: {viewingOS.categoria}</p>
                    {((viewingOS.subCategorias && viewingOS.subCategorias.length > 0) || (viewingOS.pmocServices && viewingOS.pmocServices.length > 0) || (viewingOS.infraServices && viewingOS.infraServices.length > 0)) && (
                      <p className="text-[10px] text-brand-blue font-bold mt-1">
                        Sub-categorias / Serviços: {(viewingOS.subCategorias || viewingOS.pmocServices || viewingOS.infraServices || []).join(", ")}
                      </p>
                    )}
                  </div>
                </div>

                {/* Diagnostic and Execution log */}
                <div className="space-y-2 text-xs">
                  <h4 className="font-bold text-gray-800 border-b pb-1">Diagnóstico e Escopo Solicitado</h4>
                  <p className="text-gray-700 leading-relaxed font-mono whitespace-pre-wrap bg-slate-50 p-3 rounded border text-[11px]">
                    {viewingOS.tipoServico}
                  </p>
                </div>

                {/* Materials Used Panel */}
                <div className="space-y-2 text-xs">
                  <h4 className="font-bold text-gray-800 border-b pb-1">Materiais Fornecidos e Consumidos no Local</h4>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-100 text-[10px] uppercase font-bold text-gray-600">
                        <th className="p-2 border">Descrição do Material</th>
                        <th className="p-2 border text-center">Quantidade</th>
                        <th className="p-2 border text-right">Valor Unitário</th>
                        <th className="p-2 border text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewingOS.materiaisUtilizados && viewingOS.materiaisUtilizados.length > 0 ? (
                        viewingOS.materiaisUtilizados.map((it, i) => (
                          <tr key={i} className="border-b">
                            <td className="p-2 border">{it.nome}</td>
                            <td className="p-2 border text-center">{it.quantidade}</td>
                            <td className="p-2 border text-right">{formatCurrency(it.valorCobrado)}</td>
                            <td className="p-2 border text-right">{formatCurrency(it.valorCobrado * it.quantidade)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="p-4 border text-center text-gray-400 italic">
                            Nenhum material cadastrado nesta ordem
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* BEFORE AFTER PHOTOS DISPLAY IN PDF */}
                {(viewingOS.fotoAntes || viewingOS.fotoDepois) && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-gray-800 border-b pb-1">Evidência Fotográfica do Atendimento</h4>
                    <div className="grid grid-cols-2 gap-4">
                      {viewingOS.fotoAntes && (
                        <div className="border rounded-xl p-2 text-center bg-gray-50">
                          <img src={viewingOS.fotoAntes} alt="Antes" className="mx-auto h-32 w-full object-cover rounded-lg" />
                          <span className="text-[10px] text-gray-500 font-bold block mt-1 uppercase tracking-widest text-[#FF6B00]">Antes da Intervenção</span>
                        </div>
                      )}
                      {viewingOS.fotoDepois && (
                        <div className="border rounded-xl p-2 text-center bg-gray-50">
                          <img src={viewingOS.fotoDepois} alt="Depois" className="mx-auto h-32 w-full object-cover rounded-lg" />
                          <span className="text-[10px] text-gray-500 font-bold block mt-1 uppercase tracking-widest text-green-600">Serviço Concluído</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* SIGNATURES FOR PDF */}
                <div className="grid grid-cols-2 gap-8 pt-6 text-center text-xs">
                  <div className="border-t pt-2 space-y-1">
                    <div className="h-10"></div>
                    <p className="font-semibold text-gray-900">{viewingOS.tecnicoResponsavel || company.nomeFantasia}</p>
                    <p className="text-[9px] text-gray-400">Assinatura do Técnico Responsável</p>
                  </div>
                  
                  <div className="border-t pt-2 space-y-1">
                    <p className="font-mono text-center text-[10px] italic text-brand-blue min-h-10 mt-2">
                      {viewingOS.assinaturaCliente ? `✔ Aceite digital: ${viewingOS.assinaturaCliente}` : "Pendente de Assinatura Presencial"}
                    </p>
                    <p className="font-semibold text-gray-900">{getClientName(viewingOS.clienteId)}</p>
                    <p className="text-[9px] text-gray-400">Assinatura Eletrônica do Cliente</p>
                  </div>
                </div>



                {/* Real Geolocation Capture and Telemetry Visual inside PDF document */}
                {(viewingOS.latitude && viewingOS.longitude) ? (
                  <div className="border border-solid border-gray-200 p-4 rounded-xl bg-[#F9F9F9] space-y-2 mt-4 text-xs">
                    <p className="font-bold text-[#0057FF] uppercase tracking-wide text-[10px] flex items-center gap-1">
                      <Compass size={13} className="animate-spin-[spin_10s_linear_infinite]" /> Registro Georreferenciado do Navegador (GPS)
                    </p>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-white p-3 rounded-lg border border-gray-150">
                      <div>
                        <p className="text-gray-800 font-semibold text-[11px]">Coordenadas de Execução Capturadas:</p>
                        <p className="font-mono text-gray-500 text-[10px] mt-0.5">Lat: {viewingOS.latitude.toFixed(6)} | Lng: {viewingOS.longitude.toFixed(6)} {viewingOS.precisaoLocalizacao ? `(Precisão: ~${viewingOS.precisaoLocalizacao.toFixed(0)}m)` : ""}</p>
                        {viewingOS.dataHoraLocalizacao && (
                          <p className="text-[9px] text-gray-400 mt-1">⏱ Data/Hora Captura: {viewingOS.dataHoraLocalizacao}</p>
                        )}
                      </div>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${viewingOS.latitude},${viewingOS.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex self-start sm:self-auto items-center gap-1 bg-[#0057FF] text-white text-[10px] font-bold py-1.5 px-3 rounded-lg hover:bg-blue-600 transition uppercase tracking-wider"
                      >
                        <MapPin size={11} /> Abrir no Google Maps
                      </a>
                    </div>
                  </div>
                ) : (viewingOS.status === "Em execução" && viewingOS.localizacaoAtiva) ? (
                  <div className="border border-dashed border-gray-200 p-4 rounded-xl text-center bg-orange-50/50 space-y-2 mt-4 text-xs">
                    <p className="font-bold text-[#FF6B00] uppercase tracking-wide text-[10px]">Acompanhamento em Tempo Real do Técnico</p>
                    <div className="h-2 w-full bg-orange-100 rounded-full overflow-hidden relative">
                      <div className="h-full bg-[#FF6B00] rounded-full animate-pulse" style={{ width: "70%" }}></div>
                    </div>
                    <p className="text-gray-650 text-[10px]">As coordenadas de telemetria ({simulatedDistance} km restantes) estão ativas. O técnico pode registrar o ponto GPS final diretamente no card.</p>
                  </div>
                ) : null}

              </div>
            </div>

            <div className="flex justify-end pt-2 border-t print:hidden">
              <button
                onClick={() => setViewingOS(null)}
                className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl text-sm transition"
              >
                Fechar Painel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
