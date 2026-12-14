import { useState, useEffect } from 'react';
import ReportRequestModal from '../components/business/ReportRequestModal';
import GraphicsCharts from '../components/GraphicsCharts';
import api from '../api/axios';

function formatDisplayDate(isoDate) {
    if (!isoDate) return new Date().toLocaleDateString('ru-RU');
    const [year, month, day] = isoDate.split('-');
    if (!year || !month || !day) return isoDate;
    return `${day}.${month}.${year}`;
}

export default function AnalyticsPage() {
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [switcher, setSwitcher] = useState(false);
    const [kpi, setKpi] = useState({ total_equipment: 0, total_cost: 0, in_repair: 0 });
    const [charts, setCharts] = useState({ monthly: [], categories: [] });
    const [isDownloading, setIsDownloading] = useState(false);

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
            format: 'PDF',
            status: 'Сформирован',
        },
    ]);

    // Загружаем реальные KPI при открытии страницы
    useEffect(() => {
        api.get('/analytics')
            .then((res) => {
                if (res.data?.kpi) {
                    setKpi(res.data.kpi);
                }
                if (res.data?.charts) {
                    setCharts({
                        monthly: res.data.charts.monthly || [],
                        categories: res.data.charts.categories || [],
                    });
                }
            })
            .catch((err) => console.error('Ошибка загрузки аналитики:', err));
    }, []);

    // Запрос на сервер для генерации и скачивания файла
    const handleGenerateReport = async (params) => {
        console.log('[RAW MODAL PARAMS]', params);
        setIsDownloading(true);
        try {
            const formatUpper = (params.format || 'PDF').toUpperCase();
            const isExcel = formatUpper === 'XLSX';
            const reportTypeLower = (params.report_type || '').toLowerCase();

            let endpoint = '/documents/report';
            let fileName = isExcel ? 'report.xlsx' : 'report.pdf';
            let defaultTitle = 'Сводный отчет по корпусам';

            // Ловим и "ремонт", и "затрат" ("Отчёт по затратам")
            if (reportTypeLower.includes('ремонт') || reportTypeLower.includes('затрат') || reportTypeLower.includes('repair')) {
                endpoint = '/documents/repairs';
                fileName = isExcel ? 'repairs_report.xlsx' : 'repairs_report.pdf';
                defaultTitle = 'Отчёт по затратам';
            } else if (reportTypeLower.includes('инвентар') || reportTypeLower.includes('inventory')) {
                endpoint = '/documents/inventory';
                fileName = isExcel ? 'inventory.xlsx' : 'inventory.pdf';
                defaultTitle = 'Инвентаризационная ведомость';
            }

            const response = await api.get(endpoint, {
                params: {
                    startDate: params.date_from || undefined,
                    endDate: params.date_to || undefined,
                    building: params.building || undefined,
                    format: isExcel ? 'XLSX' : 'PDF',
                },
                responseType: 'blob',
            });


            // Создаем временную ссылку и инициируем скачивание файла
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            // Добавляем запись в историю выгрузок
            const newEntry = {
                id: Date.now(),
                date: formatDisplayDate(params.date_to || params.date_from),
                reportType: params.report_type || defaultTitle,
                format: endpoint === '/documents/inventory' ? 'XLSX' : formatUpper,
                status: 'Сформирован',
            };

            setReportHistory((prev) => [newEntry, ...prev]);
            setIsReportModalOpen(false);
        } catch (error) {
            console.error('Ошибка при формировании отчета:', error);
            alert('Не удалось сформировать отчет. Проверьте соединение с сервером.');
        } finally {
            setIsDownloading(false);
        }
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
                        onClick={() => setSwitcher((current) => !current)}
                        disabled={isDownloading}
                    >
                        {switcher ? 'Отчеты' : 'Аналитика'}
                    </button>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setIsReportModalOpen(true)}
                        disabled={isDownloading}
                    >
                        {isDownloading ? 'Формирование...' : 'Сформировать отчёт'}
                    </button>
                </div>
            </div>

            {/* Блок сводных показателей KPI с сервера */}
            <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
                <div className="table-card" style={{ padding: '16px', flex: 1 }}>
                    <div className="text-muted">Всего техники</div>
                    <div style={{ fontSize: '24px', fontWeight: 700 }}>{kpi.total_equipment} ед.</div>
                </div>
                <div className="table-card" style={{ padding: '16px', flex: 1 }}>
                    <div className="text-muted">Общая стоимость</div>
                    <div style={{ fontSize: '24px', fontWeight: 700 }}>
                        {Number(kpi.total_cost).toLocaleString('ru-RU')} ₽
                    </div>
                </div>
                <div className="table-card" style={{ padding: '16px', flex: 1 }}>
                    <div className="text-muted">В ремонте</div>
                    <div style={{ fontSize: '24px', fontWeight: 700 }}>{kpi.in_repair} ед.</div>
                </div>
            </div>
            {switcher ? (
                <GraphicsCharts monthly={charts.monthly} categories={charts.categories} />
            ) : (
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
            )}

            <ReportRequestModal
                isOpen={isReportModalOpen}
                onClose={() => setIsReportModalOpen(false)}
                onGenerate={handleGenerateReport}
            />
        </div>
    );
}
