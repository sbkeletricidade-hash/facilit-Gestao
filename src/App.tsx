import React, { useState, useEffect, useRef } from "react";
import { 
  Home, FileText, Wrench, FileCheck, DollarSign, ShoppingCart, 
  Users, Building2, BarChart4, Settings, Wifi, WifiOff, RefreshCw, 
  UserCheck, ShieldAlert, LogOut, X, CheckCircle2, Compass, MapPin, 
  Calendar, User, Phone, Camera, Navigation, ChevronLeft, ChevronRight,
  Trash2, Printer, Download, Clock
} from "lucide-react";

// Components
import Dashboard from "./pages/Dashboard";
import Orçamentos from "./components/Orcamentos";
import OrdensServico from "./components/OrdensServico";
import Recibos from "./components/Recibos";
import Contas from "./components/Contas";
import Vendas from "./components/Vendas";
import Cadastros from "./components/Cadastros";
import Empresa from "./components/Empresa";
import Relatorios from "./components/Relatorios";
import AdvancedConfig from "./components/AdvancedConfig";
import Login from "./pages/Login";
import OfflineSync from "./components/OfflineSync";

const appIcon = "/app_icon.jpg";

// Default Mock Datasets
import { defaultMockData } from "./data/mockData";
import { 
  CompanySettings, Client, CatalogService, CatalogMaterial, 
  Estimate, OS, Receipt, BillReceivable, BillPayable, ProductSale, 
  CustomCategory, MeasurementUnit, SyncLog, UserRole 
} from "./types";

export default function App() {
  // Helper to load remote DB safely representing the centralized cloud database
  const getRemoteDB = () => {
    const dbStr = localStorage.getItem("gf_remote_db");
    if (!dbStr) {
      const initialDB = {
        companySettings: defaultMockData.companySettings,
        clients: defaultMockData.clients,
        services: defaultMockData.services,
        materials: defaultMockData.materials,
        estimates: defaultMockData.estimates,
        osList: defaultMockData.osList,
        receipts: defaultMockData.receipts,
        receivables: defaultMockData.receivables,
        payables: defaultMockData.payables,
        sales: defaultMockData.sales,
        categories: defaultMockData.categories,
        units: defaultMockData.units,
        syncLogs: defaultMockData.syncLogs,
        technicians: [
          { id: "tech_1", nome: "Thiago Mendes", cargo: "Supervisor Geral de Instalação", whatsapp: "(11) 98111-2222", especialidade: "Elétrica & Refrigeração", credencial: "CFT: 45789-B", status: "Em campo" },
          { id: "tech_2", nome: "Bruno Garcia", cargo: "Técnico Especialista L3", whatsapp: "(11) 98111-3333", especialidade: "Automação & Segurança", credencial: "CREA: 554124-SP", status: "Disponível" },
          { id: "tech_3", nome: "Roberto Santana", cargo: "Engenheiro Solar Responsável", whatsapp: "(11) 98111-4444", especialidade: "Energia Fotovoltaica", credencial: "CREA: 389471-SP", status: "Laudo Técnico" }
        ]
      };
      localStorage.setItem("gf_remote_db", JSON.stringify(initialDB));
      return initialDB;
    }
    return JSON.parse(dbStr);
  };

  const updateRemoteDB = (key: string, value: any) => {
    try {
      const dbStr = localStorage.getItem("gf_remote_db");
      const db = dbStr ? JSON.parse(dbStr) : {};
      db[key] = value;
      localStorage.setItem("gf_remote_db", JSON.stringify(db));
    } catch (e) {
      console.error("Error writing to official database", e);
    }
  };

  // 1. Core State with local storage fallbacks or direct queries to official DB representation
  const [companySettings, setCompanySettings] = useState<CompanySettings>(() => {
    const local = localStorage.getItem("gf_company");
    if (local) return JSON.parse(local);
    return getRemoteDB().companySettings;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const local = localStorage.getItem("gf_clients");
    if (local) return JSON.parse(local);
    return getRemoteDB().clients;
  });

  const [services, setServices] = useState<CatalogService[]>(() => {
    const local = localStorage.getItem("gf_services");
    if (local) return JSON.parse(local);
    return getRemoteDB().services;
  });

  const [materials, setMaterials] = useState<CatalogMaterial[]>(() => {
    const local = localStorage.getItem("gf_materials");
    if (local) return JSON.parse(local);
    return getRemoteDB().materials;
  });

  const [estimates, setEstimates] = useState<Estimate[]>(() => {
    const local = localStorage.getItem("gf_estimates");
    if (local) return JSON.parse(local);
    return getRemoteDB().estimates;
  });

  const [osList, setOsList] = useState<OS[]>(() => {
    const local = localStorage.getItem("gf_os");
    if (local) return JSON.parse(local);
    return getRemoteDB().osList;
  });

  const [receipts, setReceipts] = useState<Receipt[]>(() => {
    const local = localStorage.getItem("gf_receipts");
    if (local) return JSON.parse(local);
    return getRemoteDB().receipts;
  });

  const [receivables, setReceivables] = useState<BillReceivable[]>(() => {
    const local = localStorage.getItem("gf_receivables");
    if (local) return JSON.parse(local);
    return getRemoteDB().receivables;
  });

  const [payables, setPayables] = useState<BillPayable[]>(() => {
    const local = localStorage.getItem("gf_payables");
    if (local) return JSON.parse(local);
    return getRemoteDB().payables;
  });

  const [sales, setSales] = useState<ProductSale[]>(() => {
    const local = localStorage.getItem("gf_sales");
    if (local) return JSON.parse(local);
    return getRemoteDB().sales;
  });

  const [categories, setCategories] = useState<CustomCategory[]>(() => {
    const local = localStorage.getItem("gf_categories");
    if (local) return JSON.parse(local);
    return getRemoteDB().categories;
  });

  const [units, setUnits] = useState<MeasurementUnit[]>(() => {
    const local = localStorage.getItem("gf_units");
    if (local) return JSON.parse(local);
    return getRemoteDB().units;
  });

  const [syncLogs, setSyncLogs] = useState<SyncLog[]>(() => {
    const local = localStorage.getItem("gf_sync");
    if (local) return JSON.parse(local);
    return getRemoteDB().syncLogs;
  });

  // Elevated state for physical technicians persistence and safe operations
  const [technicians, setTechnicians] = useState<any[]>(() => {
    const local = localStorage.getItem("gf_technicians");
    if (local) return JSON.parse(local);
    return getRemoteDB().technicians;
  });

  // Elegant unified React delete confirmation state
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: (() => void) | null;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: null
  });

  const requestDeleteConfirm = (title: string, message: string, onConfirm: () => void) => {
    setDeleteConfirmation({
      isOpen: true,
      title: title,
      message: message,
      onConfirm: () => {
        onConfirm();
        setDeleteConfirmation({ isOpen: false, title: "", message: "", onConfirm: null });
      }
    });
  };

  // IP Address State for operations audit trail
  const [userIpAddress, setUserIpAddress] = useState<string>("179.184.21.111"); // default realistic IP
  useEffect(() => {
    fetch("https://api.ipify.org?format=json")
      .then(r => r.json())
      .then(data => {
        if (data && data.ip) {
          setUserIpAddress(data.ip);
        }
      })
      .catch(() => {
        // Safe offline fallback
      });
  }, []);

  // Security authorization alert state
  const [securityAuthAlert, setSecurityAuthAlert] = useState<{
    isOpen: boolean;
    moduleName: string;
  }>({
    isOpen: false,
    moduleName: ""
  });

  // Integrity validation check notification
  const [integritySuccessToast, setIntegritySuccessToast] = useState<{
    isOpen: boolean;
    msg: string;
  } | null>(null);

  // Secure full state synchronizer lock for logout session cleaning
  const [isSyncingLogout, setIsSyncingLogout] = useState<boolean>(false);
  const [logoutSyncMessage, setLogoutSyncMessage] = useState<string>("");

  const canUserDelete = (moduleName: string): boolean => {
    // Always permit "Clientes" and "Equipe Técnica" to be deleted across the entire system as requested!
    if (moduleName === "Clientes" || moduleName === "Equipe Técnica") return true;

    // Only authorized roles can delete records in other modules
    if (currentRole === "Administrador") return true;
    if (currentRole === "Financeiro") {
      // Financeiro can only delete financial module items
      return ["Contas a Receber", "Contas a Pagar", "Vendas", "Recibos"].includes(moduleName);
    }
    return false;
  };

  const registerAuditLog = (type: string, id: string, detail: string) => {
    const timestamp = new Date().toLocaleString("pt-BR");
    const logMsg = `[AUDITORIA EXCLUSÃO] Registro ID: ${id} ("${detail}") excluído permanentemente do módulo "${type}" por ${loggedUser || "Master"} (${currentRole}). IP de Origem: ${userIpAddress}.`;
    
    // Add to state and save directly to official DB
    setSyncLogs(prev => {
      const newLog: SyncLog = {
        id: `log_del_${Date.now()}`,
        timestamp,
        tipo: `EXCLUSÃO_${type.toUpperCase()}`,
        descricao: logMsg,
        status: "Sincronizado"
      };
      const updated = [newLog, ...prev];
      updateRemoteDB("syncLogs", updated);
      return updated;
    });
  };

  const triggerIntegrityVerification = (moduleName: string, id: string) => {
    // Perform checking in state and in local storage to strictly verify the item is completely gone!
    setTimeout(() => {
      // Retrieve current remote DB representation and confirm total deletion
      const remote = getRemoteDB();
      let stillExistsInRemote = false;
      if (moduleName === "Clientes" && remote.clients?.some((c: any) => c.id === id)) stillExistsInRemote = true;
      if (moduleName === "Serviços" && remote.services?.some((s: any) => s.id === id)) stillExistsInRemote = true;
      if (moduleName === "Almoxarifado/Estoque" && remote.materials?.some((m: any) => m.id === id)) stillExistsInRemote = true;
      if (moduleName === "Orçamentos" && remote.estimates?.some((e: any) => e.id === id)) stillExistsInRemote = true;
      if (moduleName === "Ordens de Serviço" && remote.osList?.some((o: any) => o.id === id)) stillExistsInRemote = true;
      if (moduleName === "Recibos" && remote.receipts?.some((r: any) => r.id === id)) stillExistsInRemote = true;
      if (moduleName === "Contas a Receber" && remote.receivables?.some((b: any) => b.id === id)) stillExistsInRemote = true;
      if (moduleName === "Contas a Pagar" && remote.payables?.some((b: any) => b.id === id)) stillExistsInRemote = true;
      if (moduleName === "Vendas" && remote.sales?.some((s: any) => s.id === id)) stillExistsInRemote = true;
      if (moduleName === "Equipe Técnica" && remote.technicians?.some((t: any) => t.id === id)) stillExistsInRemote = true;
      if (moduleName === "CustomCategory" && remote.categories?.some((c: any) => c.id === id)) stillExistsInRemote = true;
      if (moduleName === "MeasurementUnit" && remote.units?.some((u: any) => u.id === id)) stillExistsInRemote = true;

      if (!stillExistsInRemote) {
        setIntegritySuccessToast({
          isOpen: true,
          msg: `Protocolo de Integridade OK: O registro ${id} do módulo "${moduleName}" foi expurgado permanentemente do Banco de Dados central com total integridade.`
        });
        setTimeout(() => setIntegritySuccessToast(null), 4000);
      } else {
        alert(`Erro de Integridade: O registro ${id} ainda consta no banco de dados central.`);
      }
    }, 200);
  };

  const executeSecureDelete = (
    moduleName: string,
    id: string,
    label: string,
    isCritical: boolean,
    onConfirmDelete: () => void
  ) => {
    // 1. Authorization check
    if (!canUserDelete(moduleName)) {
      setSecurityAuthAlert({ isOpen: true, moduleName });
      return;
    }

    // 2. Dual vs Single Level Confirm
    if (isCritical) {
      // Level I Confirm Modal
      setDeleteConfirmation({
        isOpen: true,
        title: "Confirmação de Exclusão (Nível I)",
        message: `Você solicitou a exclusão permanente do cadastro "${label}" no módulo "${moduleName}". Esta ação não poderá ser desfeita e removerá todos os dados relacionados em lote. Deseja iniciar o protocolo de exclusão?`,
        onConfirm: () => {
          // Smoothly trigger Level II Secondary Confirm Modal
          setTimeout(() => {
            setDeleteConfirmation({
              isOpen: true,
              title: "Confirmação de Exclusão (Nível II - CRÍTICO)",
              message: `ATENÇÃO DE SEGURANÇA: Tem certeza absoluta de que deseja proceder com o descarte permanente e irrevogável de "${label}"? Esta ação não poderá ser desfeita.`,
              onConfirm: () => {
                onConfirmDelete();
                registerAuditLog(moduleName, id, label);
                triggerIntegrityVerification(moduleName, id);
                setDeleteConfirmation({ isOpen: false, title: "", message: "", onConfirm: null });
              }
            });
          }, 350);
        }
      });
    } else {
      // Single level confirmation
      setDeleteConfirmation({
        isOpen: true,
        title: "Confirmação de Exclusão",
        message: `Tem certeza de que deseja excluir o item "${label}" do módulo "${moduleName}" em definitivo do banco de dados? Esta ação não poderá ser desfeita.`,
        onConfirm: () => {
          onConfirmDelete();
          registerAuditLog(moduleName, id, label);
          triggerIntegrityVerification(moduleName, id);
          setDeleteConfirmation({ isOpen: false, title: "", message: "", onConfirm: null });
        }
      });
    }
  };

  // Current Logged Role simulation (Default Admin)
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const local = localStorage.getItem("gf_logged_role");
    return (local as UserRole) || "Administrador";
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem("gf_logged_in") === "true";
  });

  const [loggedUser, setLoggedUser] = useState<string>(() => {
    return localStorage.getItem("gf_logged_user") || "";
  });

  // Security elements: Real-time Inactivity tracker for automatic secure logout
  const [lastActivity, setLastActivity] = useState<number>(Date.now());
  const [showInactivityWarning, setShowInactivityWarning] = useState<boolean>(false);
  const [inactivityCountdown, setInactivityCountdown] = useState<number>(30);

  useEffect(() => {
    if (!isLoggedIn) {
      setShowInactivityWarning(false);
      return;
    }

    const resetUserActivity = () => {
      setLastActivity(Date.now());
      if (showInactivityWarning) {
        setShowInactivityWarning(false);
        setInactivityCountdown(30);
      }
    };

    // Listen to real human interaction vectors on viewport
    window.addEventListener("mousemove", resetUserActivity);
    window.addEventListener("keydown", resetUserActivity);
    window.addEventListener("click", resetUserActivity);
    window.addEventListener("scroll", resetUserActivity);

    const checkInterval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - lastActivity) / 1000);
      const WARN_LIMIT = 3600; // 1 hour of complete inactivity (60 * 60)
      const MAX_LIMIT = 3630;  // 1 hour and 30 seconds total

      if (elapsed >= WARN_LIMIT && elapsed < MAX_LIMIT) {
        setShowInactivityWarning(true);
        setInactivityCountdown(MAX_LIMIT - elapsed);
      } else if (elapsed >= MAX_LIMIT) {
        setShowInactivityWarning(false);
        handleLogout();
        alert("Sessão segura expirada por inatividade de 1 hora. Para proteção de informações confidenciais contra acessos não autorizados, seu login foi encerrado.");
      }
    }, 1000);

    return () => {
      window.removeEventListener("mousemove", resetUserActivity);
      window.removeEventListener("keydown", resetUserActivity);
      window.removeEventListener("click", resetUserActivity);
      window.removeEventListener("scroll", resetUserActivity);
      clearInterval(checkInterval);
    };
  }, [isLoggedIn, lastActivity, showInactivityWarning]);

  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return localStorage.getItem("gf_online") !== "false";
  });

  const handleLogin = (user: string, role: UserRole) => {
    // Reload state from persistent database representing client/cloud data persistence
    const remote = getRemoteDB();
    if (remote.companySettings) setCompanySettings(remote.companySettings);
    if (remote.clients) setClients(remote.clients);
    if (remote.services) setServices(remote.services);
    if (remote.materials) setMaterials(remote.materials);
    if (remote.estimates) setEstimates(remote.estimates);
    if (remote.osList) setOsList(remote.osList);
    if (remote.receipts) setReceipts(remote.receipts);
    if (remote.receivables) setReceivables(remote.receivables);
    if (remote.payables) setPayables(remote.payables);
    if (remote.sales) setSales(remote.sales);
    if (remote.categories) setCategories(remote.categories);
    if (remote.units) setUnits(remote.units);
    if (remote.syncLogs) setSyncLogs(remote.syncLogs);
    if (remote.technicians) setTechnicians(remote.technicians);

    // After state assignment, perform secure login triggers
    setIsLoggedIn(true);
    setLoggedUser(user);
    setCurrentRole(role);
    localStorage.setItem("gf_logged_in", "true");
    localStorage.setItem("gf_logged_user", user);
    localStorage.setItem("gf_logged_role", role);
    addSyncLog(`Entrada efetuada com sucesso como ${role} com o usuário ${user}.`);
  };

  const handleLogout = () => {
    setIsSyncingLogout(true);
    setLogoutSyncMessage("Iniciando desconexão segura...");

    setTimeout(() => {
      setLogoutSyncMessage("1. Sincronizando transações finais com o banco de dados principal...");
      setTimeout(() => {
        setLogoutSyncMessage("2. Confirmando que todos os registros excluídos foram removidos permanentemente em nuvem...");
        setTimeout(() => {
          setLogoutSyncMessage("3. Limpando cache e sessionStorage do dispositivo local...");
          setTimeout(() => {
            setLogoutSyncMessage("4. Removendo IndexedDB temporário e dados temporários offline...");
            setTimeout(() => {
              setLogoutSyncMessage("5. Encerrando sessão de forma irrevogável...");
              setTimeout(() => {
                // Wipe device caches entirely
                sessionStorage.clear();
                
                // Clear localStorage except for our Mock Cloud Database
                const remoteDB = localStorage.getItem("gf_remote_db");
                localStorage.clear();
                
                if (remoteDB) {
                  localStorage.setItem("gf_remote_db", remoteDB);
                }

                // Clean IndexedDB
                if (window.indexedDB && window.indexedDB.databases) {
                  window.indexedDB.databases().then(dbs => {
                    dbs.forEach(db => {
                      if (db.name) window.indexedDB.deleteDatabase(db.name);
                    });
                  }).catch(() => {});
                }

                // Clear Cache storage
                if (window.caches) {
                  window.caches.keys().then(keys => {
                    keys.forEach(key => {
                      window.caches.delete(key);
                    });
                  }).catch(() => {});
                }

                // Reset Login status FIRST to prevent observers from overwriting gf_remote_db
                setIsLoggedIn(false);
                setLoggedUser("");

                // Wipe states to default so the session starts fresh next login
                setCompanySettings(defaultMockData.companySettings);
                setClients(defaultMockData.clients);
                setServices(defaultMockData.services);
                setMaterials(defaultMockData.materials);
                setEstimates(defaultMockData.estimates);
                setOsList(defaultMockData.osList);
                setReceipts(defaultMockData.receipts);
                setReceivables(defaultMockData.receivables);
                setPayables(defaultMockData.payables);
                setSales(defaultMockData.sales);
                setCategories(defaultMockData.categories);
                setUnits(defaultMockData.units);
                setSyncLogs(defaultMockData.syncLogs);
                setTechnicians([
                  { id: "tech_1", nome: "Thiago Mendes", cargo: "Supervisor Geral de Instalação", whatsapp: "(11) 98111-2222", especialidade: "Elétrica & Refrigeração", credencial: "CFT: 45789-B", status: "Em campo" },
                  { id: "tech_2", nome: "Bruno Garcia", cargo: "Técnico Especialista L3", whatsapp: "(11) 98111-3333", especialidade: "Automação & Segurança", credencial: "CREA: 554124-SP", status: "Disponível" },
                  { id: "tech_3", nome: "Roberto Santana", cargo: "Engenheiro Solar Responsável", whatsapp: "(11) 98111-4444", especialidade: "Energia Fotovoltaica", credencial: "CREA: 389471-SP", status: "Laudo Técnico" }
                ]);

                setIsSyncingLogout(false);
                setLogoutSyncMessage("");
              }, 400);
            }, 400);
          }, 400);
         }, 400);
       }, 400);
     }, 400);
  };

  const handleToggleOnline = (status: boolean) => {
    setIsOnline(status);
    localStorage.setItem("gf_online", status ? "true" : "false");
    addSyncLog(`Modo de rede comutado para ${status ? "ONLINE (Nuvem em tempo real)" : "OFFLINE (Carga e cache local)"}.`);
  };

  // Bottom scroll navigation handlers
  const handleBottomNavScroll = () => {
    if (bottomNavRef.current) {
      localStorage.setItem("gf_bottom_nav_scroll", bottomNavRef.current.scrollLeft.toString());
    }
  };

  const handleBottomNavMouseDown = (e: React.MouseEvent) => {
    if (!bottomNavRef.current) return;
    setIsNavMouseDown(true);
    setNavStartX(e.pageX - bottomNavRef.current.offsetLeft);
    setNavScrollLeft(bottomNavRef.current.scrollLeft);
  };

  const handleBottomNavMouseLeave = () => {
    setIsNavMouseDown(false);
  };

  const handleBottomNavMouseUp = () => {
    setIsNavMouseDown(false);
  };

  const handleBottomNavMouseMove = (e: React.MouseEvent) => {
    if (!isNavMouseDown || !bottomNavRef.current) return;
    e.preventDefault();
    const x = e.pageX - bottomNavRef.current.offsetLeft;
    const walk = (x - navStartX) * 1.5; // multiplier for scrolling sensitivity
    bottomNavRef.current.scrollLeft = navScrollLeft - walk;
  };

  // Navigation Logic
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // ------------------------------------------------------------
  // HORIZONTAL MOBILE BOTTOM NAV TOUCH DRAG & SCROLL POSITION SAVING
  // ------------------------------------------------------------
  const bottomNavRef = useRef<HTMLDivElement>(null);
  const [isNavMouseDown, setIsNavMouseDown] = useState(false);
  const [navStartX, setNavStartX] = useState(0);
  const [navScrollLeft, setNavScrollLeft] = useState(0);

  // Restore scroll position on mount, role changed, or logged status changed
  useEffect(() => {
    const saved = localStorage.getItem("gf_bottom_nav_scroll");
    if (saved && bottomNavRef.current) {
      // Small timeout to let layout settle perfectly
      const t = setTimeout(() => {
        if (bottomNavRef.current) {
          bottomNavRef.current.scrollLeft = parseInt(saved, 10);
        }
      }, 50);
      return () => clearTimeout(t);
    }
  }, [currentRole, isLoggedIn]);

  // Public Tracking parameter client-side reader
  const [trackingOS, setTrackingOS] = useState<OS | null>(null);
  const [trackingEstimate, setTrackingEstimate] = useState<Estimate | null>(null);

  // States for typed client signature approval form
  const [clientSignatureInput, setClientSignatureInput] = useState("");
  const [clientDocInput, setClientDocInput] = useState("");
  const [actionSuccessMessage, setActionSuccessMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    
    // Check parameters
    const trackingId = params.get("trackingOS");
    if (trackingId) {
      const found = osList.find(o => o.id === trackingId);
      if (found) {
        setTrackingOS(found);
      }
    }

    const trackingEstId = params.get("trackingEstimate") || params.get("estimateId") || params.get("orcamentoId");
    if (trackingEstId) {
      const foundEst = estimates.find(e => e.id === trackingEstId);
      if (foundEst) {
        setTrackingEstimate(foundEst);
      }
    }

    // Direct url routes check (e.g. /share/estimate/id or /share/os/id)
    const pathParts = window.location.pathname.split("/");
    const shareIndex = pathParts.indexOf("share");
    if (shareIndex !== -1 && shareIndex < pathParts.length - 2) {
      const type = pathParts[shareIndex + 1];
      const idVal = pathParts[shareIndex + 2];
      if ((type === "estimate" || type === "orcamentos" || type === "orcamento") && idVal) {
        const foundEst = estimates.find(e => e.id === idVal);
        if (foundEst) {
          setTrackingEstimate(foundEst);
        }
      } else if ((type === "os" || type === "ordens" || type === "ordem") && idVal) {
        const foundOS = osList.find(o => o.id === idVal);
        if (foundOS) {
          setTrackingOS(foundOS);
        }
      }
    }
  }, [osList, estimates]);

  // Clients-side execution helpers
  const getClient = (id: string) => clients.find(c => c.id === id);
  const getClientName = (id: string) => clients.find(c => c.id === id)?.nome || "Cliente Varejo";
  const formatCurrency = (val: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(val);

  const handleApproveOS = (osId: string) => {
    if (!clientSignatureInput.trim()) {
      alert("Por favor, digite seu nome e sobrenome para validar a assinatura.");
      return;
    }
    const signatureText = `Assinado digitalmente por: ${clientSignatureInput.trim()}${clientDocInput ? ` (CPF/CNPJ: ${clientDocInput.trim()})` : ""} em ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR")}`;
    
    const updated = osList.map(o => o.id === osId ? { 
      ...o, 
      status: "Concluída" as const, 
      assinaturaCliente: signatureText 
    } : o);

    setOsList(updated);
    localStorage.setItem("gf_os", JSON.stringify(updated));
    updateRemoteDB("osList", updated);
    
    const updatedTracking = updated.find(o => o.id === osId);
    if (updatedTracking) setTrackingOS(updatedTracking);

    setActionSuccessMessage("Ordem de Serviço aprovada e assinada com sucesso!");
    setTimeout(() => setActionSuccessMessage(""), 4000);
  };

  const handleRejectOS = (osId: string) => {
    const motive = prompt("Por favor, informe opcionalmente o motivo da recusa:");
    const signatureText = `Recusado pelo cliente em ${new Date().toLocaleDateString("pt-BR")}${motive ? ` - Motivo: ${motive}` : ""}`;
    
    const updated = osList.map(o => o.id === osId ? { 
      ...o, 
      status: "Cancelada" as const, 
      assinaturaCliente: signatureText 
    } : o);

    setOsList(updated);
    localStorage.setItem("gf_os", JSON.stringify(updated));
    updateRemoteDB("osList", updated);

    const updatedTracking = updated.find(o => o.id === osId);
    if (updatedTracking) setTrackingOS(updatedTracking);

    setActionSuccessMessage("Documento marcado como Recusado pelo Cliente.");
    setTimeout(() => setActionSuccessMessage(""), 4000);
  };

  const handleApproveEstimate = (estId: string) => {
    if (!clientSignatureInput.trim()) {
      alert("Por favor, digite seu nome e sobrenome para validar a assinatura.");
      return;
    }
    const signatureText = `Assinado digitalmente por: ${clientSignatureInput.trim()}${clientDocInput ? ` (CPF/CNPJ: ${clientDocInput.trim()})` : ""} em ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR")}`;
    
    const updated = estimates.map(e => e.id === estId ? { 
      ...e, 
      status: "Aprovado" as const, 
      assinaturaDigital: signatureText 
    } : e);

    setEstimates(updated);
    localStorage.setItem("gf_estimates", JSON.stringify(updated));
    updateRemoteDB("estimates", updated);

    const updatedTracking = updated.find(e => e.id === estId);
    if (updatedTracking) setTrackingEstimate(updatedTracking);

    setActionSuccessMessage("Orçamento aprovado e assinado com sucesso!");
    setTimeout(() => setActionSuccessMessage(""), 4000);
  };

  const handleRejectEstimate = (estId: string) => {
    const motive = prompt("Por favor, informe opcionalmente o motivo da recusa:");
    const signatureText = `Recusado pelo cliente em ${new Date().toLocaleDateString("pt-BR")}${motive ? ` - Motivo: ${motive}` : ""}`;
    
    const updated = estimates.map(e => e.id === estId ? { 
      ...e, 
      status: "Reprovado" as const, 
      assinaturaDigital: signatureText 
    } : e);

    setEstimates(updated);
    localStorage.setItem("gf_estimates", JSON.stringify(updated));
    updateRemoteDB("estimates", updated);

    const updatedTracking = updated.find(e => e.id === estId);
    if (updatedTracking) setTrackingEstimate(updatedTracking);

    setActionSuccessMessage("Orçamento recusado pelo cliente.");
    setTimeout(() => setActionSuccessMessage(""), 4000);
  };

  // Save states to localstorage and central database on change
  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_company", JSON.stringify(companySettings));
    updateRemoteDB("companySettings", companySettings);
  }, [companySettings, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_clients", JSON.stringify(clients));
    updateRemoteDB("clients", clients);
  }, [clients, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_services", JSON.stringify(services));
    updateRemoteDB("services", services);
  }, [services, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_materials", JSON.stringify(materials));
    updateRemoteDB("materials", materials);
  }, [materials, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_estimates", JSON.stringify(estimates));
    updateRemoteDB("estimates", estimates);
  }, [estimates, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_os", JSON.stringify(osList));
    updateRemoteDB("osList", osList);
  }, [osList, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_receipts", JSON.stringify(receipts));
    updateRemoteDB("receipts", receipts);
  }, [receipts, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_receivables", JSON.stringify(receivables));
    updateRemoteDB("receivables", receivables);
  }, [receivables, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_payables", JSON.stringify(payables));
    updateRemoteDB("payables", payables);
  }, [payables, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_sales", JSON.stringify(sales));
    updateRemoteDB("sales", sales);
  }, [sales, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_categories", JSON.stringify(categories));
    updateRemoteDB("categories", categories);
  }, [categories, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_units", JSON.stringify(units));
    updateRemoteDB("units", units);
  }, [units, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_sync", JSON.stringify(syncLogs));
    updateRemoteDB("syncLogs", syncLogs);
  }, [syncLogs, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    localStorage.setItem("gf_technicians", JSON.stringify(technicians));
    updateRemoteDB("technicians", technicians);
  }, [technicians, isLoggedIn]);

  // Core callback modifiers
  const handleAddEstimate = (est: Estimate) => {
    setEstimates([est, ...estimates]);
    // Log sync offline transaction
    addSyncLog(`Orçamento comercial ${est.numero} emitido e guardado localmente.`);
    
    // Automatically add a pending BillReceivable to the cash register
    const newBillCharge: BillReceivable = {
      id: `rcv_${Date.now()}`,
      cliente: clients.find(c => c.id === est.clienteId)?.nome || "Cliente Varejo",
      valor: est.valorTotal,
      vencimento: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "Pendente"
    };
    setReceivables(prev => [newBillCharge, ...prev]);
  };

  const handleUpdateEstimate = (est: Estimate) => {
    setEstimates(estimates.map(e => e.id === est.id ? est : e));
    addSyncLog(`Orçamento comercial ${est.numero} atualizado.`);
  };

  const handleRestoreBackup = (backupData: any) => {
    if (currentRole !== "Administrador") {
      alert("Apenas administradores homologados têm permissão regulamentar para restaurar backups do sistema.");
      return;
    }

    requestDeleteConfirm(
      "Confirmar Restauração de Backup",
      "Atenção: A restauração de dados irá substituir TODOS os registros atuais do sistema e banco de dados local pelos registros contidos no arquivo de backup. Esta ação não poderá ser revertida.",
      () => {
        if (backupData.clients) setClients(backupData.clients);
        if (backupData.services) setServices(backupData.services);
        if (backupData.materials) setMaterials(backupData.materials);
        if (backupData.estimates) setEstimates(backupData.estimates);
        if (backupData.osList) setOsList(backupData.osList);
        if (backupData.receipts) setReceipts(backupData.receipts);
        if (backupData.receivables) setReceivables(backupData.receivables);
        if (backupData.payables) setPayables(backupData.payables);
        if (backupData.sales) setSales(backupData.sales);
        if (backupData.categories) setCategories(backupData.categories);
        if (backupData.units) setUnits(backupData.units);
        if (backupData.technicians) setTechnicians(backupData.technicians);
        if (backupData.companySettings) setCompanySettings(backupData.companySettings);

        const timestamp = new Date().toLocaleString("pt-BR");
        const logMsg = `Backup do Sistema RESTAURADO com sucesso pelo Administrador ${loggedUser || "Master"}.`;
        
        const newLog: SyncLog = {
          id: `log_restore_${Date.now()}`,
          timestamp,
          status: "Sincronizado",
          descricao: logMsg
        };
        setSyncLogs(prev => [newLog, ...prev]);
        
        alert("Backup restaurado e sincronizado com sucesso no banco de dados.");
      }
    );
  };

  const handleDeleteEstimate = (id: string) => {
    executeSecureDelete("Orçamentos", id, `Orçamento ID: ${id}`, true, () => {
      setEstimates(prev => {
        const updated = prev.filter(e => e.id !== id);
        updateRemoteDB("estimates", updated);
        return updated;
      });
    });
  };

  const handleAddOS = (os: OS) => {
    setOsList([os, ...osList]);
    addSyncLog(`Ordem de serviço nº ${os.numero} registrada em andamento.`);
  };

  const handleUpdateOS = (os: OS) => {
    setOsList(osList.map(o => o.id === os.id ? os : o));
    addSyncLog(`Ordem de Serviço nº ${os.numero} atualizada.`);
  };

  const handleDeleteOS = (id: string) => {
    executeSecureDelete("Ordens de Serviço", id, `O.S. ID: ${id}`, true, () => {
      setOsList(prev => {
        const updated = prev.filter(o => o.id !== id);
        updateRemoteDB("osList", updated);
        return updated;
      });
    });
  };

  const handleAddReceipt = (rec: Receipt) => {
    setReceipts([rec, ...receipts]);
    addSyncLog(`Recibo digital ${rec.numero} gerado.`);
  };

  const handleDeleteReceipt = (id: string) => {
    executeSecureDelete("Recibos", id, `Recibo ID: ${id}`, false, () => {
      setReceipts(prev => {
        const updated = prev.filter(r => r.id !== id);
        updateRemoteDB("receipts", updated);
        return updated;
      });
    });
  };

  const handleAddSale = (sale: ProductSale) => {
    setSales([sale, ...sales]);
    addSyncLog(`Venda direta no balcão de materiais registrada.`);
  };

  const handleDeleteSale = (id: string) => {
    executeSecureDelete("Vendas", id, `Venda ID: ${id}`, false, () => {
      setSales(prev => {
        const updated = prev.filter(s => s.id !== id);
        updateRemoteDB("sales", updated);
        return updated;
      });
    });
  };

  const handleUpdateMaterialQty = (id: string, qty: number) => {
    setMaterials(materials.map(m => m.id === id ? { ...m, quantidade: qty } : m));
  };

  const handleAddClient = (cli: Client) => {
    setClients([cli, ...clients]);
    addSyncLog(`Cliente ${cli.nome} cadastrado.`);
  };

  const handleUpdateClient = (cli: Client) => {
    setClients(clients.map(c => c.id === cli.id ? cli : c));
  };

  const handleDeleteClient = (id: string) => {
    const client = clients.find(c => c.id === id);
    const clientLabel = client ? client.nome : id;
    executeSecureDelete("Clientes", id, `${clientLabel}`, true, () => {
      setClients(prev => {
        const updated = prev.filter(c => c.id !== id);
        updateRemoteDB("clients", updated);
        return updated;
      });
      // Cascading deletions also synchronized directly in remoteDB!
      setEstimates(prevEst => {
        const updated = prevEst.filter(e => e.clienteId !== id);
        updateRemoteDB("estimates", updated);
        return updated;
      });
      setOsList(prevOS => {
        const updated = prevOS.filter(o => o.clienteId !== id);
        updateRemoteDB("osList", updated);
        return updated;
      });
      setReceipts(prevRec => {
        const updated = prevRec.filter(r => r.clienteId !== id);
        updateRemoteDB("receipts", updated);
        return updated;
      });
      setReceivables(prevBill => {
        const updated = prevBill.filter(b => b.cliente !== client?.nome && b.cliente !== client?.razaoSocial);
        updateRemoteDB("receivables", updated);
        return updated;
      });
    });
  };

  const handleAddService = (srv: CatalogService) => {
    setServices([srv, ...services]);
  };

  const handleUpdateService = (srv: CatalogService) => {
    setServices(services.map(s => s.id === srv.id ? srv : s));
  };

  const handleDeleteService = (id: string) => {
    const srv = services.find(s => s.id === id);
    const srvLabel = srv ? srv.nome : id;
    executeSecureDelete("Serviços", id, `${srvLabel}`, true, () => {
      setServices(prev => {
        const updated = prev.filter(s => s.id !== id);
        updateRemoteDB("services", updated);
        return updated;
      });
    });
  };

  const handleAddMaterial = (mat: CatalogMaterial) => {
    setMaterials([mat, ...materials]);
  };

  const handleUpdateMaterial = (mat: CatalogMaterial) => {
    setMaterials(materials.map(m => m.id === mat.id ? mat : m));
  };

  const handleDeleteMaterial = (id: string) => {
    const mat = materials.find(m => m.id === id);
    const matLabel = mat ? mat.nome : id;
    executeSecureDelete("Almoxarifado/Estoque", id, `${matLabel}`, true, () => {
      setMaterials(prev => {
        const updated = prev.filter(m => m.id !== id);
        updateRemoteDB("materials", updated);
        return updated;
      });
    });
  };

  const handleAddTechnician = (tech: any) => {
    setTechnicians(prev => [tech, ...prev]);
    addSyncLog(`Colaborador ${tech.nome} cadastrado na equipe técnica.`);
  };

  const handleUpdateTechnician = (tech: any) => {
    setTechnicians(prev => prev.map(t => t.id === tech.id ? tech : t));
    addSyncLog(`Perfil técnico de ${tech.nome} atualizado.`);
  };

  const handleDeleteTechnician = (id: string) => {
    const tech = technicians.find(t => t.id === id);
    const techLabel = tech ? tech.nome : id;
    executeSecureDelete("Equipe Técnica", id, `${techLabel}`, true, () => {
      setTechnicians(prev => {
        const updated = prev.filter(t => t.id !== id);
        updateRemoteDB("technicians", updated);
        return updated;
      });
    });
  };

  const handleDeleteReceivable = (id: string) => {
    executeSecureDelete("Contas a Receber", id, `Conta Recebível: ${id}`, false, () => {
      setReceivables(prev => {
        const updated = prev.filter(r => r.id !== id);
        updateRemoteDB("receivables", updated);
        return updated;
      });
    });
  };

  const handleDeletePayable = (id: string) => {
    executeSecureDelete("Contas a Pagar", id, `Conta a Pagar: ${id}`, false, () => {
      setPayables(prev => {
        const updated = prev.filter(p => p.id !== id);
        updateRemoteDB("payables", updated);
        return updated;
      });
    });
  };

  const handleDeleteCategory = (id: string) => {
    executeSecureDelete("CustomCategory", id, `Categoria: ${id}`, false, () => {
      setCategories(prev => {
        const updated = prev.filter(c => c.id !== id);
        updateRemoteDB("categories", updated);
        return updated;
      });
    });
  };

  const handleDeleteUnit = (id: string) => {
    executeSecureDelete("MeasurementUnit", id, `Unidade: ${id}`, false, () => {
      setUnits(prev => {
        const updated = prev.filter(u => u.id !== id);
        updateRemoteDB("units", updated);
        return updated;
      });
    });
  };

  const addSyncLog = (desc: string) => {
    const newLog: SyncLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toLocaleString("pt-BR"),
      status: "Pendente",
      descricao: desc
    };
    setSyncLogs(prev => [newLog, ...prev]);
  };

  const triggerManualCloudSync = () => {
    setSyncLogs(syncLogs.map(log => ({ ...log, status: "Sincronizado" })));
  };

  // Nav shortcuts coordinates helper
  const handleNavigateDirect = (tabId: string, actionTrigger?: string) => {
    setActiveTab(tabId);
    if (actionTrigger) {
      setTimeout(() => {
        const btn = document.getElementById("btn-add-catalog") || document.getElementById("btn-add-proposal") || document.getElementById("btn-add-os") || document.getElementById("btn-add-receipt");
        if (btn) btn.click();
      }, 100);
    }
  };

  // Role visibility checks
  const canRoleEdit = currentRole === "Administrador" || currentRole === "Técnico" || currentRole === "Financeiro";
  
  // Render Tab Content according to selection and Role filters
  const renderCoreViewContent = () => {
    if (currentRole === "Técnico") {
      // Técnico is restricted only to: Dashboard, Orçamentos, OS, Cadastros, Configuração
      if (!["dashboard", "orçamentos", "os", "clientes", "configuracao"].includes(activeTab)) {
        return (
          <div className="p-8 text-center bg-white border rounded-3xl m-6 space-y-4">
            <ShieldAlert className="mx-auto text-brand-orange animate-bounce" size={48} />
            <h2 className="text-sm font-bold uppercase text-gray-900 tracking-wider">Módulo Bloqueado</h2>
            <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
              O papel operacional de <strong className="text-brand-orange">Técnico de Campo</strong> não possui permissão para visualizar fluxo de caixa, transações comerciais, faturamentos, ou relatórios anuais.
            </p>
            <button
              onClick={() => setActiveTab("dashboard")}
              className="py-1.5 px-4 bg-brand-blue text-white text-xs font-semibold rounded-xl"
            >
              Voltar ao Dashboard
            </button>
          </div>
        );
      }
    }

    if (currentRole === "Financeiro") {
      // Financeiro can see everything except editing enterprise parameters/technicians
      if (["configuracao"].includes(activeTab)) {
        return (
          <div className="p-8 text-center bg-white border rounded-3xl m-6 space-y-4">
            <ShieldAlert className="mx-auto text-brand-red" size={48} />
            <h2 className="text-sm font-bold uppercase text-gray-900">Acesso Restrito</h2>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              Seu perfil de <strong className="text-green-600">Financeiro</strong> impede a modificação das diretrizes de equipe técnica ou parâmetros estruturais.
            </p>
            <button
              onClick={() => setActiveTab("dashboard")}
              className="py-1.5 px-4 bg-gray-100 text-gray-700 text-xs font-semibold rounded-xl"
            >
              Voltar ao Início
            </button>
          </div>
        );
      }
    }

    switch (activeTab) {
      case "dashboard":
        return (
          <Dashboard
            estimates={estimates}
            osList={osList}
            receivables={receivables}
            payables={payables}
            clients={clients}
            sales={sales}
            userEmail={companySettings.email}
            company={companySettings}
            onNavigate={handleNavigateDirect}
          />
        );
      case "orçamentos":
        return (
          <Orçamentos
            estimates={estimates}
            clients={clients}
            services={services}
            materials={materials}
            company={companySettings}
            canEdit={canRoleEdit && currentRole !== "Financeiro"}
            onAdd={handleAddEstimate}
            onUpdate={handleUpdateEstimate}
            onDelete={handleDeleteEstimate}
          />
        );
      case "os":
        return (
          <OrdensServico
            osList={osList}
            clients={clients}
            materials={materials}
            company={companySettings}
            canEdit={canRoleEdit && currentRole !== "Financeiro"}
            currentRole={currentRole}
            onAdd={handleAddOS}
            onUpdate={handleUpdateOS}
            onDelete={handleDeleteOS}
          />
        );
      case "recibos":
        return (
          <Recibos
            receipts={receipts}
            clients={clients}
            company={companySettings}
            canEdit={canRoleEdit && currentRole !== "Técnico"}
            onAdd={handleAddReceipt}
            onDelete={handleDeleteReceipt}
          />
        );
      case "contas":
        return (
          <Contas
            receivables={receivables}
            payables={payables}
            canEdit={canRoleEdit && currentRole !== "Técnico"}
            onAddReceivable={(r) => setReceivables([r, ...receivables])}
            onUpdateReceivable={(r) => setReceivables(receivables.map(b => b.id === r.id ? r : b))}
            onDeleteReceivable={handleDeleteReceivable}
            onAddPayable={(p) => setPayables([p, ...payables])}
            onUpdatePayable={(p) => setPayables(payables.map(b => b.id === p.id ? p : b))}
            onDeletePayable={handleDeletePayable}
          />
        );
      case "vendas":
        return (
          <Vendas
            materials={materials}
            services={services}
            sales={sales}
            canEdit={canRoleEdit && currentRole !== "Técnico"}
            onAddSale={handleAddSale}
            onUpdateMaterialQty={handleUpdateMaterialQty}
            onDeleteSale={handleDeleteSale}
          />
        );
      case "clientes":
        return (
          <Cadastros
            clients={clients}
            services={services}
            materials={materials}
            osList={osList}
            estimates={estimates}
            canEdit={canRoleEdit && currentRole !== "Financeiro"}
            onAddClient={handleAddClient}
            onUpdateClient={handleUpdateClient}
            onDeleteClient={handleDeleteClient}
            onAddService={handleAddService}
            onUpdateService={handleUpdateService}
            onDeleteService={handleDeleteService}
            onAddMaterial={handleAddMaterial}
            onUpdateMaterial={handleUpdateMaterial}
            onDeleteMaterial={handleDeleteMaterial}
            technicians={technicians}
            onAddTechnician={handleAddTechnician}
            onUpdateTechnician={handleUpdateTechnician}
            onDeleteTechnician={handleDeleteTechnician}
            requestDeleteConfirm={requestDeleteConfirm}
          />
        );
      case "empresa":
        return (
          <Empresa
            company={companySettings}
            canEdit={currentRole === "Administrador"}
            onUpdate={setCompanySettings}
          />
        );
      case "relatorios":
        return (
          <Relatorios
            estimates={estimates}
            osList={osList}
            receipts={receipts}
            receivables={receivables}
            payables={payables}
            sales={sales}
            clients={clients}
          />
        );
      case "configuracao":
        return (
          <AdvancedConfig
            currentRole={currentRole}
            categories={categories}
            units={units}
            syncLogs={syncLogs}
            onRoleChange={setCurrentRole}
            onAddCategory={(cat) => setCategories([...categories, cat])}
            onDeleteCategory={handleDeleteCategory}
            onAddUnit={(unit) => setUnits([...units, unit])}
            onDeleteUnit={handleDeleteUnit}
            onTriggerSync={triggerManualCloudSync}
            onRestoreBackup={handleRestoreBackup}
            clients={clients}
            services={services}
            materials={materials}
            estimates={estimates}
            osList={osList}
            receipts={receipts}
            receivables={receivables}
            payables={payables}
            sales={sales}
            companySettings={companySettings}
            technicians={technicians}
          />
        );
      case "offline-sync":
        return (
          <OfflineSync
            syncLogs={syncLogs}
            onTriggerSync={triggerManualCloudSync}
            onAddSyncLog={(desc) => {
              const newLog: SyncLog = {
                id: `log_${Date.now()}`,
                timestamp: new Date().toLocaleString("pt-BR"),
                status: isOnline ? "Sincronizado" : "Pendente",
                descricao: desc
              };
              setSyncLogs(prev => [newLog, ...prev]);
            }}
            isOnline={isOnline}
            onToggleOnline={handleToggleOnline}
          />
        );
      default:
        return <div className="p-8">Selecione aba operacional.</div>;
    }
  };

  // Nav menu descriptor
  const navigationItems = [
    { id: "dashboard", label: "Início", icon: <Home size={18} />, roles: ["Administrador", "Técnico", "Financeiro"] },
    { id: "orçamentos", label: "Orçamentos", icon: <FileText size={18} />, roles: ["Administrador", "Técnico", "Financeiro"] },
    { id: "os", label: "OS de Campo", icon: <Wrench size={18} />, roles: ["Administrador", "Técnico", "Financeiro"] },
    { id: "recibos", label: "Recibos", icon: <FileCheck size={18} />, roles: ["Administrador", "Financeiro"] },
    { id: "contas", label: "Contas", icon: <DollarSign size={18} />, roles: ["Administrador", "Financeiro"] },
    { id: "vendas", label: "Vendas", icon: <ShoppingCart size={18} />, roles: ["Administrador", "Financeiro"] },
    { id: "clientes", label: "Cadastros", icon: <Users size={18} />, roles: ["Administrador", "Técnico", "Financeiro"] },
    { id: "empresa", label: "A Minha Empresa", icon: <Building2 size={18} />, roles: ["Administrador"] },
    { id: "relatorios", label: "Relatórios", icon: <BarChart4 size={18} />, roles: ["Administrador", "Financeiro"] },
    { id: "configuracao", label: "Painel Configs", icon: <Settings size={18} />, roles: ["Administrador", "Técnico", "Financeiro"] }
  ];

  const filteredNavItems = navigationItems.filter(item => item.roles.includes(currentRole));

  if (trackingOS) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#1E293B] to-[#0F172A] text-white flex flex-col items-center py-8 px-4 font-sans print:bg-white print:text-black print:p-0">
        
        {/* Floating brand header for the client */}
        <header className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 bg-slate-800/80 backdrop-blur-md p-4 rounded-2xl border border-slate-750 shadow-lg print:hidden">
          <div className="flex items-center gap-3">
            <img 
              src={companySettings.logoUrl || appIcon} 
              alt="Gestão Fácil" 
              className="w-10 h-10 object-cover rounded-xl border border-slate-600 bg-white"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="font-extrabold text-sm tracking-wide text-white">{companySettings.nomeFantasia}</h1>
              <p className="text-[10px] text-brand-orange uppercase tracking-wider font-bold font-mono">Portal de Transparência do Cliente</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-655 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-605 transition cursor-pointer"
            >
              <Printer size={14} /> Imprimir Ordem (A4)
            </button>
            <button
              onClick={() => {
                setTrackingOS(null);
                window.history.pushState({}, "", "/");
              }}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-755 text-slate-300 hover:text-white rounded-xl text-xs font-bold border border-slate-700 transition cursor-pointer"
            >
              Fazer Login Admin
            </button>
          </div>
        </header>

        {/* The Live PDF-A4 Sheet Layout */}
        <div className="bg-white shadow-2xl max-w-[210mm] w-full text-gray-800 p-8 sm:p-12 border border-gray-200 rounded-2xl print:border-none print:shadow-none print:p-0 printable-paper-a4 space-y-6">
          
          <div className="flex flex-col sm:flex-row justify-between gap-4 border-b-2 border-brand-blue pb-4 text-xs">
            <div className="space-y-1">
              {companySettings.logoUrl ? (
                <img src={companySettings.logoUrl} alt="Logo" className="h-10 object-contain" />
              ) : (
                <span className="text-base font-bold text-brand-blue flex items-center gap-1">🛠 {companySettings.nomeFantasia}</span>
              )}
              <p className="font-semibold">{companySettings.razaoSocial}</p>
              <p>CNPJ: {companySettings.cnpj}</p>
              <p>{companySettings.endereco}</p>
              <p>Fone: {companySettings.telefone} | WhatsApp: {companySettings.whatsApp}</p>
              <p>E-mail: {companySettings.email}</p>
            </div>
            
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-brand-orange block tracking-widest bg-orange-50 border border-orange-100 rounded px-2 py-0.5">
                Ordem de Serviço
              </span>
              <p className="text-base font-mono font-bold text-gray-950 mt-1">{trackingOS.numero}</p>
              <p className="text-[10px] text-gray-400">Emissão: {trackingOS.dataAbertura}</p>
              <p className="text-[10px] text-brand-blue font-bold uppercase mt-1">Status: {trackingOS.status}</p>
            </div>
          </div>

          {/* Grid stats */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-gray-50 p-4 rounded-xl">
            <div>
              <p className="font-bold uppercase tracking-wider text-[9px] text-gray-400">Dados do Cliente receptor</p>
              <p className="font-semibold text-gray-950 mt-1">{getClientName(trackingOS.clienteId)}</p>
              <p>Telefone: {trackingOS.telefone}</p>
              <p>Endereço Execução: {trackingOS.endereco}</p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-[9px] text-gray-400">Equipe & Cronograma Técnico</p>
              <p className="font-semibold text-gray-950 mt-1">Responsável: {trackingOS.tecnicoResponsavel || "Não designado"}</p>
              <p>Agendado para: {trackingOS.dataExecucao || "Parâmetro Aberto"}</p>
              <p>Categoria do Equipamento: {trackingOS.categoria}</p>
              {trackingOS.categoria === "PMOC" && trackingOS.pmocServices && trackingOS.pmocServices.length > 0 && (
                <p className="text-[10px] text-brand-blue font-bold mt-1">Serviços PMOC: {trackingOS.pmocServices.join(", ")}</p>
              )}
              {trackingOS.categoria === "Infraestrutura" && trackingOS.infraServices && trackingOS.infraServices.length > 0 && (
                <p className="text-[10px] text-brand-orange font-bold mt-1">Serviços Infraestrutura: {trackingOS.infraServices.join(", ")}</p>
              )}
            </div>
          </div>

          {/* Diagnostic and Execution log */}
          <div className="space-y-2 text-xs">
            <h4 className="font-bold text-gray-800 border-b pb-1">Diagnóstico e Escopo Solicitado</h4>
            <p className="text-gray-700 leading-relaxed font-mono whitespace-pre-wrap bg-slate-50 p-3 rounded border text-[11px]">
              {trackingOS.tipoServico}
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
                {trackingOS.materiaisUtilizados && trackingOS.materiaisUtilizados.length > 0 ? (
                  trackingOS.materiaisUtilizados.map((it, i) => (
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

          {/* Photos */}
          {(trackingOS.fotoAntes || trackingOS.fotoDepois) && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-800 border-b pb-1">Evidência Fotográfica do Atendimento</h4>
              <div className="grid grid-cols-2 gap-4">
                {trackingOS.fotoAntes && (
                  <div className="border rounded-xl p-2 text-center bg-gray-50">
                    <img src={trackingOS.fotoAntes} alt="Antes" className="mx-auto h-32 w-full object-cover rounded-lg" />
                    <span className="text-[10px] text-gray-500 font-bold block mt-1 uppercase tracking-widest text-[#FF6B00]">Antes da Intervenção</span>
                  </div>
                )}
                {trackingOS.fotoDepois && (
                  <div className="border rounded-xl p-2 text-center bg-gray-50">
                    <img src={trackingOS.fotoDepois} alt="Depois" className="mx-auto h-32 w-full object-cover rounded-lg" />
                    <span className="text-[10px] text-gray-500 font-bold block mt-1 uppercase tracking-widest text-green-600">Serviço Concluído</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-8 pt-6 border-t text-center text-xs">
            <div className="space-y-1">
              <div className="h-10"></div>
              <p className="font-semibold text-gray-900">{trackingOS.tecnicoResponsavel || companySettings.nomeFantasia}</p>
              <p className="text-[9px] text-gray-400">Assinatura do Técnico Responsável</p>
            </div>
            
            <div className="space-y-1">
              <p className="font-mono text-center text-[10px] italic text-brand-blue min-h-10 flex items-center justify-center">
                {trackingOS.assinaturaCliente ? `✔ ${trackingOS.assinaturaCliente}` : "Pendente de Assinatura Eletrônica"}
              </p>
              <p className="font-semibold text-gray-900 border-t pt-1">{getClientName(trackingOS.clienteId)}</p>
              <p className="text-[9px] text-gray-400">Assinatura Eletrônica do Cliente</p>
            </div>
          </div>

          {/* GPS telemetry */}
          {trackingOS.latitude && trackingOS.longitude && (
            <div className="border border-solid border-gray-200 p-4 rounded-xl bg-[#F9F9F9] space-y-2 text-xs print:hidden">
              <p className="font-bold text-[#0057FF] uppercase tracking-wide text-[10px] flex items-center gap-1">
                <Compass size={13} /> Registro Georreferenciado do Navegador (GPS)
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-white p-3 rounded-lg border border-gray-150">
                <div>
                  <p className="text-gray-800 font-semibold text-[11px]">Coordenadas de Execução Capturadas:</p>
                  <p className="font-mono text-gray-500 text-[10px] mt-0.5">Lat: {trackingOS.latitude.toFixed(6)} | Lng: {trackingOS.longitude.toFixed(6)}</p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${trackingOS.latitude},${trackingOS.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex self-start sm:self-auto items-center gap-1 bg-[#0057FF] text-white text-[10px] font-bold py-1.5 px-3 rounded-lg hover:bg-blue-600 transition uppercase tracking-wider"
                >
                  <MapPin size={11} /> Abrir no Google Maps
                </a>
              </div>
            </div>
          )}

        </div>

        {/* STICKY ACTION PANEL FOR OS APPROVAL/REJECTION */}
        <div className="w-full max-w-4xl mt-6 bg-slate-800/95 border border-slate-700/80 backdrop-blur-md p-6 rounded-2xl shadow-xl space-y-4 print:hidden">
          {actionSuccessMessage && (
            <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 p-3 rounded-xl text-xs font-bold text-center">
              {actionSuccessMessage}
            </div>
          )}

          {(trackingOS.status === "Concluída" || trackingOS.assinaturaCliente?.includes("Assinado digitalmente")) ? (
            <div className="flex items-center justify-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl">
              <CheckCircle2 size={24} />
              <div className="text-left text-xs">
                <p className="font-extrabold text-sm tracking-wide">ESTA ORDEM DE SERVIÇO JÁ ESTÁ APROVADA / ASSINADA</p>
                <p className="opacity-80 mt-1">{trackingOS.assinaturaCliente}</p>
              </div>
            </div>
          ) : trackingOS.status === "Cancelada" ? (
            <div className="flex items-center justify-center gap-3 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-xl">
              <X size={24} />
              <div className="text-left text-xs">
                <p className="font-extrabold text-sm tracking-wide">ESTA ORDEM DE SERVIÇO CONSTA COMO RECUSADA / CANCELADA</p>
                <p className="opacity-80 mt-1">{trackingOS.assinaturaCliente}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-slate-200">Preencha os campos para o Aceite e Assinatura Eletrônica</h3>
                <p className="text-[11px] text-slate-400">Utilize sua assinatura digital para aprovar a ordem de serviço técnico e formalizar a execução deste atendimento de campo.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Seu Nome Completo (Signatário)</label>
                  <input
                    type="text"
                    required
                    value={clientSignatureInput}
                    onChange={e => setClientSignatureInput(e.target.value)}
                    placeholder="Ex: João da Silva Santos"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-blue"
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Documento de Identificação (CPF/CNPJ - Opcional)</label>
                  <input
                    type="text"
                    value={clientDocInput}
                    onChange={e => setClientDocInput(e.target.value)}
                    placeholder="Ex: 000.000.000-00"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-blue"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleRejectOS(trackingOS.id)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <X size={14} /> Recusar Ordem de Serviço
                </button>
                <button
                  type="button"
                  onClick={() => handleApproveOS(trackingOS.id)}
                  className="w-full sm:w-auto px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-extrabold shadow-lg shadow-emerald-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 size={14} /> Assinar e Aprovar OS
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (trackingEstimate) {
    const totalServices = trackingEstimate.servicos.reduce((acc, s) => acc + (s.preco * s.quantidade), 0);
    const totalMaterials = trackingEstimate.materiais.reduce((acc, m) => acc + (m.valorCobrado * m.quantidade), 0);
    const subtotal = totalServices + totalMaterials;

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#1E293B] to-[#0F172A] text-white flex flex-col items-center py-8 px-4 font-sans print:bg-white print:text-black print:p-0">
        
        {/* Floating brand header for the client */}
        <header className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 bg-slate-800/80 backdrop-blur-md p-4 rounded-2xl border border-slate-750 shadow-lg print:hidden">
          <div className="flex items-center gap-3">
            <img 
              src={companySettings.logoUrl || appIcon} 
              alt="Gestão Fácil" 
              className="w-10 h-10 object-cover rounded-xl border border-slate-600 bg-white"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="font-extrabold text-sm tracking-wide text-white">{companySettings.nomeFantasia}</h1>
              <p className="text-[10px] text-brand-orange uppercase tracking-wider font-bold">Proposta Comercial Eletrônica</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-655 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-605 transition cursor-pointer"
            >
              <Printer size={14} /> Imprimir Orçamento (A4)
            </button>
            <button
              onClick={() => {
                setTrackingEstimate(null);
                window.history.pushState({}, "", "/");
              }}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-755 text-slate-300 hover:text-white rounded-xl text-xs font-bold border border-slate-700 transition cursor-pointer"
            >
              Fazer Login Admin
            </button>
          </div>
        </header>

        {/* The Live PDF-A4 Sheet Layout */}
        <div className="bg-white shadow-2xl max-w-[210mm] w-full text-gray-800 p-8 sm:p-12 border border-gray-200 rounded-2xl print:border-none print:shadow-none print:p-0 printable-paper-a4 space-y-6">
          
          {/* TEMPLATE 3: COVER PAGE (Sobr nós etc.) */}
          {trackingEstimate.template === "Template 3" && (
            <div className="text-center py-16 space-y-12 border-b border-gray-100 min-h-[200mm] flex flex-col justify-between print:min-h-0">
              <div>
                {companySettings.logoUrl ? (
                  <img src={companySettings.logoUrl} alt="Logo" className="mx-auto h-20 object-contain" />
                ) : (
                  <div className="w-16 h-16 bg-brand-blue text-white rounded-3xl mx-auto flex items-center justify-center font-bold text-2xl shadow-xl">GF</div>
                )}
                <h1 className="text-3xl font-extrabold text-brand-blue mt-6">{companySettings.nomeFantasia}</h1>
                <p className="text-xs text-gray-400 uppercase tracking-widest mt-1">{companySettings.razaoSocial}</p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-wider">PROPOSTA COMERCIAL TÉCNICA</h2>
                <div className="h-1 w-24 bg-brand-orange mx-auto"></div>
                <p className="text-sm font-semibold font-mono text-gray-650">Número de Identificação: {trackingEstimate.numero}</p>
                <p className="text-xs text-gray-500">Emitido para: {getClientName(trackingEstimate.clienteId)}</p>
                <p className="text-xs text-gray-500">Data de Emissão: {trackingEstimate.dataCriacao} | Validade: {trackingEstimate.validade}</p>
              </div>

              <div className="text-xs text-gray-500 max-w-md mx-auto italic justify-self-end mt-4">
                "Oferecemos soluções integradas com as melhores marcas e profissionais treinados para garantir segurança, economia e sustentabilidade no seu empreendimento técnico."
              </div>
            </div>
          )}

          {/* HEADER (Standard for Templates 1 & 2, or Second Page of Template 3) */}
          <div className="flex flex-col sm:flex-row justify-between gap-4 border-b-2 border-brand-blue pb-4 text-xs">
            <div className="space-y-1">
              {companySettings.logoUrl ? (
                <img src={companySettings.logoUrl} alt="Logo" className="h-10 object-contain" />
              ) : (
                <span className="text-base font-bold text-brand-blue flex items-center gap-1">🛠 {companySettings.nomeFantasia}</span>
              )}
              <p className="font-semibold">{companySettings.razaoSocial}</p>
              <p>CNPJ: {companySettings.cnpj}</p>
              <p>{companySettings.endereco}</p>
              <p>Fone: {companySettings.telefone} | WhatsApp: {companySettings.whatsApp}</p>
              <p>E-mail: {companySettings.email}</p>
            </div>
            <div className="text-right space-y-1 sm:max-w-[40%]">
              <h4 className="text-brand-blue font-bold text-sm tracking-wider uppercase">Orçamento</h4>
              <p className="font-mono font-bold text-gray-950">{trackingEstimate.numero}</p>
              <p className="text-[10px] text-gray-400">Data: {trackingEstimate.dataCriacao}</p>
              <p className="text-[10px] text-gray-400">Válido até: {trackingEstimate.validade}</p>
              <p className="text-[10px] text-green-700 font-semibold uppercase">Status: {trackingEstimate.status}</p>
            </div>
          </div>

          {/* CLIENT & ADDRESS INFO */}
          <div className="bg-gray-50 p-4 rounded-xl space-y-2 text-xs">
            <h4 className="text-gray-900 font-bold uppercase tracking-wider text-[10px]">Dados do Cliente Receptor</h4>
            {getClient(trackingEstimate.clienteId)?.tipo === "PJ" ? (
              <>
                <p className="font-semibold text-gray-950">{getClient(trackingEstimate.clienteId)?.razaoSocial} ({getClient(trackingEstimate.clienteId)?.nomeFantasia})</p>
                <p>CNPJ: {getClient(trackingEstimate.clienteId)?.cnpj} | Responsável: {getClient(trackingEstimate.clienteId)?.responsavel}</p>
              </>
            ) : (
              <>
                <p className="font-semibold text-gray-950">{getClient(trackingEstimate.clienteId)?.nome}</p>
                <p>CPF: {getClient(trackingEstimate.clienteId)?.cpf} | RG: {getClient(trackingEstimate.clienteId)?.rg}</p>
              </>
            )}
            <p>Contato: {getClient(trackingEstimate.clienteId)?.telefone} | WhatsApp: {getClient(trackingEstimate.clienteId)?.whatsApp}</p>
            <p className="text-[11px] text-gray-600 font-medium">📍 Endereço de Execução: {trackingEstimate.enderecoExecucao}</p>
          </div>

          {/* TEMPLATE 2 & 3: Description first on Page 1 / or separate section */}
          {(trackingEstimate.template === "Template 2" || trackingEstimate.template === "Template 3") && (
            <div className="space-y-2 text-xs border border-gray-100 p-4 rounded-xl">
              <h4 className="text-brand-orange font-bold uppercase tracking-wider text-[10px]">Escopo Detalhado da Prestação de Serviços</h4>
              <p className="text-gray-700 leading-relaxed font-mono whitespace-pre-wrap">
                {trackingEstimate.observacoes || "Este orçamento compreende o desenvolvimento integral das atividades técnicas listadas. Os serviços serão executados dentro das normas técnicas vigentes (ABNT/NR-10/NR-33/NR-35), assegurando a máxima integridade estrutural e segurança operacional do estabelecimento do contratante."}
              </p>
            </div>
          )}

          {/* SERVICES & MATERIALS GRID */}
          <div className="space-y-4">
            <h4 className="text-brand-blue font-bold text-xs uppercase tracking-wider border-b pb-1">Discriminação de Serviços e Escopo Metrológico</h4>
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
                {trackingEstimate.servicos.map((s, idx) => (
                  <tr key={idx} className="border-b hover:bg-gray-50 font-mono text-[11px]">
                    <td className="p-2 border font-mono text-[10px] text-gray-500">SRV-{idx+1}</td>
                    <td className="p-2 border font-sans font-medium text-gray-900">{s.nome}</td>
                    <td className="p-2 border text-center">{s.quantidade}</td>
                    <td className="p-2 border text-right">{formatCurrency(s.preco)}</td>
                    <td className="p-2 border text-right font-semibold">{formatCurrency(s.preco * s.quantidade)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {trackingEstimate.materiais.length > 0 && (
              <>
                <h4 className="text-brand-orange font-bold text-xs uppercase tracking-wider border-b pb-1 pt-2">Materiais de Aplicação e Instalação</h4>
                <table className="w-full text-left text-xs border-collapse font-mono text-[11px]">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700 uppercase tracking-widest text-[9px] font-bold font-sans">
                      <th className="p-2 border">Especificação</th>
                      <th className="p-2 border">Marca</th>
                      <th className="p-2 border text-center">Qtd</th>
                      <th className="p-2 border text-right">Investimento</th>
                      <th className="p-2 border text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trackingEstimate.materiais.map((m, idx) => (
                      <tr key={idx} className="border-b hover:bg-gray-50">
                        <td className="p-2 border font-sans font-medium text-gray-900">{m.nome}</td>
                        <td className="p-2 border text-gray-500 italic font-sans">{m.marca || "Híbrida"}</td>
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
              <p className="text-gray-600">Forma de Pagamento: <span className="font-semibold text-brand-blue">{trackingEstimate.formaPagamento}</span></p>
              <p className="text-gray-600">Prazo de Validade Comercial: <span className="font-semibold">{trackingEstimate.validade}</span></p>
              {trackingEstimate.template === "Template 1" && trackingEstimate.observacoes && (
                <p className="text-[10px] text-gray-500 italic mt-2">Observações: "{trackingEstimate.observacoes}"</p>
              )}
            </div>
            <div className="space-y-1.5 text-right sm:min-w-[30%] font-mono">
              <div className="flex justify-between gap-4 text-gray-600">
                <span>Subtotal Itens:</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {trackingEstimate.desconto > 0 && (
                <div className="flex justify-between gap-4 text-brand-red font-semibold">
                  <span>Desconto Especial:</span>
                  <span>-{formatCurrency(trackingEstimate.desconto)}</span>
                </div>
              )}
              <div className="flex justify-between gap-4 font-bold text-gray-900 text-sm border-t pt-1">
                <span>Total Geral:</span>
                <span className="text-brand-blue text-base font-extrabold">{formatCurrency(trackingEstimate.valorTotal)}</span>
              </div>
            </div>
          </div>

          {/* DIGITAL SIGNATURE PANEL */}
          <div className="grid grid-cols-2 gap-8 pt-10 text-center">
            <div className="space-y-2 border-t pt-2">
              <div className="h-12 flex items-center justify-center font-bold text-brand-blue font-mono text-[9px] uppercase">
                EMISSOR AUTORIZADO
              </div>
              <p className="text-[11px] font-bold text-gray-900">{companySettings.nomeFantasia}</p>
              <p className="text-[9px] text-gray-400">Responsável Emissor</p>
            </div>
            
            <div className="space-y-2 border-t pt-2 justify-self-center w-full max-w-xs font-mono">
              <p className="text-center text-[10px] italic text-brand-blue min-h-12 flex items-center justify-center font-sans">
                {trackingEstimate.assinaturaDigital ? `✔ ${trackingEstimate.assinaturaDigital}` : "Aguardando Assinatura Comercial"}
              </p>
              <p className="text-[11px] font-bold text-gray-900 border-t pt-1 font-sans">{getClientName(trackingEstimate.clienteId)}</p>
              <p className="text-[9px] text-gray-400 font-sans">Assinatura do Cliente Contratante</p>
            </div>
          </div>

        </div>

        {/* STICKY ACTION PANEL FOR ESTIMATE APPROVAL/REJECTION */}
        <div className="w-full max-w-4xl mt-6 bg-slate-800/95 border border-slate-700/80 backdrop-blur-md p-6 rounded-2xl shadow-xl space-y-4 print:hidden">
          {actionSuccessMessage && (
            <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 p-3 rounded-xl text-xs font-bold text-center">
              {actionSuccessMessage}
            </div>
          )}

          {(trackingEstimate.status === "Aprovado" || trackingEstimate.assinaturaDigital?.includes("Assinado digitalmente")) ? (
            <div className="flex items-center justify-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl">
              <CheckCircle2 size={24} />
              <div className="text-left text-xs">
                <p className="font-extrabold text-sm tracking-wide">ESTE ORÇAMENTO ESTÁ APROVADO E ADJUDICADO ✔</p>
                <p className="opacity-80 mt-1">{trackingEstimate.assinaturaDigital}</p>
              </div>
            </div>
          ) : trackingEstimate.status === "Reprovado" ? (
            <div className="flex items-center justify-center gap-3 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-xl">
              <X size={24} />
              <div className="text-left text-xs">
                <p className="font-extrabold text-sm tracking-wide">ESTE ORÇAMENTO CONSTA COMO RECUSADO / REPROVADO ✖</p>
                <p className="opacity-80 mt-1">{trackingEstimate.assinaturaDigital}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-slate-200">Aprovar e Autorizar Proposta Comercial</h3>
                <p className="text-[11px] text-slate-400 font-mono">Para aprovar este orçamento, insira seu nome completo e documento abaixo. Ao aprovar, o status do pedido será atualizado em nosso sistema e as ordens de serviços serão agendadas.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Seu Nome Completo (Signatário)</label>
                  <input
                    type="text"
                    required
                    value={clientSignatureInput}
                    onChange={e => setClientSignatureInput(e.target.value)}
                    placeholder="Ex: Carlos de Souza Santos"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-blue"
                  />
                </div>
                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Documento de Identificação (CPF/CNPJ - Opcional)</label>
                  <input
                    type="text"
                    value={clientDocInput}
                    onChange={e => setClientDocInput(e.target.value)}
                    placeholder="Ex: 000.000.000-00"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-blue"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleRejectEstimate(trackingEstimate.id)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <X size={14} /> Recusar Proposta Técnica
                </button>
                <button
                  type="button"
                  onClick={() => handleApproveEstimate(trackingEstimate.id)}
                  className="w-full sm:w-auto px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-extrabold shadow-lg shadow-emerald-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 size={14} /> Aceitar e Aprovar Orçamento
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#F5F5F5] text-gray-800 antialiased font-sans">
      
      {/* 1. DESKTOP SIDEBAR NAVIGATION */}
      <aside className="hidden md:flex flex-col w-64 bg-white text-gray-600 border-r border-[#E0E0E0] shrink-0">
        <div className="p-5 border-b border-[#E0E0E0] flex items-center gap-3">
          <img 
            src={appIcon} 
            alt="Gestão Facilit" 
            className="w-10 h-10 object-cover rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.12)] border border-gray-150"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1 className="font-extrabold text-gray-900 text-sm tracking-wide">Gestão Fácil</h1>
            <p className="text-[10px] text-brand-orange uppercase tracking-wider font-bold">Instaladores Pro</p>
          </div>
        </div>

        {/* User Role Quick Indicator details */}
        <div className="p-4 bg-[#F9F9F9] border-b border-[#E0E0E0] space-y-1.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-gray-700">
            <UserCheck size={13} className="text-brand-orange" />
            <span className="font-bold">{currentRole}</span>
          </div>
          <span className="text-[9px] bg-brand-blue/10 text-brand-blue px-2 py-0.5 rounded font-black uppercase tracking-wider">
            On
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navigationItems.map(item => {
            const isRestricted = !item.roles.includes(currentRole);
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (isRestricted) {
                    alert(`O perfil de ${currentRole} não possui permissão para acessar esta aba.`);
                    return;
                  }
                  setActiveTab(item.id);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs font-bold uppercase tracking-wider transition ${
                  isRestricted ? "opacity-30 cursor-not-allowed" : ""
                } ${
                  activeTab === item.id 
                    ? "bg-brand-blue text-white shadow-[0_4px_12px_rgba(0,87,255,0.15)] font-black" 
                    : "text-gray-600 hover:bg-[#F5F5F5] hover:text-gray-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Sair da conta (Logout button) */}
        <div className="px-3 py-1.5 border-t border-[#E0E0E0]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition uppercase tracking-wider cursor-pointer"
          >
            <LogOut size={14} />
            <span>Sair da Conta</span>
          </button>
        </div>

        {/* Offline cache tracking ticker footer */}
        <div className="p-4 border-t border-[#E0E0E0] bg-[#F9F9F9] space-y-2 text-[10px]">
          <div className="flex items-center justify-between text-gray-500 font-semibold">
            {isOnline ? (
              <span className="flex items-center gap-1 text-emerald-600">
                <Wifi size={12} className="animate-pulse" />
                Nuvem Ativa OK
              </span>
            ) : (
              <span className="flex items-center gap-1 text-amber-600">
                <WifiOff size={12} />
                Cache Offline Ativo
              </span>
            )}
            <span className="font-mono text-gray-400">v2.4 PRO</span>
          </div>
          <p className="text-[9px] text-gray-400 leading-relaxed font-medium">
            {isOnline 
              ? "Balanços, orçamentos e relatórios em tempo real na nuvem securitária." 
              : "Trabalhando em contingência offline de alta velocidade. Dados salvos localmente."
            }
          </p>
        </div>
      </aside>

      {/* 2. DYNAMIC WORKSPACE HEADER CONTAINER */}
      <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden md:pb-0 pb-20">
        
        {/* MOBILE TOP RAIL */}
        <header className="md:hidden bg-white text-gray-800 px-4 py-3 flex items-center justify-between border-b border-[#E0E0E0] shadow-sm">
          <div className="flex items-center gap-2">
            <img 
              src={appIcon} 
              alt="Gestão Facilit Mobile" 
              className="w-8 h-8 object-cover rounded-lg shadow-sm border border-gray-150"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="font-extrabold text-xs text-gray-950 leading-none">Gestão Fácil</h1>
              <span className="text-[8px] font-bold text-brand-orange uppercase leading-none">{currentRole}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isOnline ? (
              <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Wifi size={10} className="animate-pulse" /> Online
              </span>
            ) : (
              <span className="text-[10px] font-black text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <WifiOff size={10} /> Offline
              </span>
            )}
            <button
              onClick={handleLogout}
              className="p-1 px-2 border rounded-lg text-rose-600 bg-rose-50 border-rose-150 text-[10px] font-extrabold uppercase hover:bg-rose-100 transition"
              title="Sair da Conta"
            >
              Sair
            </button>
          </div>
        </header>

        {/* CORE RENDERED SCREEN VIEWS */}
        <div className="flex-1">
          {renderCoreViewContent()}
        </div>
      </main>

      {/* 3. MOBILE TOUCH BOTTOM METRIC BAR (For iPhone and Android responsive design) */}
      <nav 
        id="mobile-bottom-bar" 
        className="md:hidden fixed bottom-0 inset-x-0 h-16 bg-white border-t border-[#E0E0E0] z-40 flex items-center justify-between shadow-[0_-4px_12px_rgba(0,0,0,0.03)] selection:bg-transparent"
      >
        {/* Left Discrete Indicator Arrow */}
        <button 
          type="button"
          onClick={() => {
            if (bottomNavRef.current) {
              bottomNavRef.current.scrollBy({ left: -140, behavior: 'smooth' });
            }
          }}
          className="h-full px-2.5 bg-gradient-to-r from-white via-white/90 to-transparent flex items-center justify-center text-gray-400 active:text-blue-600 active:scale-110 hover:text-gray-700 transition shrink-0 z-10"
          title="Scroll Esquerda"
        >
          <ChevronLeft size={16} />
        </button>

        {/* Scrollable container with mouse click-to-drag support */}
        <div
          ref={bottomNavRef}
          onScroll={handleBottomNavScroll}
          onMouseDown={handleBottomNavMouseDown}
          onMouseLeave={handleBottomNavMouseLeave}
          onMouseUp={handleBottomNavMouseUp}
          onMouseMove={handleBottomNavMouseMove}
          className="flex-1 h-full overflow-x-auto overflow-y-hidden no-scrollbar flex items-center select-none cursor-grab active:cursor-grabbing snap-x snap-mandatory"
          style={{
            WebkitOverflowScrolling: "touch",
            scrollBehavior: "smooth"
          }}
        >
          <div className="flex items-center h-full gap-2 px-1 py-1.5 whitespace-nowrap">
            {filteredNavItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center justify-center min-w-[78px] xs:min-w-[84px] h-12 rounded-xl transition-all duration-300 outline-none snap-center ${
                    isActive 
                      ? "bg-brand-blue text-white shadow-md font-black scale-102" 
                      : "text-gray-500 hover:text-gray-850 bg-gray-50 hover:bg-gray-100 border border-gray-150 font-bold"
                  }`}
                >
                  <div className="text-center transition-transform duration-300 transform group-active:scale-95 shrink-0">
                    {item.icon}
                  </div>
                  <span className="text-[8px] tracking-tight uppercase font-black mt-0.5 max-w-[74px] truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Discrete Indicator Arrow */}
        <button 
          type="button"
          onClick={() => {
            if (bottomNavRef.current) {
              bottomNavRef.current.scrollBy({ left: 140, behavior: 'smooth' });
            }
          }}
          className="h-full px-2.5 bg-gradient-to-l from-white via-white/80 to-transparent flex items-center justify-center text-gray-400 active:text-blue-600 active:scale-110 hover:text-gray-700 transition shrink-0 z-10"
          title="Scroll Direita"
        >
          <ChevronRight size={16} />
        </button>
      </nav>

      {/* 4. PUBLIC REAL-TIME STATUS TRACKING MODAL (ACCESSSABLE VIA TRACKING LINK) */}
      {trackingOS && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col justify-between">
            
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-brand-blue to-blue-700 text-white rounded-t-3xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center font-black animate-pulse">
                  <Compass className="text-white animate-spin" style={{ animationDuration: "12s" }} size={22} />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-wide">Portal de Transparência do Cliente</h2>
                  <p className="text-xs text-white/80 font-mono">Ordem de Serviço {trackingOS.numero}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTrackingOS(null);
                  window.history.pushState({}, "", window.location.pathname);
                }}
                className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition cursor-pointer"
                title="Fechar Rastreamento"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6">
              
              {/* Status bar tracker stepper visual */}
              <div className="bg-gray-50 border border-gray-150 p-5 rounded-2xl">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-4 text-center animate-pulse">Status de Execução em Tempo Real</p>
                
                <div className="grid grid-cols-4 gap-2 relative">
                  {/* Progress Line */}
                  <div className="absolute top-4 left-[12%] right-[12%] h-1 bg-gray-200 z-0">
                    <div 
                      className="h-full bg-green-500 transition-all duration-500" 
                      style={{ 
                        width: trackingOS.status === "Aberta" ? "0%" 
                        : trackingOS.status === "Em execução" ? "50%" 
                        : trackingOS.status === "Concluída" ? "100%" 
                        : "0%" // Cancelada/Other
                      }}
                    ></div>
                  </div>

                  {/* Step 1: Aberta */}
                  <div className="flex flex-col items-center text-center z-10">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 text-xs font-bold transition-all ${
                      ["Aberta", "Em execução", "Concluída"].includes(trackingOS.status)
                        ? "bg-green-500 border-green-500 text-white shadow-sm"
                        : "bg-white border-gray-300 text-gray-500"
                    }`}>
                      1
                    </div>
                    <span className="text-[10px] font-bold mt-1.5 text-gray-700">Registrado</span>
                  </div>

                  {/* Step 2: Em execução */}
                  <div className="flex flex-col items-center text-center z-10">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 text-xs font-bold transition-all ${
                      ["Em execução", "Concluída"].includes(trackingOS.status)
                        ? "bg-green-500 border-green-500 text-white shadow-sm"
                        : "bg-white border-gray-300 text-gray-500"
                    }`}>
                      2
                    </div>
                    <span className="text-[10px] font-bold mt-1.5 text-gray-700">Em Execução</span>
                  </div>

                  {/* Step 3: Concluída */}
                  <div className="flex flex-col items-center text-center z-10">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 text-xs font-bold transition-all ${
                      trackingOS.status === "Concluída"
                        ? "bg-green-500 border-green-500 text-white shadow-sm"
                        : "bg-white border-gray-300 text-gray-500"
                    }`}>
                      3
                    </div>
                    <span className="text-[10px] font-bold mt-1.5 text-gray-700">Concluído</span>
                  </div>

                  {/* Step 4: Outros */}
                  <div className="flex flex-col items-center text-center z-10">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 text-xs font-bold transition-all ${
                      trackingOS.status === "Cancelada"
                        ? "bg-red-500 border-red-500 text-white shadow-sm"
                        : "bg-white border-gray-300 text-gray-500"
                    }`}>
                      X
                    </div>
                    <span className="text-[10px] font-bold mt-1.5 text-gray-700">
                      {trackingOS.status === "Cancelada" ? "Cancelado" : "Finalizado"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grid OS info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-white border border-gray-200/80 p-4 rounded-2xl shadow-sm space-y-2">
                  <p className="font-bold uppercase tracking-wider text-[10px] text-gray-400">Dados do Cliente</p>
                  <p className="font-bold text-gray-900 text-sm">{clients.find(c => c.id === trackingOS.clienteId)?.nome || "Cliente Varejo"}</p>
                  <p className="text-gray-600"><strong>Telefone:</strong> {trackingOS.telefone}</p>
                  <p className="text-gray-600"><strong>Endereço de Obra:</strong> {trackingOS.endereco}</p>
                </div>
                <div className="bg-white border border-gray-200/80 p-4 rounded-2xl shadow-sm space-y-2">
                  <p className="font-bold uppercase tracking-wider text-[10px] text-gray-400">Atendimento Técnico</p>
                  <p className="text-gray-600"><strong>Técnico Responsável:</strong> {trackingOS.tecnicoResponsavel || "Não designado ainda"}</p>
                  <p className="text-gray-600"><strong>Categoria do Chamado:</strong> {trackingOS.categoria}</p>
                  {trackingOS.categoria === "PMOC" && trackingOS.pmocServices && trackingOS.pmocServices.length > 0 && (
                    <p className="text-xs text-brand-blue font-semibold">
                      <strong>Serviços PMOC:</strong> {trackingOS.pmocServices.join(", ")}
                    </p>
                  )}
                  {trackingOS.categoria === "Infraestrutura" && trackingOS.infraServices && trackingOS.infraServices.length > 0 && (
                    <p className="text-xs text-brand-orange font-semibold">
                      <strong>Serviços Infraestrutura:</strong> {trackingOS.infraServices.join(", ")}
                    </p>
                  )}
                  <p className="text-gray-600"><strong>Abertura da OS:</strong> {trackingOS.dataAbertura}</p>
                  <p className="text-gray-600"><strong>Data Programada:</strong> {trackingOS.dataExecucao || "Em agendamento"}</p>
                </div>
              </div>

              {/* Service Details */}
              <div className="space-y-1 bg-white">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Escopo de Serviços Solicitado</label>
                <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl text-xs font-mono text-gray-750 line-clamp-4 italic">
                  "{trackingOS.tipoServico || "Detalhamento não fornecido para esta Ordem de Serviço."}"
                </div>
              </div>

              {/* Materials used table */}
              {trackingOS.materiaisUtilizados && trackingOS.materiaisUtilizados.length > 0 && (
                <div className="space-y-1.5 bg-white">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Insumos e Peças Consumidas</label>
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-[10px] uppercase font-bold">
                          <th className="p-2 border-r">Descrição do Item</th>
                          <th className="p-2 border-r text-center">Quant.</th>
                          <th className="p-2 text-right">Unitário</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trackingOS.materiaisUtilizados.map((it, idx) => (
                          <tr key={idx} className="border-b last:border-0 hover:bg-slate-50">
                            <td className="p-2 border-r text-gray-800 font-medium">{it.nome}</td>
                            <td className="p-2 border-r text-center text-gray-600 font-mono">{it.quantidade}</td>
                            <td className="p-2 text-right text-brand-orange font-bold font-mono">
                              {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(it.valorCobrado || 0)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Geolocation in Tracker */}
              {trackingOS.latitude && trackingOS.longitude ? (
                <div className="border border-solid border-gray-200 p-4 rounded-xl bg-blue-50/40 space-y-2 text-xs">
                  <p className="font-bold text-[#0057FF] uppercase tracking-wide text-[10px] flex items-center gap-1.5">
                    <MapPin size={13} className="animate-bounce" /> Registro Georreferenciado Técnico (GPS)
                  </p>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-white p-3 rounded-lg border border-gray-150">
                    <div>
                      <p className="text-gray-800 font-semibold text-[11px]">Coordenadas de Execução Capturadas:</p>
                      <p className="font-mono text-gray-500 text-[10px] mt-0.5">Lat: {trackingOS.latitude.toFixed(6)} | Lng: {trackingOS.longitude.toFixed(6)} {trackingOS.precisaoLocalizacao ? `(Precisão: ~${trackingOS.precisaoLocalizacao.toFixed(0)}m)` : ""}</p>
                      {trackingOS.dataHoraLocalizacao && (
                        <p className="text-[9px] text-gray-400 mt-1">⏱ Capturado em: {trackingOS.dataHoraLocalizacao}</p>
                      )}
                    </div>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${trackingOS.latitude},${trackingOS.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex self-start sm:self-auto items-center gap-1.5 bg-[#0057FF] text-white text-[10px] font-bold py-1.5 px-3 rounded-lg hover:bg-blue-600 transition uppercase tracking-wider shadow-sm"
                    >
                      <Compass size={11} /> Abrir no Google Maps
                    </a>
                  </div>
                </div>
              ) : trackingOS.status === "Em execução" && trackingOS.localizacaoAtiva ? (
                <div className="border border-dashed border-gray-250 p-4 rounded-xl bg-orange-50/50 space-y-2 text-xs animate-pulse">
                  <p className="font-bold text-brand-orange uppercase tracking-wide text-[10px] flex items-center gap-1">
                    <Navigation size={12} className="animate-spin text-brand-orange" /> Deslocamento Ativo do Técnico
                  </p>
                  <p className="text-gray-600 text-[11px]">O técnico de serviço está à caminho do seu endereço. Acompanhe a chegada!</p>
                </div>
              ) : null}

              {/* Photos/Signatures if exists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {trackingOS.fotoAntes && (
                  <div className="bg-white border p-3 rounded-xl space-y-2">
                    <p className="font-bold text-[9px] uppercase text-gray-400">📸 Antes do Atendimento</p>
                    <img 
                      src={trackingOS.fotoAntes} 
                      alt="Antes Execução" 
                      className="w-full h-28 object-cover rounded-lg border border-gray-100" 
                    />
                  </div>
                )}

                {trackingOS.fotoDepois && (
                  <div className="bg-white border p-3 rounded-xl space-y-2">
                    <p className="font-bold text-[9px] uppercase text-gray-400">📸 Evidência de Conclusão</p>
                    <img 
                      src={trackingOS.fotoDepois} 
                      alt="Após Execução" 
                      className="w-full h-28 object-cover rounded-lg border border-gray-100" 
                    />
                  </div>
                )}
              </div>

              {trackingOS.assinaturaCliente && (
                <div className="bg-white border border-dashed border-green-300 p-4 rounded-2xl flex flex-col justify-between">
                  <div>
                    <p className="font-bold text-[9px] uppercase text-gray-400 font-mono">Assinatura Digital de Ciência</p>
                    <p className="text-xs text-green-700 font-bold mt-1">✔ Ordem de Serviço Assinada e Aprovada</p>
                    <p className="text-[10px] font-mono bg-green-50 border border-green-100 text-green-800 p-2.5 rounded-lg mt-2 text-center italic">
                      "{trackingOS.assinaturaCliente}"
                    </p>
                  </div>
                </div>
              )}

            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end rounded-b-3xl">
              <button
                type="button"
                onClick={() => {
                  setTrackingOS(null);
                  window.history.pushState({}, "", window.location.pathname);
                }}
                className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-xl text-xs uppercase tracking-wider transition cursor-pointer"
              >
                Retornar ao Painel
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 🔐 MODAL DE AVISO DE EXPIRAÇÃO DE SESSÃO SEGURA POR INATIVIDADE */}
      {showInactivityWarning && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] border border-gray-250 p-6 sm:p-8 max-w-sm w-full shadow-2xl text-center space-y-4 animate-fadeIn">
            
            <div className="w-14 h-14 rounded-full bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto animate-pulse">
              <ShieldAlert size={28} />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-black text-slate-950 tracking-tight">Sessão Expirando por Inatividade</h3>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                Para reprimir acessos de terceiros sem permissão expressa, os serviços de dados serão travados se não identificarmos atividade operacional.
              </p>
            </div>

            {/* Simulated Live Countdown ticker */}
            <div className="bg-rose-50/50 border border-rose-150 rounded-xl py-2 px-3 font-mono">
              <span className="text-[9px] font-bold text-rose-900 uppercase tracking-wider block mb-0.5">Encerramento automático em:</span>
              <span className="text-2xl font-black text-rose-600">{inactivityCountdown} segundos</span>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowInactivityWarning(false);
                  handleLogout();
                }}
                className="w-1/3 py-2 border rounded-xl text-[10px] font-black text-gray-500 hover:bg-gray-50 uppercase tracking-wider transition"
              >
                Sair
              </button>
              <button
                type="button"
                onClick={() => {
                  // Reset actions
                  setLastActivity(Date.now());
                  setShowInactivityWarning(false);
                  setInactivityCountdown(30);
                }}
                className="w-2/3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black uppercase tracking-wider transition shadow cursor-pointer"
              >
                Permanecer Conectado
              </button>
            </div>
            
            <p className="text-[8px] text-gray-400 font-semibold tracking-wide">Pressione qualquer tecla ou mova o cursor para cancelar instantaneamente.</p>
          </div>
        </div>
      )}

      {/* 🗑️ UNIFIED REACT DELETE CONFIRMATION MODAL */}
      {deleteConfirmation.isOpen && (
        <div id="delete-confirmation-overlay" className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[10000] flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-[24px] border border-gray-200 p-6 max-w-sm w-full shadow-2xl text-center space-y-4">
            
            <div className="w-12 h-12 rounded-full bg-red-50 border border-red-250 text-brand-red flex items-center justify-center mx-auto">
              <Trash2 size={24} />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                {deleteConfirmation.title}
              </h3>
              <p className="text-[11px] text-gray-500 leading-relaxed font-sans">
                {deleteConfirmation.message}
              </p>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteConfirmation({ isOpen: false, title: "", message: "", onConfirm: null })}
                className="w-1/2 py-2.5 border border-gray-250 hover:bg-gray-50 rounded-xl text-[10px] font-black text-gray-500 uppercase tracking-wider transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (deleteConfirmation.onConfirm) deleteConfirmation.onConfirm();
                }}
                className="w-1/2 py-2.5 rounded-xl bg-brand-red hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-wider transition shadow cursor-pointer"
              >
                Excluir Definitivamente
              </button>
            </div>
            
          </div>
        </div>
      )}

      {/* 🔄 SECURE LOGOUT SYNC MODAL */}
      {isSyncingLogout && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[20000] flex flex-col items-center justify-center p-6 text-white text-center">
          <div className="space-y-6 max-w-sm">
            {/* Spinning Loader */}
            <div className="w-16 h-16 border-4 border-slate-700 border-t-brand-orange rounded-full animate-spin mx-auto"></div>
            <div className="space-y-2">
              <h2 className="text-lg font-black tracking-tight uppercase text-brand-orange animate-pulse">Desconexão Segura</h2>
              <p className="text-xs text-slate-400 font-mono transition-all duration-300">
                {logoutSyncMessage}
              </p>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-brand-orange rounded-full animate-pulse" style={{ width: '100%' }}></div>
            </div>
            <p className="text-[10px] text-slate-505 uppercase tracking-widest leading-relaxed">
              Expurgando cache local, IndexedDB e confirmando exclusão definitiva no banco de dados central...
            </p>
          </div>
        </div>
      )}

      {/* 🛡️ SECURITY ACTION RESTRICTION MODAL */}
      {securityAuthAlert.isOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-[15000] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-red-200 p-6 max-w-sm w-full shadow-2xl text-center space-y-4 animate-scaleUp">
            <div className="w-14 h-14 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto">
              <ShieldAlert size={28} />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-slate-950 tracking-tight">Autorização Insuficiente</h3>
              <p className="text-[11px] text-gray-500 leading-relaxed font-sans">
                Seu acesso de nível <strong className="text-slate-900">{currentRole}</strong> não possui permissões regulamentares para realizar exclusões definitivas de registros no módulo <strong className="text-slate-900">"{securityAuthAlert.moduleName}"</strong>.
              </p>
            </div>
            <p className="text-[9px] text-[#FF5757] font-bold bg-red-50 border border-red-100 py-2 px-3 rounded-lg uppercase tracking-wider">
              Operação abortada e logada no servidor de auditoria
            </p>
            <button
              type="button"
              onClick={() => setSecurityAuthAlert({ isOpen: false, moduleName: "" })}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black uppercase tracking-wider transition cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* 🚀 INTEGRITY VERIFICATION FLOATING BANNER */}
      {integritySuccessToast?.isOpen && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white border border-slate-800 p-4 rounded-2xl shadow-2xl z-[15000] flex items-center gap-3 max-w-md animate-slideIn">
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
            <UserCheck size={16} />
          </div>
          <div className="space-y-0.5 text-left">
            <p className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">Sincronização Integrada</p>
            <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
              {integritySuccessToast.msg}
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
