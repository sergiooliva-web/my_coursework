src/
├── api/
│   └── equipmentApi.js              # Слой работы с данными (сейчас — чтение/заглушки, на следующем этапе — приём данных)
├── data/
│   ├── equipment.json               # Реестр компьютерной техники
│   ├── rooms.json                   # Справочник аудиторий (номер, корпус, этаж)
│   ├── responsibles.json            # Справочник ответственных лиц (ФИО, должность, телефон, email)
│   └── repairs.json                 # Журнал ремонтов / отчётные данные
├── components/
│   ├── ui/
│   │   └── Modal.jsx                # Универсальная оболочка окна (Escape, клик по фону, без иконок)
│   └── business/
│       ├── EquipmentFormModal.jsx   # Добавление/редактирование единицы техники
│       ├── RoomFormModal.jsx        # Добавление/редактирование аудитории
│       ├── ResponsibleFormModal.jsx # Добавление/редактирование ответственного лица
│       └── ReportRequestModal.jsx   # Запрос отчёта: период «от/до», вид отчёта, формат XLSX / DOCX
└── pages/
    ├── EquipmentListPage.jsx        # Реестр техники + вызов EquipmentFormModal
    ├── EquipmentDetailPage.jsx      # Карточка конкретной единицы техники
    ├── DirectoriesPage.jsx          # Справочники аудиторий и ответственных + RoomFormModal / ResponsibleFormModal
    └── AnalyticsPage.jsx            # Аналитика, история отчётов + ReportRequestModal