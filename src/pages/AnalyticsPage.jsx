import { useState } from 'react';
import ReportRequestModal from '../components/business/ReportRequestModal';

// Вспомогательная функция форматирования даты YYYY-MM-DD -> DD.MM.YYYY для таблицы истории
function formatDisplayDate(isoDate) {
    if (!isoDate) return new Date().toLocaleDateString('ru-RU');
    const [year, month, day] = isoDate.split('-');
    if (!year || !month || !day) return isoDate;
    return `${day}.${month}.${year}`;
}

export default function AnalyticsPage() {
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [reportHistory, setReportHistory] = useState([
        {
            id: 1,
            date: '24.11.2026',
            reportType: 'Инвентаризационная ведомость',
            format: 'XLSX',
            status: 'Сформирован',
        },
        {
            id: 2,
            date: '18.11.2026',
            reportType: 'Отчет о затратах на ремонт',
            format: 'DOCX',
            status: 'Сформирован',
        },
    ]);

    // Добавляем сформированный отчёт в верх таблицы истории
    const handleGenerateReport = (params) => {
        const newEntry = {
            id: Date.now(),
            date: formatDisplayDate(params.date_to || params.date_from),
            reportType: params.report_type,
            format: params.format,
            status: 'Сформирован',
        };

        setReportHistory((prev) => [newEntry, ...prev]);
        setIsReportModalOpen(false);
    };

    return (
        <div>
            <div className="breadcrumbs">
                <span>Отчетность</span>
                <span className="crumb-sep"></span>
                <span className="crumb-current">Аналитика и отчеты</span>
            </div>

            <div className="page-header">
                <div>
                    <h1>Аналитика и отчеты</h1>
                    <p className="page-subtitle">Сводные показатели парка техники и выгрузка ведомостей</p>
                </div>

                <div className="detail-actions">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setIsReportModalOpen(true)}
                    >
                        Сформировать отчёт
                    </button>
                </div>
            </div>

            <div className="table-card">
                <div className="table-scroll">
                    <table className="equipment-table">
                        <thead>
                            <tr>
                                <th>Дата выгрузки</th>
                                <th>Вид отчета</th>
                                <th>Формат</th>
                                <th>Статус</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportHistory.map((item) => (
                                <tr key={item.id}>
                                    <td className="text-muted">{item.date}</td>
                                    <td style={{ fontWeight: 600 }}>{item.reportType}</td>
                                    <td className="text-muted">{item.format}</td>
                                    <td>
                                        <span className="status-pill status-green">
                                            <span className="status-dot" />
                                            {item.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <ReportRequestModal
                isOpen={isReportModalOpen}
                onClose={() => setIsReportModalOpen(false)}
                onGenerate={handleGenerateReport}
            />
        </div>
    );
}