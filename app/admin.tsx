"use client";

import { useState } from "react";

type AdminSectionKey = "staff" | "clubs" | "schedules" | "documents" | "reports";

const initialStaff = [
  { name: "Анна Сергеевна Морозова", role: "Руководитель", login: "a.morozova", group: "Ансамбль «Созвучие»", status: "Активен" },
  { name: "Игорь Павлович Воронцов", role: "Педагог", login: "i.vorontsov", group: "Театральная студия", status: "Активен" },
  { name: "Наталья Викторовна Соколова", role: "Руководитель", login: "n.sokolova", group: "Студия «Палитра»", status: "Активен" },
];

export function AdminSection({ section }: { section: AdminSectionKey }) {
  if (section === "staff") return <Staff />;
  if (section === "clubs") return <Clubs />;
  if (section === "schedules") return <Schedules />;
  if (section === "documents") return <Documents />;
  return <Reports />;
}

function Header({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) {
  return <div className="page-header"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}

function Staff() {
  const [staff, setStaff] = useState(initialStaff);
  const [adding, setAdding] = useState(false);
  const [created, setCreated] = useState(false);
  const [selected, setSelected] = useState<(typeof initialStaff)[number] | null>(null);
  const [staffTab, setStaffTab] = useState("profile");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setStaff((items) => [...items, {
      name: String(data.get("name")), role: String(data.get("role")), login: String(data.get("login")), group: String(data.get("group")), status: "Активен",
    }]);
    setAdding(false);
    setCreated(true);
  }

  return <>
    <Header title="Сотрудники и доступы" subtitle="Руководители, педагоги, роли и учетные записи" action={<button className="button primary" onClick={() => setAdding(true)}>Добавить сотрудника</button>} />
    {created && <div className="notice success">Учетная запись создана. Передайте сотруднику временный пароль безопасным способом.</div>}
    {adding && <form className="panel form-grid admin-form" onSubmit={submit}>
      <label className="full">ФИО сотрудника<input name="name" placeholder="Фамилия Имя Отчество" required /></label>
      <label>Роль<select name="role"><option>Руководитель</option><option>Педагог</option><option>Методист</option><option>Администратор</option><option>Только просмотр</option></select></label>
      <label>Клубное формирование<select name="group"><option>Ансамбль «Созвучие»</option><option>Младшая вокальная группа</option><option>Театральная студия</option><option>Без назначения</option></select></label>
      <label>Логин<input name="login" placeholder="a.ivanova" required /></label>
      <label>Временный пароль<input name="password" type="password" minLength={8} placeholder="Не менее 8 символов" required /></label>
      <label className="check-row full"><input type="checkbox" defaultChecked /> Потребовать смену пароля при первом входе</label>
      <div className="form-footer full"><button type="button" className="button" onClick={() => setAdding(false)}>Отмена</button><button className="button primary">Создать учетную запись</button></div>
    </form>}
    {selected && <section className="staff-card panel">
      <div className="page-header compact"><div><h2>{selected.name}</h2><p>{selected.role} · {selected.group} · логин {selected.login}</p></div><button className="button" onClick={() => setSelected(null)}>Закрыть карточку</button></div>
      <div className="tabs"><button className={staffTab === "profile" ? "tab active" : "tab"} onClick={() => setStaffTab("profile")}>Сведения</button><button className={staffTab === "access" ? "tab active" : "tab"} onClick={() => setStaffTab("access")}>Права доступа</button><button className={staffTab === "documents" ? "tab active" : "tab"} onClick={() => setStaffTab("documents")}>Документы</button><button className={staffTab === "history" ? "tab active" : "tab"} onClick={() => setStaffTab("history")}>История</button></div>
      {staffTab === "profile" && <div className="detail-grid"><InfoBlock title="Учетная запись" rows={[["Логин", selected.login], ["Роль", selected.role], ["Состояние", "Доступ разрешен"], ["Последний вход", "01.08.2026, 18:42"]]} /><InfoBlock title="Работа" rows={[["Формирование", selected.group], ["Должность", "Руководитель клубного формирования"], ["График", "24 часа в месяц"], ["Дата назначения", "01.09.2024"]]} /></div>}
      {staffTab === "access" && <Permissions />}
      {staffTab === "documents" && <div><div className="upload-box"><strong>Добавить документ в карточку сотрудника</strong><span>PDF, DOCX, JPG или PNG до 20 МБ</span><input aria-label="Файл документа сотрудника" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" /></div><div className="info-row"><span><strong>Трудовой договор</strong><small className="cell-note">PDF · от 01.09.2024</small></span><button className="text-button">Открыть</button></div><div className="info-row"><span><strong>Должностная инструкция</strong><small className="cell-note">PDF · действует</small></span><button className="text-button">Открыть</button></div><div className="info-row"><span><strong>Приказ о назначении</strong><small className="cell-note">PDF · № 76-к</small></span><button className="text-button">Открыть</button></div></div>}
      {staffTab === "history" && <div className="timeline"><div className="timeline-item"><strong>Изменены права доступа</strong><span>01.08.2026 · администратор М. В. Соколова</span></div><div className="timeline-item"><strong>Назначена руководителем формирования</strong><span>01.09.2024 · приказ № 76-к</span></div></div>}
    </section>}
    <div className="table-wrap"><table><thead><tr><th>Сотрудник</th><th>Роль</th><th>Логин</th><th>Назначение</th><th>Доступ</th><th></th></tr></thead><tbody>{staff.map((item) => <tr key={item.login}><td><strong>{item.name}</strong></td><td>{item.role}</td><td><code>{item.login}</code></td><td>{item.group}</td><td><span className="status">{item.status}</span></td><td><button className="text-button" onClick={() => { setSelected(item); setStaffTab("profile"); }}>Открыть карточку</button></td></tr>)}</tbody></table></div>
  </>;
}

function InfoBlock({ title, rows }: { title: string; rows: string[][] }) {
  return <div className="subpanel"><h3>{title}</h3>{rows.map(([label, value]) => <div className="info-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>;
}

function Permissions() {
  const [saved, setSaved] = useState(false);
  const areas = [
    ["Карточки участников", "Просмотр и редактирование"], ["Планы и расписание", "Просмотр и редактирование"], ["Отчеты", "Просмотр и выгрузка"], ["Документы участников", "Только просмотр"], ["Оплаты и задолженности", "Нет доступа"], ["Положения", "Только просмотр"], ["Приказы", "Только просмотр"], ["Договоры", "Нет доступа"], ["Достижения и выступления", "Просмотр и редактирование"],
  ];
  return <div>{saved && <div className="notice success">Права сотрудника сохранены.</div>}<div className="permission-note">Права назначаются этому сотруднику индивидуально. Роль задает начальный набор, администратор может изменить каждый раздел.</div><div className="permissions-grid">{areas.map(([area, level]) => <label key={area}><span>{area}</span><select defaultValue={level}><option>Нет доступа</option><option>Только просмотр</option><option>Просмотр и выгрузка</option><option>Просмотр и редактирование</option><option>Полный доступ</option></select></label>)}</div><div className="scope-box"><strong>Область доступа</strong><label className="check-row"><input type="radio" name="scope" defaultChecked /> Только назначенные формирования</label><label className="check-row"><input type="radio" name="scope" /> Все формирования учреждения</label></div><div className="page-actions"><button className="button" onClick={() => setSaved(false)}>Сбросить к роли</button><button className="button primary" onClick={() => setSaved(true)}>Сохранить права</button></div></div>;
}

function Clubs() {
  const [adding, setAdding] = useState(false);
  return <>
    <Header title="Клубные формирования" subtitle="Карточки коллективов, документы и ответственные сотрудники" action={<button className="button primary" onClick={() => setAdding(true)}>Добавить формирование</button>} />
    {adding && <form className="panel form-grid admin-form" onSubmit={(event) => { event.preventDefault(); setAdding(false); }}>
      <label className="full">Название<input placeholder="Полное название формирования" required /></label><label>Вид деятельности<select><option>Вокальное</option><option>Хореографическое</option><option>Театральное</option><option>Изобразительное</option><option>Другое</option></select></label><label>Возрастная группа<input placeholder="Например: 10–13 лет" /></label><label>Руководитель<select><option>Анна Сергеевна Морозова</option><option>Наталья Викторовна Соколова</option></select></label><label>Дата начала работы<input type="date" /></label><label className="full">Описание<textarea /></label><div className="form-footer full"><button type="button" className="button" onClick={() => setAdding(false)}>Отмена</button><button className="button primary">Сохранить формирование</button></div>
    </form>}
    <div className="entity-grid">
      <Club title="Ансамбль «Созвучие»" type="Вокальный коллектив · 12–17 лет" leader="А. С. Морозова" members="24 участника" docs="6 документов" />
      <Club title="Младшая вокальная группа" type="Вокальный коллектив · 10–13 лет" leader="А. С. Морозова" members="18 участников" docs="5 документов" />
      <Club title="Театральная студия" type="Театральный коллектив · 12–18 лет" leader="И. П. Воронцов" members="16 участников" docs="4 документа" />
    </div>
  </>;
}

function Club({ title, type, leader, members, docs }: { title: string; type: string; leader: string; members: string; docs: string }) {
  return <article className="panel entity-card"><div><span className="status">Действует</span><h2>{title}</h2><p>{type}</p></div><div className="entity-facts"><span>Руководитель<strong>{leader}</strong></span><span>Состав<strong>{members}</strong></span><span>Документы<strong>{docs}</strong></span></div><div className="page-actions"><button className="button">Документы</button><button className="button primary">Открыть карточку</button></div></article>;
}

function Schedules() {
  return <>
    <Header title="Графики и расписание" subtitle="Плановое рабочее время сотрудников и расписание коллективов" action={<button className="button primary">Добавить график</button>} />
    <div className="filter-bar"><label>Период<select><option>Август 2026</option><option>Сентябрь 2026</option></select></label><label>Сотрудник<select><option>Все сотрудники</option><option>А. С. Морозова</option><option>И. П. Воронцов</option></select></label><label>Формирование<select><option>Все формирования</option><option>Ансамбль «Созвучие»</option><option>Младшая вокальная группа</option></select></label></div>
    <div className="table-wrap"><table><thead><tr><th>День</th><th>Время</th><th>Сотрудник</th><th>Формирование</th><th>Место</th><th>Тип</th></tr></thead><tbody>
      <tr><td>Понедельник</td><td>10:00–12:00</td><td>А. С. Морозова</td><td>Ансамбль «Созвучие»</td><td>Большой зал</td><td>Репетиция</td></tr>
      <tr><td>Среда</td><td>16:00–17:30</td><td>А. С. Морозова</td><td>Младшая вокальная группа</td><td>Малый зал</td><td>Занятие</td></tr>
      <tr><td>Пятница</td><td>15:00–17:00</td><td>И. П. Воронцов</td><td>Театральная студия</td><td>Большой зал</td><td>Репетиция</td></tr>
    </tbody></table></div>
    <section className="panel section-gap"><div className="panel-heading"><div><h2>Версии графиков</h2><p>Прошлые утвержденные периоды сохраняются без изменений</p></div></div><div className="info-row"><span>А. С. Морозова · август 2026</span><strong>24 часа · действует</strong></div><div className="info-row"><span>А. С. Морозова · сентябрь 2026</span><strong>Черновик</strong></div></section>
  </>;
}

function Documents() {
  const [uploaded, setUploaded] = useState(false);
  return <>
    <Header title="Документы" subtitle="Приказы, договоры и документы участников и формирований" action={<button className="button primary" onClick={() => setUploaded(true)}>Загрузить документ</button>} />
    {uploaded && <form className="panel form-grid admin-form" onSubmit={(event) => { event.preventDefault(); setUploaded(false); }}><label>Категория<select><option>Приказ</option><option>Договор</option><option>Заявление</option><option>Положение</option><option>Программа формирования</option><option>Согласие</option><option>Иное</option></select></label><label>Связать с<select><option>Участником</option><option>Клубным формированием</option><option>Сотрудником</option><option>Учреждением</option></select></label><label className="full">Название<input required /></label><label>Номер документа<input /></label><label>Дата документа<input type="date" /></label><label className="full">Файл<input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" required /></label><div className="form-footer full"><button type="button" className="button" onClick={() => setUploaded(false)}>Отмена</button><button className="button primary">Загрузить</button></div></form>}
    <div className="filter-bar"><label>Категория<select><option>Все документы</option><option>Приказы</option><option>Договоры</option><option>Заявления</option></select></label><label>Объект<select><option>Все объекты</option><option>Участники</option><option>Формирования</option><option>Сотрудники</option></select></label><label>Поиск<input placeholder="Название, номер или ФИО" /></label></div>
    <div className="table-wrap"><table><thead><tr><th>Документ</th><th>Категория</th><th>Связан с</th><th>Дата</th><th>Статус</th><th></th></tr></thead><tbody>
      <Doc name="Приказ о зачислении № 41-к" category="Приказ" entity="Алина Котова" date="01.09.2024" />
      <Doc name="Договор на оказание услуг № 18-У" category="Договор" entity="Алина Котова" date="25.08.2025" />
      <Doc name="Программа коллектива на 2026–2027 год" category="Программа" entity="Ансамбль «Созвучие»" date="20.06.2026" />
      <Doc name="Положение о клубном формировании" category="Положение" entity="Младшая вокальная группа" date="15.05.2026" />
    </tbody></table></div>
  </>;
}

function Doc({ name, category, entity, date }: { name: string; category: string; entity: string; date: string }) {
  return <tr><td><strong>{name}</strong><span className="cell-note">PDF</span></td><td>{category}</td><td>{entity}</td><td>{date}</td><td><span className="status">Действует</span></td><td><button className="text-button">Открыть</button></td></tr>;
}

function Reports() {
  const [report, setReport] = useState("Список участников");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(false);
  const fields = ["ФИО", "Дата рождения и полный возраст", "Статус участия", "Формирование", "Руководитель", "Посещаемость", "Контакт родителя", "Льготы", "Оплаты и задолженность", "Достижения"];

  function exportCsv() {
    const rows = [["ФИО", "Полный возраст", "Формирование", "Статус", "Посещаемость"], ["Алина Котова", "12 лет 4 месяца 19 дней", "Младшая вокальная группа", "Активно посещает", "87%"], ["Матвей Орлов", "11 лет", "Младшая вокальная группа", "Активно посещает", "92%"]];
    const csv = "\uFEFF" + rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(";")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "klubnyi-uchet-report.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    setMessage("Отчет сформирован с учетом выбранных фильтров и полей.");
  }

  return <>
    <Header title="Отчеты и выгрузки" subtitle="Сформируйте отчет с нужным составом сведений" />
    {message && <div className="notice success">{message}</div>}
    <section className="panel report-builder">
      <div className="form-grid"><label>Тип отчета<select value={report} onChange={(event) => setReport(event.target.value)}><option>Список участников</option><option>Журнал занятий</option><option>Отчет по посещаемости</option><option>Рабочее время: план и факт</option><option>Оплаты и задолженности</option><option>Достижения и выступления</option><option>Сводный отчет учреждения</option></select></label><label>Формирование<select><option>Все формирования</option><option>Ансамбль «Созвучие»</option><option>Младшая вокальная группа</option><option>Театральная студия</option></select></label><label>Период с<input type="date" defaultValue="2026-08-01" /></label><label>Период по<input type="date" defaultValue="2026-08-31" /></label><label>Статус участника<select><option>Все статусы</option><option>Активные</option><option>Переведенные</option><option>Отчисленные</option></select></label><label>Формат<select><option>Excel / CSV</option><option>PDF для печати</option></select></label></div>
      <fieldset><legend>Включить в отчет</legend><div className="field-options">{fields.map((field, index) => <label className="check-row" key={field}><input type="checkbox" defaultChecked={index < 6} /> {field}</label>)}</div></fieldset>
      <div className="page-actions"><button className="button" onClick={() => setPreview((value) => !value)}>{preview ? "Скрыть просмотр" : "Предварительный просмотр"}</button><button className="button primary" onClick={exportCsv}>Сформировать и скачать</button></div>
    </section>
    {preview && <section className="panel section-gap"><div className="panel-heading"><div><h2>Предварительный просмотр</h2><p>{report} · 2 записи по выбранным фильтрам</p></div></div><div className="table-wrap"><table><thead><tr><th>Участник</th><th>Формирование</th><th>Посещаемость</th></tr></thead><tbody><tr><td>Алина Котова</td><td>Младшая вокальная группа</td><td>87%</td></tr><tr><td>Матвей Орлов</td><td>Младшая вокальная группа</td><td>92%</td></tr></tbody></table></div></section>}
    <section className="panel section-gap"><h2>Последние выгрузки</h2><div className="info-row"><span>Список участников · все формирования</span><strong>02.08.2026, 17:20</strong></div><div className="info-row"><span>Посещаемость · июль 2026</span><strong>01.08.2026, 10:05</strong></div></section>
  </>;
}
