export type UserRole = "Administrador" | "Técnico" | "Financeiro";

export interface CompanySettings {
  logoUrl?: string;
  nomeFantasia: string;
  razaoSocial: string;
  cnpj: string;
  endereco: string;
  telefone: string;
  whatsApp: string;
  email: string;
  instagram: string;
  site: string;
}

export interface Client {
  id: string;
  tipo: "PF" | "PJ";
  // PF
  nome: string;
  cpf?: string;
  rg?: string;
  // PJ
  razaoSocial?: string;
  nomeFantasia?: string;
  cnpj?: string;
  responsavel?: string;
  // Shared
  telefone: string;
  whatsApp: string;
  endereco: string;
  dataCadastro: string;
}

export interface CatalogService {
  id: string;
  codigo: string;
  nome: string;
  categoria: string;
  descricao: string;
  precoPadrao: number;
  tempoEstimado: string; // e.g. "2 horas", "1 dia"
}

export interface CatalogMaterial {
  id: string;
  codigo: string;
  nome: string;
  marca: string;
  unidade: string;
  quantidade: number;
  estoqueMinimo: number;
  valorCompra: number;
  valorVenda: number;
}

export interface ServiceItem {
  id: string;
  servicoId: string;
  nome: string;
  descricao: string;
  preco: number;
  quantidade: number;
}

export interface MaterialItem {
  id: string;
  materialId?: string;
  nome: string;
  marca?: string;
  quantidade: number;
  valorOriginal: number;
  valorCobrado: number;
}

export type EstimateStatus = "Pendente" | "Enviado" | "Aprovado" | "Finalizado" | "Reprovado";

export type EstimateTemplate = "Template 1" | "Template 2" | "Template 3";
// Template 1: Direto ao ponto
// Template 2: Descrição na 1ª página e itens na 2ª página
// Template 3: Capa com 'sobre nós', descrição e itens em páginas separadas

export interface Estimate {
  id: string;
  numero: string;
  clienteId: string;
  enderecoExecucao: string;
  dataCriacao: string;
  validade: string;
  servicos: ServiceItem[];
  materiais: MaterialItem[];
  desconto: number;
  valorTotal: number;
  formaPagamento: "À vista no Pix" | "50% sinal + 50% na entrega" | "Até 12x no cartão" | "Iniciais de 30 dias após entrega" | "A combinar";
  observacoes: string;
  assinaturaDigital?: string; // base64 drawing
  status: EstimateStatus;
  template: EstimateTemplate;
}

export type OSStatus = "Aberta" | "Em execução" | "Concluída" | "Cancelada";

export interface OS {
  id: string;
  numero: string;
  clienteId: string;
  endereco: string;
  telefone: string;
  tipoServico: string;
  categoria: string;
  dataAbertura: string;
  dataExecucao: string;
  tecnicoResponsavel: string;
  materiaisUtilizados: MaterialItem[];
  fotoAntes?: string;
  fotoDepois?: string;
  assinaturaCliente?: string;
  status: OSStatus;
  localizacaoAtiva: boolean; // Tracking switch
  latitude?: number;
  longitude?: number;
  dataHoraLocalizacao?: string;
  precisaoLocalizacao?: number;
  pmocServices?: string[];
  infraServices?: string[];
  subCategorias?: string[];
}

export interface Receipt {
  id: string;
  numero: string;
  clienteId: string;
  clienteNome: string;
  cpfCnpj: string;
  servicoExecutado: string;
  valorRecebido: number;
  formaPagamento: string;
  data: string;
  assinaturaDigital?: string;
}

export interface BillReceivable {
  id: string;
  cliente: string;
  valor: number;
  vencimento: string;
  status: "Pendente" | "Recebido" | "Vencido";
}

export interface BillPayable {
  id: string;
  fornecedor: string;
  valor: number;
  vencimento: string;
  categoria: string;
  status: "Pendente" | "Pago";
}

export interface ProductSale {
  id: string;
  codigoVenda: string;
  data: string;
  itens: {
    sku: string;
    tipo: "Equipamento" | "Material" | "Serviço";
    descricao: string;
    quantidade: number;
    valorUnitario: number;
    valorTotal: number;
  }[];
  subtotal: number;
  desconto: number;
  total: number;
  pagamento: string;
}

export interface CustomCategory {
  id: string;
  nome: string;
}

export interface MeasurementUnit {
  id: string;
  sigla: string;
  nome: string;
}

export interface SyncLog {
  id: string;
  timestamp: string;
  tipo?: string;
  descricao: string;
  status: "Dispositivo" | "Nuvem" | "Sincronizado" | "Pendente";
}
