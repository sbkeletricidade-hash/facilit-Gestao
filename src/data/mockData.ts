import {
  CompanySettings,
  Client,
  CatalogService,
  CatalogMaterial,
  Estimate,
  OS,
  Receipt,
  BillReceivable,
  BillPayable,
  ProductSale,
  MeasurementUnit,
  CustomCategory
} from "../types";

export const defaultCompany: CompanySettings = {
  nomeFantasia: "SBK Elétrica & Climatização",
  razaoSocial: "SBK Engenharia e Serviços Técnicos Ltda",
  cnpj: "12.345.678/0001-99",
  endereco: "Av. Paulista, 1000 - Bela Vista, São Paulo - SP",
  telefone: "(11) 3214-5566",
  whatsApp: "11999998888",
  email: "sbkeletricidade@gmail.com",
  instagram: "@sbkeletrica",
  site: "www.sbkeletricidade.com"
};

export const defaultClients: Client[] = [
  {
    id: "cli_1",
    tipo: "PF",
    nome: "Carlos Eduardo Silva",
    cpf: "123.456.789-00",
    rg: "44.555.666-x",
    telefone: "(11) 98888-7777",
    whatsApp: "11988887777",
    endereco: "Rua das Flores, 123, Apto 42 - Pinheiros, São Paulo - SP",
    dataCadastro: "2026-01-15"
  },
  {
    id: "cli_2",
    tipo: "PJ",
    nome: "Juliana Mendes",
    razaoSocial: "Mendes e Silveira Padaria ME",
    nomeFantasia: "Pão de Ouro Padaria",
    cnpj: "98.765.432/0001-11",
    responsavel: "Juliana Mendes",
    telefone: "(11) 3344-5500",
    whatsApp: "11977776666",
    endereco: "Av. Rebouças, 1500 - Cerqueira César, São Paulo - SP",
    dataCadastro: "2026-02-10"
  },
  {
    id: "cli_3",
    tipo: "PF",
    nome: "Marcos Oliveira Souza",
    cpf: "234.567.890-11",
    rg: "12.890.345-6",
    telefone: "(11) 96123-4567",
    whatsApp: "11961234567",
    endereco: "Alameda Lorena, 888 - Jardim Paulista, São Paulo - SP",
    dataCadastro: "2026-03-01"
  },
  {
    id: "cli_4",
    tipo: "PJ",
    nome: "Fernando Rocha",
    razaoSocial: "Rocha Incorporadora e Administradora EIRELI",
    nomeFantasia: "Construtora Rocha",
    cnpj: "45.123.890/0001-33",
    responsavel: "Fernando Rocha",
    telefone: "(11) 2233-4455",
    whatsApp: "11920001234",
    endereco: "Rua Augusta, 2400, Cj 12 - Consolação, São Paulo - SP",
    dataCadastro: "2026-04-18"
  }
];

export const defaultServices: CatalogService[] = [
  {
    id: "srv_1",
    codigo: "SRV-001",
    nome: "Instalação de Ar Condicionado Split 9.000 a 12.000 BTUs",
    categoria: "Climatização",
    descricao: "Instalação completa com teste de estanqueidade, vácuo no sistema, fixação de suporte, furação técnica e ensaios finais de operação.",
    precoPadrao: 650.00,
    tempoEstimado: "4 horas"
  },
  {
    id: "srv_2",
    codigo: "SRV-002",
    nome: "Instalação de Padrão de Entrada Bifásico 10mm²",
    categoria: "Padrão de Energia",
    descricao: "Montagem de poste padrão homologado pela concessionária Enel, fiação interna, disjuntores, aterramento completo e solicitação de vistoria externa.",
    precoPadrao: 1800.00,
    tempoEstimado: "1 dia"
  },
  {
    id: "srv_3",
    codigo: "SRV-003",
    nome: "Reforma Geral de Painel de Disjuntores (QDC)",
    categoria: "Manutenção Elétrica",
    descricao: "Substituição de disjuntores antigos tipo NEMA por padrão DIN, instalação de dispositivos de proteção contra surtos (DPS) e dispositivo IDR residual.",
    precoPadrao: 950.00,
    tempoEstimado: "6 horas"
  },
  {
    id: "srv_4",
    codigo: "SRV-004",
    nome: "Instalação de Sistema de Câmeras CFTV Intelbras (4 Câmeras)",
    categoria: "Segurança Eletrônica",
    descricao: "Instalação de DVR 4 canais, disco rígido de 1TB, passagens de cabos coaxiais flexíveis, instalação de câmeras HD, configurações de acesso remoto no celular.",
    precoPadrao: 1200.00,
    tempoEstimado: "8 horas"
  },
  {
    id: "srv_5",
    codigo: "SRV-005",
    nome: "Instalação de Kit Gerador Solar Fotovoltaico de 4.4 kWp",
    categoria: "Energia Solar",
    descricao: "Instalação de 10 painéis fotovoltaicos, microinversores ou inversor central, string box, fixação metálica em telhado, cabeamento solar e homologação.",
    precoPadrao: 4500.00,
    tempoEstimado: "2 dias"
  },
  {
    id: "srv_6",
    codigo: "SRV-006",
    nome: "Reparo de Vazamento e Substituição de Válvula de Descarga",
    categoria: "Hidraulica",
    descricao: "Localização de infiltração, quebra técnica de alvenaria, substituição de reparos internos Hydra e acabamento hidráulico padrão.",
    precoPadrao: 380.00,
    tempoEstimado: "3 horas"
  }
];

export const defaultMaterials: CatalogMaterial[] = [
  {
    id: "mat_1",
    codigo: "MAT-001",
    nome: "Disjuntor Monofásico DIN 20A Curva C",
    marca: "Siemens",
    unidade: "un",
    quantidade: 45,
    estoqueMinimo: 10,
    valorCompra: 12.50,
    valorVenda: 24.90
  },
  {
    id: "mat_2",
    codigo: "MAT-002",
    nome: "Cabo Flexível de Cobre 2,5mm² - Rolo 100m",
    marca: "Sil Fios",
    unidade: "rolo",
    quantidade: 8,
    estoqueMinimo: 3,
    valorCompra: 145.00,
    valorVenda: 235.00
  },
  {
    id: "mat_3",
    codigo: "MAT-003",
    nome: "Suporte Metálico Reforçado para Condensadora 9-12k BTUs",
    marca: "SplitGrip",
    unidade: "par",
    quantidade: 12,
    estoqueMinimo: 5,
    valorCompra: 32.00,
    valorVenda: 65.00
  },
  {
    id: "mat_4",
    codigo: "MAT-004",
    nome: "Fita Isolante Profissional Preta 20m",
    marca: "3M",
    unidade: "un",
    quantidade: 50,
    estoqueMinimo: 15,
    valorCompra: 6.80,
    valorVenda: 14.90
  },
  {
    id: "mat_5",
    codigo: "MAT-005",
    nome: "Painel Fotovoltaico Jinko Solar N-Type 440W",
    marca: "Jinko Solar",
    unidade: "un",
    quantidade: 3, // Low stock indicator alert!
    estoqueMinimo: 8,
    valorCompra: 450.00,
    valorVenda: 799.00
  },
  {
    id: "mat_6",
    codigo: "MAT-006",
    nome: "Sensor de Presença Infravermelho Passivo",
    marca: "Intelbras",
    unidade: "un",
    quantidade: 18,
    estoqueMinimo: 4,
    valorCompra: 28.00,
    valorVenda: 55.00
  },
  {
    id: "mat_7",
    codigo: "MAT-007",
    nome: "Tubo de PVC Soldável 25mm Barra 6m",
    marca: "Tigre",
    unidade: "barra",
    quantidade: 14,
    estoqueMinimo: 5,
    valorCompra: 18.00,
    valorVenda: 32.50
  }
];

export const defaultEstimates: Estimate[] = [
  {
    id: "est_1",
    numero: "ORC-2026-001",
    clienteId: "cli_1",
    enderecoExecucao: "Rua das Flores, 123 - Pinheiros, São Paulo - SP",
    dataCriacao: "2026-06-01",
    validade: "2026-06-30",
    servicos: [
      {
        id: "est_srv_1",
        servicoId: "srv_1",
        nome: "Instalação de Ar Condicionado Split 9.000 a 12.000 BTUs",
        descricao: "Suporte condensadora, vácuo e interligação",
        preco: 650.00,
        quantidade: 2
      }
    ],
    materiais: [
      {
        id: "est_mat_1",
        materialId: "mat_3",
        nome: "Suporte Metálico Reforçado para Condensadora 9-12k BTUs",
        marca: "SplitGrip",
        quantidade: 2,
        valorOriginal: 65.00,
        valorCobrado: 65.00
      }
    ],
    desconto: 50.00,
    valorTotal: 1380.00, // (650*2 + 65*2) = 1300 + 130 - 50 = 1380
    formaPagamento: "50% sinal + 50% na entrega",
    observacoes: "Incluso materiais especificados. Prazo de entrega de 2 dias após aprovação.",
    status: "Aprovado",
    template: "Template 1",
    assinaturaDigital: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAABQCAYAAACO..."
  },
  {
    id: "est_2",
    numero: "ORC-2026-002",
    clienteId: "cli_2",
    enderecoExecucao: "Av. Rebouças, 1500 - Cerqueira César, São Paulo - SP",
    dataCriacao: "2026-06-05",
    validade: "2026-06-20",
    servicos: [
      {
        id: "est_srv_2",
        servicoId: "srv_3",
        nome: "Reforma Geral de Painel de Disjuntores (QDC)",
        descricao: "Organização geral de barramentos e troca geral",
        preco: 950.00,
        quantidade: 1
      }
    ],
    materiais: [
      {
        id: "est_mat_2",
        materialId: "mat_1",
        nome: "Disjuntor Monofásico DIN 20A Curva C",
        marca: "Siemens",
        quantidade: 10,
        valorOriginal: 24.90,
        valorCobrado: 24.00
      }
    ],
    desconto: 0,
    valorTotal: 1190.00, // 950 + 240
    formaPagamento: "À vista no Pix",
    observacoes: "Painel principal da padaria. Serviço agendado em horário noturno conforme necessidade comercial do cliente.",
    status: "Pendente",
    template: "Template 2"
  },
  {
    id: "est_3",
    numero: "ORC-2026-003",
    clienteId: "cli_3",
    enderecoExecucao: "Alameda Lorena, 888 - Jardim Paulista, São Paulo - SP",
    dataCriacao: "2026-05-12",
    validade: "2026-05-27",
    servicos: [
      {
        id: "est_srv_3",
        servicoId: "srv_6",
        nome: "Reparo de Vazamento e Substituição de Válvula de Descarga",
        descricao: "Reparo de válvula de descarga Hydra no banheiro social.",
        preco: 380.00,
        quantidade: 1
      }
    ],
    materiais: [],
    desconto: 30.00,
    valorTotal: 350.00,
    formaPagamento: "Até 12x no cartão",
    observacoes: "Valor com desconto exclusivo para pagamento em cartão de débito.",
    status: "Reprovado",
    template: "Template 1"
  }
];

export const defaultOSList: OS[] = [
  {
    id: "os_1",
    numero: "OS-2026-101",
    clienteId: "cli_1",
    endereco: "Rua das Flores, 123, Apto 42 - Pinheiros, São Paulo - SP",
    telefone: "(11) 98888-7777",
    tipoServico: "Instalação de Ar Condicionado",
    categoria: "Ar Condicionado",
    dataAbertura: "2026-06-02",
    dataExecucao: "2026-06-12",
    tecnicoResponsavel: "Thiago Mendes (Supervisor Elétrica)",
    materiaisUtilizados: [
      {
        id: "os_mat_1",
        nome: "Suporte Metálico Reforçado para Condensadora 9-12k BTUs",
        quantidade: 2,
        valorOriginal: 65,
        valorCobrado: 65
      }
    ],
    fotoAntes: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=400",
    fotoDepois: "",
    status: "Em execução",
    localizacaoAtiva: true,
    latitude: -23.5616,
    longitude: -46.6560
  },
  {
    id: "os_2",
    numero: "OS-2026-102",
    clienteId: "cli_2",
    endereco: "Av. Rebouças, 1500 - Cerqueira César, São Paulo - SP",
    telefone: "(11) 3344-5500",
    tipoServico: "Reforma Geral de Painel de Disjuntores (QDC)",
    categoria: "Manutenção Elétrica",
    dataAbertura: "2026-06-05",
    dataExecucao: "2026-06-08",
    tecnicoResponsavel: "Bruno Garcia (Técnico de Campo L3)",
    materiaisUtilizados: [
      {
        id: "os_mat_2",
        nome: "Disjuntor Monofásico DIN 20A Curva C",
        quantidade: 10,
        valorOriginal: 24.90,
        valorCobrado: 24.90
      }
    ],
    fotoAntes: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=400",
    fotoDepois: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&q=80&w=400",
    assinaturaCliente: "Assinado Digitalmente por Padaria Pão de Ouro",
    status: "Concluída",
    localizacaoAtiva: false
  },
  {
    id: "os_3",
    numero: "OS-2026-103",
    clienteId: "cli_4",
    endereco: "Rua Augusta, 2400, Cj 12 - Consolação, São Paulo - SP",
    telefone: "(11) 2233-4455",
    tipoServico: "Instalação de Kit Gerador Solar Fotovoltaico de 4.4 kWp",
    categoria: "Energia Solar",
    dataAbertura: "2026-06-09",
    dataExecucao: "2026-06-15",
    tecnicoResponsavel: "Roberto Santana (Engenheiro Eletricista)",
    materiaisUtilizados: [],
    status: "Aberta",
    localizacaoAtiva: false
  }
];

export const defaultReceipts: Receipt[] = [
  {
    id: "rcp_1",
    numero: "REC-2026-2001",
    clienteId: "cli_1",
    clienteNome: "Carlos Eduardo Silva",
    cpfCnpj: "123.456.789-00",
    servicoExecutado: "Instalação de Ar Condicionado Split + suporte condensador",
    valorRecebido: 1380.00,
    formaPagamento: "Pix",
    data: "2026-06-02",
    assinaturaDigital: "Assinado por Thiago Mendes"
  },
  {
    id: "rcp_2",
    numero: "REC-2026-2002",
    clienteId: "cli_2",
    clienteNome: "Pão de Ouro Padaria (Mendes e Silveira)",
    cpfCnpj: "98.765.432/0001-11",
    servicoExecutado: "Reforma de painel de distribuição QDC industrial",
    valorRecebido: 1190.00,
    formaPagamento: "Boleto Bancário (50%)",
    data: "2026-06-08",
    assinaturaDigital: "Assinado por Gestor SBK"
  }
];

export const defaultReceivables: BillReceivable[] = [
  {
    id: "rec_1",
    cliente: "Carlos Eduardo Silva",
    valor: 1380.00,
    vencimento: "2026-06-12",
    status: "Recebido"
  },
  {
    id: "rec_2",
    cliente: "Pão de Ouro Padaria",
    valor: 1190.00,
    vencimento: "2026-06-08",
    status: "Recebido"
  },
  {
    id: "rec_3",
    cliente: "Construtora Rocha",
    valor: 4500.00,
    vencimento: "2026-06-25",
    status: "Pendente"
  },
  {
    id: "rec_4",
    cliente: "Alameda Lorena Condomínio",
    valor: 850.00,
    vencimento: "2026-05-15",
    status: "Vencido"
  }
];

export const defaultPayables: BillPayable[] = [
  {
    id: "pay_1",
    fornecedor: "Sertão Elétrica Distribuidora",
    valor: 645.00,
    vencimento: "2026-06-15",
    categoria: "Materiais",
    status: "Pendente"
  },
  {
    id: "pay_2",
    fornecedor: "Concessionária de Energia Enel SP",
    valor: 180.00,
    vencimento: "2026-06-10",
    categoria: "Infraestrutura",
    status: "Pago"
  },
  {
    id: "pay_3",
    fornecedor: "Hospedagem HostGator (Site e E-mails)",
    valor: 89.90,
    vencimento: "2026-06-05",
    categoria: "Custos TI",
    status: "Pago"
  },
  {
    id: "pay_4",
    fornecedor: "Revisão Peugeot Partner (Frotas)",
    valor: 450.00,
    vencimento: "2026-06-28",
    categoria: "Veículos",
    status: "Pendente"
  },
  {
    id: "pay_5",
    fornecedor: "Impostos Simples Nacional 05/2026",
    valor: 320.00,
    vencimento: "2026-06-20",
    categoria: "Impostos",
    status: "Pendente"
  }
];

export const defaultSales: ProductSale[] = [
  {
    id: "sal_1",
    codigoVenda: "VEN-2026-001",
    data: "2026-06-04",
    itens: [
      {
        sku: "DISJ-20A",
        tipo: "Material",
        descricao: "Disjuntor Monofásico DIN 20A Curva C",
        quantidade: 4,
        valorUnitario: 24.90,
        valorTotal: 99.60
      },
      {
        sku: "CAB-2.5",
        tipo: "Material",
        descricao: "Cabo Flexível de Cobre 2,5mm² - Rolo 100m",
        quantidade: 1,
        valorUnitario: 235.00,
        valorTotal: 235.00
      }
    ],
    subtotal: 334.60,
    desconto: 14.60,
    total: 320.00,
    pagamento: "Pix"
  }
];

export const defaultUnits: MeasurementUnit[] = [
  { id: "unit_1", sigla: "un", nome: "Unidade" },
  { id: "unit_2", sigla: "m", nome: "Metro" },
  { id: "unit_3", sigla: "rolo", nome: "Rolo 100m" },
  { id: "unit_4", sigla: "par", nome: "Par" },
  { id: "unit_5", sigla: "pct", nome: "Pacote" },
  { id: "unit_6", sigla: "cx", nome: "Caixa" },
  { id: "unit_7", sigla: "barra", nome: "Barra 6m" }
];

export const defaultCategories: CustomCategory[] = [
  { id: "cat_1", nome: "Elétrica" },
  { id: "cat_2", nome: "Climatização" },
  { id: "cat_3", nome: "Automação" },
  { id: "cat_4", nome: "Segurança Eletrônica" },
  { id: "cat_5", nome: "Energia Solar" },
  { id: "cat_6", nome: "Hidraulica" },
  { id: "cat_7", nome: "Padrão de Energia" },
  { id: "cat_8", nome: "Manutenção Elétrica" },
  { id: "cat_9", nome: "Infraestrutura" }
];

export const defaultMockData = {
  companySettings: defaultCompany,
  clients: defaultClients,
  services: defaultServices,
  materials: defaultMaterials,
  estimates: defaultEstimates,
  osList: defaultOSList,
  receipts: defaultReceipts,
  receivables: defaultReceivables,
  payables: defaultPayables,
  sales: defaultSales,
  categories: defaultCategories,
  units: defaultUnits,
  syncLogs: [
    {
      id: "sync_1",
      timestamp: "11/06/2026, 09:30:00",
      status: "Sincronizado" as const,
      descricao: "Carga inicial de dados homologada com sucesso."
    }
  ]
};

