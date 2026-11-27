import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { 
  CompanyFinancialSummary, 
  FinancialHealthIndicator, 
  InvoiceItem, 
  GovernedAction, 
  Tenant 
} from '../types';

export interface PdfExportOptions {
  periodLabel: string;
  startDate: string;
  endDate: string;
  currency: string;
  formatCompact: (val: number) => string;
  formatSignedCompact: (val: number) => string;
  tenant?: Tenant;
  includeSummary: boolean;
  includeTrends: boolean;
  includeIndicators: boolean;
  includeInvoices: boolean;
  includeActions: boolean;
  filteredInvoices: InvoiceItem[];
}

/**
 * Generates and downloads a clean, printable vector PDF version of the
 * financial summary and risk signals using jsPDF and jspdf-autotable.
 */
export function generateFinancialReportPdf(
  summary: CompanyFinancialSummary,
  indicators: FinancialHealthIndicator[],
  governedActions: GovernedAction[],
  options: PdfExportOptions
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let currentY = margin;

  const now = new Date();
  const generatedDateStr = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }) + ' ' + now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  // --- Header Banner ---
  doc.setFillColor(15, 23, 42); // slate-900
  doc.roundedRect(margin, currentY, contentWidth, 26, 2, 2, 'F');

  // Brand Name & Subtitle
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('FinSight AI  |  Executive Financial & Risk Report', margin + 6, currentY + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225); // slate-300
  doc.text(
    `Entity: ${summary.companyName}   •   CIN: ${summary.cin || 'N/A'}   •   Sector: ${summary.industry || 'Manufacturing'}`,
    margin + 6,
    currentY + 16
  );

  // Period Badge on right side
  doc.setFillColor(37, 99, 235); // blue-600
  doc.roundedRect(pageWidth - margin - 52, currentY + 5, 46, 7, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text(`PERIOD: ${options.periodLabel}`, pageWidth - margin - 49, currentY + 9.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text(`${options.startDate} to ${options.endDate}`, pageWidth - margin - 52, currentY + 16);

  currentY += 31;

  // --- Section 1: Executive Financial Summary ---
  if (options.includeSummary) {
    // Section Title
    doc.setFillColor(241, 245, 249); // slate-100
    doc.rect(margin, currentY, contentWidth, 7, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('1. EXECUTIVE FINANCIAL SUMMARY & KEY METRICS', margin + 3, currentY + 5);
    currentY += 9;

    // KPI Cards Grid (4 columns)
    const cardWidth = (contentWidth - 6) / 4;
    const cardHeight = 17;
    const kpis = [
      {
        label: 'Health Score',
        value: `${summary.healthScore} / 100`,
        sub: `Risk: ${summary.riskLevel}`,
        status: summary.healthScore >= 75 ? 'green' : summary.healthScore >= 55 ? 'orange' : 'red'
      },
      {
        label: 'Liquid Cash Balance',
        value: options.formatCompact(summary.cashBalance),
        sub: `Runway: ${summary.runwayDays} Days`,
        status: summary.cashBalance > 3000000 ? 'green' : 'orange'
      },
      {
        label: '30-Day Cash Forecast',
        value: options.formatCompact(summary.projected30DayCash),
        sub: `Trend: +${summary.projectedCashTrendPercent || 14.2}%`,
        status: summary.projected30DayCash >= summary.cashBalance ? 'green' : 'orange'
      },
      {
        label: 'Overdue Receivables',
        value: options.formatCompact(summary.overdueReceivables),
        sub: `DSO: ${summary.dso} Days`,
        status: summary.overdueReceivables > 1000000 ? 'red' : 'green'
      }
    ];

    kpis.forEach((kpi, index) => {
      const cardX = margin + index * (cardWidth + 2);
      
      // Card Background
      doc.setFillColor(248, 250, 252); // slate-50
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.roundedRect(cardX, currentY, cardWidth, cardHeight, 1.5, 1.5, 'FD');

      // Top accent line
      if (kpi.status === 'green') doc.setFillColor(22, 163, 74);
      else if (kpi.status === 'orange') doc.setFillColor(217, 119, 6);
      else doc.setFillColor(220, 38, 38);
      doc.rect(cardX, currentY, cardWidth, 1.2, 'F');

      // Label
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text(kpi.label, cardX + 3, currentY + 5.5);

      // Value
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text(kpi.value, cardX + 3, currentY + 10.5);

      // Subtitle
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(71, 85, 105); // slate-600
      doc.text(kpi.sub, cardX + 3, currentY + 14.5);
    });

    currentY += cardHeight + 4;

    // AI CFO Diagnostic Box
    if (summary.aiCfoSummary) {
      doc.setFillColor(239, 246, 255); // blue-50
      doc.setDrawColor(191, 219, 254); // blue-200
      doc.roundedRect(margin, currentY, contentWidth, 14, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(30, 64, 175); // blue-800
      doc.text('AI CFO Executive Diagnosis & Governance Assessment:', margin + 3, currentY + 4.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(51, 65, 85); // slate-700
      const splitText = doc.splitTextToSize(summary.aiCfoSummary, contentWidth - 6);
      doc.text(splitText.slice(0, 2), margin + 3, currentY + 8.5);

      currentY += 17;
    }
  }

  // --- Section 2: Financial Health Indicators & Risk Signals ---
  if (options.includeIndicators && indicators.length > 0) {
    // Check page space
    if (currentY > pageHeight - 60) {
      doc.addPage();
      currentY = margin;
    }

    doc.setFillColor(241, 245, 249);
    doc.rect(margin, currentY, contentWidth, 7, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('2. RISK SIGNALS & HEALTH INDICATORS (TRI-COLOR CLASSIFICATION)', margin + 3, currentY + 5);
    currentY += 9;

    const indicatorRows = indicators.map(ind => {
      const statusLabel = ind.status.toUpperCase();
      return [
        ind.code,
        ind.title,
        ind.category.replace('_', ' ').toUpperCase(),
        statusLabel,
        ind.formattedValue,
        ind.formattedBenchmark,
        `${ind.impactScore}/100`,
        ind.statusSummary
      ];
    });

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Code', 'Indicator Title', 'Category', 'Status', 'Current', 'Benchmark', 'Impact', 'Diagnostic Summary']],
      body: indicatorRows,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 41, 59], // slate-800
        textColor: [255, 255, 255],
        fontSize: 7,
        fontStyle: 'bold',
        halign: 'left'
      },
      bodyStyles: {
        fontSize: 6.8,
        textColor: [30, 41, 59],
        cellPadding: 2.2
      },
      columnStyles: {
        0: { cellWidth: 16, fontStyle: 'bold' },
        1: { cellWidth: 36 },
        2: { cellWidth: 22 },
        3: { cellWidth: 16, fontStyle: 'bold', halign: 'center' },
        4: { cellWidth: 18, halign: 'right' },
        5: { cellWidth: 20, halign: 'right' },
        6: { cellWidth: 14, halign: 'center' },
        7: { cellWidth: 'auto' }
      },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 3) {
          const val = String(data.cell.raw).toUpperCase();
          if (val === 'GREEN') {
            data.cell.styles.textColor = [22, 163, 74];
            data.cell.styles.fillColor = [240, 253, 244];
          } else if (val === 'ORANGE') {
            data.cell.styles.textColor = [217, 119, 6];
            data.cell.styles.fillColor = [254, 243, 199];
          } else if (val === 'RED') {
            data.cell.styles.textColor = [220, 38, 38];
            data.cell.styles.fillColor = [254, 242, 242];
          }
        }
      }
    });

    // Update currentY from autotable
    currentY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 8 : currentY + 40;
  }

  // --- Section 3: High-Risk Receivables & Invoice Aging Ledger ---
  if (options.includeInvoices) {
    const invList = options.filteredInvoices.length > 0 ? options.filteredInvoices : [];

    if (currentY > pageHeight - 50) {
      doc.addPage();
      currentY = margin;
    }

    doc.setFillColor(241, 245, 249);
    doc.rect(margin, currentY, contentWidth, 7, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(`3. RECEIVABLES & INVOICE AGING LEDGER (${options.startDate} to ${options.endDate})`, margin + 3, currentY + 5);
    currentY += 9;

    const invoiceRows = invList.slice(0, 10).map(inv => [
      inv.invoiceNumber,
      inv.customerName,
      inv.agingBucket,
      inv.overdueDays > 0 ? `${inv.overdueDays}d` : 'Current',
      options.formatCompact(inv.amount),
      inv.riskStatus.toUpperCase(),
      `${inv.probabilityOfDefault}%`,
      inv.suggestedRemedy || 'None'
    ]);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Invoice #', 'Customer Account', 'Aging', 'Overdue', 'Amount', 'Risk', 'Def. Prob.', 'Prescribed Remedy']],
      body: invoiceRows,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255],
        fontSize: 7,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 6.8,
        textColor: [30, 41, 59],
        cellPadding: 2
      },
      columnStyles: {
        0: { cellWidth: 20, fontStyle: 'bold' },
        1: { cellWidth: 42 },
        2: { cellWidth: 18, halign: 'center' },
        3: { cellWidth: 16, halign: 'center' },
        4: { cellWidth: 20, halign: 'right', fontStyle: 'bold' },
        5: { cellWidth: 16, halign: 'center', fontStyle: 'bold' },
        6: { cellWidth: 16, halign: 'center' },
        7: { cellWidth: 'auto' }
      },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 5) {
          const val = String(data.cell.raw).toUpperCase();
          if (val === 'GREEN') {
            data.cell.styles.textColor = [22, 163, 74];
            data.cell.styles.fillColor = [240, 253, 244];
          } else if (val === 'ORANGE') {
            data.cell.styles.textColor = [217, 119, 6];
            data.cell.styles.fillColor = [254, 243, 199];
          } else if (val === 'RED') {
            data.cell.styles.textColor = [220, 38, 38];
            data.cell.styles.fillColor = [254, 242, 242];
          }
        }
      }
    });

    currentY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 8 : currentY + 35;
  }

  // --- Section 4: Governed AI Actions & Execution Queue ---
  if (options.includeActions && governedActions.length > 0) {
    if (currentY > pageHeight - 50) {
      doc.addPage();
      currentY = margin;
    }

    doc.setFillColor(241, 245, 249);
    doc.rect(margin, currentY, contentWidth, 7, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('4. GOVERNED AI ACTIONS & EXECUTIVE DECISION AUDIT', margin + 3, currentY + 5);
    currentY += 9;

    const actionRows = governedActions.map(act => [
      act.urgency.toUpperCase(),
      act.category.toUpperCase(),
      act.title,
      options.formatSignedCompact(act.estimatedCashImpact),
      act.riskReduction,
      act.status.toUpperCase()
    ]);

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [['Urgency', 'Category', 'Intervention Title', 'Est. Cash Impact', 'Risk Mitigation', 'Approval Status']],
      body: actionRows,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255],
        fontSize: 7,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 6.8,
        textColor: [30, 41, 59],
        cellPadding: 2
      },
      columnStyles: {
        0: { cellWidth: 18, fontStyle: 'bold', halign: 'center' },
        1: { cellWidth: 20 },
        2: { cellWidth: 50 },
        3: { cellWidth: 24, halign: 'right', fontStyle: 'bold' },
        4: { cellWidth: 'auto' },
        5: { cellWidth: 24, halign: 'center', fontStyle: 'bold' }
      },
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 5) {
          const val = String(data.cell.raw).toUpperCase();
          if (val === 'APPROVED' || val === 'EXECUTED') {
            data.cell.styles.textColor = [22, 163, 74];
          } else if (val === 'PENDING_APPROVAL' || val === 'PENDING') {
            data.cell.styles.textColor = [217, 119, 6];
          } else {
            data.cell.styles.textColor = [100, 116, 139];
          }
        }
      }
    });
  }

  // --- Add Professional Page Numbering & Footer on All Pages ---
  const totalPages = (doc.internal as any).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    
    // Bottom thin line
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.line(margin, pageHeight - 10, pageWidth - margin, pageHeight - 10);

    // Footer text
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text(
      `FinSight AI Financial Decision Intelligence  •  CONFIDENTIAL & PROPRIETARY  •  Generated: ${generatedDateStr}`,
      margin,
      pageHeight - 6.5
    );

    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth - margin - 15,
      pageHeight - 6.5
    );
  }

  // Save PDF
  const safeCompanyName = summary.companyName.replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `FinSight_${options.periodLabel}_Report_${safeCompanyName}_${options.startDate}_to_${options.endDate}.pdf`;
  doc.save(fileName);
}

/**
 * Creates an elegant printable HTML document in a hidden iframe and triggers window.print().
 * This allows clean direct printing or system "Save as PDF" with pristine print typography.
 */
export function printFinancialReport(
  summary: CompanyFinancialSummary,
  indicators: FinancialHealthIndicator[],
  governedActions: GovernedAction[],
  options: PdfExportOptions
): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    // Fallback directly to vector PDF generation if popup is blocked
    generateFinancialReportPdf(summary, indicators, governedActions, options);
    return;
  }

  const kpis = [
    { label: 'Financial Health Score', value: `${summary.healthScore} / 100`, status: summary.healthScore >= 75 ? 'green' : 'orange' },
    { label: 'Liquid Cash Balance', value: options.formatCompact(summary.cashBalance), status: 'green' },
    { label: '30-Day Cash Forecast', value: options.formatCompact(summary.projected30DayCash), status: 'green' },
    { label: 'Overdue Receivables (>60d)', value: options.formatCompact(summary.overdueReceivables), status: summary.overdueReceivables > 1000000 ? 'red' : 'green' },
    { label: 'Monthly Operating Burn', value: options.formatCompact(summary.monthlyBurnRate), status: 'neutral' },
    { label: 'Cash Survival Runway', value: `${summary.runwayDays} Days`, status: summary.runwayDays >= 60 ? 'green' : 'orange' },
    { label: 'Days Sales Outstanding (DSO)', value: `${summary.dso} Days`, status: summary.dso <= 50 ? 'green' : 'orange' },
    { label: 'Working Capital Buffer', value: options.formatCompact(summary.workingCapital), status: 'green' }
  ];

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>FinSight AI - Financial Summary & Risk Signals (${options.periodLabel})</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 14mm 12mm;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 0;
      font-size: 11px;
      line-height: 1.4;
    }
    .header {
      background: #0f172a;
      color: #ffffff;
      padding: 14px 18px;
      border-radius: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }
    .header h1 {
      margin: 0 0 4px 0;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: -0.01em;
    }
    .header p {
      margin: 0;
      font-size: 9.5px;
      color: #94a3b8;
    }
    .badge {
      background: #2563eb;
      color: white;
      padding: 4px 10px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 9px;
      text-align: right;
    }
    .section-title {
      background: #f1f5f9;
      padding: 6px 10px;
      font-weight: 700;
      font-size: 11px;
      border-left: 3px solid #2563eb;
      margin: 14px 0 8px 0;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-bottom: 12px;
    }
    .kpi-card {
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      border-radius: 6px;
      padding: 8px 10px;
    }
    .kpi-card .label {
      font-size: 9px;
      color: #64748b;
      margin-bottom: 2px;
    }
    .kpi-card .val {
      font-size: 13px;
      font-weight: 700;
      color: #0f172a;
    }
    .diagnosis-box {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 6px;
      padding: 8px 12px;
      margin-bottom: 14px;
      font-size: 10px;
      color: #1e3a8a;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 14px;
      font-size: 9.5px;
    }
    th {
      background: #1e293b;
      color: #ffffff;
      text-align: left;
      padding: 6px 8px;
      font-size: 9px;
    }
    td {
      padding: 5px 8px;
      border-bottom: 1px solid #e2e8f0;
    }
    tr:nth-child(even) td {
      background: #f8fafc;
    }
    .status-tag {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 8.5px;
      text-align: center;
    }
    .tag-green { background: #dcfce7; color: #166534; }
    .tag-orange { background: #fef3c7; color: #92400e; }
    .tag-red { background: #fee2e2; color: #991b1b; }
    .footer {
      margin-top: 20px;
      padding-top: 8px;
      border-top: 1px solid #e2e8f0;
      font-size: 8.5px;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>FinSight AI  |  Executive Financial & Risk Report</h1>
      <p>Entity: ${summary.companyName}  •  CIN: ${summary.cin || 'N/A'}  •  Sector: ${summary.industry || 'Manufacturing MSME'}</p>
    </div>
    <div>
      <div class="badge">PERIOD: ${options.periodLabel}</div>
      <div style="font-size: 8.5px; color: #94a3b8; margin-top: 3px; text-align: right;">${options.startDate} to ${options.endDate}</div>
    </div>
  </div>

  <div class="section-title">1. Executive Financial Summary</div>
  <div class="kpi-grid">
    ${kpis.map(k => `
      <div class="kpi-card">
        <div class="label">${k.label}</div>
        <div class="val">${k.value}</div>
      </div>
    `).join('')}
  </div>

  ${summary.aiCfoSummary ? `
    <div class="diagnosis-box">
      <strong>AI CFO Executive Assessment:</strong> ${summary.aiCfoSummary}
    </div>
  ` : ''}

  <div class="section-title">2. Tri-Color Financial Risk Signals Matrix</div>
  <table>
    <thead>
      <tr>
        <th style="width: 50px;">Code</th>
        <th>Indicator Title</th>
        <th>Category</th>
        <th style="text-align: center; width: 60px;">Status</th>
        <th style="text-align: right;">Current</th>
        <th style="text-align: right;">Benchmark</th>
        <th>Diagnostic Summary</th>
      </tr>
    </thead>
    <tbody>
      ${indicators.map(ind => `
        <tr>
          <td style="font-weight: 700;">${ind.code}</td>
          <td>${ind.title}</td>
          <td>${ind.category.replace('_', ' ').toUpperCase()}</td>
          <td style="text-align: center;">
            <span class="status-tag tag-${ind.status}">${ind.status.toUpperCase()}</span>
          </td>
          <td style="text-align: right; font-weight: 600;">${ind.formattedValue}</td>
          <td style="text-align: right; color: #64748b;">${ind.formattedBenchmark}</td>
          <td>${ind.statusSummary}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  ${governedActions.length > 0 ? `
    <div class="section-title">3. Governed AI Interventions & Decision Queue</div>
    <table>
      <thead>
        <tr>
          <th>Urgency</th>
          <th>Category</th>
          <th>Intervention Title</th>
          <th style="text-align: right;">Est. Cash Impact</th>
          <th>Risk Reduction</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${governedActions.map(act => `
          <tr>
            <td style="font-weight: 700;">${act.urgency.toUpperCase()}</td>
            <td>${act.category.toUpperCase()}</td>
            <td>${act.title}</td>
            <td style="text-align: right; font-weight: 700; color: #166534;">${options.formatSignedCompact(act.estimatedCashImpact)}</td>
            <td>${act.riskReduction}</td>
            <td style="font-weight: 600;">${act.status.toUpperCase()}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : ''}

  <div class="footer">
    <span>FinSight AI Decision Intelligence Platform  •  CONFIDENTIAL & PROPRIETARY</span>
    <span>Generated: ${new Date().toLocaleString()}</span>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 400);
    };
  </script>
</body>
</html>
`;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
