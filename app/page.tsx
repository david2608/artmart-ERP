"use client";

import { FormEvent, useMemo, useState } from "react";

type View = "dashboard" | "courses" | "students" | "calendar" | "payments" | "teachers";

type Course = {
  id: number;
  name: string;
  teacher: string;
  dates: string;
  schedule: string;
  students: number;
  capacity: number;
  revenue: string;
  status: "Ակտիվ" | "Գրանցում" | "Պլանավորում";
  accent: string;
};

const initialCourses: Course[] = [
  { id: 1, name: "Կավագործություն", teacher: "Ռուբեն Պապ", dates: "13 հուլ — 31 օգս", schedule: "Կիր · 14:00", students: 10, capacity: 12, revenue: "720,000 ֏", status: "Ակտիվ", accent: "#ff6b43" },
  { id: 2, name: "Օծանելիքի արվեստ", teacher: "Սարգիս Մնացականյան", dates: "20 հուլ — 24 օգս", schedule: "Շբթ · 12:00", students: 8, capacity: 10, revenue: "840,000 ֏", status: "Ակտիվ", accent: "#8c6cf1" },
  { id: 3, name: "Ֆոտոգրաֆիա", teacher: "Սուրեն Մանվելյան", dates: "05 սեպ — 18 հոկ", schedule: "Երք, Հնգ · 19:00", students: 7, capacity: 15, revenue: "490,000 ֏", status: "Գրանցում", accent: "#2c9c75" },
  { id: 4, name: "Հայկական տառարվեստ", teacher: "Գոռ Մալյան", dates: "12 սեպ — 17 հոկ", schedule: "Շբթ · 15:00", students: 5, capacity: 10, revenue: "350,000 ֏", status: "Գրանցում", accent: "#e1a62b" },
];

const students = [
  { name: "Անի Մկրտչյան", initials: "ԱՄ", course: "Կավագործություն", phone: "+374 95 441 230", attendance: "7 / 8", payment: "Վճարված", amount: "72,000 ֏" },
  { name: "Նարեկ Սարգսյան", initials: "ՆՍ", course: "Ֆոտոգրաֆիա", phone: "+374 98 260 188", attendance: "—", payment: "Կանխավճար", amount: "35,000 ֏" },
  { name: "Մարի Ղազարյան", initials: "ՄՂ", course: "Օծանելիքի արվեստ", phone: "+374 77 903 561", attendance: "5 / 6", payment: "Ուշացած", amount: "105,000 ֏" },
  { name: "Էլինա Պետրոսյան", initials: "ԷՊ", course: "Հայկական տառարվեստ", phone: "+374 43 885 214", attendance: "—", payment: "Վճարված", amount: "70,000 ֏" },
  { name: "Դավիթ Հարությունյան", initials: "ԴՀ", course: "Կավագործություն", phone: "+374 91 335 770", attendance: "6 / 8", payment: "Ուշացած", amount: "36,000 ֏" },
  { name: "Լիլիթ Ավագյան", initials: "ԼԱ", course: "Օծանելիքի արվեստ", phone: "+374 55 601 442", attendance: "6 / 6", payment: "Վճարված", amount: "105,000 ֏" },
];

const payments = [
  { student: "Լիլիթ Ավագյան", course: "Օծանելիքի արվեստ", date: "16 օգոստոս", amount: "105,000 ֏", method: "Փոխանցում", status: "Վճարված" },
  { student: "Անի Մկրտչյան", course: "Կավագործություն", date: "15 օգոստոս", amount: "72,000 ֏", method: "Կանխիկ", status: "Վճարված" },
  { student: "Մարի Ղազարյան", course: "Օծանելիքի արվեստ", date: "14 օգոստոս", amount: "105,000 ֏", method: "—", status: "Ուշացած" },
  { student: "Նարեկ Սարգսյան", course: "Ֆոտոգրաֆիա", date: "12 օգոստոս", amount: "35,000 ֏", method: "Քարտ", status: "Կանխավճար" },
  { student: "Դավիթ Հարությունյան", course: "Կավագործություն", date: "10 օգոստոս", amount: "36,000 ֏", method: "—", status: "Ուշացած" },
];

const nav: { id: View; label: string; mark: string }[] = [
  { id: "dashboard", label: "Գլխավոր", mark: "⌂" },
  { id: "courses", label: "Դասընթացներ", mark: "◫" },
  { id: "students", label: "Ուսանողներ", mark: "◉" },
  { id: "calendar", label: "Օրացույց", mark: "□" },
  { id: "payments", label: "Վճարումներ", mark: "֏" },
  { id: "teachers", label: "Դասավանդողներ", mark: "◇" },
];

const pageTitles: Record<View, { title: string; subtitle: string }> = {
  dashboard: { title: "Բարի օր, Դավիթ", subtitle: "Ահա թե ինչ է կատարվում artmart-ում այսօր։" },
  courses: { title: "Դասընթացներ", subtitle: "Պլանավորիր և կառավարիր դպրոցի բոլոր ծրագրերը։" },
  students: { title: "Ուսանողներ", subtitle: "Մի տեղում՝ կոնտակտները, հաճախելիությունը և վճարումները։" },
  calendar: { title: "Օրացույց", subtitle: "Դասերի և կարևոր գործողությունների ընդհանուր գրաֆիկը։" },
  payments: { title: "Վճարումներ", subtitle: "Հետևիր մուտքերին, պարտքերին և սպասվող վճարումներին։" },
  teachers: { title: "Դասավանդողներ", subtitle: "Դասընթացներ, գրաֆիկ և վճարման պայմաններ։" },
};

export default function Home() {
  const [view, setView] = useState<View>("dashboard");
  const [courses, setCourses] = useState(initialCourses);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [dismissed, setDismissed] = useState<number[]>([]);
  const [mobileNav, setMobileNav] = useState(false);

  const visibleStudents = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("hy-AM");
    if (!term) return students;
    return students.filter((student) => `${student.name} ${student.course} ${student.phone}`.toLocaleLowerCase("hy-AM").includes(term));
  }, [search]);

  function createCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "Նոր դասընթաց");
    const teacher = String(form.get("teacher") || "Չնշված");
    const capacity = Number(form.get("capacity") || 10);
    const start = String(form.get("start") || "Ամսաթիվը նշված չէ");
    setCourses((current) => [...current, { id: Date.now(), name, teacher, dates: start, schedule: "Գրաֆիկը նշված չէ", students: 0, capacity, revenue: "0 ֏", status: "Պլանավորում", accent: "#3867e8" }]);
    setModalOpen(false);
    setView("courses");
  }

  const attention = [
    { id: 1, kind: "payment", title: "4 ուշացած վճարում", meta: "Ընդհանուր՝ 282,000 ֏", action: "Տեսնել" },
    { id: 2, kind: "calendar", title: "Վաղվա դասի թեման լրացված չէ", meta: "Կավագործություն · 14:00", action: "Լրացնել" },
    { id: 3, kind: "warning", title: "Գրանցումների ցածր քանակ", meta: "Տառարվեստ · 5 / 10 տեղ", action: "Բացել" },
  ].filter((item) => !dismissed.includes(item.id));

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><span className="brand-mark">a</span><span>artmart<span className="brand-os">OS</span></span></div>
        <nav className="main-nav" aria-label="Գլխավոր նավիգացիա">
          <p className="nav-label">ԱՇԽԱՏԱՆՔԱՅԻՆ ՏԱՐԱԾՔ</p>
          {nav.map((item) => <button key={item.id} className={`nav-item ${view === item.id ? "active" : ""}`} onClick={() => { setView(item.id); setMobileNav(false); }}><span className="nav-icon" aria-hidden="true">{item.mark}</span>{item.label}{item.id === "payments" && <span className="nav-count">4</span>}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <button className="support-card" onClick={() => setView("dashboard")}><span className="support-icon">?</span><span><b>Օգնության կարիք կա՞</b><small>Գրել աջակցության թիմին</small></span></button>
          <div className="profile-row"><div className="avatar dark">ԴՊ</div><div><b>Դավիթ Պեդանյան</b><small>Founder · Admin</small></div><span className="more">•••</span></div>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <button className="menu-button" aria-label="Բացել մենյուն" onClick={() => setMobileNav(!mobileNav)}>☰</button>
          <div className="page-heading"><h1>{pageTitles[view].title}</h1><p>{pageTitles[view].subtitle}</p></div>
          <div className="top-actions">
            <div className="notification-wrap"><button className="icon-button" aria-label="Ծանուցումներ" onClick={() => setNoticeOpen(!noticeOpen)}>♢<span className="notif-dot" /></button>{noticeOpen && <div className="notice-popover"><b>Ծանուցումներ</b><p>4 վճարում սպասում է գործողության։</p><p>Վաղը ունեք 2 դաս։</p></div>}</div>
            <button className="primary-button" onClick={() => setModalOpen(true)}><span>＋</span> Նոր դասընթաց</button>
          </div>
        </header>

        {view === "dashboard" && <Dashboard courses={courses} attention={attention} onDismiss={(id) => setDismissed((d) => [...d, id])} setView={setView} />}
        {view === "courses" && <Courses courses={courses} onCreate={() => setModalOpen(true)} />}
        {view === "students" && <Students rows={visibleStudents} search={search} setSearch={setSearch} />}
        {view === "calendar" && <Calendar />}
        {view === "payments" && <Payments />}
        {view === "teachers" && <Teachers />}
      </main>

      {mobileNav && <button className="nav-backdrop" aria-label="Փակել մենյուն" onClick={() => setMobileNav(false)} />}
      {modalOpen && <CourseModal onClose={() => setModalOpen(false)} onSubmit={createCourse} />}
    </div>
  );
}

function Dashboard({ courses, attention, onDismiss, setView }: { courses: Course[]; attention: { id: number; kind: string; title: string; meta: string; action: string }[]; onDismiss: (id: number) => void; setView: (view: View) => void }) {
  return <div className="dashboard page-body">
    <section className="metric-grid">
      <Metric label="Ակտիվ դասընթացներ" value={String(courses.filter((c) => c.status === "Ակտիվ").length)} note="+2 այս ամիս" tone="blue" spark={[20, 28, 25, 41, 38, 55, 64]} />
      <Metric label="Ակտիվ ուսանողներ" value="38" note="+8.6% նախորդ ամսից" tone="green" spark={[18, 24, 29, 26, 41, 46, 54]} />
      <Metric label="Ամսվա եկամուտ" value="1.84M ֏" note="+12.4% նախորդ ամսից" tone="purple" spark={[20, 32, 28, 38, 46, 42, 61]} />
      <Metric label="Սպասվող վճարումներ" value="282K ֏" note="4 ուսանող" tone="orange" spark={[44, 38, 42, 31, 34, 27, 21]} />
    </section>

    <section className="dashboard-grid">
      <div className="card attention-card"><CardHead title="Պահանջում է ուշադրություն" meta={attention.length ? `${attention.length} բաց գործողություն` : "Ամեն ինչ կարգին է"} /><div className="attention-list">
        {attention.length === 0 && <div className="empty-state"><span>✓</span><b>Բոլոր գործողությունները կատարված են</b></div>}
        {attention.map((item) => <div className="attention-row" key={item.id}><span className={`attention-icon ${item.kind}`}>{item.kind === "payment" ? "֏" : item.kind === "calendar" ? "□" : "!"}</span><span className="attention-copy"><b>{item.title}</b><small>{item.meta}</small></span><button className="text-button" onClick={() => item.kind === "payment" ? setView("payments") : item.kind === "calendar" ? setView("calendar") : setView("courses")}>{item.action} →</button><button className="dismiss" aria-label="Նշել որպես կատարված" onClick={() => onDismiss(item.id)}>✓</button></div>)}
      </div></div>
      <div className="card schedule-card"><CardHead title="Այս շաբաթ" meta="17 — 23 օգոստոս" action="Օրացույց" onAction={() => setView("calendar")} /><div className="schedule-list"><Schedule date="18" day="ԵՐՔ" time="19:00" title="Ֆոտոգրաֆիա" teacher="Սուրեն Մանվելյան" color="#2c9c75" /><Schedule date="20" day="ՀՆԳ" time="19:00" title="Ֆոտոգրաֆիա" teacher="Սուրեն Մանվելյան" color="#2c9c75" /><Schedule date="22" day="ՇԲԹ" time="12:00" title="Օծանելիքի արվեստ" teacher="Սարգիս Մնացականյան" color="#8c6cf1" /><Schedule date="23" day="ԿԻՐ" time="14:00" title="Կավագործություն" teacher="Ռուբեն Պապ" color="#ff6b43" /></div></div>
    </section>

    <section className="dashboard-grid lower">
      <div className="card course-progress-card"><CardHead title="Դասընթացների զբաղվածություն" meta="Ընթացիկ և գրանցման փուլ" action="Բոլորը" onAction={() => setView("courses")} /><div className="progress-table">{courses.slice(0, 4).map((course) => <div className="progress-row" key={course.id}><span className="course-dot" style={{ background: course.accent }} /><span className="course-name"><b>{course.name}</b><small>{course.teacher}</small></span><span className="progress-track"><span style={{ width: `${Math.min((course.students / course.capacity) * 100, 100)}%`, background: course.accent }} /></span><b className="capacity">{course.students}<small> / {course.capacity}</small></b></div>)}</div></div>
      <div className="card revenue-card"><CardHead title="Եկամուտ" meta="Վերջին 6 ամիս" /><div className="revenue-summary"><b>7.42M ֏</b><span>↑ 18.2%</span></div><div className="bar-chart" aria-label="Ամսական եկամտի գրաֆիկ">{[42, 58, 49, 72, 64, 88].map((height, i) => <div className="bar-col" key={i}><span style={{ height: `${height}%` }} /><small>{["Մար", "Ապր", "Մայ", "Հուն", "Հուլ", "Օգս"][i]}</small></div>)}</div></div>
    </section>
  </div>;
}

function Metric({ label, value, note, tone, spark }: { label: string; value: string; note: string; tone: string; spark: number[] }) { return <article className="metric-card"><p>{label}</p><div className="metric-main"><b>{value}</b><div className={`spark ${tone}`}>{spark.map((v, i) => <span key={i} style={{ height: `${v}%` }} />)}</div></div><small className={tone === "orange" ? "neutral-note" : "positive-note"}>{note}</small></article>; }
function CardHead({ title, meta, action, onAction }: { title: string; meta: string; action?: string; onAction?: () => void }) { return <div className="card-head"><div><h2>{title}</h2><p>{meta}</p></div>{action && <button onClick={onAction}>{action} →</button>}</div>; }
function Schedule({ date, day, time, title, teacher, color }: { date: string; day: string; time: string; title: string; teacher: string; color: string }) { return <div className="schedule-row"><div className="date-box"><small>{day}</small><b>{date}</b></div><span className="schedule-line" style={{ background: color }} /><div className="schedule-copy"><b>{title}</b><small>{teacher}</small></div><time>{time}</time></div>; }

function Courses({ courses, onCreate }: { courses: Course[]; onCreate: () => void }) {
  const [status, setStatus] = useState("Բոլորը");
  const shown = status === "Բոլորը" ? courses : courses.filter((course) => course.status === status);
  return <div className="page-body list-page"><div className="toolbar"><div className="segmented">{["Բոլորը", "Ակտիվ", "Գրանցում", "Պլանավորում"].map((item) => <button key={item} className={status === item ? "selected" : ""} onClick={() => setStatus(item)}>{item}</button>)}</div><button className="secondary-button" onClick={onCreate}>＋ Ավելացնել</button></div><div className="course-card-grid">{shown.map((course) => <article className="course-card" key={course.id}><div className="course-card-top" style={{ background: `${course.accent}18` }}><span className="course-glyph" style={{ color: course.accent }}>{course.name.slice(0, 1)}</span><span className={`status-pill ${course.status === "Ակտիվ" ? "active" : course.status === "Գրանցում" ? "enrolling" : "planning"}`}>{course.status}</span></div><div className="course-card-body"><h2>{course.name}</h2><p>{course.teacher}</p><div className="course-meta"><span>◷ {course.dates}</span><span>□ {course.schedule}</span></div><div className="occupancy"><span><b>{course.students}</b> / {course.capacity} ուսանող</span><b>{course.revenue}</b></div><div className="progress-track"><span style={{ width: `${Math.min((course.students / course.capacity) * 100, 100)}%`, background: course.accent }} /></div></div></article>)}</div></div>;
}

function Students({ rows, search, setSearch }: { rows: typeof students; search: string; setSearch: (value: string) => void }) {
  return <div className="page-body list-page"><div className="toolbar"><label className="search-box"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Որոնել անունով, դասընթացով կամ հեռախոսով" /></label><button className="secondary-button">＋ Նոր ուսանող</button></div><div className="data-card"><div className="table-scroll"><table><thead><tr><th>Ուսանող</th><th>Դասընթաց</th><th>Հեռախոս</th><th>Հաճախելիություն</th><th>Վճարման կարգավիճակ</th><th>Գումար</th></tr></thead><tbody>{rows.map((student) => <tr key={student.name}><td><span className="student-cell"><span className="avatar">{student.initials}</span><b>{student.name}</b></span></td><td>{student.course}</td><td className="muted-cell">{student.phone}</td><td>{student.attendance}</td><td><span className={`payment-pill ${student.payment === "Ուշացած" ? "late" : student.payment === "Կանխավճար" ? "partial" : "paid"}`}>{student.payment}</span></td><td><b>{student.amount}</b></td></tr>)}</tbody></table>{rows.length === 0 && <div className="no-results">Արդյունք չի գտնվել</div>}</div></div></div>;
}

function Calendar() {
  const days = [{ day: "Երկ", date: 17, events: [] }, { day: "Երք", date: 18, events: [{ time: "19:00", title: "Ֆոտոգրաֆիա", color: "green" }] }, { day: "Չրք", date: 19, events: [{ time: "11:00", title: "Թիմի պլանավորում", color: "blue" }] }, { day: "Հնգ", date: 20, events: [{ time: "19:00", title: "Ֆոտոգրաֆիա", color: "green" }] }, { day: "Ուրբ", date: 21, events: [] }, { day: "Շբթ", date: 22, events: [{ time: "12:00", title: "Օծանելիք", color: "purple" }] }, { day: "Կիր", date: 23, events: [{ time: "14:00", title: "Կավագործություն", color: "orange" }] }];
  return <div className="page-body calendar-page"><div className="calendar-toolbar"><button>‹</button><h2>17 — 23 օգոստոս, 2026</h2><button>›</button><span /><button className="today-button">Այսօր</button></div><div className="week-grid">{days.map((day) => <div className={`week-day ${day.date === 17 ? "today" : ""}`} key={day.date}><div className="week-date"><small>{day.day}</small><b>{day.date}</b></div><div className="time-space">{day.events.map((event) => <button className={`calendar-event ${event.color}`} key={event.title}><small>{event.time}</small><b>{event.title}</b></button>)}</div></div>)}</div></div>;
}

function Payments() {
  return <div className="page-body list-page"><section className="payment-summary"><article><p>Օգոստոսի մուտքեր</p><b>1,840,000 ֏</b><small className="positive-note">↑ 12.4%</small></article><article><p>Սպասվող</p><b>560,000 ֏</b><small>մինչև օգոստոսի 31</small></article><article><p>Ուշացած</p><b>282,000 ֏</b><small className="late-text">4 ուսանող</small></article></section><div className="data-card"><div className="data-card-head"><div><h2>Վերջին վճարումներ</h2><p>Օգոստոս 2026</p></div><button className="secondary-button">Արտահանել CSV</button></div><div className="table-scroll"><table><thead><tr><th>Ուսանող</th><th>Դասընթաց</th><th>Ամսաթիվ</th><th>Եղանակ</th><th>Կարգավիճակ</th><th>Գումար</th></tr></thead><tbody>{payments.map((payment) => <tr key={payment.student}><td><b>{payment.student}</b></td><td>{payment.course}</td><td className="muted-cell">{payment.date}</td><td>{payment.method}</td><td><span className={`payment-pill ${payment.status === "Ուշացած" ? "late" : payment.status === "Կանխավճար" ? "partial" : "paid"}`}>{payment.status}</span></td><td><b>{payment.amount}</b></td></tr>)}</tbody></table></div></div></div>;
}

function Teachers() {
  const teachers = [{ name: "Ռուբեն Պապ", initials: "ՌՊ", field: "Կավագործություն", classes: "Կիր · 14:00", students: 10, due: "180,000 ֏", tone: "orange" }, { name: "Սարգիս Մնացականյան", initials: "ՍՄ", field: "Օծանելիքի արվեստ", classes: "Շբթ · 12:00", students: 8, due: "240,000 ֏", tone: "purple" }, { name: "Սուրեն Մանվելյան", initials: "ՍՄ", field: "Ֆոտոգրաֆիա", classes: "Երք, Հնգ · 19:00", students: 7, due: "210,000 ֏", tone: "green" }, { name: "Գոռ Մալյան", initials: "ԳՄ", field: "Հայկական տառարվեստ", classes: "Շբթ · 15:00", students: 5, due: "150,000 ֏", tone: "gold" }];
  return <div className="page-body list-page"><div className="toolbar"><div className="teacher-count"><b>4</b><span>ակտիվ դասավանդող</span></div><button className="secondary-button">＋ Նոր դասավանդող</button></div><div className="teacher-grid">{teachers.map((teacher) => <article className="teacher-card" key={teacher.name}><div className={`avatar teacher-avatar ${teacher.tone}`}>{teacher.initials}</div><h2>{teacher.name}</h2><p>{teacher.field}</p><div className="teacher-details"><span><small>ԳՐԱՖԻԿ</small><b>{teacher.classes}</b></span><span><small>ՈՒՍԱՆՈՂ</small><b>{teacher.students}</b></span><span><small>ՎՃԱՐԵԼԻՔ</small><b>{teacher.due}</b></span></div><button>Բացել պրոֆիլը →</button></article>)}</div></div>;
}

function CourseModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.currentTarget === e.target) onClose(); }}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-head"><div><p>ՆՈՐ ԾՐԱԳԻՐ</p><h2 id="modal-title">Ստեղծել դասընթաց</h2></div><button onClick={onClose} aria-label="Փակել">×</button></div><form onSubmit={onSubmit}><label>Դասընթացի անուն<input name="name" required autoFocus placeholder="օր.՝ Անիմացիա սկսնակների համար" /></label><div className="form-grid"><label>Դասավանդող<select name="teacher" defaultValue=""><option value="" disabled>Ընտրել</option><option>Ռուբեն Պապ</option><option>Սարգիս Մնացականյան</option><option>Սուրեն Մանվելյան</option><option>Գոռ Մալյան</option></select></label><label>Առավելագույն տեղ<input name="capacity" type="number" min="1" defaultValue="10" /></label></div><label>Սկսելու ամսաթիվ<input name="start" type="date" required /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Չեղարկել</button><button className="primary-button" type="submit">Ստեղծել դասընթաց</button></div></form></div></div>;
}
