import { defaultMockData } from "../data/mockData";

export interface DBRepresentation {
  companySettings: any;
  clients: any[];
  services: any[];
  materials: any[];
  estimates: any[];
  osList: any[];
  receipts: any[];
  receivables: any[];
  payables: any[];
  sales: any[];
  categories: any[];
  units: any[];
  syncLogs: any[];
  technicians: any[];
}

export const dbService = {
  getRemoteDB(): DBRepresentation {
    const dbStr = localStorage.getItem("gf_remote_db");
    if (!dbStr) {
      const initialDB: DBRepresentation = {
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
  },

  updateRemoteDB(key: string, value: any): void {
    try {
      const dbStr = localStorage.getItem("gf_remote_db");
      const db = dbStr ? JSON.parse(dbStr) : {};
      db[key] = value;
      localStorage.setItem("gf_remote_db", JSON.stringify(db));
    } catch (e) {
      console.error("Error writing to official database", e);
    }
  }
};
