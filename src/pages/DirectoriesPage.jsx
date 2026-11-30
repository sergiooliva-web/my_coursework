export default function DirectoriesPage({ type }) {
  if (type === 'rooms') {
    return (
      <div>
        <div className="breadcrumbs">
          <span>Справочники</span>
          <span className="crumb-sep"></span>
          <span className="crumb-current">Аудитории</span>
        </div>

        <div className="page-header">
          <div>
            <h1>Учебные аудитории</h1>
            <p className="page-subtitle">Справочник помещений и корпусов университета</p>
          </div>
          <button className="btn btn-primary">
            Добавить аудиторию
          </button>
        </div>

        <div className="table-card">
          <div className="table-scroll">
            <table className="equipment-table">
              <thead>
                <tr>
                  <th>Номер аудитории</th>
                  <th>Корпус</th>
                  <th>Этаж</th>
                  <th>Единиц техники</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><span className="room-badge">А-301</span></td>
                  <td className="text-muted">Главный корпус</td>
                  <td className="text-muted">3</td>
                  <td className="text-muted">5</td>
                </tr>
                <tr>
                  <td><span className="room-badge">Б-214</span></td>
                  <td className="text-muted">Главный корпус</td>
                  <td className="text-muted">2</td>
                  <td className="text-muted">6</td>
                </tr>
                <tr>
                  <td><span className="room-badge">В-108</span></td>
                  <td className="text-muted">УЛК</td>
                  <td className="text-muted">1</td>
                  <td className="text-muted">4</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'responsibles') {
    return (
      <div>
        <div className="breadcrumbs">
          <span>Справочники</span>
          <span className="crumb-sep"></span>
          <span className="crumb-current">Ответственные лица</span>
        </div>

        <div className="page-header">
          <div>
            <h1>Материально ответственные лица</h1>
            <p className="page-subtitle">Сотрудники, закрепленные за оборудованием аудиторий</p>
          </div>
          <button className="btn btn-primary">
            Добавить ответственного
          </button>
        </div>

        <div className="table-card">
          <div className="table-scroll">
            <table className="equipment-table">
              <thead>
                <tr>
                  <th>ФИО</th>
                  <th>Должность</th>
                  <th>Телефон</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ fontWeight: 600 }}>Иванов И. П.</td>
                  <td className="text-muted">Зав. лабораторией</td>
                  <td className="text-muted">+7 (911) 123-45-67</td>
                  <td className="text-muted">ivanov@voenmeh.ru</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Петрова Е. А.</td>
                  <td className="text-muted">Старший лаборант</td>
                  <td className="text-muted">+7 (911) 234-56-78</td>
                  <td className="text-muted">petrova@voenmeh.ru</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: 600 }}>Смирнов А. В.</td>
                  <td className="text-muted">Инженер-программист</td>
                  <td className="text-muted">+7 (911) 345-67-89</td>
                  <td className="text-muted">smirnov@voenmeh.ru</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="breadcrumbs">
        <span>Обслуживание</span>
        <span className="crumb-sep"></span>
        <span className="crumb-current">Ремонты</span>
      </div>

      <div className="page-header">
        <div>
          <h1>Журнал ремонтов</h1>
          <p className="page-subtitle">Все заявки на обслуживание и ремонт техники</p>
        </div>
      </div>

      <div className="table-card">
        <div className="table-scroll">
          <table className="equipment-table">
            <thead>
              <tr>
                <th>Дата создания</th>
                <th>Оборудование</th>
                <th>Описание неисправности</th>
                <th>Стоимость</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="text-muted">25.11.2026</td>
                <td style={{ fontWeight: 600 }}>Ноутбук Lenovo ThinkPad (УКТ-000145)</td>
                <td className="text-muted">Не запускается ОС, диагностика SSD</td>
                <td className="text-muted">—</td>
                <td>
                  <span className="status-pill status-orange">
                    <span className="status-dot" />
                    Открыт
                  </span>
                </td>
              </tr>
              <tr>
                <td className="text-muted">11.03.2025</td>
                <td style={{ fontWeight: 600 }}>Системный блок Intel Core i5 (УКТ-000142)</td>
                <td className="text-muted">Перегрев процессора, замена термопасты</td>
                <td className="text-muted">2 500 руб.</td>
                <td>
                  <span className="status-pill status-green">
                    <span className="status-dot" />
                    Закрыт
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