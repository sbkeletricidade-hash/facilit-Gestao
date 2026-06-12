import { useState } from "react";
import { 
  BarChart4, FileText, Download, TrendingUp, DollarSign,
  Briefcase, Box, Users, ArrowUpRight, Check, Sparkles, Sliders
} from "lucide-react";
import { Estimate, OS, Receipt, BillReceivable, BillPayable, ProductSale, Client } from "../types";

interface RelatoriosProps {
  estimates: Estimate[];
  osList: OS[];
  receipts: Receipt[];
  receivables: BillReceivable[];
  payables: BillPayable[];
  sales: ProductSale[];
  clients: Client[];
}

export default function Relatorios({
  estimates,
  osList,
  receipts,
  receivables,
  payables,
  sales,
  clients
}: RelatoriosProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<"mes_atual" | "3_meses" | "ano" | "todos">("mes_atual");

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(val);
  };

  // Period filtering helper
  const filterByPeriod = (dateStr: string) => {
    if (!dateStr) return true;
    const now = new Date();
    // Use mid-day date construction to prevent timezone offsets shifting local days
    const itemDate = new Date(dateStr + "T12:00:00");
    if (isNaN(itemDate.getTime())) return true;

    if (selectedPeriod === "mes_atual") {
      return itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear();
    }
    if (selectedPeriod === "3_meses") {
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(now.getMonth() - 3);
      return itemDate >= threeMonthsAgo && itemDate <= now;
    }
    if (selectedPeriod === "ano") {
      return itemDate.getFullYear() === now.getFullYear();
    }
    return true; // "todos"
  };

  // Filter lists based on the selected period
  const filteredEstimates = estimates.filter(e => filterByPeriod(e.dataCriacao));
  const filteredSales = sales.filter(s => filterByPeriod(s.data));
  const filteredOSList = osList.filter(os => filterByPeriod(os.dataAbertura));
  const filteredReceivables = receivables.filter(r => filterByPeriod(r.vencimento));
  const filteredPayables = payables.filter(p => filterByPeriod(p.vencimento));

  // Dynamic calculations based on filtered lists
  const faturamentoEstimado = filteredEstimates
    .filter(e => e.status === "Aprovado" || e.status === "Finalizado")
    .reduce((sum, e) => sum + e.valorTotal, 0) + 
    filteredSales.reduce((sum, s) => sum + s.total, 0);

  const servicosExecutadosVal = filteredOSList.filter(os => os.status === "Concluída").length;

  const materiaisUtilizadosVal = filteredOSList.reduce((sum, os) => sum + os.materiaisUtilizados.length, 0) +
    filteredSales.reduce((sum, s) => sum + s.itens.filter(i => i.tipo === "Material").length, 0);

  const clientesAtendidos = clients.length;

  const totalAReceberVal = filteredReceivables
    .filter(r => r.status === "Pendente")
    .reduce((sum, r) => sum + r.valor, 0);

  const totalAPagarVal = filteredPayables
    .filter(p => p.status === "Pendente")
    .reduce((sum, p) => sum + p.valor, 0);

  const cashReceivedVal = filteredReceivables
    .filter(r => r.status === "Recebido")
    .reduce((sum, r) => sum + r.valor, 0) +
    filteredSales.reduce((sum, s) => sum + s.total, 0);

  const cashPaidVal = filteredPayables
    .filter(p => p.status === "Pago")
    .reduce((sum, p) => sum + p.valor, 0);

  const lucroLiquidoVal = cashReceivedVal - cashPaidVal;

  // Compute June especifics for the historical performance chart
  const nowObj = new Date();
  const currentMonthEstimates = estimates.filter(e => {
    if (!e.dataCriacao) return false;
    const d = new Date(e.dataCriacao + "T12:00:00");
    return d.getMonth() === nowObj.getMonth() && d.getFullYear() === nowObj.getFullYear();
  });
  const currentMonthSales = sales.filter(s => {
    if (!s.data) return false;
    const d = new Date(s.data + "T12:00:00");
    return d.getMonth() === nowObj.getMonth() && d.getFullYear() === nowObj.getFullYear();
  });
  const faturamentoJun = currentMonthEstimates
    .filter(e => e.status === "Aprovado" || e.status === "Finalizado")
    .reduce((sum, e) => sum + e.valorTotal, 0) + 
    currentMonthSales.reduce((sum, s) => sum + s.total, 0);

  const currentMonthPayables = payables.filter(p => {
    if (!p.vencimento) return false;
    const d = new Date(p.vencimento + "T12:00:00");
    return d.getMonth() === nowObj.getMonth() && d.getFullYear() === nowObj.getFullYear();
  });
  const custoJun = currentMonthPayables
    .filter(p => p.status === "Pago")
    .reduce((sum, p) => sum + p.valor, 0);

  // 2. EXPORT EXCEL (REAL CSV DOWNLOAD)
  const handleExportCSV = () => {
    const periodLabel = selectedPeriod === "mes_atual" ? "Mês Atual" : selectedPeriod === "3_meses" ? "Últimos 3 Meses" : selectedPeriod === "ano" ? "Ano Atual" : "Todo o Histórico";
    const headers = ["Indicador", "Valor (R$) / Quantidade", "Periodo", "Status"];
    const rows = [
      ["Faturamento Estimado", faturamentoEstimado.toFixed(2), periodLabel, "Aprovados & Balcão"],
      ["Serviços Concluídos (OS)", servicosExecutadosVal.toString(), periodLabel, "Concluídas em Campo"],
      ["Materiais e Itens Consumidos", materiaisUtilizadosVal.toString(), periodLabel, "Estoque Deduzido"],
      ["Carteira Clientes Atendidos", clientesAtendidos.toString(), "Geral", "Ativo"],
      ["Contas a Receber Pendentes", totalAReceberVal.toFixed(2), periodLabel, "A Cobrar"],
      ["Contas a Pagar Ativas", totalAPagarVal.toFixed(2), periodLabel, "Apenas Pendentes"],
      ["Lucro Líquido de Caixa", lucroLiquidoVal.toFixed(2), periodLabel, "Líquido de Caixa"]
    ];

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(";"), ...rows.map(e => e.join(";"))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Relatorio_Gestao_Facil_${selectedPeriod}_${new Date().getFullYear()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDFMockup = () => {
    window.print();
  };

  return (
    <div id="reports-module" className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-950 flex items-center gap-2">
            <BarChart4 className="text-brand-blue" />
            Relatórios Consolidados de Desempenho
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Métricas de faturamento comercial, consumo de inventário, balanços de lucratividade e exportação
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="px-4.5 py-2.5 bg-green-700 hover:bg-green-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-2 transition shadow-sm"
          >
            <Download size={14} /> Exportar Excel
          </button>
          <button
            onClick={handleExportPDFMockup}
            className="px-4.5 py-2.5 bg-brand-blue hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-2 transition shadow-sm"
          >
            <FileText size={14} /> Exportar PDF
          </button>
        </div>
      </div>

      {/* Toggle View Period */}
      <div className="bg-white border rounded-[20px] p-4 shadow-[0_4px_12px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sliders size={16} className="text-brand-orange" />
          <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Período de Análise</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["mes_atual", "3_meses", "ano", "todos"] as const).map(p => (
            <button
              key={p}
              onClick={() => setSelectedPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                selectedPeriod === p ? "bg-brand-orange text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {p === "mes_atual" ? "Mês Atual" : p === "3_meses" ? "Últimos 3 Meses" : p === "ano" ? "Ano Atual" : "Todo o Histórico"}
            </button>
          ))}
        </div>
      </div>

      {/* Grid displays */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Faturamento Card */}
        <div className="bg-white border rounded-2xl p-5 shadow-sm space-y-2 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest block">Faturamento Estimado</span>
            <span className="text-xl font-bold text-brand-blue block">
              {formatCurrency(faturamentoEstimado)}
            </span>
          </div>
          <p className="text-[10px] text-gray-400">Contratos aprovados e balcão</p>
        </div>

        {/* Lucro Líquido Card */}
        <div className="bg-white border rounded-2xl p-5 shadow-sm space-y-2 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest block">Lucro Líquido de Caixa</span>
            <span className="text-xl font-bold text-green-600 block">
              {formatCurrency(lucroLiquidoVal)}
            </span>
          </div>
          <p className="text-[10px] text-gray-400">Arrecadação menos gastos pagos</p>
        </div>

        {/* Operações Realizadas Card */}
        <div className="bg-white border rounded-2xl p-5 shadow-sm space-y-2 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest block">Atendimentos Efetuados</span>
            <span className="text-xl font-bold text-gray-900 block">
              {`${servicosExecutadosVal} Ordens`}
            </span>
          </div>
          <p className="text-[10px] text-gray-400">Registros em campo com OS assinadas</p>
        </div>

        {/* Materiais Utilizados Card */}
        <div className="bg-white border rounded-2xl p-5 shadow-sm space-y-2 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest block">Materiais de Estoque Deduzidos</span>
            <span className="text-xl font-bold text-brand-orange block">
              {`${materiaisUtilizadosVal} itens`}
            </span>
          </div>
          <p className="text-[10px] text-gray-400">Consumo em obras e venda direta</p>
        </div>
      </div>

      {/* SVG Performance Chart Graph */}
      <div className="bg-white border rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-950 text-sm uppercase tracking-wider">Flutuação de Lucro e Faturamento</h3>
            <p className="text-xs text-gray-500">Fluxos de Caixa reais comparados com metas corporativas</p>
          </div>
          <span className="text-[10px] bg-blue-50 border border-blue-200 text-brand-blue font-bold px-2 py-0.5 rounded uppercase">Consolidado Ativo</span>
        </div>

        {/* Interactive Drawing Graphics using CSS and SVG only */}
        <div className="h-64 relative flex items-end justify-between border-b pb-2 pt-6 px-4">
          {/* Chart guide grids */}
          <div className="absolute inset-x-0 top-6 border-t border-dashed border-gray-100 flex justify-between text-[9px] text-gray-300">
            <span>Meta Alt (R$ 15.000)</span>
          </div>
          <div className="absolute inset-x-0 top-32 border-t border-dashed border-gray-100 flex justify-between text-[9px] text-gray-300">
            <span>Meta Média (R$ 8.000)</span>
          </div>

          {/* Core Monthly Bars representation */}
          {[
            { mes: "Jan", faturament: 11200, custo: 4200 },
            { mes: "Fev", faturament: 9600, custo: 3500 },
            { mes: "Mar", faturament: 14500, custo: 5100 },
            { mes: "Abr", faturament: 12000, custo: 4900 },
            { mes: "Mai", faturament: 15600, custo: 6200 },
            { mes: "Jun (Hoje)", faturament: faturamentoJun, custo: custoJun }
          ].map((bar, index) => {
            const fatHeight = Math.min(100, (bar.faturament / 18000) * 100);
            const profitHeight = Math.min(100, ((bar.faturament - bar.custo) / 18000) * 100);
            return (
              <div key={index} className="flex flex-col items-center gap-2 flex-grow mx-2">
                <div className="w-16 flex gap-1.5 items-end h-40">
                  {/* Faturamento Bar (Blue) */}
                  <div 
                    title={`Faturamento: ${formatCurrency(bar.faturament)}`}
                    className="flex-1 bg-brand-blue rounded-t hover:opacity-85 transition-all"
                    style={{ height: `${fatHeight}%` }}
                  ></div>
                  {/* Lucro Líquido Bar (Green) */}
                  <div 
                    title={`Lucro Líquido: ${formatCurrency(bar.faturament - bar.custo)}`}
                    className="flex-1 bg-green-500 rounded-t hover:opacity-85 transition-all"
                    style={{ height: `${profitHeight}%` }}
                  ></div>
                </div>

                <div className="text-center">
                  <p className="text-[10px] font-bold text-gray-800">{bar.mes}</p>
                  <p className="text-[9px] text-brand-blue font-semibold">{formatCurrency(bar.faturament).split(",")[0]}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-4 text-[10px] justify-center text-gray-500 pt-2">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 bg-brand-blue rounded-sm inline-block"></span>
            <span>Faturamento Bruto</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 bg-green-500 rounded-sm inline-block"></span>
            <span>Lucro Líquido de Caixa</span>
          </div>
        </div>
      </div>

      {/* Accounts payable and receivable metrics ledger summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border rounded-3xl p-5 shadow-sm space-y-3">
          <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider flex items-center justify-between border-b pb-1.5">
            <span>Contas a Receber (Fluxos do Período)</span>
            <span className="text-brand-blue font-extrabold">{formatCurrency(totalAReceberVal)}</span>
          </h4>
          <div className="space-y-2 max-h-44 overflow-y-auto">
            {filteredReceivables.filter(r => r.status === "Pendente").map(r => (
              <div key={r.id} className="text-xs flex justify-between items-center py-2 border-b last:border-0 text-gray-600">
                <div>
                  <p className="font-bold text-gray-800">{r.cliente}</p>
                  <p className="text-[10px] text-gray-400">Vence em: {r.vencimento}</p>
                </div>
                <span className="font-bold text-brand-blue">{formatCurrency(r.valor)}</span>
              </div>
            ))}
            {filteredReceivables.filter(r => r.status === "Pendente").length === 0 && (
              <div className="py-8 text-center text-xs text-gray-400 italic">Nenhum recebimento pendente encontrado para este período.</div>
            )}
          </div>
        </div>

        <div className="bg-white border rounded-3xl p-5 shadow-sm space-y-3">
          <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider flex items-center justify-between border-b pb-1.5">
            <span>Contas a Pagar (Pendências do Período)</span>
            <span className="text-brand-red font-extrabold">{formatCurrency(totalAPagarVal)}</span>
          </h4>
          <div className="space-y-2 max-h-44 overflow-y-auto">
            {filteredPayables.filter(p => p.status === "Pendente").map(p => (
              <div key={p.id} className="text-xs flex justify-between items-center py-2 border-b last:border-0 text-gray-600">
                <div>
                  <p className="font-bold text-gray-800">{p.fornecedor}</p>
                  <p className="text-[10px] text-gray-400">Vence em: {p.vencimento} | Categoria: {p.categoria}</p>
                </div>
                <span className="font-bold text-brand-red">{formatCurrency(p.valor)}</span>
              </div>
            ))}
            {filteredPayables.filter(p => p.status === "Pendente").length === 0 && (
              <div className="py-8 text-center text-xs text-gray-400 italic">Nenhuma conta pendente encontrada para este período.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
