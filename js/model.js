/* Saved state, dates and the calculations every screen shares. */
const SAVE_KEY = 'uniklpro-v2';

const freshState = () => ({
  signedIn: false,
  signedWith: '',
  consent: new Date(2026, 9, 19, 9, 0).getTime(),
  lock: false,
  chat: [],
  read: ['fine', 'tk-SD-1002-2'],
  cleared: [],
  reminders: { fees: true, attendance: true, registration: true, residential: true },
  watch: {},
  scans: [],
  semesterReg: null,
  subjects: [],
  leaves: [
    {
      ref: 'LV-1001',
      code: 'ISB38104',
      date: '2026-11-05',
      reason: 'Medical',
      note: 'Clinic visit',
      file: 'mc-sample.jpg',
      at: new Date(2026, 10, 6).getTime(),
      done: 'Approved'
    }
  ],
  residential: null,
  nextTicket: 1003,
  tickets: [
    {
      ref: 'SD-1002',
      type: 'Enquiry',
      service: 'Financial',
      title: 'Instalment plan for the October 2026 fees',
      details: [['Description', 'I would like to know how to pay the balance in two parts.']],
      at: new Date(2026, 11, 22, 10, 20).getTime(),
      stage: 2
    },
    {
      ref: 'SD-1001',
      type: 'Service Request',
      service: 'ICT Services',
      title: 'Wi-Fi access in Lab 1-1903',
      details: [
        ['Request', 'Wi-Fi or network'],
        ['Location', 'Lab 1-1903']
      ],
      at: new Date(2026, 10, 10, 14, 5).getTime(),
      stage: 3
    }
  ]
});
let state = freshState();
function loadState() {
  try {
    /* Chats and tickets saved before the sample student was renamed still hold the old name */
    const text = (localStorage.getItem(SAVE_KEY) || 'null').replace(/Hi Alya\b/g, 'Hi Nina').replace(/Alya Sample/g, 'Nina Sample');
    state = { ...freshState(), ...JSON.parse(text) };
  } catch {
    /* storage may be blocked */
  }
}
function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/* Text helpers */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const rm = n => 'RM ' + n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : word.endsWith('s') ? 'es' : 's'}`;

/* Answer text: keeps line breaks and turns web addresses into links */
const answer = s =>
  esc(s)
    .replace(/https?:\/\/[\w./-]*\w/g, u => `<a class="url" href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`)
    .replace(/\n/g, '<br>');

/* Dates. All use the phone's local date. */
const today = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromKey = k => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const daysTo = d => Math.round((d - today()) / 864e5);
const longDate = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const inDays = d => {
  const n = daysTo(d);
  return n > 1 ? `in ${n} days` : n === 1 ? 'tomorrow' : n === 0 ? 'today' : `${plural(-n, 'day')} ago`;
};
const clock = t => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function weekOf(d = today()) {
  return Math.floor(Math.round((d - DATA.semester.start) / 864e5) / 7) + 1;
}
function periodName() {
  const w = weekOf(),
    t = today();
  if (w < 1) return 'Not started';
  if (t >= DATA.finals[0]) return t <= DATA.finals[1] ? 'Finals' : 'Ended';
  return t >= DATA.revision[0] ? 'Revision' : String(Math.min(w, DATA.semester.weeks));
}

/* Registration and accommodation windows. "preview" shows the open period during a demo. */
let preview = '';
function windowStatus(key) {
  const w = DATA.windows[key],
    t = today();
  if (preview === key) return 'open';
  return t < w.open ? 'before' : t > w.close ? 'after' : 'open';
}

/* Until registration opens, saved choices stay hidden, so the app always starts with it closed. */
const registrationStarted = () => windowStatus('registration') !== 'before';

/* Online classes appear in the timetable as "A Online(03) - SE", where 03 is the end of the subject code. */
const onlineName = code => `A Online(${code.slice(-2)}) - SE`;
for (const s of Object.values(DATA.timetable).flat()) if (s.room === 'Online') s.room = onlineName(s.code);
for (const c of DATA.offered) for (const s of c.lectures) if (s.room === 'Online') s.room = onlineName(c.code);

/* Course registration. Each saved subject is { code, lec, lab, status }:
   "add" waits for approval, "ok" is registered, "drop" is registered but waiting to be dropped. */
const offer = code => DATA.offered.find(c => c.code === code);
const isRegistered = r => r.status !== 'add';
const isPending = r => r.status !== 'ok';
const creditTotal = list => list.reduce((s, r) => s + offer(r.code).credit, 0);
const groupSlots = r => {
  const c = offer(r.code);
  return { lec: c.lectures.find(l => l.group === r.lec), lab: c.labs.find(l => l.room === r.lab) };
};
const sameTime = (a, b) => a.day === b.day && a.from < b.to && b.from < a.to;
/* The subject already chosen that meets at the same time as this class, if any */
const clashWith = slot => state.subjects.find(r => Object.values(groupSlots(r)).some(s => s && sameTime(s, slot)));
function addProblem({ code, lec, lab }) {
  const c = offer(code),
    total = creditTotal(state.subjects) + c.credit;
  if (state.subjects.some(r => r.code === code)) return 'You already have this subject.';
  if (total > DATA.maxCredits) return `${c.name} would bring you to ${total} credit hours. The most you can take is ${DATA.maxCredits}.`;
  const s = groupSlots({ code, lec, lab });
  if (!s.lec) return c.labs.length && !s.lab ? 'Choose a lecture group and a lab group.' : 'Choose a lecture group.';
  if (c.labs.length && !s.lab) return 'Choose a lab group.';
  if (s.lab && sameTime(s.lec, s.lab)) return 'This lecture and lab are at the same time.';
  const hit = clashWith(s.lec) || (s.lab && clashWith(s.lab));
  return hit ? `This clashes with ${offer(hit.code).name}.` : '';
}
/* Approved subjects, as timetable slots for the coming semester */
const nextSlots = () =>
  state.subjects
    .filter(isRegistered)
    .flatMap(r => {
      const { lec, lab } = groupSlots(r);
      return [{ ...lec, code: r.code, type: 'Lecture ' + lec.group }, ...(lab ? [{ ...lab, code: r.code, type: 'Lab' }] : [])];
    })
    .sort((a, b) => a.day - b.day || (a.from < b.from ? -1 : 1));
const timetables = () =>
  registrationStarted() && state.subjects.some(isRegistered)
    ? { [DATA.windows.registration.name]: nextSlots(), ...DATA.timetable }
    : DATA.timetable;

/* Attendance */
const course = code => DATA.courses.find(c => c.code === code);
function sessions(code) {
  const c = course(code),
    list = [];
  for (let w = 1; w <= DATA.semester.weeks; w++) {
    for (const slot of DATA.timetable[DATA.semester.name]) {
      if (slot.code !== code) continue;
      const date = addDays(DATA.semester.start, (w - 1) * 7 + slot.day - 1),
        key = dayKey(date);
      if (DATA.holidays[key]) continue;
      const missed = c.missed.some(m => m[0] === w && m[1] === slot.day);
      list.push({
        week: w,
        date,
        key,
        slot,
        status: date > DATA.recordsUntil ? (date <= today() ? 'Not updated' : 'Upcoming') : missed ? 'Absent' : 'Present'
      });
    }
  }
  for (const s of state.scans.filter(s => s.code === code)) {
    const hit = list.find(x => x.key === s.key && x.status !== 'Present');
    if (hit) hit.status = 'Present';
    else if (!list.some(x => x.key === s.key))
      list.push({
        week: weekOf(fromKey(s.key)),
        date: fromKey(s.key),
        key: s.key,
        slot: { type: 'Extra class', from: '', room: '' },
        status: 'Present'
      });
  }
  return list.sort((a, b) => a.date - b.date);
}
const percent = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
/* Bands: 100% is full, 80% and above is good, 50% and above is at risk, below 50% is barred. */
function attendance(code) {
  const list = sessions(code);
  const present = list.filter(s => s.status === 'Present').length,
    absent = list.filter(s => s.status === 'Absent').length;
  const held = present + absent,
    total = list.length,
    pct = percent(present, held);
  const level = !held ? 'none' : pct >= 100 ? 'full' : pct >= DATA.minAttendance ? 'good' : pct >= DATA.barredBelow ? 'risk' : 'barred';
  return { present, absent, held, total, remaining: total - held, pct, level };
}
const attendanceLow = a => a.level === 'risk' || a.level === 'barred';
const attendanceAdvice = a =>
  a.level === 'barred'
    ? 'You are barred from the final exam. Contact your lecturer.'
    : a.level === 'risk'
      ? 'You are at risk of being barred from the final exam. Consult your lecturer.'
      : '';

/* Results */
const gpa = rows => {
  const cr = rows.reduce((s, r) => s + r[2], 0);
  return cr ? rows.reduce((s, r) => s + r[2] * DATA.grades[r[3]], 0) / cr : 0;
};
const two = n => (Math.round(n * 100 + 1e-7) / 100).toFixed(2);
const standing = n => (n >= 2 ? 'GS' : 'PS');
const credits = rows => rows.reduce((s, r) => s + r[2], 0);
const pastRows = () => DATA.past.flatMap(s => s.courses);
const cgpaAt = i => gpa(DATA.past.slice(i).flatMap(s => s.courses));
const cgpaNow = () => cgpaAt(0);
const currentCredits = () => DATA.courses.reduce((s, c) => s + c.credit, 0);
const earned = () => credits(pastRows()) + credits(DATA.transfer);
const neededGpa = target => (target * (credits(pastRows()) + currentCredits()) - cgpaNow() * credits(pastRows())) / currentCredits();

/* Money */
const paidSum = list => list.reduce((s, p) => s + p[1], 0);
const invoiceDue = i => i.amount - paidSum(i.paid);
const openInvoice = () => DATA.invoices.find(i => invoiceDue(i) > 0);
const feesDue = () => DATA.invoices.reduce((s, i) => s + invoiceDue(i), 0);
const finesDue = () => DATA.penalties.reduce((s, p) => s + p.amount - p.paid, 0);
const swfDue = () => DATA.swf.amount - paidSum(DATA.swf.paid);
const outstanding = () => feesDue() + finesDue() + swfDue();

/* Tickets. New ones move forward on a short timer so the tracking can be seen in a demo. */
const STAGES = ['Submitted', 'Assigned', 'In progress', 'Resolved'];
function ticketStage(t) {
  if (t.stage !== undefined) return t.stage;
  const age = (Date.now() - t.at) / 1000;
  return age > 90 ? 2 : age > 30 ? 1 : 0;
}
function addTicket(type, service, title, details, image) {
  const t = { ref: 'SD-' + state.nextTicket++, type, service, title, details, image, at: Date.now() };
  state.tickets.unshift(t);
  if (!save() && t.image) {
    delete t.image;
    save();
  }
  return t;
}
const leaveStatus = l => l.done || 'Waiting for lecturer';
const openSessions = code =>
  sessions(code).filter(s => ['Absent', 'Not updated'].includes(s.status) && !state.leaves.some(l => l.code === code && l.date === s.key));

/* Notifications are worked out from the records, so they are always up to date. */
function alerts() {
  const out = [],
    on = state.consent ? state.reminders : {},
    { registration: reg, residential: res } = DATA.windows;
  const inv = openInvoice();
  if (on.fees && inv) {
    const level = daysTo(inv.due) < 14 ? 'high' : 'info';
    out.push({
      id: `fee-${inv.no}-${level}`,
      level,
      icon: 't-coins',
      title: `${rm(invoiceDue(inv))} due ${inDays(inv.due)}`,
      text: `Your ${inv.sem} tuition fee balance is due on ${longDate(inv.due)}.`,
      go: 'financial',
      label: 'Open Financial'
    });
  }
  if (on.fees && finesDue())
    out.push({
      id: 'fine',
      level: 'info',
      icon: 't-coins',
      title: `${rm(finesDue())} unpaid fine`,
      text: 'You have an unpaid library fine.',
      go: 'financial-penalty',
      label: 'Open Penalty Charges'
    });
  if (on.attendance)
    for (const c of DATA.courses) {
      const a = attendance(c.code);
      if (attendanceLow(a))
        out.push({
          id: `att-${c.code}-${a.absent}-${a.level}`,
          level: 'high',
          icon: 't-qr',
          title: `${c.name} is at ${a.pct}%`,
          text: attendanceAdvice(a),
          go: 'course-' + c.code,
          label: 'Open Attendance'
        });
    }
  const win = (key, w, what, go, icon, label) => {
    const s = windowStatus(key);
    if (s === 'after') return;
    out.push({
      id: `${key}-${s}`,
      level: s === 'open' ? 'warn' : 'info',
      icon,
      title: s === 'open' ? `${what} is open` : `${what} opens ${inDays(w.open)}`,
      text: s === 'open' ? `It closes on ${longDate(w.close)}.` : `It opens on ${longDate(w.open)} and closes on ${longDate(w.close)}.`,
      go,
      label
    });
  };
  if (on.registration) win('registration', reg, 'Course registration', 'course-reg', 't-reg', 'Open Course Registration');
  if (on.residential) win('residential', res, 'Accommodation application', 'residential', 't-house', 'Open Residential');
  for (const t of state.tickets.filter(t => ticketStage(t) > 0 && ticketStage(t) < 3))
    out.push({
      id: `tk-${t.ref}-${ticketStage(t)}`,
      level: 'info',
      icon: 'i-agent',
      title: `${t.ref} is ${STAGES[ticketStage(t)].toLowerCase()}`,
      text: t.title,
      go: 'ticket-' + t.ref,
      label: 'Open ticket'
    });
  const rank = { high: 0, warn: 1, info: 2 };
  return out.sort((a, b) => rank[a.level] - rank[b.level]);
}
/* Clearing only hides a notification. Ask Terra still reads the full list, and a changed record gets a new id, so it shows again. */
const shownAlerts = () => alerts().filter(a => !state.cleared.includes(a.id));
const unread = () => shownAlerts().filter(a => !state.read.includes(a.id));

/* FAQ search. Small words are ignored and word endings are trimmed so "fees" finds "fee". */
const STOP = new Set(
  'a an the is are do does did i my me to of in on for and or it if be can what when how where why who with at not will should have has was am you your we there this that please get go about any from'.split(
    ' '
  )
);
const words = s =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1 && !STOP.has(w))
    .map(w => w.replace(/(ing|ment|es|s)$/, '') || w);
const faqAll = () =>
  DATA.faq.flatMap(([cat, , topics]) => Object.entries(topics).flatMap(([topic, qs]) => qs.map(([q, a]) => ({ cat, topic, q, a }))));
function searchFaq(text) {
  const need = [...new Set(words(text))];
  if (!need.length) return [];
  return faqAll()
    .map(f => {
      const q = words(f.q),
        a = words(f.a + ' ' + f.cat + ' ' + f.topic),
        has = (l, w) => l.some(x => x === w || (w.length > 2 && x.startsWith(w)));
      const hits = need.filter(w => has(q, w) || has(a, w)).length;
      return {
        ...f,
        size: q.length,
        score: need.reduce((s, w) => s + (has(q, w) ? 3 : has(a, w) ? 1 : 0), 0) / need.length,
        cover: hits / need.length
      };
    })
    .filter(f => f.score > 0)
    .sort((a, b) => b.score - a.score || a.size - b.size);
}
