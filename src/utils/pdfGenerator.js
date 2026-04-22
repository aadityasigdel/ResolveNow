const PDFDocument = require('pdfkit');
const pool = require('../db');

const PAGE = {
    margin: 40,
    width: 515,
    minY: 40,
    maxY: 770,
};

const normalizeSnapshotData = (snapshotData) => {
    if (snapshotData == null) return [];


    if (typeof snapshotData === 'object') {
        return snapshotData;
    }

    if (typeof snapshotData === 'string') {
        const trimmed = snapshotData.trim();
        if (!trimmed) return [];

        try {
            return JSON.parse(trimmed);
        } catch (error) {
            throw new Error('Invalid snapshot data format for PDF generation');
        }
    }

    return [];
};

const extractReportRows = (normalizedData) => {
    if (Array.isArray(normalizedData)) return normalizedData;
    if (normalizedData && Array.isArray(normalizedData.rows)) return normalizedData.rows;
    if (normalizedData && typeof normalizedData === 'object') return [normalizedData];
    return [];
};

const extractAnalysis = (normalizedData) => {
    if (!normalizedData || Array.isArray(normalizedData)) return null;
    if (!normalizedData.analysis) return null;
    return normalizedData.analysis;
};

const formatDateValue = (value) => {
    if (!value) return 'N/A';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString();
};

const toLabel = (key) =>
    String(key)
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

const normalizeCellValue = (value) => {
    if (value === null || value === undefined || value === '') return 'N/A';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (value instanceof Date) return formatDateValue(value);
    if (typeof value === 'number') return Number.isInteger(value) ? String(value) : value.toFixed(2);
    if (typeof value === 'object') {
        try {
            return JSON.stringify(value);
        } catch {
            return 'N/A';
        }
    }
    return String(value);
};

const drawPageHeader = (doc, report) => {
    const x = PAGE.margin;
    const y = PAGE.margin;

    doc.rect(x, y, PAGE.width, 70).fill('#0F1A49');

    doc.fillColor('#FFFFFF')
        .font('Helvetica-Bold')
        .fontSize(21)
        .text('ResolveNow Analytics Report', x + 16, y + 15, { width: PAGE.width - 32 });

    doc.fillColor('#C7D2FE')
        .font('Helvetica')
        .fontSize(10)
        .text(`Generated: ${formatDateValue(report.generated_at)}`, x + 16, y + 44, {
            width: PAGE.width - 32,
            align: 'left',
        });
};

const drawMetaSection = (doc, report, rowCount) => {
    const startX = PAGE.margin;
    const startY = 126;
    const cardGap = 12;
    const cardWidth = (PAGE.width - cardGap * 2) / 3;
    const cardHeight = 62;

    const items = [
        { label: 'Report Type', value: getReportTypeLabel(report.report_type_id) },
        {
            label: 'Period',
            value:
                report.period_start && report.period_end
                    ? `${formatDateValue(report.period_start)} - ${formatDateValue(report.period_end)}`
                    : 'Not specified',
        },
        { label: 'Rows', value: String(rowCount) },
    ];

    items.forEach((item, index) => {
        const cardX = startX + index * (cardWidth + cardGap);
        doc.roundedRect(cardX, startY, cardWidth, cardHeight, 8).fill('#EEF2FF');

        doc.fillColor('#475569')
            .font('Helvetica-Bold')
            .fontSize(9)
            .text(item.label, cardX + 10, startY + 10, { width: cardWidth - 20 });

        doc.fillColor('#0F172A')
            .font('Helvetica')
            .fontSize(10)
            .text(item.value, cardX + 10, startY + 27, {
                width: cardWidth - 20,
                height: 24,
                ellipsis: true,
            });
    });

    return startY + cardHeight + 20;
};

const drawAnalysisSection = (doc, analysis, startY) => {
    if (!analysis) return startY;

    let y = startY;

    doc.fillColor('#0F172A')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text('Summary', PAGE.margin, y, { width: PAGE.width });
    y += 18;

    if (analysis.headline) {
        doc.fillColor('#334155')
            .font('Helvetica')
            .fontSize(10)
            .text(analysis.headline, PAGE.margin, y, { width: PAGE.width });
        y += 24;
    }

    const keyMetrics = analysis.keyMetrics && typeof analysis.keyMetrics === 'object'
        ? Object.entries(analysis.keyMetrics)
        : [];

    if (keyMetrics.length) {
        const maxMetrics = 4;
        const metricItems = keyMetrics.slice(0, maxMetrics);

        metricItems.forEach(([key, value]) => {
            doc.fillColor('#1E293B')
                .font('Helvetica-Bold')
                .fontSize(9)
                .text(`${toLabel(key)}:`, PAGE.margin, y, { continued: true });

            doc.fillColor('#334155')
                .font('Helvetica')
                .fontSize(9)
                .text(` ${normalizeCellValue(value)}`);

            y += 14;
        });

        y += 6;
    }

    if (Array.isArray(analysis.insights) && analysis.insights.length) {
        const insightLines = analysis.insights.slice(0, 3);
        insightLines.forEach((insight) => {
            doc.fillColor('#334155')
                .font('Helvetica')
                .fontSize(9)
                .text(`- ${insight}`, PAGE.margin, y, { width: PAGE.width });
            y += 13;
        });
        y += 8;
    }

    return y;
};

const drawTableHeader = (doc, columns, widths, y) => {
    let x = PAGE.margin;
    const rowHeight = 24;

    doc.rect(PAGE.margin, y, PAGE.width, rowHeight).fill('#1E3A8A');

    columns.forEach((column, idx) => {
        doc.fillColor('#FFFFFF')
            .font('Helvetica-Bold')
            .fontSize(9)
            .text(toLabel(column), x + 6, y + 7, {
                width: widths[idx] - 12,
                align: 'left',
                ellipsis: true,
            });
        x += widths[idx];
    });

    return y + rowHeight;
};

const drawDataTable = (doc, rows, startY) => {
    if (!rows.length) {
        doc.fillColor('#334155')
            .font('Helvetica')
            .fontSize(11)
            .text('No data available for this report.', PAGE.margin, startY + 10, { align: 'center', width: PAGE.width });
        return;
    }

    const allColumns = Object.keys(rows[0]);
    const maxColumns = 6;
    const columns = allColumns.slice(0, maxColumns);
    const widths = Array(columns.length).fill(PAGE.width / columns.length);
    const rowHeight = 22;

    let y = drawTableHeader(doc, columns, widths, startY);

    rows.forEach((row, rowIndex) => {
        if (y + rowHeight > PAGE.maxY) {
            doc.addPage();
            drawPageFooter(doc);
            y = PAGE.minY;
            y = drawTableHeader(doc, columns, widths, y);
        }

        if (rowIndex % 2 === 0) {
            doc.rect(PAGE.margin, y, PAGE.width, rowHeight).fill('#F8FAFC');
        }

        let x = PAGE.margin;
        columns.forEach((column, idx) => {
            const value = normalizeCellValue(row[column]);

            doc.fillColor('#0F172A')
                .font('Helvetica')
                .fontSize(8.5)
                .text(value, x + 6, y + 6, {
                    width: widths[idx] - 12,
                    align: 'left',
                    ellipsis: true,
                });

            x += widths[idx];
        });

        y += rowHeight;
    });

    if (allColumns.length > maxColumns) {
        doc.fillColor('#64748B')
            .font('Helvetica-Oblique')
            .fontSize(8)
            .text(
                `Note: Showing first ${maxColumns} columns out of ${allColumns.length}.`,
                PAGE.margin,
                Math.min(y + 10, PAGE.maxY),
                { width: PAGE.width },
            );
    }
};

const drawPageFooter = (doc) => {
    doc.fillColor('#94A3B8')
        .font('Helvetica')
        .fontSize(8)
        .text(
            'Automatically generated by ResolveNow',
            PAGE.margin,
            805,
            { width: PAGE.width, align: 'center' },
        );
};

const generateReportPDF = async (reportId) => {
    try {
        const reportResult = await pool.query(
            `SELECT * FROM report_snapshot WHERE snapshot_id = $1`,
            [reportId]
        );

        if (reportResult.rows.length === 0) {
            throw new Error('Report not found');
        }

        const report = reportResult.rows[0];
        const normalizedData = normalizeSnapshotData(report.snapshot_data);
        const reportData = extractReportRows(normalizedData);
        const reportAnalysis = extractAnalysis(normalizedData);

        const doc = new PDFDocument({
            size: 'A4',
            margin: PAGE.margin
        });

        drawPageHeader(doc, report);
        const sectionStartY = drawMetaSection(doc, report, reportData.length);
        const tableStartY = drawAnalysisSection(doc, reportAnalysis, sectionStartY);
        drawDataTable(doc, reportData, tableStartY);
        drawPageFooter(doc);

        return doc;

    } catch (error) {
        console.error('PDF Generation error:', error);
        throw error;
    }
};

const getReportTypeLabel = (reportTypeId) => {
    const types = {
        1: 'Most Voted Complaints',
        2: 'Fastest Resolved Complaints',
        3: 'Most Declined Complaints',
        4: 'Top Resolving Organizations'
    };
    return types[reportTypeId] || 'Unknown Report Type';
};

module.exports = { generateReportPDF, getReportTypeLabel };
