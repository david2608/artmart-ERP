"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type View = "dashboard" | "today" | "courses" | "courseDetail" | "students" | "calendar" | "finance" | "teachers" | "reminders" | "users";
type Entity = "courses" | "students" | "events" | "finance" | "teachers" | "reminders" | "checklistItems" | "users";
type Row = { id: string; [key: string]: string | number | undefined };
type Store = Record<Entity, Row[]>;

function workflowSeed(courseId: string, durationWeeks: number): Row[] {
  const base = [
    ["setup", 1, "Վարպետը հաստատված է", "Անձնական, իրավաբանական և վճարման տվյալները լրացված են", "Դավիթ"],
    ["setup", 1, "Ծրագիրը վերջնական է", "Թեմաները, դասերի քանակը և արդյունքը համաձայնեցված են", "Դավիթ + վարպետ"],
    ["setup", 1, "Օրերը, ժամերը և վայրը հաստատված են", "Դասացուցակը պատրաստ է Calendar տեղափոխելու համար", "Դավիթ"],
    ["setup", 1, "Գինը, տեղերը և հոնորարը հաստատված են", "Ուսման գինը, խմբի սահմանը և վճարման փուլերը ֆիքսված են", "Դավիթ"],
    ["launch", 2, "Գրանցման էջը պատրաստ է", "Նկարագրությունը, ծրագիրը, գինը և գրանցման ձևը հրապարակված են", "Թիմ"],
    ["launch", 2, "Գովազդը և հաղորդակցությունը մեկնարկել են", "Վիզուալները, տեքստերը և արշավի ժամկետները հաստատված են", "Մարքեթինգ"],
    ["launch", 2, "Խումբը և վճարումները ստուգված են", "Գրանցվածների տվյալները և վճարման վիճակը ճշտված են", "Ադմին"],
    ["delivery", 3, "Բոլոր դասերը Calendar-ում են", "Յուրաքանչյուր դաս ունի թեմա, ժամ, վայր և տևողություն", "Ադմին"],
    ["delivery", 3, "Նյութերն ու առաջադրանքները պատրաստ են", "Դասերի նյութերը և առաջադրանքները կցված են", "Վարպետ"],
    ["delivery", 3, "Մասնակցությունը գրանցվում է", "Յուրաքանչյուր դասից հետո նշվում են ներկաները և փոփոխությունները", "Ադմին"],
    ["closure", 5, "Վարպետի վերջնական վճարումը կատարված է", "Հոնորարի մնացորդը փակված է Finance-ում", "Դավիթ"],
    ["closure", 5, "Ուսանողների վճարումները փակված են", "Պարտքերը և չեկերը ստուգված են", "Ադմին"],
    ["closure", 5, "Արդյունքները հավաքված և դասընթացը փակված է", "Աշխատանքները, վկայականները և ամփոփումը պատրաստ են", "Թիմ"],
  ] as const;
  const count = durationWeeks <= 6 ? 1 : durationWeeks <= 12 ? 2 : 3;
  const feedback = Array.from({ length: count }, (_, index) => ["feedback", 4, count === 1 || index === count - 1 ? "Վերջնական feedback-ը հավաքված է" : `Միջանկյալ feedback ${index + 1}-ը հավաքված է`, "Հարցաթերթը ուղարկված է, արդյունքները դիտարկված են", "Ադմին"] as const);
  return [...base, ...feedback].map((item, index) => ({ id: `${courseId}-workflow-${index + 1}`, courseId, phase: item[0], phaseOrder: item[1], position: index + 1, title: item[2], description: item[3], owner: item[4], dueDate: "", status: "open", required: 1, automation: "Ստեղծվել է դասընթացի workflow-ից" }));
}

const fallback: Store = {
  users: [],
  teachers: [
    { id: "t1", name: "Ռուբեն Պապ", specialty: "Կավագործություն", email: "ruben@artmart.am", phone: "+374 91 234 115", legalName: "ՌՈՒԲԵՆ ՊԱՊ ԱՁ", taxId: "01234567", bankAccount: "1570001234567890", fee: 240000, paidAmount: 120000, paymentStatus: "partial", status: "active" },
    { id: "t2", name: "Սարգիս Մնացականյան", specialty: "Օծանելիքի արվեստ", email: "sargis@artmart.am", phone: "+374 99 840 440", legalName: "ՍԱՐԳԻՍ ՄՆԱՑԱԿԱՆՅԱՆ ԱՁ", taxId: "02834116", bankAccount: "1570009876543210", fee: 300000, paidAmount: 300000, paymentStatus: "paid", status: "active" },
    { id: "t3", name: "Սուրեն Մանվելյան", specialty: "Ֆոտոգրաֆիա", email: "suren@artmart.am", phone: "+374 77 410 500", legalName: "ՍՈՒՐԵՆ ՄԱՆՎԵԼՅԱՆ ԱՁ", taxId: "01422891", bankAccount: "2050023456781001", fee: 280000, paidAmount: 0, paymentStatus: "unpaid", status: "active" },
    { id: "t4", name: "Գոռ Մալյան", specialty: "Հայկական տառարվեստ", email: "gor@artmart.am", phone: "+374 95 103 405", legalName: "ԳՈՌ ՄԱԼՅԱՆ ԱՁ", taxId: "01995342", bankAccount: "2050098765431002", fee: 210000, paidAmount: 0, paymentStatus: "unpaid", status: "active" },
  ],
  courses: [
    { id: "c1", name: "Կավագործություն", teacherId: "t1", durationWeeks: 8, startDate: "2026-07-13", endDate: "2026-08-31", capacity: 12, defaultClassMinutes: 120, location: "artmart studio", status: "active", program: "Նյութեր և գործիքներ; ձև և տեքստուրա; գեղարվեստական լեզու", assignments: "Ստեղծել առաջին աշխատանքը" },
    { id: "c2", name: "Օծանելիքի արվեստ", teacherId: "t2", durationWeeks: 6, startDate: "2026-07-20", endDate: "2026-08-24", capacity: 10, defaultClassMinutes: 180, location: "artmart studio", status: "active", program: "Նոտաներ; կոմպոզիցիա; անհատական բույր", assignments: "Անհատական բույրի բրիֆ" },
    { id: "c3", name: "Ֆոտոգրաֆիա", teacherId: "t3", durationWeeks: 6, startDate: "2026-09-05", endDate: "2026-10-18", capacity: 15, defaultClassMinutes: 120, location: "Abovyan studio", status: "enrollment", program: "Լույս; կոմպոզիցիա; պատմություն", assignments: "Քաղաքային ֆոտոշարք" },
    { id: "c4", name: "Հայկական տառարվեստ", teacherId: "t4", durationWeeks: 6, startDate: "2026-09-12", endDate: "2026-10-17", capacity: 10, defaultClassMinutes: 120, location: "artmart studio", status: "enrollment", program: "Կառուցվածք; ռիթմ; լիգատուրա", assignments: "Անհատական բառաշար" },
  ],
  students: [
    { id: "s1", name: "Անի Մկրտչյան", email: "ani.mk@gmail.com", phone: "+374 95 441 230", passport: "AN0645211", instagram: "@ani.makes", courseId: "c1", status: "active", historyNote: "7/8 դաս, ակտիվ մասնակցություն" },
    { id: "s2", name: "Նարեկ Սարգսյան", email: "narek.s@gmail.com", phone: "+374 98 260 188", passport: "", instagram: "@narek.frames", courseId: "c3", status: "enrolled", historyNote: "Գրանցվել է Instagram-ից" },
    { id: "s3", name: "Մարի Ղազարյան", email: "mari.g@gmail.com", phone: "+374 77 903 561", passport: "AM0477102", instagram: "@marig", courseId: "c2", status: "active", historyNote: "Վճարման հիշեցում ուղարկել" },
    { id: "s4", name: "Էլինա Պետրոսյան", email: "elina.p@gmail.com", phone: "+374 43 885 214", passport: "", instagram: "@elina.lettering", courseId: "c4", status: "enrolled", historyNote: "Գրանցվել է բաց դասից" },
    { id: "s5", name: "Դավիթ Հարությունյան", email: "davit.h@gmail.com", phone: "+374 91 335 770", passport: "", instagram: "@davo.clay", courseId: "c1", status: "active", historyNote: "6/8 դաս" },
    { id: "s6", name: "Լիլիթ Ավագյան", email: "lilit.a@gmail.com", phone: "+374 55 601 442", passport: "AN0294312", instagram: "@lilit.scents", courseId: "c2", status: "active", historyNote: "6/6 դաս, վճարումը ամբողջական" },
  ],
  finance: [
    { id: "f1", kind: "income", category: "student_payment", amount: 105000, date: "2026-08-16", counterpartyType: "student", counterpartyId: "s6", status: "paid", note: "Օծանելիքի արվեստ — ամբողջական վճարում" },
    { id: "f2", kind: "income", category: "student_payment", amount: 72000, date: "2026-08-15", counterpartyType: "student", counterpartyId: "s1", status: "paid", note: "Կավագործություն" },
    { id: "f3", kind: "income", category: "student_payment", amount: 105000, date: "2026-08-14", counterpartyType: "student", counterpartyId: "s3", status: "overdue", note: "Օծանելիքի արվեստ" },
    { id: "f4", kind: "income", category: "student_payment", amount: 35000, date: "2026-08-12", counterpartyType: "student", counterpartyId: "s2", status: "partial", note: "Ֆոտոգրաֆիա — կանխավճար" },
    { id: "f5", kind: "expense", category: "teacher_fee", amount: 120000, date: "2026-08-20", counterpartyType: "teacher", counterpartyId: "t1", status: "planned", note: "Ռուբեն Պապ — հոնորարի 2-րդ մաս" },
    { id: "f6", kind: "expense", category: "advertising", amount: 90000, date: "2026-08-18", counterpartyType: "course", counterpartyId: "c3", status: "planned", note: "Ֆոտոգրաֆիայի գովազդ" },
  ],
  events: [
    { id: "e1", title: "Ֆոտոգրաֆիա — Դաս 1", courseId: "c3", teacherId: "t3", startAt: "2026-08-18T19:00", endAt: "2026-08-18T21:00", location: "Abovyan studio", status: "scheduled", syncStatus: "local" },
    { id: "e2", title: "Թիմի պլանավորում", courseId: "", teacherId: "", startAt: "2026-08-19T11:00", endAt: "2026-08-19T12:00", location: "artmart studio", status: "scheduled", syncStatus: "local" },
    { id: "e3", title: "Ֆոտոգրաֆիա — Դաս 2", courseId: "c3", teacherId: "t3", startAt: "2026-08-20T19:00", endAt: "2026-08-20T21:00", location: "Abovyan studio", status: "scheduled", syncStatus: "local" },
    { id: "e4", title: "Օծանելիքի արվեստ", courseId: "c2", teacherId: "t2", startAt: "2026-08-22T12:00", endAt: "2026-08-22T15:00", location: "artmart studio", status: "scheduled", syncStatus: "local" },
    { id: "e5", title: "Կավագործություն", courseId: "c1", teacherId: "t1", startAt: "2026-08-23T14:00", endAt: "2026-08-23T16:00", location: "artmart studio", status: "scheduled", syncStatus: "local" },
  ],
  reminders: [
    { id: "r1", title: "Միացնել Ֆոտոգրաֆիայի գովազդը", dueAt: "2026-08-17T16:00", repeatRule: "once", linkedType: "course", linkedId: "c3", status: "open", priority: "high" },
    { id: "r2", title: "Վճարել Ռուբեն Պապի հոնորարը", dueAt: "2026-08-18T12:00", repeatRule: "once", linkedType: "teacher", linkedId: "t1", status: "open", priority: "high" },
    { id: "r3", title: "Ուղարկել վճարման հիշեցումները", dueAt: "2026-08-17T15:00", repeatRule: "weekly", linkedType: "finance", linkedId: "", status: "open", priority: "normal" },
    { id: "r4", title: "Ստուգել նոր կուրսի գրանցումները", dueAt: "2026-08-24T11:00", repeatRule: "weekly", linkedType: "course", linkedId: "c4", status: "open", priority: "normal" },
  ],
  checklistItems: [...workflowSeed("c1", 8), ...workflowSeed("c2", 6), ...workflowSeed("c3", 6), ...workflowSeed("c4", 6)],
};

const emptyStore: Store = { courses: [], students: [], events: [], finance: [], teachers: [], reminders: [], checklistItems: [], users: [] };

const labels: Record<string, string> = {
  active: "Ակտիվ", enrollment: "Գրանցում", planning: "Պլանավորում", completed: "Ավարտված", paused: "Դադարեցված", enrolled: "Գրանցված", inactive: "Պասիվ",
  paid: "Վճարված", partial: "Մասնակի", unpaid: "Չվճարված", overdue: "Ուշացած", planned: "Պլանավորված", cancelled: "Չեղարկված", scheduled: "Պլանավորված",
  income: "Մուտք", expense: "Ծախս", open: "Անել", in_progress: "Ընթացքում", waiting: "Սպասում է", review: "Ստուգման", done: "Կատարված", once: "Մեկ անգամ", daily: "Ամեն օր", weekly: "Ամեն շաբաթ", monthly: "Ամեն ամիս", high: "Բարձր", normal: "Սովորական",
  student_payment: "Ուսանողի վճարում", teacher_fee: "Դասավանդողի հոնորար", advertising: "Գովազդ", rent: "Տարածքի վարձ", materials: "Նյութեր", other: "Այլ",
  setup: "Պլանավորում", launch: "Մեկնարկ", delivery: "Դասընթաց", feedback: "Feedback", closure: "Ավարտ", required: "Պարտադիր", optional: "Ոչ պարտադիր",
  today: "Այսօր", upcoming: "Մոտակա", unscheduled: "Առանց ժամկետի",
  member: "Անդամ",
};

const nav: { id: View; label: string; mark: string }[] = [
  { id: "dashboard", label: "Գլխավոր", mark: "⌂" }, { id: "today", label: "Այսօր", mark: "✓" }, { id: "courses", label: "Դասընթացներ", mark: "◫" }, { id: "students", label: "Ուսանողներ", mark: "◉" },
  { id: "calendar", label: "Օրացույց", mark: "□" }, { id: "finance", label: "Ֆինանսներ", mark: "֏" }, { id: "teachers", label: "Դասավանդողներ", mark: "◇" }, { id: "reminders", label: "Հիշեցումներ", mark: "◌" },
  { id: "users", label: "Օգտվողներ", mark: "◎" },
];

const pageTitles: Record<View, [string, string]> = {
  dashboard: ["Բարի օր, Դավիթ", "Այսօրվա առաջնահերթությունները և դպրոցի իրական պատկերը։"], courses: ["Դասընթացներ", "Ծրագիր, դասացուցակ, վայրեր, առաջադրանքներ և խմբեր։"],
  today: ["Այսօրվա անելիքները", "Ուշացածը, այսօրվանը և մոտակա գործերը՝ մեկ տեղում։"],
  courseDetail: ["Դասընթաց", "Դասընթացի ամբողջական կառավարում և կապված տվյալներ։"],
  students: ["Ուսանողներ", "Անձնական տվյալներ, պատմություն, վճարումներ և հաղորդակցություն։"], calendar: ["Ընդհանուր օրացույց", "Դասերը, հանդիպումները և ժամկետները՝ մեկ տեղում։"],
  finance: ["Ֆինանսներ", "Մուտքեր, ծախսեր, պարտքեր և հաշվապահական արտահանում։"], teachers: ["Դասավանդողներ", "Հոնորարներ, իրավաբանական տվյալներ և ակտիվ դասընթացներ։"],
  reminders: ["Հիշեցումների կենտրոն", "Այսօր, վաղը և պարբերաբար կրկնվող գործողությունները։"],
  users: ["Օգտվողներ", "Մուտք ունեցող երեք account-ները և նրանց հասանելիությունը։"],
};

export default function Home() {
  const [view, setView] = useState<View>("dashboard");
  const [filter, setFilter] = useState("all");
  const [store, setStore] = useState<Store>(emptyStore);
  const [dialog, setDialog] = useState<{ entity: Entity; row?: Row; defaults?: Row } | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [studentProfile, setStudentProfile] = useState<Row | null>(null);
  const [checklistItem, setChecklistItem] = useState<Row | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const [accessError, setAccessError] = useState<"signin" | "forbidden" | "load" | "">("");
  const [currentUser, setCurrentUser] = useState<Row | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetch("/api/me").then(async (response) => { if (!response.ok) throw new Error(String(response.status)); return (await response.json()).user as Row; }),
      Promise.all((Object.keys(emptyStore) as Entity[]).map(async (entity) => {
        const response = await fetch(`/api/records?entity=${entity}`);
        if (!response.ok) throw new Error(String(response.status));
        return [entity, (await response.json()).rows as Row[]] as const;
      })),
    ]).then(([user, parts]) => { if (alive) { setCurrentUser(user); setStore(Object.fromEntries(parts) as Store); setAccessError(""); } }).catch((error) => { if (alive) setAccessError(error instanceof Error && error.message === "401" ? "signin" : error instanceof Error && error.message === "403" ? "forbidden" : "load"); });
    return () => { alive = false; };
  }, []);

  function go(next: View, nextFilter = "all") { setView(next); setFilter(nextFilter); setMobileNav(false); }
  function openCourse(id: string) { setSelectedCourseId(id); go("courseDetail"); }
  function flash(message: string) { setToast(message); window.setTimeout(() => setToast(""), 2800); }

  async function refresh(entity: Entity) {
    const response = await fetch(`/api/records?entity=${entity}`);
    if (!response.ok) throw new Error("refresh");
    const rows = (await response.json()).rows as Row[];
    setStore((current) => ({ ...current, [entity]: rows }));
  }

  async function save(entity: Entity, data: Record<string, string | number>, id?: string) {
    const localId = id ?? `local-${Date.now()}`;
    const localRow = { ...(id ? store[entity].find((row) => row.id === id) : {}), ...data, id: localId } as Row;
    setStore((current) => ({ ...current, [entity]: id ? current[entity].map((row) => row.id === id ? localRow : row) : [localRow, ...current[entity]] }));
    if (entity === "checklistItems" && id) setChecklistItem((current) => current?.id === id ? localRow : current);
    setDialog(null);
    try {
      const response = await fetch(`/api/records?entity=${entity}`, { method: id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(id ? { id, data } : data) });
      if (!response.ok) throw new Error("save");
      const saved = (await response.json()).row as Row | null;
      if (!saved) throw new Error("missing saved row");
      setStore((current) => ({ ...current, [entity]: current[entity].map((row) => row.id === localId ? saved : row) }));
      if (entity === "checklistItems" && id) setChecklistItem((current) => current?.id === id ? saved : current);
      if (entity === "courses" && !id) await refresh("checklistItems");
      flash(id ? "Փոփոխությունները պահպանված են" : "Նոր գրառումը ստեղծված է");
    } catch { setStore((current) => ({ ...current, [entity]: id ? current[entity].map((row) => row.id === localId ? (store[entity].find((old) => old.id === id) ?? row) : row) : current[entity].filter((row) => row.id !== localId) })); flash("Չպահպանվեց․ փոփոխությունը հետ վերադարձվեց"); }
  }

  async function remove(entity: Entity, id: string) {
    if (!window.confirm("Հաստատե՞լ ջնջումը")) return false;
    setStore((current) => ({ ...current, [entity]: current[entity].filter((row) => row.id !== id) }));
    try { await fetch(`/api/records?entity=${entity}&id=${id}`, { method: "DELETE" }); } catch { /* optimistic fallback */ }
    flash("Գրառումը ջնջված է");
    return true;
  }

  const quickEntity: Entity = view === "students" ? "students" : view === "calendar" ? "events" : view === "finance" ? "finance" : view === "teachers" ? "teachers" : view === "reminders" ? "reminders" : view === "users" ? "users" : "courses";
  const selectedCourse = store.courses.find((course) => course.id === selectedCourseId);
  const heading = view === "courseDetail" && selectedCourse ? [String(selectedCourse.name), "Դասընթացի ամբողջական կառավարում և կապված տվյալներ։"] : view === "dashboard" ? [`Բարի օր, ${currentUser?.name || ""}`, pageTitles.dashboard[1]] : pageTitles[view];

  if (accessError) return <AccessScreen mode={accessError} />;
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand"><span className="brand-mark">a</span><span>artmart<span className="brand-os">OS</span></span></div>
      <nav className="main-nav" aria-label="Գլխավոր նավիգացիա"><p className="nav-label">ԱՇԽԱՏԱՆՔԱՅԻՆ ՏԱՐԱԾՔ</p>{nav.map((item) => <button key={item.id} className={`nav-item ${view === item.id || (view === "courseDetail" && item.id === "courses") ? "active" : ""}`} onClick={() => go(item.id)}><span className="nav-icon">{item.mark}</span>{item.label}{item.id === "reminders" && <span className="nav-count">{store.reminders.filter((r) => r.status === "open").length}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="integration-mini"><span>G</span><div><b>Google Calendar</b><small>Հաջորդ ինտեգրում</small></div><i>Պլան</i></div><div className="profile-row"><div className="avatar dark">{initials(String(currentUser?.name || currentUser?.email || "OS"))}</div><div><b>{currentUser?.name || currentUser?.email}</b><small>{labels[String(currentUser?.role)] || "Անդամ"}</small></div><a className="more" href="/signout-with-chatgpt?return_to=/" title="Դուրս գալ">↗</a></div></div>
    </aside>

    <main className="content">
      <header className="topbar"><button className="menu-button" onClick={() => setMobileNav(!mobileNav)}>☰</button><div className="page-heading"><h1>{heading[0]}</h1><p>{heading[1]}</p></div><div className="top-actions"><button className="icon-button" onClick={() => go("reminders")}>◌<span className="notif-dot" /></button>{view !== "courseDetail" && <button className="primary-button" onClick={() => setDialog({ entity: quickEntity })}><span>＋</span> Ավելացնել</button>}</div></header>
      {view === "dashboard" && <Dashboard store={store} go={go} openCourse={openCourse} />}
      {view === "today" && <Today items={store.checklistItems} courses={store.courses} filter={filter} setFilter={setFilter} open={setChecklistItem} patch={(row, data) => save("checklistItems", data, row.id)} add={() => setDialog({ entity: "checklistItems", defaults: { id: "", courseId: store.courses[0]?.id ?? "", phase: "setup", position: 99, status: "open", required: 1, owner: "Դիանա" } })} />}
      {view === "courses" && <Courses rows={store.courses} students={store.students} teachers={store.teachers} filter={filter} setFilter={setFilter} openCourse={openCourse} />}
      {view === "courseDetail" && selectedCourse && <CourseDetail course={selectedCourse} store={store} back={() => go("courses")} editCourse={() => setDialog({ entity: "courses", row: selectedCourse })} deleteCourse={async () => { if (await remove("courses", selectedCourse.id)) go("courses"); }} patchCourse={(data) => save("courses", data, selectedCourse.id)} addRelated={(entity, defaults) => setDialog({ entity, defaults })} openStudent={setStudentProfile} openChecklist={setChecklistItem} patchChecklist={(row, data) => save("checklistItems", data, row.id)} />}
      {view === "students" && <Students rows={store.students} courses={store.courses} finance={store.finance} filter={filter} setFilter={setFilter} profile={setStudentProfile} edit={(row) => setDialog({ entity: "students", row })} remove={(id) => remove("students", id)} status={(row, value) => save("students", { status: value }, row.id)} />}
      {view === "calendar" && <Calendar rows={store.events} courses={store.courses} edit={(row) => setDialog({ entity: "events", row })} remove={(id) => remove("events", id)} status={(row, value) => save("events", { status: value }, row.id)} connect={() => flash("Google Calendar-ի իրական sync-ը հաջորդ integration փուլում է")} />}
      {view === "finance" && <Finance rows={store.finance} store={store} filter={filter} setFilter={setFilter} edit={(row) => setDialog({ entity: "finance", row })} remove={(id) => remove("finance", id)} status={(row, value) => save("finance", { status: value }, row.id)} />}
      {view === "teachers" && <Teachers rows={store.teachers} courses={store.courses} edit={(row) => setDialog({ entity: "teachers", row })} remove={(id) => remove("teachers", id)} patch={(row, data) => save("teachers", data, row.id)} />}
      {view === "reminders" && <Reminders rows={store.reminders} filter={filter} setFilter={setFilter} edit={(row) => setDialog({ entity: "reminders", row })} remove={(id) => remove("reminders", id)} status={(row, value) => save("reminders", { status: value }, row.id)} />}
      {view === "users" && <Users rows={store.users} add={() => setDialog({ entity: "users", defaults: { id: "", role: "member", status: "active" } })} edit={(row) => setDialog({ entity: "users", row })} remove={(id) => remove("users", id)} />}
    </main>
    {mobileNav && <button className="nav-backdrop" onClick={() => setMobileNav(false)} />}
    {dialog && <RecordDialog entity={dialog.entity} row={dialog.row} defaults={dialog.defaults} store={store} close={() => setDialog(null)} submit={(data) => save(dialog.entity, data, dialog.row?.id)} />}
    {studentProfile && <StudentDrawer student={studentProfile} store={store} close={() => setStudentProfile(null)} edit={() => { setDialog({ entity: "students", row: studentProfile }); setStudentProfile(null); }} />}
    {checklistItem && <ChecklistDrawer item={checklistItem} course={store.courses.find((course) => course.id === checklistItem.courseId)} close={() => setChecklistItem(null)} toggle={() => save("checklistItems", { status: checklistItem.status === "done" ? "open" : "done" }, checklistItem.id)} edit={() => { setDialog({ entity: "checklistItems", row: checklistItem }); setChecklistItem(null); }} remove={async () => { if (await remove("checklistItems", checklistItem.id)) setChecklistItem(null); }} />}
    {toast && <div className="toast">✓ {toast}</div>}
  </div>;
}

function Dashboard({ store, go, openCourse }: { store: Store; go: (view: View, filter?: string) => void; openCourse: (id: string) => void }) {
  const income = sum(store.finance.filter((r) => r.kind === "income" && r.status === "paid"));
  const expense = sum(store.finance.filter((r) => r.kind === "expense" && r.status === "paid"));
  const openReminders = store.reminders.filter((r) => r.status === "open");
  return <div className="page-body">
    <section className="metric-grid">
      <Metric label="Ակտիվ դասընթացներ" value={String(store.courses.filter((r) => r.status === "active").length)} note="Տեսնել ակտիվները" tone="blue" onClick={() => go("courses", "active")} />
      <Metric label="Ակտիվ ուսանողներ" value={String(store.students.filter((r) => r.status === "active").length)} note="Բացել ցուցակը" tone="green" onClick={() => go("students", "active")} />
      <Metric label="Փաստացի մուտքեր" value={money(income)} note={`Մաքուր՝ ${money(income - expense)}`} tone="purple" onClick={() => go("finance", "income")} />
      <Metric label="Ուշացած վճարումներ" value={money(sum(store.finance.filter((r) => r.status === "overdue")))} note={`${store.finance.filter((r) => r.status === "overdue").length} բաց գրառում`} tone="orange" onClick={() => go("finance", "overdue")} />
    </section>
    <section className="dashboard-grid">
      <div className="card attention-card"><CardHead title="Այսօր և վաղը" meta={`${openReminders.length} ակտիվ հիշեցում`} action="Բոլորը" onAction={() => go("reminders", "open")} /><div className="attention-list">{openReminders.slice(0, 4).map((r) => <button className="attention-row attention-link" key={r.id} onClick={() => go("reminders", "open")}><span className={`attention-icon ${r.priority === "high" ? "warning" : "calendar"}`}>{r.priority === "high" ? "!" : "◌"}</span><span className="attention-copy"><b>{r.title}</b><small>{dateTime(String(r.dueAt))} · {labels[String(r.repeatRule)]}</small></span><span className="text-button">Բացել →</span></button>)}</div></div>
      <div className="card"><CardHead title="Մոտակա դասերը" meta="Օրացույցից" action="Օրացույց" onAction={() => go("calendar")} /><div className="schedule-list">{store.events.slice(0, 4).map((event) => <div className="schedule-row" key={event.id}><div className="date-box"><small>{String(event.startAt).slice(5, 7)}</small><b>{String(event.startAt).slice(8, 10)}</b></div><span className="schedule-line" /><div className="schedule-copy"><b>{event.title}</b><small>{event.location}</small></div><time>{String(event.startAt).slice(11, 16)}</time></div>)}</div></div>
    </section>
    <section className="dashboard-grid lower"><div className="card"><CardHead title="Դասընթացների զբաղվածություն" meta="Իրական խմբերի չափ" action="Կառավարել" onAction={() => go("courses")} /><div className="progress-table">{store.courses.slice(0, 5).map((course) => { const count = store.students.filter((s) => s.courseId === course.id).length; return <button className="progress-row progress-link" key={course.id} onClick={() => openCourse(course.id)}><span className="course-dot" /><span className="course-name"><b>{course.name}</b><small>{teacherName(store.teachers, String(course.teacherId))}</small></span><span className="progress-track"><span style={{ width: `${Math.min(count / Number(course.capacity) * 100, 100)}%` }} /></span><b className="capacity">{count}<small> / {course.capacity}</small></b></button>; })}</div></div>
      <div className="card finance-mini"><CardHead title="Ֆինանսական պատկեր" meta="Փաստացի + պլանավորված" action="Ֆինանսներ" onAction={() => go("finance")} /><div className="finance-ring" style={{ "--split": `${Math.min((income / Math.max(income + expense, 1)) * 100, 100)}%` } as React.CSSProperties}><span><b>{money(income - expense)}</b><small>մաքուր</small></span></div><div className="legend"><span><i className="green-dot" />Մուտք <b>{money(income)}</b></span><span><i className="orange-dot" />Ծախս <b>{money(expense)}</b></span></div></div>
    </section>
  </div>;
}

function Today({ items, courses, filter, setFilter, open, patch, add }: { items: Row[]; courses: Row[]; filter: string; setFilter: (v: string) => void; open: (row: Row) => void; patch: (row: Row, data: Record<string, string | number>) => void; add: () => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const active = items.filter((item) => item.status !== "done");
  const kind = (item: Row) => !item.dueDate ? "unscheduled" : String(item.dueDate) < today ? "overdue" : item.dueDate === today ? "today" : "upcoming";
  const shown = active.filter((item) => filter === "all" || kind(item) === filter).sort((a, b) => String(a.dueDate || "9999").localeCompare(String(b.dueDate || "9999")));
  return <div className="page-body task-center">
    <div className="today-summary"><button onClick={() => setFilter("overdue")}><b>{active.filter((i) => kind(i) === "overdue").length}</b><span>ուշացած</span></button><button onClick={() => setFilter("today")}><b>{active.filter((i) => kind(i) === "today").length}</b><span>այսօր</span></button><button onClick={() => setFilter("upcoming")}><b>{active.filter((i) => kind(i) === "upcoming").length}</b><span>մոտակա</span></button><button onClick={() => setFilter("unscheduled")}><b>{active.filter((i) => kind(i) === "unscheduled").length}</b><span>առանց ժամկետի</span></button></div>
    <div className="toolbar"><ToolbarFilter value={filter} setValue={setFilter} options={["all", "overdue", "today", "upcoming", "unscheduled"]} /><button className="primary-button compact-add" onClick={add}>＋ Նոր անելիք</button></div>
    <div className="task-list">{shown.map((item) => <article className={`task-row ${kind(item)}`} key={item.id}><button className="reminder-check" onClick={() => patch(item, { status: "done" })} aria-label="Նշել կատարված" /><button className="task-row-copy" onClick={() => open(item)}><small>{courseName(courses, String(item.courseId))} · {labels[String(item.phase)]}</small><b>{item.title}</b><span>{item.owner || "Պատասխանատու չկա"} · {item.dueDate || "Ժամկետ չկա"}</span></button><StatusSelect value={String(item.status)} options={["open", "in_progress", "waiting", "review", "done"]} onChange={(value) => patch(item, { status: value })} /><button className="tomorrow-button" onClick={() => patch(item, { dueDate: tomorrow })}>Վաղը</button></article>)}<Empty shown={shown.length} /></div>
  </div>;
}

function Metric({ label, value, note, tone, onClick }: { label: string; value: string; note: string; tone: string; onClick: () => void }) { return <button className={`metric-card clickable ${tone}`} onClick={onClick}><p>{label}</p><div className="metric-main"><b>{value}</b><span>↗</span></div><small>{note}</small></button>; }
function CardHead({ title, meta, action, onAction }: { title: string; meta: string; action?: string; onAction?: () => void }) { return <div className="card-head"><div><h2>{title}</h2><p>{meta}</p></div>{action && <button onClick={onAction}>{action} →</button>}</div>; }

function Courses({ rows, students, teachers, filter, setFilter, openCourse }: { rows: Row[]; students: Row[]; teachers: Row[]; filter: string; setFilter: (v: string) => void; openCourse: (id: string) => void }) {
  const shown = filter === "all" ? rows : rows.filter((r) => r.status === filter);
  return <div className="page-body"><div className="toolbar"><ToolbarFilter value={filter} setValue={setFilter} options={["all", "active", "enrollment", "planning", "completed"]} /><span className="result-count">{shown.length} դասընթաց</span></div><div className="course-card-grid compact">{shown.map((course) => { const count = students.filter((s) => s.courseId === course.id).length; return <button className="compact-course-card" key={course.id} onClick={() => openCourse(course.id)}><div className="compact-course-main"><span className="course-monogram">{String(course.name).slice(0, 1)}</span><div><h2>{course.name}</h2><p>{teacherName(teachers, String(course.teacherId))}</p></div><span className={`status-badge ${course.status}`}>{labels[String(course.status)]}</span></div><div className="compact-course-meta"><span>□ {course.startDate} — {course.endDate}</span><span>⌖ {course.location}</span></div><div className="compact-course-foot"><span><b>{count}</b> / {course.capacity} ուսանող</span><span className="progress-track"><span style={{ width: `${Math.min(count / Number(course.capacity) * 100, 100)}%` }} /></span><b>→</b></div></button>; })}</div><Empty shown={shown.length} /></div>;
}

function CourseDetail({ course, store, back, editCourse, deleteCourse, patchCourse, addRelated, openStudent, openChecklist, patchChecklist }: { course: Row; store: Store; back: () => void; editCourse: () => void; deleteCourse: () => void; patchCourse: (data: Record<string, string | number>) => void; addRelated: (entity: Entity, defaults: Row) => void; openStudent: (row: Row) => void; openChecklist: (row: Row) => void; patchChecklist: (row: Row, data: Record<string, string | number>) => void }) {
  const teacher = store.teachers.find((row) => row.id === course.teacherId);
  const students = store.students.filter((row) => row.courseId === course.id);
  const studentIds = new Set(students.map((row) => row.id));
  const events = store.events.filter((row) => row.courseId === course.id);
  const finance = store.finance.filter((row) => row.counterpartyId === course.id || (row.counterpartyType === "student" && studentIds.has(String(row.counterpartyId))));
  const reminders = store.reminders.filter((row) => row.linkedType === "course" && row.linkedId === course.id);
  const checklist = store.checklistItems.filter((row) => row.courseId === course.id).sort((a, b) => Number(a.phaseOrder) - Number(b.phaseOrder) || Number(a.position) - Number(b.position));
  const received = sum(finance.filter((row) => row.kind === "income" && row.status === "paid"));
  const pending = sum(finance.filter((row) => row.kind === "income" && row.status !== "paid"));
  const nextEvent = events.filter((row) => row.status === "scheduled").sort((a, b) => String(a.startAt).localeCompare(String(b.startAt)))[0];
  return <div className="page-body course-detail-page">
    <button className="back-link" onClick={back}>← Բոլոր դասընթացները</button>
    <section className="course-detail-hero"><div className="course-detail-title"><span className="course-monogram large">{String(course.name).slice(0, 1)}</span><div><span className="eyebrow">ԴԱՍԸՆԹԱՑ</span><h1>{course.name}</h1><p>{teacher?.name ?? "Դասավանդող չի կցվել"} · {course.durationWeeks} շաբաթ</p></div></div><div className="course-detail-actions"><StatusSelect value={String(course.status)} options={["planning", "enrollment", "active", "completed", "paused"]} onChange={(value) => patchCourse({ status: value })} /><button className="secondary-button" onClick={editCourse}>✎ Խմբագրել</button><button className="danger-button" onClick={deleteCourse}>Ջնջել</button></div></section>
    <section className="course-detail-metrics"><article><p>Ուսանողներ</p><b>{students.length} / {course.capacity}</b><small>{Math.round(students.length / Number(course.capacity) * 100)}% զբաղված</small></article><article><p>Ստացված մուտքեր</p><b>{money(received)}</b><small>{pending ? `${money(pending)} սպասվող` : "Չկա սպասվող գումար"}</small></article><article><p>Հաջորդ դաս</p><b>{nextEvent ? String(nextEvent.startAt).slice(5, 10) : "—"}</b><small>{nextEvent ? `${String(nextEvent.startAt).slice(11, 16)} · ${nextEvent.location}` : "Դաս չկա պլանավորված"}</small></article><article><p>Հիշեցումներ</p><b>{reminders.filter((r) => r.status === "open").length}</b><small>ակտիվ գործողություն</small></article></section>
    <section className="course-workspace">
    <div className="detail-layout">
      <div className="detail-main-column">
        <div className="detail-card"><DetailHead title="Ծրագիր և առաջադրանքներ" action="Խմբագրել" onAction={editCourse} /><div className="program-grid"><div><h3>Ծրագիր</h3>{String(course.program || "Ծրագիր դեռ լրացված չէ").split(";").map((item, index) => <p key={index}><span>{index + 1}</span>{item.trim()}</p>)}</div><div><h3>Առաջադրանքներ</h3><p className="assignment-copy">{course.assignments || "Առաջադրանք դեռ չկա"}</p></div></div></div>
        <div className="detail-card"><DetailHead title="Ուսանողներ" meta={`${students.length} / ${course.capacity}`} action="＋ Ավելացնել" onAction={() => addRelated("students", { id: "", courseId: course.id, status: "enrolled" })} /><div className="course-student-list">{students.map((student) => { const paid = sum(finance.filter((f) => f.counterpartyId === student.id && f.status === "paid")); return <button key={student.id} onClick={() => openStudent(student)}><span className="avatar">{initials(String(student.name))}</span><span><b>{student.name}</b><small>{student.email}</small></span><span><b>{money(paid)}</b><small>{labels[String(student.status)]}</small></span><i>→</i></button>; })}<Empty shown={students.length} /></div></div>
        <div className="detail-card"><DetailHead title="Դասեր և օրացույց" meta={`${events.length} դաս`} action="＋ Նոր դաս" onAction={() => addRelated("events", { id: "", courseId: course.id, teacherId: String(course.teacherId), location: String(course.location), status: "scheduled", syncStatus: "local" })} /><div className="course-event-list">{events.map((event, index) => <div key={event.id}><span className="event-index">{String(index + 1).padStart(2, "0")}</span><span><b>{event.title}</b><small>{event.location}</small></span><time>{String(event.startAt).replace("T", " · ")} — {String(event.endAt).slice(11, 16)}</time><span className={`status-badge ${event.status}`}>{labels[String(event.status)]}</span></div>)}<Empty shown={events.length} /></div></div>
      </div>
      <aside className="detail-side-column">
        <div className="detail-card"><DetailHead title="Դասընթացի տվյալներ" /><dl className="course-facts"><div><dt>Սկիզբ — ավարտ</dt><dd>{course.startDate} — {course.endDate}</dd></div><div><dt>Դասի տևողություն</dt><dd>{course.defaultClassMinutes} րոպե</dd></div><div><dt>Հիմնական վայր</dt><dd>{course.location}</dd></div><div><dt>Խմբի մեծություն</dt><dd>{course.capacity} ուսանող</dd></div></dl></div>
        <div className="detail-card"><DetailHead title="Դասավանդող" />{teacher ? <div className="linked-teacher"><div className="avatar teacher-avatar">{initials(String(teacher.name))}</div><h3>{teacher.name}</h3><p>{teacher.specialty}</p><a href={`tel:${teacher.phone}`}>{teacher.phone}</a><a href={`mailto:${teacher.email}`}>{teacher.email}</a><div><span>Հոնորար <b>{money(Number(teacher.fee))}</b></span><span>Վճարված <b>{money(Number(teacher.paidAmount))}</b></span></div><span className={`status-badge ${teacher.paymentStatus}`}>{labels[String(teacher.paymentStatus)]}</span></div> : <div className="no-results">Դասավանդող չի կցվել</div>}</div>
        <div className="detail-card"><DetailHead title="Ֆինանսներ" action="＋ Գրառում" onAction={() => addRelated("finance", { id: "", kind: "income", category: "student_payment", counterpartyType: "course", counterpartyId: course.id, status: "planned" })} /><div className="linked-finance"><div><span>Մուտքեր</span><b>{money(sum(finance.filter((r) => r.kind === "income" && r.status === "paid")))}</b></div><div><span>Ծախսեր</span><b>{money(sum(finance.filter((r) => r.kind === "expense" && r.status === "paid")))}</b></div>{finance.slice(0, 4).map((entry) => <p key={entry.id}><span>{entry.date} · {labels[String(entry.category)]}</span><b>{entry.kind === "expense" ? "−" : "+"}{money(Number(entry.amount))}</b></p>)}</div></div>
        <div className="detail-card"><DetailHead title="Հիշեցումներ" action="＋ Ավելացնել" onAction={() => addRelated("reminders", { id: "", linkedType: "course", linkedId: course.id, status: "open", priority: "normal", repeatRule: "once" })} /><div className="linked-reminders">{reminders.map((reminder) => <p key={reminder.id}><i className={String(reminder.priority)} /><span><b>{reminder.title}</b><small>{dateTime(String(reminder.dueAt))}</small></span></p>)}<Empty shown={reminders.length} /></div></div>
      </aside>
    </div>
      <CourseChecklist items={checklist} add={() => addRelated("checklistItems", { id: "", courseId: course.id, phase: "setup", phaseOrder: 1, position: checklist.length + 1, status: "open", required: 1, owner: "Դավիթ" })} open={openChecklist} toggle={(row) => patchChecklist(row, { status: row.status === "done" ? "open" : "done" })} />
    </section>
  </div>;
}

const checklistPhases = ["setup", "launch", "delivery", "feedback", "closure"];

function CourseChecklist({ items, add, open, toggle }: { items: Row[]; add: () => void; open: (row: Row) => void; toggle: (row: Row) => void }) {
  const done = items.filter((item) => item.status === "done").length;
  const progress = items.length ? Math.round(done / items.length * 100) : 0;
  return <aside className="workflow-column">
    <div className="workflow-head"><div><span className="eyebrow">ԳՈՐԾԸՆԹԱՑ</span><h2>Դասընթացի checklist</h2></div><button onClick={add} aria-label="Ավելացնել checklist կետ">＋</button></div>
    <div className="workflow-progress"><div><b>{done}/{items.length}</b><span>{progress}%</span></div><span className="progress-track"><span style={{ width: `${progress}%` }} /></span><p>{progress === 100 ? "Բոլոր պարտադիր քայլերը կատարված են" : "Հաջորդ քայլերը միշտ տեսանելի են այստեղ"}</p></div>
    <div className="workflow-phases">{checklistPhases.map((phase) => { const phaseItems = items.filter((item) => item.phase === phase); if (!phaseItems.length) return null; const phaseDone = phaseItems.filter((item) => item.status === "done").length; return <section key={phase} className="workflow-phase"><header><span>{Number(phaseItems[0].phaseOrder).toString().padStart(2, "0")}</span><h3>{labels[phase]}</h3><small>{phaseDone}/{phaseItems.length}</small></header><div>{phaseItems.map((item) => <article className={item.status === "done" ? "done" : ""} key={item.id}><button className="workflow-check" onClick={() => toggle(item)} aria-label={item.status === "done" ? "Վերաբացել" : "Նշել կատարված"}>{item.status === "done" ? "✓" : ""}</button><button className="workflow-item-copy" onClick={() => open(item)}><b>{item.title}</b><span>{item.owner || "Պատասխանատու չկա"}{item.dueDate ? ` · ${item.dueDate}` : ""}</span></button>{Number(item.required) === 1 && <i title="Պարտադիր">●</i>}</article>)}</div></section>; })}<Empty shown={items.length} /></div>
    <button className="workflow-add" onClick={add}>＋ Նոր կետ</button>
  </aside>;
}

function DetailHead({ title, meta, action, onAction }: { title: string; meta?: string; action?: string; onAction?: () => void }) { return <div className="detail-card-head"><div><h2>{title}</h2>{meta && <span>{meta}</span>}</div>{action && <button onClick={onAction}>{action}</button>}</div>; }

function Students({ rows, courses, finance, filter, setFilter, profile, edit, remove, status }: { rows: Row[]; courses: Row[]; finance: Row[]; filter: string; setFilter: (v: string) => void; profile: (r: Row) => void; edit: (r: Row) => void; remove: (id: string) => void; status: (r: Row, v: string) => void }) {
  const [search, setSearch] = useState("");
  const shown = rows.filter((r) => (filter === "all" || r.status === filter) && `${r.name} ${r.email} ${r.phone}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="page-body"><div className="toolbar"><label className="search-box">⌕<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Որոնել անունով, մեյլով կամ հեռախոսով" /></label><ToolbarFilter value={filter} setValue={setFilter} options={["all", "active", "enrolled", "inactive"]} /></div><div className="data-card"><div className="table-scroll"><table><thead><tr><th>Ուսանող</th><th>Դասընթաց</th><th>Կապ</th><th>Վճարումներ</th><th>Ստատուս</th><th /></tr></thead><tbody>{shown.map((student) => { const entries = finance.filter((f) => f.counterpartyId === student.id); return <tr key={student.id}><td><button className="student-cell profile-link" onClick={() => profile(student)}><span className="avatar">{initials(String(student.name))}</span><span><b>{student.name}</b><small>{student.instagram}</small></span></button></td><td>{courseName(courses, String(student.courseId))}</td><td><span className="contact-stack"><b>{student.phone}</b><small>{student.email}</small></span></td><td><b>{money(sum(entries.filter((f) => f.status === "paid")))}</b><small className="block-muted">{entries.length} գրառում</small></td><td><StatusSelect value={String(student.status)} options={["enrolled", "active", "completed", "inactive"]} onChange={(v) => status(student, v)} /></td><td><ActionMenu edit={() => edit(student)} remove={() => remove(student.id)} /></td></tr>; })}</tbody></table><Empty shown={shown.length} /></div></div></div>;
}

function Calendar({ rows, courses, edit, remove, status, connect }: { rows: Row[]; courses: Row[]; edit: (r: Row) => void; remove: (id: string) => void; status: (r: Row, v: string) => void; connect: () => void }) {
  const dates = [17, 18, 19, 20, 21, 22, 23];
  return <div className="page-body"><div className="sync-banner"><span className="google-mark">G</span><div><b>Google Calendar sync</b><p>Հետագայում personal email-ների օրացույցները կտեսնեն artmart-ի կարևոր դասերն ու ժամկետները։</p></div><button className="secondary-button" onClick={connect}>Միացնել հաջորդ փուլում</button></div><div className="calendar-toolbar"><button>‹</button><h2>17 — 23 օգոստոս, 2026</h2><button>›</button><span /><button className="today-button">Այսօր</button></div><div className="week-grid">{dates.map((date, index) => <div className={`week-day ${date === 17 ? "today" : ""}`} key={date}><div className="week-date"><small>{["Երկ", "Երք", "Չրք", "Հնգ", "Ուրբ", "Շբթ", "Կիր"][index]}</small><b>{date}</b></div><div className="time-space">{rows.filter((e) => Number(String(e.startAt).slice(8, 10)) === date).map((event) => <article className={`calendar-event ${event.status}`} key={event.id}><small>{String(event.startAt).slice(11, 16)} — {String(event.endAt).slice(11, 16)}</small><b>{event.title}</b><span>{event.location}</span><span>{courseName(courses, String(event.courseId))}</span><div className="event-actions"><StatusSelect value={String(event.status)} options={["scheduled", "completed", "cancelled"]} onChange={(v) => status(event, v)} /><button onClick={() => edit(event)}>✎</button><button onClick={() => remove(event.id)}>×</button></div></article>)}</div></div>)}</div></div>;
}

function Finance({ rows, store, filter, setFilter, edit, remove, status }: { rows: Row[]; store: Store; filter: string; setFilter: (v: string) => void; edit: (r: Row) => void; remove: (id: string) => void; status: (r: Row, v: string) => void }) {
  const shown = filter === "all" ? rows : ["income", "expense"].includes(filter) ? rows.filter((r) => r.kind === filter) : rows.filter((r) => r.status === filter);
  const received = sum(rows.filter((r) => r.kind === "income" && r.status === "paid")); const spent = sum(rows.filter((r) => r.kind === "expense" && r.status === "paid")); const planned = sum(rows.filter((r) => r.status === "planned"));
  function exportCsv() { const csv = ["type,category,amount,date,status,note", ...shown.map((r) => `${r.kind},${r.category},${r.amount},${r.date},${r.status},"${String(r.note).replaceAll('"', '""')}"`)].join("\n"); const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); link.download = "artmart-finance.csv"; link.click(); }
  return <div className="page-body"><section className="payment-summary"><button onClick={() => setFilter("income")}><p>Փաստացի մուտքեր</p><b>{money(received)}</b><small>Վճարված</small></button><button onClick={() => setFilter("expense")}><p>Փաստացի ծախսեր</p><b>{money(spent)}</b><small>Վճարված</small></button><button onClick={() => setFilter("planned")}><p>Պլանավորված</p><b>{money(planned)}</b><small>Սպասվող շարժ</small></button><button onClick={() => setFilter("all")}><p>Մաքուր արդյունք</p><b>{money(received - spent)}</b><small className="positive-note">Մուտք − ծախս</small></button></section><div className="toolbar"><ToolbarFilter value={filter} setValue={setFilter} options={["all", "income", "expense", "paid", "partial", "overdue", "planned"]} /><button className="secondary-button" onClick={exportCsv}>↓ Արտահանել CSV</button></div><div className="data-card"><div className="table-scroll"><table><thead><tr><th>Տեսակ</th><th>Կատեգորիա / Նշում</th><th>Կապված է</th><th>Ամսաթիվ</th><th>Ստատուս</th><th>Գումար</th><th /></tr></thead><tbody>{shown.map((entry) => <tr key={entry.id}><td><span className={`kind-pill ${entry.kind}`}>{labels[String(entry.kind)]}</span></td><td><b>{labels[String(entry.category)]}</b><small className="block-muted">{entry.note}</small></td><td>{counterparty(store, entry)}</td><td>{entry.date}</td><td><StatusSelect value={String(entry.status)} options={["planned", "paid", "partial", "overdue", "cancelled"]} onChange={(v) => status(entry, v)} /></td><td><b>{entry.kind === "expense" ? "−" : "+"}{money(Number(entry.amount))}</b></td><td><ActionMenu edit={() => edit(entry)} remove={() => remove(entry.id)} /></td></tr>)}</tbody></table><Empty shown={shown.length} /></div></div></div>;
}

function Teachers({ rows, courses, edit, remove, patch }: { rows: Row[]; courses: Row[]; edit: (r: Row) => void; remove: (id: string) => void; patch: (r: Row, data: Record<string, string | number>) => void }) {
  return <div className="page-body"><div className="teacher-grid">{rows.map((teacher) => { const active = courses.filter((c) => c.teacherId === teacher.id && c.status === "active"); const due = Number(teacher.fee) - Number(teacher.paidAmount); return <article className="teacher-card" key={teacher.id}><div className="teacher-head"><div className="avatar teacher-avatar">{initials(String(teacher.name))}</div><div><h2>{teacher.name}</h2><p>{teacher.specialty}</p></div><StatusSelect value={String(teacher.status)} options={["active", "inactive"]} onChange={(v) => patch(teacher, { status: v })} /></div><div className="teacher-details"><span><small>ԱԿՏԻՎ ԴԱՍ</small><b>{active.length}</b></span><span><small>ՀՈՆՈՐԱՐ</small><b>{money(Number(teacher.fee))}</b></span><span><small>ՄՆԱՑՈՐԴ</small><b>{money(due)}</b></span></div><div className="legal-preview"><p>{teacher.legalName || "Իրավաբանական անուն չկա"}</p><span>ՀՎՀՀ՝ {teacher.taxId || "—"}</span><span>Հ/Հ՝ {teacher.bankAccount || "—"}</span></div><div className="teacher-payment"><StatusSelect value={String(teacher.paymentStatus)} options={["unpaid", "partial", "paid"]} onChange={(v) => patch(teacher, { paymentStatus: v })} /><b>{money(Number(teacher.paidAmount))} վճարված</b></div><div className="row-actions"><button onClick={() => edit(teacher)}>Բացել / խմբագրել</button><button className="danger" onClick={() => remove(teacher.id)}>Ջնջել</button></div></article>; })}</div></div>;
}

function Reminders({ rows, filter, setFilter, edit, remove, status }: { rows: Row[]; filter: string; setFilter: (v: string) => void; edit: (r: Row) => void; remove: (id: string) => void; status: (r: Row, v: string) => void }) {
  const shown = filter === "all" ? rows : rows.filter((r) => r.status === filter || r.priority === filter || r.repeatRule === filter);
  return <div className="page-body reminder-page"><div className="toolbar"><ToolbarFilter value={filter} setValue={setFilter} options={["all", "open", "done", "high", "weekly", "monthly"]} /><div className="rules-note"><span>⚡</span><b>Ակտիվ հիշեցումներ</b><small>Օրը սկսվում է «Այսօր և վաղը» ամփոփումով</small></div></div><div className="reminder-list">{shown.map((reminder) => <article className={`reminder-row ${reminder.status}`} key={reminder.id}><button className="reminder-check" onClick={() => status(reminder, reminder.status === "done" ? "open" : "done")}>{reminder.status === "done" ? "✓" : ""}</button><span className={`priority-mark ${reminder.priority}`} /><div><h3>{reminder.title}</h3><p>{dateTime(String(reminder.dueAt))} · {labels[String(reminder.repeatRule)]}</p></div><span className="link-pill">{reminder.linkedType || "Ընդհանուր"}</span><ActionMenu edit={() => edit(reminder)} remove={() => remove(reminder.id)} /></article>)}</div><div className="automation-card"><div><span>↻</span><h3>Օրինաչափությունների շարժիչ</h3><p>Հետագայում ավտոմատ կստեղծի հիշեցումներ՝ չվճարված գումարներից, նոր դասընթացի մեկնարկից, ցածր գրանցումներից և մարքեթինգային ժամկետներից։</p></div><ul><li>Վաղը վճարել դասավանդողին</li><li>Դասընթացից 7 օր առաջ միացնել գովազդը</li><li>3 օր ուշացած վճարման կրկնակի հիշեցում</li></ul></div></div>;
}

function Users({ rows, add, edit, remove }: { rows: Row[]; add: () => void; edit: (row: Row) => void; remove: (id: string) => void }) {
  return <div className="page-body"><div className="users-intro"><div><h2>{rows.length}/3 account</h2><p>Բոլոր account-ներն այժմ ունեն նույն «Անդամ» դերը։ Ավելի մանր permission-ները կավելացնենք հաջորդ iteration-ում։</p></div>{rows.length < 3 && <button className="primary-button" onClick={add}>＋ Ավելացնել account</button>}</div><div className="user-list">{rows.map((user) => <article key={user.id}><span className="avatar">{initials(String(user.name || user.email))}</span><div><b>{user.name || "Առանց անունի"}</b><small>{user.email}</small></div><span className="status-badge active">{labels[String(user.role)]}</span><button onClick={() => edit(user)}>Խմբագրել</button><button className="danger-text" onClick={() => remove(user.id)}>×</button></article>)}</div></div>;
}

function AccessScreen({ mode }: { mode: "signin" | "forbidden" | "load" }) {
  const title = mode === "signin" ? "Մուտք գործեք Artmart OS" : mode === "forbidden" ? "Այս account-ը հասանելիություն չունի" : "Տվյալները չբեռնվեցին";
  const copy = mode === "signin" ? "Շարունակելու համար մուտք գործեք ձեր ChatGPT account-ով։" : mode === "forbidden" ? "Խնդրեք Դավիթին ավելացնել ձեր email-ը Օգտվողներ բաժնում։" : "Ստուգեք կապը և փորձեք նորից։";
  return <main className="access-screen"><div className="brand"><span className="brand-mark">a</span><span>artmart<span className="brand-os">OS</span></span></div><h1>{title}</h1><p>{copy}</p>{mode === "signin" ? <a className="primary-button" href="/signin-with-chatgpt?return_to=/">Մուտք գործել</a> : <button className="primary-button" onClick={() => location.reload()}>Կրկին փորձել</button>}</main>;
}

function StudentDrawer({ student, store, close, edit }: { student: Row; store: Store; close: () => void; edit: () => void }) {
  const course = courseName(store.courses, String(student.courseId)); const entries = store.finance.filter((f) => f.counterpartyId === student.id); const whatsapp = String(student.phone).replace(/\D/g, "");
  return <div className="drawer-backdrop" onMouseDown={(e) => { if (e.currentTarget === e.target) close(); }}><aside className="drawer"><div className="drawer-head"><div className="avatar teacher-avatar">{initials(String(student.name))}</div><div><h2>{student.name}</h2><p>{course}</p></div><button onClick={close}>×</button></div><div className="drawer-actions"><a href={`mailto:${student.email}`}>Email</a><a href={`https://wa.me/${whatsapp}`} target="_blank">WhatsApp</a><a href={`viber://chat?number=${whatsapp}`}>Viber</a><button onClick={edit}>Խմբագրել</button></div><section className="profile-section"><h3>Անձնական տվյալներ</h3><dl><div><dt>Հեռախոս</dt><dd>{student.phone}</dd></div><div><dt>Email</dt><dd>{student.email}</dd></div><div><dt>Instagram</dt><dd>{student.instagram || "—"}</dd></div><div><dt>Անձնագիր</dt><dd>{student.passport || "—"}</dd></div></dl></section><section className="profile-section"><h3>Պատմություն</h3><div className="timeline"><div><i /><b>Նշում</b><p>{student.historyNote || "Նշում չկա"}</p></div><div><i /><b>Գրանցում</b><p>{course} դասընթացին</p></div>{entries.map((entry) => <div key={entry.id}><i /><b>{labels[String(entry.status)]} · {money(Number(entry.amount))}</b><p>{entry.date} · {entry.note}</p></div>)}</div></section><section className="profile-section"><h3>Հաղորդակցություն և ֆայլեր</h3><div className="future-list"><span>Նամակներ և newsletter պատմություն <i>Հաջորդ փուլ</i></span><span>Չեկեր և կցված փաստաթղթեր <i>Հաջորդ փուլ</i></span><span>Poll-եր և հետադարձ կապ <i>Հաջորդ փուլ</i></span></div></section></aside></div>;
}

function ChecklistDrawer({ item, course, close, toggle, edit, remove }: { item: Row; course?: Row; close: () => void; toggle: () => void; edit: () => void; remove: () => void }) {
  return <div className="drawer-backdrop" onMouseDown={(event) => { if (event.currentTarget === event.target) close(); }}><aside className="drawer checklist-drawer"><div className="drawer-head"><div className={`task-state ${item.status}`}>{item.status === "done" ? "✓" : "○"}</div><div><p>{course?.name ?? "Դասընթաց"}</p><h2>{item.title}</h2></div><button onClick={close}>×</button></div><div className="drawer-actions"><button className="task-primary" onClick={toggle}>{item.status === "done" ? "Վերաբացել" : "Նշել կատարված"}</button><button onClick={edit}>Խմբագրել</button><button className="danger-text" onClick={remove}>Ջնջել</button></div><section className="profile-section"><h3>Անելիքի տվյալներ</h3><dl><div><dt>Փուլ</dt><dd>{labels[String(item.phase)]}</dd></div><div><dt>Վիճակ</dt><dd>{labels[String(item.status)]}</dd></div><div><dt>Պատասխանատու</dt><dd>{item.owner || "—"}</dd></div><div><dt>Վերջնաժամկետ</dt><dd>{item.dueDate || "Սահմանված չէ"}</dd></div></dl></section><section className="profile-section"><h3>Ինչ պետք է արվի</h3><p className="task-description">{item.description || "Նկարագրություն չկա"}</p></section><TaskFiles taskId={item.id} /><TaskActivity taskId={item.id} /></aside></div>;
}

function TaskFiles({ taskId }: { taskId: string }) {
  const [files, setFiles] = useState<Row[]>([]); const [busy, setBusy] = useState(false);
  const load = () => fetch(`/api/files?taskId=${taskId}`).then((r) => r.ok ? r.json() : Promise.reject()).then((data) => setFiles(data.rows)).catch(() => undefined);
  useEffect(load, [taskId]);
  async function upload(event: React.ChangeEvent<HTMLInputElement>) { const file = event.target.files?.[0]; if (!file) return; setBusy(true); const body = new FormData(); body.append("taskId", taskId); body.append("file", file); const response = await fetch("/api/files", { method: "POST", body }); setBusy(false); if (response.ok) load(); else alert("Ֆայլը չվերբեռնվեց"); }
  return <section className="profile-section"><h3>Ֆայլեր</h3><label className="upload-button">{busy ? "Վերբեռնվում է…" : "＋ Կցել ֆայլ (մինչև 10 MB)"}<input type="file" onChange={upload} disabled={busy} /></label><div className="file-list">{files.map((file) => <a key={file.id} href={`/api/files?key=${encodeURIComponent(String(file.object_key))}`}>{file.filename}<small>{Math.ceil(Number(file.size) / 1024)} KB</small></a>)}</div></section>;
}

function TaskActivity({ taskId }: { taskId: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => { fetch(`/api/activity?taskId=${taskId}`).then((r) => r.json()).then((data) => setRows(data.rows ?? [])).catch(() => undefined); }, [taskId]);
  return <section className="profile-section"><h3>Փոփոխությունների պատմություն</h3><div className="timeline">{rows.map((row) => <div key={row.id}><i /><b>{row.actor_email}</b><p>{row.action} · {String(row.created_at).replace("T", " ")}</p></div>)}{!rows.length && <p className="task-description">Պատմություն դեռ չկա</p>}</div></section>;
}

function RecordDialog({ entity, row, defaults, store, close, submit }: { entity: Entity; row?: Row; defaults?: Row; store: Store; close: () => void; submit: (data: Record<string, string | number>) => void }) {
  function onSubmit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>; const numeric = ["fee", "paidAmount", "durationWeeks", "capacity", "defaultClassMinutes", "amount", "phaseOrder", "position", "required"]; numeric.forEach((key) => { if (key in data) (data as Record<string, string | number>)[key] = Number(data[key]); }); submit(data); }
  const title: Record<Entity, string> = { courses: "դասընթաց", students: "ուսանող", events: "օրացույցի գրառում", finance: "ֆինանսական գրառում", teachers: "դասավանդող", reminders: "հիշեցում", checklistItems: "անելիք", users: "օգտվող" };
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.currentTarget === e.target) close(); }}><div className="modal"><div className="modal-head"><div><p>{row ? "ԽՄԲԱԳՐՈՒՄ" : "ՆՈՐ ԳՐԱՌՈՒՄ"}</p><h2>{row ? "Խմբագրել" : "Ստեղծել"} {title[entity]}</h2></div><button onClick={close}>×</button></div><form onSubmit={onSubmit}><EntityFields entity={entity} row={row ?? defaults} store={store} /><div className="modal-actions"><button type="button" className="secondary-button" onClick={close}>Չեղարկել</button><button className="primary-button" type="submit">Պահպանել</button></div></form></div></div>;
}

function EntityFields({ entity, row = {}, store }: { entity: Entity; row?: Row; store: Store }) {
  if (entity === "users") return <><Field name="name" label="Անուն" value={row.name} required /><Field name="email" label="Email" value={row.email} type="email" required /><input type="hidden" name="role" value="member" /><SelectField name="status" label="Վիճակ" value={row.status ?? "active"} options={["active", "inactive"]} /></>;
  if (entity === "checklistItems") return <><SelectLink name="courseId" label="Դասընթաց" value={row.courseId} rows={store.courses} /><div className="form-grid"><SelectField name="phase" label="Փուլ" value={row.phase ?? "setup"} options={checklistPhases} /><SelectField name="required" label="Տեսակ" value={row.required ?? 1} options={["1", "0"]} /></div><Field name="title" label="Անելիքի անվանում" value={row.title} required /><TextField name="description" label="Ինչ պետք է արվի" value={row.description} /><div className="form-grid"><Field name="owner" label="Պատասխանատու" value={row.owner} placeholder="Դիանա, Դավիթ, վարպետ…" /><Field name="dueDate" label="Վերջնաժամկետ" type="date" value={row.dueDate} /></div><div className="form-grid"><SelectField name="status" label="Վիճակ" value={row.status ?? "open"} options={["open", "in_progress", "waiting", "review", "done"]} /><Field name="position" label="Հերթականություն" type="number" value={row.position ?? 1} /></div><input type="hidden" name="phaseOrder" value={checklistPhases.indexOf(String(row.phase ?? "setup")) + 1} /><Field name="automation" label="Ֆայլի կամ նյութի հղում" type="url" value={row.automation} placeholder="Google Drive, Figma, Instagram…" /></>;
  if (entity === "teachers") return <><Field name="name" label="Անուն, ազգանուն" value={row.name} required /><div className="form-grid"><Field name="specialty" label="Մասնագիտացում" value={row.specialty} /><Field name="phone" label="Հեռախոս" value={row.phone} /></div><Field name="email" label="Email" type="email" value={row.email} /><hr /><Field name="legalName" label="Ա/Ձ կամ իրավաբանական անուն" value={row.legalName} /><div className="form-grid"><Field name="taxId" label="ՀՎՀՀ" value={row.taxId} /><Field name="bankAccount" label="Հաշվեհամար" value={row.bankAccount} /></div><div className="form-grid"><Field name="fee" label="Հոնորար, ֏" type="number" value={row.fee ?? 0} /><Field name="paidAmount" label="Վճարված, ֏" type="number" value={row.paidAmount ?? 0} /></div><div className="form-grid"><SelectField name="paymentStatus" label="Վճարման ստատուս" value={row.paymentStatus ?? "unpaid"} options={["unpaid", "partial", "paid"]} /><SelectField name="status" label="Ստատուս" value={row.status ?? "active"} options={["active", "inactive"]} /></div></>;
  if (entity === "courses") return <><Field name="name" label="Դասընթացի անուն" value={row.name} required /><SelectLink name="teacherId" label="Դասավանդող" value={row.teacherId} rows={store.teachers} /><div className="form-grid thirds"><Field name="durationWeeks" label="Տևողություն, շաբաթ" type="number" value={row.durationWeeks ?? 6} /><Field name="capacity" label="Խմբի մեծություն" type="number" value={row.capacity ?? 10} /><Field name="defaultClassMinutes" label="Դաս, րոպե" type="number" value={row.defaultClassMinutes ?? 120} /></div><div className="form-grid"><Field name="startDate" label="Սկիզբ" type="date" value={row.startDate} /><Field name="endDate" label="Ավարտ" type="date" value={row.endDate} /></div><Field name="location" label="Դիֆոլթ վայր" value={row.location ?? "artmart studio"} /><SelectField name="status" label="Ստատուս" value={row.status ?? "planning"} options={["planning", "enrollment", "active", "completed", "paused"]} /><TextField name="program" label="Ծրագիր՝ դասերով և թեմաներով" value={row.program} /><TextField name="assignments" label="Առաջադրանքներ" value={row.assignments} /></>;
  if (entity === "students") return <><Field name="name" label="Անուն, ազգանուն" value={row.name} required /><div className="form-grid"><Field name="phone" label="Հեռախոս" value={row.phone} required /><Field name="email" label="Email" type="email" value={row.email} /></div><div className="form-grid"><Field name="passport" label="Անձնագիր" value={row.passport} /><Field name="instagram" label="Instagram" value={row.instagram} placeholder="@username" /></div><SelectLink name="courseId" label="Դասընթաց" value={row.courseId} rows={store.courses} /><SelectField name="status" label="Ստատուս" value={row.status ?? "enrolled"} options={["enrolled", "active", "completed", "inactive"]} /><TextField name="historyNote" label="Պատմություն / նշում" value={row.historyNote} /></>;
  if (entity === "events") return <><Field name="title" label="Անվանում" value={row.title} required /><div className="form-grid"><Field name="startAt" label="Սկիզբ" type="datetime-local" value={row.startAt ?? "2026-08-18T12:00"} /><Field name="endAt" label="Ավարտ" type="datetime-local" value={row.endAt ?? "2026-08-18T14:00"} /></div><SelectLink name="courseId" label="Կապված դասընթաց" value={row.courseId} rows={store.courses} optional /><SelectLink name="teacherId" label="Դասավանդող" value={row.teacherId} rows={store.teachers} optional /><Field name="location" label="Անցկացման վայր" value={row.location ?? "artmart studio"} /><SelectField name="status" label="Ստատուս" value={row.status ?? "scheduled"} options={["scheduled", "completed", "cancelled"]} /><input type="hidden" name="syncStatus" value={row.syncStatus ?? "local"} /></>;
  if (entity === "finance") return <><div className="form-grid"><SelectField name="kind" label="Տեսակ" value={row.kind ?? "income"} options={["income", "expense"]} /><Field name="amount" label="Գումար, ֏" type="number" value={row.amount ?? 0} required /></div><div className="form-grid"><SelectField name="category" label="Կատեգորիա" value={row.category ?? "student_payment"} options={["student_payment", "teacher_fee", "advertising", "rent", "materials", "other"]} /><Field name="date" label="Ամսաթիվ" type="date" value={row.date ?? "2026-08-17"} /></div><div className="form-grid"><SelectField name="counterpartyType" label="Կապվող օբյեկտ" value={row.counterpartyType ?? "student"} options={["student", "teacher", "course"]} /><Field name="counterpartyId" label="Օբյեկտի ID" value={row.counterpartyId} placeholder="օր.՝ s1" /></div><SelectField name="status" label="Ստատուս" value={row.status ?? "planned"} options={["planned", "paid", "partial", "overdue", "cancelled"]} /><TextField name="note" label="Նշում" value={row.note} /></>;
  return <><Field name="title" label="Ինչ պետք է հիշեցնել" value={row.title} required /><Field name="dueAt" label="Երբ" type="datetime-local" value={row.dueAt ?? "2026-08-18T12:00"} /><div className="form-grid"><SelectField name="repeatRule" label="Կրկնություն" value={row.repeatRule ?? "once"} options={["once", "daily", "weekly", "monthly"]} /><SelectField name="priority" label="Առաջնահերթություն" value={row.priority ?? "normal"} options={["normal", "high"]} /></div><div className="form-grid"><SelectField name="linkedType" label="Կապվող տեսակ" value={row.linkedType ?? "course"} options={["course", "teacher", "student", "finance", "marketing"]} /><Field name="linkedId" label="Օբյեկտի ID" value={row.linkedId} /></div><SelectField name="status" label="Ստատուս" value={row.status ?? "open"} options={["open", "done"]} /></>;
}

function Field({ name, label, value = "", type = "text", required, placeholder }: { name: string; label: string; value?: string | number; type?: string; required?: boolean; placeholder?: string }) { return <label>{label}<input name={name} type={type} defaultValue={value} required={required} placeholder={placeholder} /></label>; }
function TextField({ name, label, value = "" }: { name: string; label: string; value?: string | number }) { return <label>{label}<textarea name={name} defaultValue={value} rows={3} /></label>; }
function SelectField({ name, label, value, options }: { name: string; label: string; value: string | number; options: string[] }) { return <label>{label}<select name={name} defaultValue={String(value)}>{options.map((option) => <option key={option} value={option}>{option === "1" ? "Պարտադիր" : option === "0" ? "Ոչ պարտադիր" : labels[option] ?? option}</option>)}</select></label>; }
function SelectLink({ name, label, value, rows, optional }: { name: string; label: string; value?: string | number; rows: Row[]; optional?: boolean }) { return <label>{label}<select name={name} defaultValue={String(value ?? "")}>{optional && <option value="">Չկապել</option>}{rows.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>; }
function StatusSelect({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) { return <select className={`status-select ${value}`} value={value} onChange={(e) => onChange(e.target.value)}>{options.map((option) => <option key={option} value={option}>{labels[option] ?? option}</option>)}</select>; }
function ToolbarFilter({ value, setValue, options }: { value: string; setValue: (v: string) => void; options: string[] }) { return <div className="segmented">{options.map((option) => <button key={option} className={value === option ? "selected" : ""} onClick={() => setValue(option)}>{option === "all" ? "Բոլորը" : labels[option] ?? option}</button>)}</div>; }
function ActionMenu({ edit, remove }: { edit: () => void; remove: () => void }) { return <div className="tiny-actions"><button onClick={edit}>✎</button><button onClick={remove}>×</button></div>; }
function Empty({ shown }: { shown: number }) { return shown ? null : <div className="no-results">Այս ֆիլտրով տվյալ չկա</div>; }
function sum(rows: Row[]) { return rows.reduce((total, row) => total + Number(row.amount ?? 0), 0); }
function money(value: number) { return `${Math.round(value).toLocaleString("en-US")} ֏`; }
function initials(name: string) { return name.split(" ").slice(0, 2).map((part) => part[0]).join(""); }
function teacherName(rows: Row[], id: string) { return String(rows.find((row) => row.id === id)?.name ?? "Դասավանդող չի կցվել"); }
function courseName(rows: Row[], id: string) { return String(rows.find((row) => row.id === id)?.name ?? "Չի կցվել"); }
function counterparty(store: Store, row: Row) { const type = String(row.counterpartyType); const rows = type === "student" ? store.students : type === "teacher" ? store.teachers : store.courses; return String(rows.find((item) => item.id === row.counterpartyId)?.name ?? row.counterpartyId ?? "—"); }
function dateTime(value: string) { return value.replace("T", " · "); }
