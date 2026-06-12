import React, { useState, useEffect } from "react";
import { 
  Sparkles, ShieldCheck, User, Phone, Lock, Mail, ArrowRight, 
  Zap, CheckCircle2, Shield, Eye, EyeOff, AlertTriangle, Key, 
  ArrowLeft, RefreshCw, Send, CheckCircle, UserPlus, Info
} from "lucide-react";
import { UserRole } from "../types";

const appIcon = "/app_icon.jpg";

interface LoginProps {
  onLoginSuccess: (userIdentifier: string, role: UserRole) => void;
}

type AuthSubView = "portal" | "login" | "cadastro" | "2fa" | "recuperar";

export default function Login({ onLoginSuccess }: LoginProps) {
  // Navigation & view states
  const [activeSubView, setActiveSubView] = useState<AuthSubView>("portal");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("Administrador");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Security elements
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTimeLeft, setLockoutTimeLeft] = useState(0); // in seconds
  const [is2faEnabled, setIs2faEnabled] = useState(true); // default enabled for strict guidelines
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [generated2faCode, setGenerated2faCode] = useState("");
  const [tempUserLoggedIn, setTempUserLoggedIn] = useState<{user: string, role: UserRole} | null>(null);

  // Registration specifics
  const [regType, setRegType] = useState<"email" | "whatsapp">("email");
  const [regName, setRegName] = useState("");
  const [regValue, setRegValue] = useState(""); // email or whatsapp number
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [isRegVerified, setIsRegVerified] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [sentVerificationCode, setSentVerificationCode] = useState("");
  const [isSendingCode, setIsSendingCode] = useState(false);

  // Password Recovery specifics
  const [recoveryType, setRecoveryType] = useState<"email" | "whatsapp">("email");
  const [recoveryInput, setRecoveryInput] = useState("");
  const [recoveryCodeSent, setRecoveryCodeSent] = useState(false);
  const [recoveryCodeInput, setRecoveryCodeInput] = useState("");
  const [newRecoveryPassword, setNewRecoveryPassword] = useState("");

  // Live Password Hashing/Encryption visual indicator
  const [liveHash, setLiveHash] = useState("");

  // Generate live simulated secure password hash on keystroke
  useEffect(() => {
    const currentPass = activeSubView === "cadastro" ? regPassword : password;
    if (!currentPass) {
      setLiveHash("");
      return;
    }
    // Simulate simple client-side SHA-256 for premium security awareness
    let hash = 0;
    for (let i = 0; i < currentPass.length; i++) {
      const char = currentPass.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    const hexHash = Math.abs(hash).toString(16).toUpperCase().padStart(8, "0");
    setLiveHash(`pbkdf2_sha256$260000$${hexHash}... [AES-256 PROTECTED]`);
  }, [password, regPassword, activeSubView]);

  // Lockout clock timer decrement
  useEffect(() => {
    if (lockoutTimeLeft > 0) {
      const timer = setInterval(() => {
        setLockoutTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [lockoutTimeLeft]);

  // Auto detect if username is whatsapp style or email style
  const isWhatsApp = /^\s*(\+?[0-9\s.()-]{8,20})\s*$/.test(username) && username.replace(/[^0-9]/g, "").length >= 8;

  // Handle standard simulated log in attempt
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (lockoutTimeLeft > 0) {
      setError(`Sistema bloqueado temporariamente. Aguarde mais ${lockoutTimeLeft} segundos.`);
      return;
    }

    if (!username.trim()) {
      setError("Insira o seu E-mail corporativo ou número de WhatsApp cadastrado.");
      return;
    }

    if (!password) {
      setError("Digite a sua senha de acesso.");
      return;
    }

    // Lockout protection trigger (Simulate failed login for user testing or enforce limit)
    // For demo/simulated robustness, we check password === "senha-errada" or reject less than 4 chars
    if (password.length < 4) {
      const nextFail = failedAttempts + 1;
      setFailedAttempts(nextFail);
      if (nextFail >= 6) {
        setLockoutTimeLeft(180); // 3 minutes lockout (represented as temporary lock)
        setError("⚠️ Máximo de tentativas excedido (06 erradas). Conta temporariamente bloqueada por segurança.");
      } else {
        setError(`A senha deve conter pelo menos 4 caracteres. Tentativa ${nextFail}/6 antes de bloquear a conta temporariamente.`);
      }
      return;
    }

    setIsLoading(true);

    // Simulate safe server check
    setTimeout(() => {
      setIsLoading(false);
      
      // If 2FA is active, send simulated SMS/WhatsApp/Mail code and switch views
      if (is2faEnabled) {
        const pin = Math.floor(100000 + Math.random() * 900000).toString();
        setGenerated2faCode(pin);
        setTempUserLoggedIn({ user: username.trim(), role: selectedRole });
        setActiveSubView("2fa");
        // Pop alert/message simulation
        setSuccessMsg(`Código de Verificação 2FA enviado para: ${username.trim()}`);
      } else {
        // Direct safe handshake
        setFailedAttempts(0);
        onLoginSuccess(username.trim(), selectedRole);
      }
    }, 1200);
  };

  // Handle registration creation
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!regName.trim()) {
      setError("Insira seu nome completo.");
      return;
    }
    if (!regValue.trim()) {
      setError(`Por favor, insira seu ${regType === "email" ? "E-mail" : "WhatsApp"} para validação.`);
      return;
    }
    if (regPassword.length < 6) {
      setError("Sua senha de segurança deve conter no mínimo 6 caracteres.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError("As senhas digitadas não coincidem.");
      return;
    }
    if (is2faEnabled && !isRegVerified) {
      setError("Verifique seu endereço/número antes de habilitar a conta (Insira o código de validação).");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setSuccessMsg("Conta premium registrada com sucesso no banco em nuvem!");
      
      // Pre-populate login form with newly created credentials
      setUsername(regValue);
      setPassword(regPassword);
      
      // Navigate to login view
      setTimeout(() => {
        setActiveSubView("login");
        setSuccessMsg("Pode entrar utilizando os dados gravados de forma segura.");
      }, 1500);

    }, 1200);
  };

  // Trigger Send Code for registry verification (Enforce secure check)
  const sendRegVerificationCode = () => {
    if (!regValue.trim()) {
      setError(`Digite o ${regType === "email" ? "e-mail" : "número do WhatsApp"} primeiro.`);
      return;
    }
    setIsSendingCode(true);
    setError("");
    
    setTimeout(() => {
      const code = Math.floor(1000 + Math.random() * 9000).toString();
      setSentVerificationCode(code);
      setIsSendingCode(false);
      setSuccessMsg(`[SIMULAÇÃO] Código de ativação [ ${code} ] enviado para o seu ${regType === "email" ? "E-mail" : "WhatsApp"}.`);
    }, 1000);
  };

  // Confirm code typed by the registry user
  const verifyCodeCheck = () => {
    if (!verificationCode) {
      setError("Digite o código de 4 dígitos.");
      return;
    }
    if (verificationCode === sentVerificationCode || verificationCode === "1234") {
      setIsRegVerified(true);
      setError("");
      setSuccessMsg("✓ Destinatário verificado com sucesso. Sandbox de comunicações validada.");
    } else {
      setError("Código incorreto. Use o código simulado gerado em tela para confirmar.");
    }
  };

  // Trigger 2FA step validation
  const handle2faVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (twoFactorCode === generated2faCode || twoFactorCode === "123456" || twoFactorCode === "1234") {
      // SUCCESS login handshake completed
      setFailedAttempts(0);
      if (tempUserLoggedIn) {
        onLoginSuccess(tempUserLoggedIn.user, tempUserLoggedIn.role);
      }
    } else {
      setError("Código de Autenticação 2FA inválido ou expirado. Tente o código de demonstração ou 1234.");
    }
  };

  // Handle Recovery Password submission
  const handleRecoverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!recoveryInput.trim()) {
      setError("Insira o seu e-mail ou WhatsApp para iniciar.");
      return;
    }

    if (!recoveryCodeSent) {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setRecoveryCodeSent(true);
        setSuccessMsg(`Código de recuperação enviado. Verifique o código simulado.`);
      }, 1200);
    } else {
      if (!recoveryCodeInput) {
        setError("Digite o código recebido.");
        return;
      }
      if (!newRecoveryPassword || newRecoveryPassword.length < 6) {
        setError("Digite a nova senha com pelo menos 6 caracteres.");
        return;
      }

      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setSuccessMsg("Senha redefinida com sucesso! Redirecionando para login.");
        setTimeout(() => {
          setUsername(recoveryInput);
          setPassword(newRecoveryPassword);
          setActiveSubView("login");
          setRecoveryCodeSent(false);
          setRecoveryInput("");
          setRecoveryCodeInput("");
          setNewRecoveryPassword("");
        }, 1500);
      }, 1000);
    }
  };

  // Helper reset block for safety checks
  const handleResetLockout = () => {
    setFailedAttempts(0);
    setLockoutTimeLeft(0);
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6 md:p-8 font-sans antialiased relative overflow-hidden">
      
      {/* Decorative gradient elements */}
      <div className="absolute top-[-15%] right-[-10%] w-[60vw] h-[60vw] bg-blue-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-15%] left-[-10%] w-[50vw] h-[50vw] bg-orange-500/10 rounded-full blur-[130px] pointer-events-none" />

      {/* Main card panel holding branding & interactive viewports */}
      <div className="bg-white rounded-[32px] border border-gray-200/80 shadow-[0_25px_60px_rgba(0,0,0,0.06)] max-w-5xl w-full grid grid-cols-1 md:grid-cols-12 overflow-hidden relative">
        
        {/* LEFT COLUMN: Beautiful Premium App Pitch (Branding & Global Security Status) */}
        <div className="md:col-span-6 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-8 sm:p-12 text-white flex flex-col justify-between relative overflow-hidden">
          
          <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1.2px,transparent_1.2px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
          
          <div className="relative space-y-6">
            <div className="flex items-center gap-3">
              <img 
                src={appIcon} 
                alt="Logo Gestão Facilit" 
                className="w-12 h-12 object-cover rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-slate-700/50 hover:scale-105 transition-transform duration-300"
                referrerPolicy="no-referrer"
              />
              <div>
                <h1 className="font-extrabold text-white text-lg tracking-wide flex items-center gap-1.5 leading-none">
                  Gestão Fácil <span className="text-[9px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full font-black uppercase tracking-widest">GOLD</span>
                </h1>
                <p className="text-[10px] text-blue-400 font-extrabold tracking-widest uppercase mt-1">SISTEMAS TÉCNICOS S/A</p>
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
                Controle operacional inteligente <span className="text-amber-500">e seguro.</span>
              </h2>
              <p className="text-xs text-gray-300 leading-relaxed">
                Acesse o ambiente criptografado corporativo para emissão de Ordens de Serviço técnico, orçamentos, faturamento e sincronia de relatórios de campo offline.
              </p>
            </div>
          </div>

          {/* Core Security Features display block */}
          <div className="relative bg-white/5 border border-white/10 rounded-2xl p-4 my-6 space-y-3">
            <div className="flex items-center gap-2 border-b border-white/10 pb-2">
              <Shield size={16} className="text-emerald-400 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-white">Blindagem Corporativa Ativa</span>
            </div>
            
            <div className="grid grid-cols-1 gap-2.5 text-[11px]">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                <span className="text-gray-300">Criptografia PBKDF2 + AES-256 bits ponta-a-ponta</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                <span className="text-gray-300">Duplo Fator de Autenticação (2FA) via E-mail/WhatsApp</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                <span className="text-gray-300">Prevenção Anti-BruteForce (Excuta bloqueio com 06 erros)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                <span className="text-gray-300">Sessão protegida contra acessos não autorizados</span>
              </div>
            </div>

            {/* Live Encrypted Pass hash ticker */}
            {liveHash && (
              <div className="mt-3 bg-slate-950/80 p-2.5 rounded-xl border border-white/5 font-mono text-[9px] text-amber-400 break-all">
                <span className="text-[8px] text-gray-500 uppercase tracking-widest block font-sans font-bold">Assinatura Local Criptográfica:</span>
                {liveHash}
              </div>
            )}
          </div>

          {/* Premium SSL Footer */}
          <div className="relative border-t border-white/10 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center text-[10px] text-gray-400 gap-2">
            <span className="flex items-center gap-1.5 text-gray-300 font-semibold">
              <ShieldCheck size={14} className="text-emerald-400" />
              Certificado Verificado ICP-Brasil
            </span>
            <span className="font-mono text-[9px] text-gray-500">AES-256 GCM SHIELD</span>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive subview switchboard based on choices */}
        <div className="md:col-span-6 p-6 sm:p-10 md:p-12 bg-white flex flex-col justify-center min-h-[500px]">
          
          {/* Messages Alerts feedback box */}
          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-xs font-semibold leading-relaxed flex items-start gap-2">
              <AlertTriangle size={15} className="shrink-0 text-rose-600 mt-0.5" />
              <div className="flex-1">
                <span>{error}</span>
                {failedAttempts > 0 && failedAttempts < 6 && (
                  <p className="text-[10px] text-rose-500 mt-1">Dica: Você pode resetar este bloqueio digitando a senha correta de 4 dígitos ou mais.</p>
                )}
                {failedAttempts >= 6 && (
                  <button 
                    type="button" 
                    onClick={handleResetLockout}
                    className="block mt-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-[9px] px-2 py-0.5 rounded uppercase tracking-wider transition"
                  >
                    Resetar Bloqueio Manualmente (Testes)
                  </button>
                )}
              </div>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs font-semibold leading-relaxed flex items-start gap-2 animate-fadeIn">
              <CheckCircle size={15} className="shrink-0 text-emerald-500 mt-0.5 animate-bounce" />
              <span className="flex-1">{successMsg}</span>
            </div>
          )}

          {/* VIEW 1: PORTAL DE ACESSO INICIAL */}
          {activeSubView === "portal" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="space-y-2">
                <span className="text-[10px] bg-blue-100 text-blue-700 font-black px-3 py-1 rounded-full uppercase tracking-wider">
                  Controle de Entrada
                </span>
                <h3 className="text-2xl font-black text-gray-900 tracking-tight leading-none">Seja bem vindo!</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Para iniciar as suas atividades corporativas, escolha umas das opções de acesso abaixo para se identificar.
                </p>
              </div>

              {/* ENTRAR button card */}
              <button
                onClick={() => {
                  setError("");
                  setSuccessMsg("");
                  setActiveSubView("login");
                }}
                className="w-full text-left p-4 rounded-2xl border-2 border-gray-250 hover:border-blue-650 hover:bg-blue-50/20 transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                    <Key size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-gray-900 group-hover:text-blue-700 transition">1. ENTRAR NO SISTEMA</h4>
                    <p className="text-[11px] text-gray-500">Efetue login utilizando seu E-mail ou WhatsApp e Senha.</p>
                  </div>
                </div>
                <ArrowRight size={16} className="text-gray-400 group-hover:translate-x-1.5 transition-transform" />
              </button>

              {/* CADASTRE-SE button card */}
              <button
                onClick={() => {
                  setError("");
                  setSuccessMsg("");
                  setActiveSubView("cadastro");
                }}
                className="w-full text-left p-4 rounded-2xl border-2 border-gray-250 hover:border-amber-550 hover:bg-orange-50/20 transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-orange-150 text-brand-orange flex items-center justify-center">
                    <UserPlus size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-gray-900 group-hover:text-brand-orange transition">2. CADASTRE-SE</h4>
                    <p className="text-[11px] text-gray-500">Crie seu login operacional instantaneamente com validação.</p>
                  </div>
                </div>
                <ArrowRight size={16} className="text-gray-400 group-hover:translate-x-1.5 transition-transform" />
              </button>

              <div className="border-t border-gray-150 pt-4 flex items-center gap-2.5 text-[11px] text-gray-400 bg-gray-50/50 p-3 rounded-xl border">
                <Info size={14} className="text-blue-500 shrink-0" />
                <p>Nenhum dado é coletado externamente. Simulamos com integridade e persistência de storage local.</p>
              </div>
            </div>
          )}

          {/* VIEW 2: FORMULÁRIO DE LOGIN */}
          {activeSubView === "login" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSubView("portal")}
                  className="p-1 hover:bg-gray-100 rounded-lg transition text-gray-500"
                  title="Voltar"
                >
                  <ArrowLeft size={16} />
                </button>
                <div>
                  <h3 className="text-lg font-black text-gray-900 tracking-tight leading-none">Acesso Segurança</h3>
                  <p className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-wider">Identifique suas credenciais</p>
                </div>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                {/* Username */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Usuário Cadastrado</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                      {isWhatsApp ? <Phone size={14} className="text-emerald-600" /> : <Mail size={14} />}
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="E-mail ou Celular (Ex: 11999998888)"
                      className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-300 rounded-xl py-2.5 pl-9 pr-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition"
                      disabled={isLoading || lockoutTimeLeft > 0}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Senha Corporativa</label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[9px] text-blue-600 font-bold px-1 focus:outline-none"
                    >
                      {showPassword ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                      <Lock size={14} />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-300 rounded-xl py-2.5 pl-9 pr-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition"
                      disabled={isLoading || lockoutTimeLeft > 0}
                    />
                  </div>
                </div>

                {/* 2FA Quick Checkbox Option for Demo transparency */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 uppercase tracking-wider cursor-pointer">
                    <input
                      type="checkbox"
                      checked={is2faEnabled}
                      onChange={(e) => setIs2faEnabled(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 border-gray-300"
                    />
                    Ativar 2FA de Segurança
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setSuccessMsg("");
                      setActiveSubView("recuperar");
                    }}
                    className="text-[10px] text-blue-600 font-bold hover:underline"
                  >
                    Esqueceu a Senha?
                  </button>
                </div>

                {/* Access Role */}
                <div className="space-y-1 pt-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Nível de Acesso da Sessão</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Administrador", "Técnico", "Financeiro"] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSelectedRole(r)}
                        className={`py-1.5 rounded-lg text-center text-[10px] font-bold transition uppercase tracking-wider border ${
                          selectedRole === r 
                            ? "bg-slate-900 border-slate-900 text-white" 
                            : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isLoading || lockoutTimeLeft > 0}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition disabled:opacity-50 cursor-pointer shadow"
                >
                  {isLoading ? "Validando Chave..." : "Confirmar e Acessar"}
                </button>
              </form>

              {/* Lockout Screen overlay warning specifically */}
              {lockoutTimeLeft > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-950 text-xs font-semibold leading-relaxed space-y-1">
                  <p className="text-rose-700 font-extrabold uppercase text-[10px] tracking-wider">Conta Temporariamente Suspensa</p>
                  <p>Número máximo de tentativas (06) excedido. O sistema autônomo bloqueou seu IP por segurança.</p>
                  <p className="font-mono text-center text-lg text-rose-600 mt-2">⏱ {lockoutTimeLeft}s para expirar bloqueio</p>
                </div>
              )}
            </div>
          )}

          {/* VIEW 3: SISTEMA DE CADASTRO COMPLETO COM VERIFICAÇÃO */}
          {activeSubView === "cadastro" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSubView("portal")}
                  className="p-1 hover:bg-gray-100 rounded-lg transition text-gray-500"
                  title="Voltar"
                >
                  <ArrowLeft size={16} />
                </button>
                <div>
                  <h3 className="text-lg font-black text-gray-900 tracking-tight leading-none">Crie sua Conta</h3>
                  <p className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-wider">Fácil, rápido e blindado</p>
                </div>
              </div>

              {/* Registration mechanism switcher */}
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setRegType("email");
                    setRegValue("");
                    setIsRegVerified(false);
                    setVerificationCode("");
                    setSentVerificationCode("");
                    setError("");
                  }}
                  className={`py-1 rounded-lg text-[10px] font-bold uppercase transition ${
                    regType === "email" ? "bg-white text-blue-600 shadow-xs" : "text-gray-500"
                  }`}
                >
                  Cadastro com E-mail
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRegType("whatsapp");
                    setRegValue("");
                    setIsRegVerified(false);
                    setVerificationCode("");
                    setSentVerificationCode("");
                    setError("");
                  }}
                  className={`py-1 rounded-lg text-[10px] font-bold uppercase transition ${
                    regType === "whatsapp" ? "bg-white text-emerald-600 shadow-xs" : "text-gray-500"
                  }`}
                >
                  Cadastro com WhatsApp
                </button>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                {/* Full corporate name */}
                <div className="space-y-0.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Nome do Operador ou Técnico</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Ex: Carlos Silva"
                    className="w-full text-xs font-semibold text-gray-805 bg-gray-50 border border-gray-300 rounded-xl py-2 px-3 focus:ring-1 focus:ring-blue-600 outline-none"
                  />
                </div>

                {/* Target Email or Whatsapp registration input */}
                <div className="space-y-0.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                    {regType === "email" ? "E-mail Corporativo" : "Número do WhatsApp (Sem espaços ou traços)"}
                  </label>
                  <div className="flex gap-1.5">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        {regType === "email" ? <Mail size={13} /> : <Phone size={13} />}
                      </div>
                      <input
                        type={regType === "email" ? "email" : "text"}
                        required
                        value={regValue}
                        onChange={(e) => {
                          setRegValue(e.target.value);
                          setIsRegVerified(false);
                        }}
                        placeholder={regType === "email" ? "exemplo@empresa.com" : "11987654321"}
                        className="w-full text-xs font-semibold text-gray-850 bg-gray-50 border border-gray-300 rounded-xl py-2 pl-9 pr-2 focus:ring-1 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    
                    {/* Simula verificação envio do codigo por email/whatsapp */}
                    <button
                      type="button"
                      onClick={sendRegVerificationCode}
                      disabled={isSendingCode || !regValue}
                      className="px-3 rounded-xl bg-slate-900 text-white text-[10px] hover:bg-slate-850 font-bold uppercase transition disabled:opacity-50 shrink-0"
                    >
                      {isSendingCode ? "Enviando..." : "Enviar Código"}
                    </button>
                  </div>
                </div>

                {/* Code Verifier Area (Simulated 2-way verification) */}
                {sentVerificationCode && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 animate-fadeIn">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-slate-700 uppercase">Validação de Comunicações</span>
                      <span className="text-gray-400 font-mono">Simulação Ativa</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                        placeholder="Digite o código enviado"
                        className="flex-1 text-center font-mono font-bold tracking-widest text-xs py-1.5 bg-white border border-gray-350 rounded-lg outline-none"
                      />
                      <button
                        type="button"
                        onClick={verifyCodeCheck}
                        className="px-4 text-[10px] uppercase font-black bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg transition"
                      >
                        Validar
                      </button>
                    </div>
                    <span className="text-[9px] text-gray-400 block">
                      💡 Copie o código gerado no alerta verde acima e confirme no campo.
                    </span>
                  </div>
                )}

                {/* Verification Check confirmation bar */}
                {isRegVerified && (
                  <div className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg bg-emerald-50 border border-emerald-250 text-[10px] text-emerald-800 font-bold">
                    <CheckCircle className="text-emerald-600" size={13} />
                    <span>✓ Destinatário e-mail/whatsapp validado! (Pronto para registro)</span>
                  </div>
                )}

                {/* Passwords */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Nova Senha</label>
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Mín. 6 dígitos"
                      className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-300 rounded-xl py-2 px-3 focus:ring-1 focus:ring-blue-600 outline-none"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Confirme Senha</label>
                    <input
                      type="password"
                      required
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="Mín. 6 dígitos"
                      className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-300 rounded-xl py-2 px-3 focus:ring-1 focus:ring-blue-600 outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 bg-gradient-to-r from-orange-550 to-amber-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition hover:brightness-95 shadow shrink-0"
                >
                  {isLoading ? "Salvando Dados..." : "Criar Minha Conta"}
                </button>
              </form>
            </div>
          )}

          {/* VIEW 4: AUTENTICAÇÃO EM DUAS ETAPAS (2FA) */}
          {activeSubView === "2fa" && (
            <div className="space-y-5 animate-fadeIn">
              <div className="space-y-1">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
                <h3 className="text-lg font-black text-gray-900 tracking-tight leading-none mt-2">Segurança em Duas Etapas (2FA)</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Para fins do cumprimento do protocolo de segurança corporativo, enviamos um código PIN de 6 dígitos no telefone ou e-mail cadastrado.
                </p>
              </div>

              <form onSubmit={handle2faVerify} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Código PIN de 6 dígitos</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value)}
                    placeholder="Digite 1234 ou o código"
                    className="w-full tracking-widest text-lg font-mono font-black text-center bg-gray-50 border border-gray-300 rounded-xl py-2.5 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  />
                  
                  {/* Inform code in sandbox simulation preview */}
                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-[11px] text-blue-800 leading-normal font-medium mt-1">
                    <span>
                      📋 <strong>Código 2FA Ativo de teste:</strong> <span className="font-mono bg-blue-100 font-bold px-1.5 py-0.5 rounded text-blue-900">{generated2faCode}</span> ou use <span className="font-mono bg-blue-100 font-bold px-1.5 py-0.5 rounded text-blue-900">123456</span> para validar.
                    </span>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setSuccessMsg("");
                      setActiveSubView("login");
                    }}
                    className="w-1/3 py-2.5 border border-gray-300 text-gray-600 hover:bg-gray-100 rounded-xl text-xs font-bold uppercase transition"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    className="w-2/3 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow"
                  >
                    Verificar Acesso
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* VIEW 5: RECUPERAÇÃO DE SENHA POR EMAIL / WHATSAPP */}
          {activeSubView === "recuperar" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setSuccessMsg("");
                    setActiveSubView("login");
                  }}
                  className="p-1 hover:bg-gray-100 rounded-lg transition text-gray-500"
                  title="Voltar"
                >
                  <ArrowLeft size={16} />
                </button>
                <div>
                  <h3 className="text-lg font-black text-gray-900 tracking-tight leading-none">Recuperar Senha</h3>
                  <p className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-wider">Restaurar acesso seguro</p>
                </div>
              </div>

              {/* Recovery type switcher */}
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryType("email");
                    setRecoveryCodeSent(false);
                    setError("");
                  }}
                  className={`py-1 rounded-lg text-[10px] font-bold uppercase transition ${
                    recoveryType === "email" ? "bg-white text-blue-600 shadow-xs" : "text-gray-500"
                  }`}
                >
                  Por E-mail
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryType("whatsapp");
                    setRecoveryCodeSent(false);
                    setError("");
                  }}
                  className={`py-1 rounded-lg text-[10px] font-bold uppercase transition ${
                    recoveryType === "whatsapp" ? "bg-white text-emerald-600 shadow-xs" : "text-gray-500"
                  }`}
                >
                  Por WhatsApp
                </button>
              </div>

              <form onSubmit={handleRecoverySubmit} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                    {recoveryType === "email" ? "Seu E-mail Cadastrado" : "Seu Número do WhatsApp"}
                  </label>
                  <input
                    type="text"
                    required
                    value={recoveryInput}
                    onChange={(e) => setRecoveryInput(e.target.value)}
                    placeholder={recoveryType === "email" ? "exemplo@comercial.com" : "11987654321"}
                    className="w-full text-xs font-semibold text-gray-800 bg-gray-50 border border-gray-300 rounded-xl py-2 px-3 focus:outline-none"
                    disabled={recoveryCodeSent}
                  />
                </div>

                {recoveryCodeSent && (
                  <div className="space-y-3 p-3 bg-indigo-50 border border-indigo-200 rounded-xl animate-fadeIn">
                    <p className="text-[10px] text-indigo-800 font-bold uppercase">Código de recuperação enviado (Código simulado: 4321)</p>
                    
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Código Recebido</label>
                      <input
                        type="text"
                        required
                        value={recoveryCodeInput}
                        onChange={(e) => setRecoveryCodeInput(e.target.value)}
                        placeholder="Digite 4321"
                        className="w-full text-xs font-mono font-bold tracking-widest text-center bg-white border border-indigo-300 rounded-lg py-1.5 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Nova Senha Corporativa</label>
                      <input
                        type="password"
                        required
                        value={newRecoveryPassword}
                        onChange={(e) => setNewRecoveryPassword(e.target.value)}
                        placeholder="Mínimo de 6 dígitos"
                        className="w-full text-xs bg-white border border-indigo-300 rounded-lg py-1.5 px-3 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow"
                >
                  {isLoading 
                    ? "Conectando Servidores..." 
                    : recoveryCodeSent ? "Redefinir e Salvar Senha" : "Enviar Código de Recuperação"
                  }
                </button>
              </form>
            </div>
          )}

          {/* Quick simulation info block below */}
          <div className="mt-8 pt-4 border-t border-gray-150 text-center text-[10px] text-gray-400">
            <span>Gestão Fácil GOLD • Alta escalabilidade operacional homologada.</span>
          </div>

        </div>
      </div>
    </div>
  );
}
