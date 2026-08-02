"use client";

import { useMemo, useState } from "react";
import { AdminSection } from "./admin";

type Role = "leader" | "admin";
type Screen = "today" | "activity" | "attendance" | "participants" | "participant" | "control" | "staff" | "clubs" | "schedules" | "documents" | "reports" | "directories";

const participants = [
  { name: "Алина Котова", status: "Присутствовала", moroshka: "15:52", parent: "Елена Котова", phone: "+7 912 000-12-34" },
  { name: "Матвей Орлов", status: "Присутствовал", moroshka: "15:54", parent: "Ирина Орлова", phone: "+7 912 000-56-78" },
  { name: "София Лебедева", status: "Уважительная причина", moroshka: "—", parent: "Алексей Лебедев", phone: "+7 912 000-90-12" },
];

export function ClubWorkspace() {
  const [role, setRole] = useState<Role>("leader");
  const [screen, setScreen] = useState<Screen>("today");
  const [place, setPlace] = useState("Малый зал");
  const [saved, setSaved] = useState(false);
  const [participantTab, setParticipantTab] = useState("general");
  const [imported, setImported] = useState(false);
  const [period, setPeriod] = useState("month");
  const [feedback, setFeedback] = useState("");

  const nav = useMemo(() => role === "leader"
    ? [["today", "Рабочий день"], ["activity", "Занятия"], ["attendance", "Посещаемость"], ["participants", "Мои участники"]]
    : [["control", "Сводный контроль"], ["staff", "Сотрудники и доступы"], ["clubs", "Клубные формирования"], ["participants", "Участники"], ["schedules", "Графики и расписание"], ["documents", "Документы"], ["reports", "Отчеты и выгрузки"], ["directories", "Справочники"]], [role]);

  function changeRole(next: Role) {
    setRole(next);
    setScreen(next === "leader" ? "today" : "control");
  }

  function saveActivity() {
    setSaved(true);
    setScreen("attendance");
  }

  return (
    <main className="app-shell" onClickCapture={(event) => {
      const button = (event.target as HTMLElement).closest("button");
      if (button?.textContent?.trim()) {
        setFeedback(`Выбрано действие: «${button.textContent.trim()}»`);
        window.setTimeout(() => setFeedback(""), 2200);
      }
    }}>
      <header className="topbar">
        <div className="brand"><span className="brand-mark">КУ</span><span>Клубный учет</span></div>
        <div className="top-actions">
          <label className="role-picker">Роль
            <select value={role} onChange={(event) => changeRole(event.target.value as Role)}>
              <option value="leader">Руководитель</option>
              <option value="admin">Администратор</option>
            </select>
          </label>
          <div className="profile">{role === "leader" ? "Анна Морозова" : "Мария Соколова"}<span>{role === "leader" ? "руководитель" : "администратор"}</span></div>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <div className="sidebar-label">Навигация</div>
          {nav.map(([key, label]) => <button key={key} className={screen === key ? "nav-item active" : "nav-item"} onClick={() => setScreen(key as Screen)}>{label}</button>)}
          <div className="sidebar-footer"><strong>Август 2026</strong><span>Отчетный период открыт</span></div>
        </aside>

        <section className="content">
          <PeriodSelector value={period} onChange={setPeriod} />
          {screen === "today" && <Today onCreate={() => setScreen("activity")} />}
          {screen === "activity" && <Activity place={place} setPlace={setPlace} onSave={saveActivity} />}
          {screen === "attendance" && <Attendance saved={saved} />}
          {screen === "participants" && <Participants onOpen={() => setScreen("participant")} role={role} />}
          {screen === "participant" && <Participant tab={participantTab} setTab={setParticipantTab} />}
          {screen === "control" && <Control imported={imported} onImport={() => setImported(true)} />}
          {screen === "directories" && <Directories />}
          {(["staff", "clubs", "schedules", "documents", "reports"] as Screen[]).includes(screen) && <AdminSection section={screen as "staff" | "clubs" | "schedules" | "documents" | "reports"} />}
        </section>
      </div>
      {feedback && <div className="action-toast" role="status">{feedback}</div>}
    </main>
  );
}

function PeriodSelector({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [custom, setCustom] = useState(false);
  return <div className="period-control">
    <span>Показывать сведения за</span>
    <div className="period-buttons">{[["day", "День"], ["week", "Неделю"], ["month", "Месяц"], ["quarter", "Квартал"], ["year", "Год"], ["custom", "Свой период"]].map(([key, label]) => <button key={key} className={value === key ? "period-button active" : "period-button"} onClick={() => { onChange(key); setCustom(key === "custom"); }}>{label}</button>)}</div>
    {custom && <div className="custom-period"><label>С<input type="date" defaultValue="2026-01-01" /></label><label>По<input type="date" defaultValue="2026-08-02" /></label><button className="button primary">Применить</button></div>}
  </div>;
}

function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) {
  return <div className="page-header"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}

function Today({ onCreate }: { onCreate: () => void }) {
  return <>
    <PageHeader title="Рабочий день" subtitle="Воскресенье, 2 августа 2026" action={<button className="button primary" onClick={onCreate}>Добавить занятие</button>} />
    <div className="metrics">
      <article className="metric"><span>Учтено сегодня</span><strong>4 ч 30 мин</strong><small>из 6 плановых часов</small></article>
      <article className="metric"><span>За август</span><strong>18 / 24 ч</strong><small>75% планового времени</small></article>
      <article className="metric"><span>Требует внимания</span><strong>2 записи</strong><small>проверьте до отправки</small></article>
    </div>
    <section className="panel"><div className="panel-heading"><h2>Сегодня</h2><button className="text-button">Открыть календарь</button></div>
      <ScheduleRow time="10:00–12:00" title="Репетиция ансамбля «Созвучие»" place="Большой зал" status="Заполнено" />
      <ScheduleRow time="12:30–14:00" title="Подготовка концертной программы" place="Методический кабинет" status="Заполнено" />
      <ScheduleRow time="16:00–17:30" title="Занятие младшей группы" place="Малый зал" status="Нет посещаемости" warning />
    </section>
  </>;
}

function ScheduleRow({ time, title, place, status, warning = false }: { time: string; title: string; place: string; status: string; warning?: boolean }) {
  return <div className="schedule-row"><time>{time}</time><div className="schedule-info"><strong>{title}</strong><span>{place}</span></div><span className={warning ? "status warning" : "status"}>{status}</span></div>;
}

function Activity({ place, setPlace, onSave }: { place: string; setPlace: (value: string) => void; onSave: () => void }) {
  return <>
    <PageHeader title="Новое занятие" subtitle="Занятие одновременно попадет в журнал и учет рабочего времени" />
    <form className="panel form-grid" onSubmit={(event) => { event.preventDefault(); onSave(); }}>
      <label>Дата<input type="date" defaultValue="2026-08-02" required /></label>
      <label>Коллектив<select defaultValue="junior"><option value="junior">Младшая вокальная группа</option><option value="harmony">Ансамбль «Созвучие»</option></select></label>
      <label>Время начала<input type="time" defaultValue="16:00" required /></label>
      <label>Время окончания<input type="time" defaultValue="17:30" required /></label>
      <label className="full">Тема занятия<input defaultValue="Работа над ансамблевым звучанием" required /></label>
      <label className="full">Место проведения<select value={place} onChange={(event) => setPlace(event.target.value)}><option>Малый зал</option><option>Большой зал</option><option>Методический кабинет</option><option>Другое место</option></select></label>
      {place === "Другое место" && <label className="full">Название и адрес нового места<input placeholder="Например: городской парк, летняя сцена" required /></label>}
      <label className="full">Содержание занятия<textarea defaultValue="Дыхательная разминка, упражнения на строй, работа над вторым куплетом." /></label>
      <div className="form-footer full"><button type="button" className="button">Сохранить черновик</button><button className="button primary" type="submit">Сохранить и отметить посещаемость</button></div>
    </form>
  </>;
}

function Attendance({ saved }: { saved: boolean }) {
  const [done, setDone] = useState(false);
  return <>
    <PageHeader title="Посещаемость" subtitle="Младшая вокальная группа · 02.08.2026, 16:00–17:30" action={<button className="button" onClick={() => setDone(true)}>Отметить всех</button>} />
    {saved && <div className="notice success">Занятие сохранено. Заполните посещаемость участников.</div>}
    {done && <div className="notice success">Все участники отмечены присутствующими.</div>}
    <div className="table-wrap"><table><thead><tr><th>Участник</th><th>Статус</th><th>«Морошка»</th><th>Основной контакт</th></tr></thead><tbody>{participants.map((item) => <tr key={item.name}><td><strong>{item.name}</strong></td><td><select defaultValue={done ? "present" : item.status === "Уважительная причина" ? "excused" : "present"}><option value="present">Присутствовал(а)</option><option value="excused">Уважительная причина</option><option value="absent">Без уважительной причины</option><option value="late">Опоздал(а)</option></select></td><td>{item.moroshka === "—" ? "Нет данных" : `Подтверждено ${item.moroshka}`}</td><td>{item.parent}<span className="cell-note">{item.phone}</span></td></tr>)}</tbody></table></div>
    <div className="page-actions"><button className="button">Сохранить черновик</button><button className="button primary">Завершить занятие</button></div>
  </>;
}

function Participants({ onOpen, role }: { onOpen: () => void; role: Role }) {
  return <>
    <PageHeader title={role === "leader" ? "Мои участники" : "Участники коллективов"} subtitle="Младшая вокальная группа · 18 активных участников" action={role === "admin" ? <button className="button primary">Добавить участника</button> : undefined} />
    <div className="table-wrap"><table><thead><tr><th>Участник</th><th>Статус</th><th>Посещаемость</th><th>Контакт</th><th></th></tr></thead><tbody>{participants.map((item, index) => <tr key={item.name}><td><strong>{item.name}</strong><span className="cell-note">{index === 0 ? "12 лет" : index === 1 ? "11 лет" : "13 лет"}</span></td><td><span className="status">Активно посещает</span></td><td>{index === 0 ? "87%" : index === 1 ? "92%" : "76%"}</td><td>{item.parent}<span className="cell-note">{item.phone}</span></td><td><button className="text-button" onClick={onOpen}>Открыть</button></td></tr>)}</tbody></table></div>
  </>;
}

function Participant({ tab, setTab }: { tab: string; setTab: (value: string) => void }) {
  const tabs = [["general", "Сведения"], ["lifecycle", "Движение"], ["contacts", "Родители"], ["activities", "Выступления"], ["achievements", "Достижения"], ["finance", "Льготы и оплаты"], ["documents", "Документы"], ["moroshka", "«Морошка»"]];
  return <>
    <PageHeader title="Алина Котова" subtitle="12 лет 4 месяца 19 дней · Младшая вокальная группа · активно посещает" action={<button className="button danger">Оформить отчисление</button>} />
    <div className="tabs">{tabs.map(([key, label]) => <button key={key} className={tab === key ? "tab active" : "tab"} onClick={() => setTab(key)}>{label}</button>)}</div>
    {tab === "general" && <div className="detail-grid"><Info title="Личные данные" rows={[["Дата рождения", "14.03.2014"], ["Полный возраст на 02.08.2026", "12 лет 4 месяца 19 дней"], ["Возрастная группа", "10–13 лет"], ["СНИЛС", "***-***-*** 12"], ["Дата обновления", "01.08.2026"]]} /><Info title="Текущее участие" rows={[["Формирование", "Младшая вокальная группа"], ["Зачислена", "01.09.2024"], ["Основание", "Приказ № 41-к"], ["Руководитель", "А. С. Морозова"], ["Посещаемость", "87%"]]} /></div>}
    {tab === "lifecycle" && <section className="panel timeline"><div className="timeline-item"><strong>Переведена в младшую вокальную группу</strong><span>01.09.2025 · приказ № 38-к · из подготовительной группы</span></div><div className="timeline-item"><strong>Зачислена в подготовительную группу</strong><span>01.09.2024 · приказ № 41-к · заявление от 25.08.2024</span></div></section>}
    {tab === "contacts" && <section className="panel"><Contact name="Елена Викторовна Котова" relation="Мать · основной и экстренный контакт" contact="+7 912 000-12-34 · kotova@example.ru" /><Contact name="Сергей Андреевич Котов" relation="Отец · дополнительный контакт" contact="+7 912 000-56-78" /></section>}
    {tab === "activities" && <section className="panel"><div className="info-row"><span><strong>Отчетный концерт «Голоса лета»</strong><small className="cell-note">28.06.2026 · Большой зал · солистка</small></span><strong>Участие</strong></div><div className="info-row"><span><strong>Фестиваль «Северное сияние»</strong><small className="cell-note">17.05.2026 · г. Салехард · в составе ансамбля</small></span><strong>Лауреат II степени</strong></div><div className="info-row"><span><strong>Концерт ко Дню Победы</strong><small className="cell-note">09.05.2026 · городская площадь</small></span><strong>Участие</strong></div></section>}
    {tab === "achievements" && <section className="panel"><div className="info-row"><span><strong>Лауреат II степени</strong><small className="cell-note">Региональный фестиваль «Северное сияние» · 17.05.2026</small></span><button className="text-button">Диплом</button></div><div className="info-row"><span><strong>Диплом участника</strong><small className="cell-note">Муниципальный конкурс юных вокалистов · 12.03.2026</small></span><button className="text-button">Открыть</button></div></section>}
    {tab === "finance" && <div className="detail-grid"><article className="metric"><span>Стоимость с учетом льготы</span><strong>3 200 ₽</strong><small>4 000 ₽ − скидка 20%</small></article><article className="metric overdue"><span>Оплата за август</span><strong>Просрочена</strong><small>3 200 ₽ до 10.08.2026</small></article><Info className="wide" title="Договор и льгота" rows={[["Договор № 18-У", "Действует до 31.05.2027"], ["Льгота держателя «Морошки»", "20% до 31.12.2026"]]} /></div>}
    {tab === "documents" && <Info title="Документы участника" rows={[["Заявление на зачисление", "PDF · 25.08.2024"], ["Договор № 18-У", "PDF · 25.08.2025"], ["Согласие на обработку данных", "PDF · действует"]]} />}
    {tab === "moroshka" && <div className="detail-grid"><article className="metric"><span>Связь с ЕКЖЯ</span><strong>Подтверждена</strong><small>Сверка 01.08.2026</small></article><article className="metric"><span>Посещения за август</span><strong>2</strong><small>подтверждены картой</small></article></div>}
  </>;
}

function Info({ title, rows, className = "" }: { title: string; rows: string[][]; className?: string }) {
  return <section className={`panel info ${className}`}><h2>{title}</h2>{rows.map(([label, value]) => <div className="info-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}</section>;
}

function Contact({ name, relation, contact }: { name: string; relation: string; contact: string }) {
  return <div className="contact-row"><div className="contact-avatar">{name.split(" ").slice(0, 2).map((part) => part[0]).join("")}</div><div><strong>{name}</strong><span>{relation}</span><small>{contact}</small></div><button className="text-button">Изменить</button></div>;
}

function Control({ imported, onImport }: { imported: boolean; onImport: () => void }) {
  return <>
    <PageHeader title="Сводный контроль" subtitle="Август 2026 · все клубные формирования" action={<button className="button">Выгрузить отчет</button>} />
    <div className="notice">Требуют проверки: два отклонения графика, одна просрочка и три строки импорта «Морошки».</div>
    <div className="table-wrap"><table><thead><tr><th>Руководитель</th><th>План</th><th>Факт</th><th>Отклонение</th><th>Статус</th></tr></thead><tbody><tr><td><strong>А. С. Морозова</strong></td><td>24 ч</td><td>18 ч</td><td className="negative">−6 ч</td><td><span className="status warning">Есть замечания</span></td></tr><tr><td><strong>И. П. Воронцов</strong></td><td>20 ч</td><td>20 ч</td><td>0 ч</td><td><span className="status">Соответствует</span></td></tr></tbody></table></div>
    <section className="panel import-panel"><div className="panel-heading"><div><h2>Импорт посещений ЕКЖЯ «Морошка»</h2><p>Загрузите Excel-файл из кабинета поставщика услуг</p></div></div><input type="file" accept=".xlsx,.xls" /><div className="page-actions"><button className="button primary" onClick={onImport}>Проверить файл</button></div>{imported && <div className="notice success">Распознано 42 строки: 39 сопоставлены, 2 требуют проверки, 1 дубликат.</div>}</section>
  </>;
}

function Directories() {
  return <><PageHeader title="Справочники" subtitle="Управление общими значениями учреждения" action={<button className="button primary">Добавить значение</button>} /><section className="panel"><Directory title="Места проведения" meta="12 активных, 2 в архиве" /><Directory title="Тарифы и стоимость услуг" meta="4 действующих тарифа" /><Directory title="Виды льгот" meta="3 действующих значения" /><Directory title="Причины выбытия" meta="6 значений" /></section></>;
}

function Directory({ title, meta }: { title: string; meta: string }) {
  return <div className="directory-row"><div><strong>{title}</strong><span>{meta}</span></div><button className="text-button">Открыть</button></div>;
}
