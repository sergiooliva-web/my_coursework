export default function AnalyticsPage() {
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
          <button className="btn btn-primary">
            Ведомость (XLSX)
          </button>
          <button className="btn btn-primary">
            Отчет по ремонтам (DOCX)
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
              <tr>
                <td className="text-muted">24.11.2026</td>
                <td style={{ fontWeight: 600 }}>Инвентаризационная ведомость</td>
                <td className="text-muted">XLSX</td>
                <td>
                  <span className="status-pill status-green">
                    <span className="status-dot" />
                    Сформирован
                  </span>
                </td>
              </tr>
              <tr>
                <td className="text-muted">18.11.2026</td>
                <td style={{ fontWeight: 600 }}>Отчет о затратах на ремонт</td>
                <td className="text-muted">DOCX</td>
                <td>
                  <span className="status-pill status-green">
                    <span className="status-dot" />
                    Сформирован
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}