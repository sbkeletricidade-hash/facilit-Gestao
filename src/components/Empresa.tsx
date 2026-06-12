import React, { useState } from "react";
import { 
  Building2, Save, Upload, Compass, HelpCircle, 
  Instagram, Globe, Mail, Phone, MapPin, Ticket
} from "lucide-react";
import { CompanySettings } from "../types";

interface EmpresaProps {
  company: CompanySettings;
  canEdit: boolean;
  onUpdate: (settings: CompanySettings) => void;
}

export default function Empresa({ company, canEdit, onUpdate }: EmpresaProps) {
  const [nomeFantasia, setNomeFantasia] = useState(company.nomeFantasia);
  const [razaoSocial, setRazaoSocial] = useState(company.razaoSocial);
  const [cnpj, setCnpj] = useState(company.cnpj);
  const [endereco, setEndereco] = useState(company.endereco);
  const [telefone, setTelefone] = useState(company.telefone);
  const [whatsApp, setWhatsApp] = useState(company.whatsApp);
  const [email, setEmail] = useState(company.email);
  const [instagram, setInstagram] = useState(company.instagram);
  const [site, setSite] = useState(company.site);
  
  // Simulated logo upload
  const [logoUrl, setLogoUrl] = useState(company.logoUrl || "");

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: CompanySettings = {
      nomeFantasia,
      razaoSocial,
      cnpj,
      endereco,
      telefone,
      whatsApp,
      email,
      instagram,
      site,
      logoUrl
    };
    onUpdate(updated);
    alert("Dados corporativos integrados na nuvem e propagados com sucesso para Orçamentos, OS e Recibos!");
  };

  return (
    <div id="company-profile-module" className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-950 flex items-center gap-2">
          <Building2 className="text-brand-blue" />
          Perfil da Empresa
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Configure a logomarca e os dados de sua empresa que serão gerados automaticamente nos cabeçalhos de PDFs e Recibos
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: logo visual config (Cols: 4) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border rounded-3xl p-6 shadow-sm text-center space-y-4">
            <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider">Identidade Visual da Empresa</h3>
            
            <div className="w-32 h-32 bg-slate-50 border-2 border-dashed border-gray-200 rounded-2xl mx-auto flex items-center justify-center relative overflow-hidden">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-full h-full object-contain p-2" />
              ) : (
                <div className="text-center text-gray-400 space-y-1">
                  <span className="font-black text-2xl text-brand-blue block">GF</span>
                  <p className="text-[9px] font-semibold text-gray-400">UPLOAD LOGO</p>
                </div>
              )}
              {canEdit && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              )}
            </div>

            <div className="text-xs text-gray-400 space-y-1">
              <p className="font-semibold text-gray-600">Formatos aceitos: JPG, PNG</p>
              <p>Recomendado proporção quadrada (512x512px)</p>
            </div>

            {logoUrl && canEdit && (
              <button
                type="button"
                onClick={() => setLogoUrl("")}
                className="text-xs font-semibold text-brand-red p-1 hover:underline"
              >
                Limpar Logomarca
              </button>
            )}
          </div>

          <div className="bg-brand-blue/5 border border-brand-blue/10 rounded-2xl p-5 space-y-2 text-xs">
            <span className="font-bold text-brand-blue uppercase tracking-widest text-[9px] block">Suporte Corporativo</span>
            <p className="text-gray-700 leading-relaxed font-medium">
              Sempre que você alterar qualquer campo cadastral ao lado e salvar, os novos dados serão refletidos instantaneamente em todas as propostas, orçamentos, recibos emitidos e ordens de serviço geradas a partir de agora.
            </p>
          </div>
        </div>

        {/* Right column: data forms (Cols: 8) */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSaveCompany} className="bg-white border rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider border-b pb-2 flex items-center gap-1">
              🏢 Informações Operacionais e Cadastrais
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Nome Fantasia *</label>
                <input
                  type="text"
                  required
                  disabled={!canEdit}
                  value={nomeFantasia}
                  onChange={e => setNomeFantasia(e.target.value)}
                  className="w-full border border-gray-250 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue disabled:bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Razão Social</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={razaoSocial}
                  onChange={e => setRazaoSocial(e.target.value)}
                  className="w-full border border-gray-250 rounded-xl px-4 py-2.5 text-sm focus:outline-none disabled:bg-gray-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">CNPJ corporativo *</label>
                <input
                  type="text"
                  required
                  disabled={!canEdit}
                  value={cnpj}
                  onChange={e => setCnpj(e.target.value)}
                  className="w-full border border-gray-250 rounded-xl px-4 py-2.5 text-sm focus:outline-none disabled:bg-gray-50"
                  placeholder="00.000.000/0001-00"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Endereço Comercial</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={endereco}
                  onChange={e => setEndereco(e.target.value)}
                  className="w-full border border-gray-250 rounded-xl px-4 py-2.5 text-sm focus:outline-none disabled:bg-gray-50"
                  placeholder="Av. Paulista, 1000 - São Paulo"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Telefone Público</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={telefone}
                  onChange={e => setTelefone(e.target.value)}
                  className="w-full border border-gray-250 rounded-xl px-4 py-2.5 text-sm focus:outline-none disabled:bg-gray-50"
                  placeholder="(11) 3222-1100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">WhatsApp de Vendas *</label>
                <input
                  type="text"
                  required
                  disabled={!canEdit}
                  value={whatsApp}
                  onChange={e => setWhatsApp(e.target.value)}
                  className="w-full border border-gray-250 rounded-xl px-4 py-2.5 text-sm focus:outline-none disabled:bg-gray-50"
                  placeholder="5511999998888"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">E-mail Comercial</label>
                <input
                  type="email"
                  disabled={!canEdit}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full border border-gray-250 rounded-xl px-4 py-2.5 text-sm focus:outline-none disabled:bg-gray-50"
                  placeholder="contato@empresa.com"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Instagram Oficial</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={instagram}
                  onChange={e => setInstagram(e.target.value)}
                  className="w-full border border-gray-250 rounded-xl px-4 py-2.5 text-sm focus:outline-none disabled:bg-gray-50"
                  placeholder="@usuario_instagram"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">Website Corporativo</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={site}
                  onChange={e => setSite(e.target.value)}
                  className="w-full border border-gray-250 rounded-xl px-4 py-2.5 text-sm focus:outline-none disabled:bg-gray-50"
                  placeholder="www.empresa.com"
                />
              </div>
            </div>

            {canEdit && (
              <div className="flex justify-end pt-4 border-t">
                <button
                  type="submit"
                  className="px-6 py-3 bg-brand-blue hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <Save size={16} /> Salvar Parâmetros Comerciais
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
