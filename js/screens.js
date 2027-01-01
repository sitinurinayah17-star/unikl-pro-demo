/* One function per screen. Each returns { title, up, html } and, when needed, foot and init. */
const icon = (n, c = '') => `<svg class="${c}" aria-hidden="true"><use href="#${n}"/></svg>`;
const go = (route, label, cls = 'btn') => `<a class="${cls}" href="#${route}">${label}</a>`;
const info = cells => `<div class="info"><div>${cells.map(c => `<div><span>${esc(c[0])}</span><b>${c[1]}</b></div>`).join('')}</div></div>`;
const menu = (route, ico, label, note) =>
  `<a class="item" href="#${route}">${icon(ico)}<span>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</span>${icon('i-right', 'arrow')}</a>`;
const fold = (head, body, open) =>
  `<details class="fold"${open ? ' open' : ''}><summary><div>${head}</div>${icon('i-down', 'arrow')}</summary><div class="body">${body}</div></details>`;
const lines = rows =>
  `<ul class="lines">${rows.map(r => `<li><div><b>${esc(r[0])}</b>${r[1] ? `<small>${esc(r[1])}</small>` : ''}</div><div class="end"><b>${esc(r[2])}</b>${r[3] ? `<small>${esc(r[3])}</small>` : ''}</div></li>`).join('')}</ul>`;
const notice = (title, text, extra = '', ico = 'i-info') => `<div class="notice">${icon(ico)}<h2>${title}</h2><p>${text}</p>${extra}</div>`;
const pick = (id, label, options, chosen) =>
  `<label class="f" for="${id}">${label}<select id="${id}" name="${id}">${options
    .map(o => {
      const [v, t] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(v)}"${String(v) === String(chosen) ? ' selected' : ''}>${esc(t)}</option>`;
    })
    .join('')}</select></label>`;
const field = (id, label, attrs = '', value = '') =>
  `<label class="f" for="${id}">${label}<input id="${id}" name="${id}" ${attrs} value="${esc(value)}"></label>`;
const area = (id, label, attrs = '', value = '') =>
  `<label class="f" for="${id}">${label}<textarea id="${id}" name="${id}" rows="4" ${attrs}>${esc(value)}</textarea></label>`;
const contact = () =>
  `<p class="contact">We will reply to ${esc(DATA.student.email)} or <span class="nb">${esc(DATA.student.phone)}</span>.</p>`;
const upload = () =>
  `<div class="up"><label class="btn ghost" for="image">${icon('i-cam')}<span>Add a photo</span></label><input id="image" type="file" accept="image/*"><img id="shot" alt="Your photo" hidden><button type="button" class="link" id="unshot" data-act="removeImage" hidden>Remove photo</button></div>`;
const tip = a => (attendanceLow(a) ? `<p class="tip">${attendanceAdvice(a)}</p>` : '');
const track = a => `<div class="track"><i style="width:${a.pct}%"></i></div>`;
let ttSem = '',
  ttWeek = 0,
  ttDay = 0,
  faqText = '',
  draft = null,
  expected = {},
  adding = null,
  docA4 = false,
  docPage = 0,
  docZoom = 0,
  faqScope = '',
  clearView = false;

const watchButton = key =>
  `<button class="btn ${state.watch[key] ? 'ghost' : ''}" data-act="watch" data-id="${key}">${state.watch[key] ? 'Reminder set. Tap to cancel' : 'Remind me when it opens'}</button>`;
function closedWindow(key, what) {
  const w = DATA.windows[key],
    s = windowStatus(key);
  return s === 'after'
    ? notice(
        `${what} has closed`,
        `It closed on ${longDate(w.close)}. Send a Service Request if you still need help.`,
        go('desk-Service-Request', 'Open Service Request')
      )
    : notice(
        `${what} opens ${inDays(w.open)}`,
        `For the ${w.name} semester it opens on <b>${longDate(w.open)}</b> and closes on <b>${longDate(w.close)}</b>.`,
        watchButton(key) + `<button class="btn ghost" data-act="preview" data-id="${key}">Demo: show it as open</button>`
      );
}
const previewBar = key =>
  preview === key
    ? `<p class="demo"><span>Demo view: shown as if applications were open today.</span><button class="link" data-act="preview" data-id="">Stop</button></p>`
    : '';
/* A document opens in the phone view. The A4 page is the same record laid out like the current app's viewer. */
const docScreen = key => () => {
  const d = DOCS[key](),
    last = d.sheet.pages.length - 1;
  const views = `<div class="seg" role="group" aria-label="View"><button data-act="docView" data-id="phone" aria-pressed="${!docA4}">Phone view</button><button data-act="docView" data-id="a4" aria-pressed="${docA4}">A4 page</button></div>`;
  if (!docA4)
    return {
      title: d.title,
      up: d.back,
      html: views + docHtml(d),
      foot: `<button class="btn" data-act="pdf" data-id="${key}">Save as PDF</button>`
    };
  docPage = Math.min(docPage, last);
  return {
    title: d.title,
    up: d.back,
    html: views + `<div class="desk4"><div id="sheet4">${sheetHtml(d, docPage)}</div></div>`,
    init: zoomDoc,
    foot: `<div class="viewer"><button data-act="docPage" data-id="-1" ${docPage ? '' : 'disabled'}>Previous</button><span><button data-act="docZoom" data-id="-1" aria-label="Zoom out">−</button><button data-act="docZoom" data-id="1" aria-label="Zoom in">+</button></span><button data-act="docPage" data-id="1" ${docPage < last ? '' : 'disabled'}>Next</button></div>`
  };
};
function zoomDoc() {
  const fit = $('main').clientWidth / 595;
  docZoom = Math.min(3, Math.max(fit, docZoom || fit));
  $('sheet4').style.zoom = docZoom;
}
const slotRows = (sem, day) => timetables()[sem].filter(s => s.day === day);
const nameOf = code => course(code)?.name || offer(code)?.name || DATA.past.flatMap(s => s.courses).find(c => c[0] === code)?.[1] || code;

let newAlerts = null;
const SCREENS = {
  home() {
    const s = DATA.student,
      n = shownAlerts().filter(a => a.level !== 'info').length;
    const tiles = [
      ['Academic', 't-book', 'academic'],
      ['Residential', 't-house', 'residential'],
      ['Financial', 't-coins', 'financial'],
      ['Attendance', 't-qr', 'attendance'],
      ['Disciplinary', 't-gavel', 'disciplinary'],
      ['FAQ', 't-faq', 'faq']
    ];
    return {
      title: 'Home',
      home: 1,
      html: `
      <div class="top"><a class="profile" href="#account" aria-label="Your profile and security">${icon('i-me')}${icon('i-pcam', 'badge')}<h2>${esc(s.name)}</h2><p>${esc(s.email)}</p><p>${esc(s.id)} - ${esc(s.institute)}</p></a></div>
      <a class="ask" href="#chat">${icon('i-chat')}<span><b>Ask Terra</b>Attendance, fees, classes and more</span></a>
      ${n ? `<a class="attention" href="#alerts">${plural(n, 'thing')} ${n === 1 ? 'needs' : 'need'} your attention${icon('i-right', 'arrow')}</a>` : ''}
      <div class="tiles">${tiles.map(t => `<a href="#${t[2]}">${icon(t[1])}${t[0]}</a>`).join('')}</div>
      <p class="more">${go('changes', 'What’s new', 'link')}${go('system', 'How it works', 'link')}</p>`
    };
  },

  /* Academic */
  academic() {
    return {
      title: 'MyAcademics',
      up: 'home',
      html:
        info([
          ['Total Credit', `${earned()} <small>/ ${DATA.student.required}</small>`],
          ['Institute', DATA.student.institute],
          ['Semester', DATA.student.semester]
        ]) +
        `<div class="pad">
      ${menu('courses', 't-books', 'My Courses')}${menu('results', 't-grade', 'My Results')}${menu('timetable', 't-cal', 'My Timetable')}${menu('calendar', 't-cal', 'Academic Calendar')}
      ${menu('sem-reg', 't-reg', 'Semester Registration', registrationStarted() && state.semesterReg ? `Registered for ${DATA.windows.registration.name}` : regNote())}${menu('attendance', 't-qr', 'Attendance')}${menu('course-reg', 't-reg', 'Course Registration', windowStatus('registration') === 'open' && !state.semesterReg ? 'Locked until you register for the semester' : regNote())}${menu('cgpa', 't-calc', 'CGPA Calculator')}</div>`
    };
  },
  courses() {
    const list = [{ name: DATA.semester.name, courses: DATA.courses.map(c => [c.code, c.name, c.credit, 'In progress']) }, ...DATA.past];
    return {
      title: 'Courses',
      up: 'academic',
      html: `<div class="pad">${list.map((s, i) => fold(`<b class="blue">${s.name}</b><small>Total Courses: ${s.courses.length} &nbsp; SCT: ${credits(s.courses)}</small>`, lines(s.courses.map(c => [c[1], c[0], c[2] + ' Cr', c[3]])), !i)).join('')}</div>`,
      foot: go('transfer', 'Credit Transfer') + go('planner', 'Study Planner')
    };
  },
  planner: docScreen('planner'),
  transfer: docScreen('transfer'),
  results() {
    return {
      title: 'Results',
      up: 'academic',
      html:
        info([
          ['CGPA', two(cgpaNow())],
          ['Credits Earned', earned()]
        ]) +
        `<div class="pad">
      <figure class="trend"><figcaption>GPA by semester, out of 4.00</figcaption>${[...DATA.past]
        .reverse()
        .map(s => `<div><span>${s.name}</span><i style="width:${(gpa(s.courses) / 4) * 100}%"></i><b>${two(gpa(s.courses))}</b></div>`)
        .join('')}</figure>
      ${DATA.past.map((s, i) => fold(`<b class="blue">${s.name}</b><small>Total Courses: ${s.courses.length}</small><small>GPA: <b>${two(gpa(s.courses))}</b> &nbsp; CGPA: <b>${two(cgpaAt(i))} (${standing(cgpaAt(i))})</b></small>`, lines(s.courses.map(c => [c[1], c[0], `${c[3]} (${DATA.grades[c[3]] ? 'PASS' : 'FAIL'})`, c[2] + ' Cr'])), !i)).join('')}</div>`,
      foot: go('results-doc', 'Results Statement') + go('cgpa', 'CGPA Calculator')
    };
  },
  'results-doc': docScreen('results'),
  timetable() {
    const now = weekOf();
    if (!timetables()[ttSem]) {
      ttSem = DATA.semester.name;
      ttWeek = Math.min(DATA.semester.weeks, Math.max(1, now));
      ttDay = today().getDay() || 7;
    }
    const monday = addDays(DATA.semesterStarts[ttSem], (ttWeek - 1) * 7),
      date = addDays(monday, ttDay - 1),
      hol = DATA.holidays[dayKey(date)],
      list = hol ? [] : slotRows(ttSem, ttDay);
    return {
      title: 'Timetable',
      up: 'academic',
      html: `<div class="info"><div><div><span>Semester</span><select id="ttSem" aria-label="Semester" data-change="ttSem">${Object.keys(
        timetables()
      )
        .map(s => `<option${s === ttSem ? ' selected' : ''}>${s}</option>`)
        .join(
          ''
        )}</select></div><div><span>Week</span><select id="ttWeek" aria-label="Week" data-change="ttWeek">${Array.from({ length: DATA.semester.weeks }, (_, i) => `<option${i + 1 === ttWeek ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></div></div></div>
      <div class="days" role="group" aria-label="Day">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => `<button data-act="ttDay" data-id="${i + 1}" aria-pressed="${i + 1 === ttDay}">${d}<small>${addDays(monday, i).getDate()}</small></button>`).join('')}</div>
      <div class="pad"><h2 class="sub">${longDate(date)}</h2>${list.map(s => `<div class="slot"><b>${clock(s.from)} –<br>${clock(s.to)}</b><div><b class="cy">${s.code}</b> (${s.type})<br>${esc(nameOf(s.code))}</div><small><b>Room</b><br>${esc(s.room)}</small></div>`).join('') || `<p class="empty">${hol ? `${hol}. No classes.` : 'No classes on this day.'}</p>`}</div>`
    };
  },
  calendar() {
    const p = periodName(),
      t = today(),
      S = DATA.semester,
      row = (w, what, a, b, cls = '') =>
        `<li class="${cls} ${t > b ? 'done' : ''} ${t >= a && t <= b ? 'now' : ''}"><span>Week<br><b>${w}</b></span><strong>${what}${t >= a && t <= b ? '<small>This week</small>' : ''}</strong><small>${shortDate(a)} –<br>${shortDate(b)}</small></li>`;
    return {
      title: 'Academic Calendar',
      up: 'academic',
      html:
        info([
          ['Semester', S.name],
          ['Current Week', p]
        ]) +
        `<div class="pad"><ol class="weeks">${Array.from({ length: S.weeks }, (_, i) => {
          const a = addDays(S.start, i * 7),
            b = addDays(a, i === S.weeks - 1 ? 4 : 6),
            h = Object.keys(DATA.holidays)
              .filter(k => fromKey(k) >= a && fromKey(k) <= b)
              .map(k => DATA.holidays[k]);
          return row(i + 1, 'Lecture' + (h.length ? `<small>${h[0]}</small>` : ''), a, b);
        }).join(
          ''
        )}${row('–', 'Revision week', ...DATA.revision, 'grey')}${row('–', 'Final examination', ...DATA.finals, 'grey')}${row('–', `Registration, ${DATA.windows.registration.name}`, DATA.windows.registration.open, DATA.windows.registration.close, 'reg')}</ol></div>`,
      init: () => document.querySelector('.weeks .now')?.scrollIntoView({ block: 'center' })
    };
  },
  'sem-reg'() {
    const w = DATA.windows.registration,
      title = 'Semester Registration',
      up = 'academic';
    if (registrationStarted() && state.semesterReg)
      return {
        title,
        up,
        html:
          previewBar('registration') +
          notice(
            `You are registered for ${w.name}`,
            `Confirmed on ${shortDate(new Date(state.semesterReg))}. Next, choose your courses.`,
            go('course-reg', 'Go to Course Registration') + '<button class="btn ghost" data-act="cancelSem">Cancel registration</button>',
            'i-ok'
          )
      };
    if (windowStatus('registration') !== 'open') return { title, up, html: closedWindow('registration', title) };
    return {
      title,
      up,
      html:
        previewBar('registration') +
        `<form class="pad" data-form="sem"><h2>Register for ${w.name}</h2><div class="due fee"><div><b>Registration fee</b><span>Semester ${DATA.student.semester + 1}, ${w.name}</span></div><div class="end"><b class="owe">${rm(DATA.registrationFee)}</b></div></div>
      ${outstanding() ? `<p class="warn">You also have ${rm(outstanding())} to pay from earlier charges. ${go('financial', 'Open Financial', 'link')}</p>` : ''}<label class="tick"><input type="checkbox" id="agree" required data-change="paid"><span>I have paid the registration fee of <span class="nb">${rm(DATA.registrationFee)}</span>.</span></label><button class="btn" id="semGo" disabled>Confirm</button></form>`
    };
  },
  'course-reg'(tab = 'add') {
    const w = DATA.windows.registration,
      title = 'Course Registration',
      up = 'academic',
      open = windowStatus('registration') === 'open';
    if (!registrationStarted() || (!open && !state.subjects.length)) return { title, up, html: closedWindow('registration', title) };
    if (open && !state.semesterReg)
      return {
        title,
        up,
        html:
          previewBar('registration') +
          notice(
            'Register for the semester first',
            `Confirm your registration for ${w.name} to unlock this page.`,
            go('sem-reg', 'Open Semester Registration')
          )
      };
    const tabs = [
      ['add', 'Add Subject'],
      ['pending', `Pending Approval (${state.subjects.filter(isPending).length})`],
      ['registered', `Registered (${state.subjects.filter(isRegistered).length})`]
    ];
    if (!tabs.some(t => t[0] === tab)) tab = 'add';
    return {
      title,
      up,
      html:
        previewBar('registration') +
        info([
          ['Semester', w.name],
          ['Credit hours', `${creditTotal(state.subjects)} <small>/ ${DATA.maxCredits}</small>`]
        ]) +
        `<nav class="tabs three" aria-label="Course registration">${tabs.map(t => `<a href="#course-reg-${t[0]}" ${t[0] === tab ? 'aria-current="page"' : ''}>${t[1]}</a>`).join('')}</nav>${tab === 'add' && !open ? closedWindow('registration', title) : `<div class="pad">${{ add: addPanel, pending: pendingPanel, registered: registeredPanel }[tab](open)}</div>`}`,
      init: tab === 'add' && open ? checkAdd : undefined
    };
  },
  cgpa() {
    return {
      title: 'CGPA Calculator',
      up: 'academic',
      html:
        info([
          ['Expected GPA', '<span id="outG"></span>'],
          ['Expected CGPA', '<span id="outC"></span>']
        ]) +
        `<div class="pad"><p>Your CGPA now is <b>${two(cgpaNow())}</b> over ${credits(pastRows())} graded credits. Choose the grade you expect in each subject.</p>
      ${DATA.courses
        .map(
          c =>
            `<label class="grade" for="g-${c.code}"><span><b>${c.name}</b><small>${c.code}, ${plural(c.credit, 'credit')}</small></span><select id="g-${c.code}" data-change="grade" data-id="${c.code}">${Object.keys(
              DATA.grades
            )
              .map(g => `<option${g === (expected[c.code] || 'B') ? ' selected' : ''}>${g}</option>`)
              .join('')}</select></label>`
        )
        .join('')}
      <h2>What do I need?</h2>${field('target', 'Target CGPA', 'type="text" inputmode="decimal" maxlength="4" data-input="target"', '3.30')}<p id="need" role="status"></p></div>`,
      init: calcCgpa
    };
  },

  /* Attendance */
  attendance() {
    return {
      title: 'Attendance',
      up: 'home',
      html:
        info([
          ['Semester', DATA.semester.name],
          ['Total Courses', DATA.courses.length]
        ]) +
        `<div class="pad">${DATA.courses
          .map(c => {
            const a = attendance(c.code);
            return `<a class="att at-${a.level}" href="#course-${c.code}"><small class="code">${c.code}</small><b>${c.name}</b><p><strong>${a.pct}%</strong> ${a.present} of ${a.held} classes</p>${track(a)}${tip(a)}</a>`;
          })
          .join(
            ''
          )}<p class="note">The dark line marks the ${DATA.minAttendance}% minimum. Records are up to ${shortDate(DATA.recordsUntil)}.</p></div>`,
      foot: go('scan', 'Self-Attend') + go('leave', 'Leave Application')
    };
  },
  course(code) {
    const c = course(code);
    if (!c) return SCREENS.attendance();
    const a = attendance(code);
    return {
      title: 'Attendance',
      up: 'attendance',
      html: `<div class="pad"><h2>${c.name}</h2><p class="code">${c.code}</p><div class="att at-${a.level} flat"><p><strong>${a.pct}%</strong> ${a.present} of ${a.held} classes</p>${track(a)}${tip(a)}</div>
      ${a.remaining && a.held ? `<p>${plural(a.remaining, 'class')} left. At your current rate you would finish at about <b>${a.pct}%</b>.</p>` : ''}<h2>Sessions</h2><ul class="sess">${sessions(
        code
      )
        .reverse()
        .map(
          s =>
            `<li><span>${DAYS[s.date.getDay()].slice(0, 3)} ${shortDate(s.date)}<small>Week ${s.week}, ${s.slot.type}</small></span><b class="s-${s.status.split(' ')[0]}">${s.status}</b></li>`
        )
        .join('')}</ul></div>`,
      foot:
        go('leave-' + code, 'Apply for leave') +
        `<button class="btn" data-act="askTerra" data-id="How is my attendance in ${c.name}?">Ask Terra</button>`
    };
  },
  scan() {
    return {
      title: 'Self Attendance',
      up: 'attendance',
      html: `<div class="cam"><video id="video" playsinline muted></video><div class="aim"></div><p id="scanMsg" role="status">Starting the camera…</p></div><div class="pad"><p>Scan the QR code on your lecturer’s screen. It changes every few seconds and stops when the class ends, so it only works in class.</p>
      <button class="btn ghost" data-act="cantScan">I can’t scan</button><details class="demoBox"><summary>Demo: no lecturer screen?</summary><p>Open <a href="#lecturer">the lecturer screen</a> on a second device and scan it with this phone. You can also simulate being in class:</p>${pick(
        'simCourse',
        'Subject',
        scanClasses().map(c => [c.code, c.name])
      )}<button class="btn" data-act="simScan">Simulate a scan</button></details></div>`,
      init: startCamera
    };
  },
  lecturer() {
    return {
      title: 'Lecturer screen',
      up: state.signedIn ? 'scan' : 'login',
      html: `<div class="pad center"><p>Demo only. Show this on a laptop and scan it from Self-Attend on a phone.</p><div id="lecSetup">${pick(
        'lecCourse',
        'Class',
        scanClasses().map(c => [c.code, c.name])
      )}<button class="btn" data-act="startClass">Start class</button></div><div id="lecLive" hidden><h2 id="lecName"></h2><div id="qr"></div><p id="lecTime"></p><button class="btn ghost" id="lecEnd" data-act="endClass">End class</button></div></div>`
    };
  },
  leave(code) {
    code = course(code) ? code : (DATA.courses.find(c => openSessions(c.code).length) || DATA.courses[0]).code;
    const list = openSessions(code);
    return {
      title: 'Apply Leave',
      up: 'attendance',
      html:
        info([['Semester', DATA.semester.name]]) +
        `<form class="pad" data-form="leave">${pick(
          'lvCourse',
          'Course',
          DATA.courses.map(c => [c.code, `${c.code} - ${c.name}`]),
          code
        ).replace('<select', '<select data-change="leaveCourse"')}
      ${
        list.length
          ? pick(
              'lvDate',
              'Missed session',
              list.map(s => [
                s.key,
                `${DAYS[s.date.getDay()].slice(0, 3)} ${shortDate(s.date)}, ${s.slot.type} (${s.status.toLowerCase()})`
              ])
            ) +
            pick('lvReason', 'Reason', ['Medical', 'Family emergency', 'Official university event', 'Other']) +
            area('lvNote', 'Details', 'required maxlength="300"') +
            upload() +
            '<p class="contact">Medical leave needs a photo of the certificate.</p>'
          : `<p class="empty">There are no missed sessions to apply for in this subject. Only sessions marked absent or not updated appear here.</p>`
      }<div class="two"><button class="btn" ${list.length ? '' : 'disabled'}>Submit</button>${go('leave-history', 'History', 'btn orange')}</div></form>`
    };
  },
  'leave-history'() {
    return {
      title: 'Leave History',
      up: 'leave',
      html: `<div class="pad">${state.leaves.map(l => fold(`<b class="blue">${esc(nameOf(l.code))}</b><small>${shortDate(fromKey(l.date))}, ${l.ref}</small><small><b>${leaveStatus(l)}</b></small>`, `<p><b>${esc(l.reason)}</b><br>${esc(l.note)}</p><p>Sent ${shortDate(new Date(l.at))}${l.file ? `. Attached: ${esc(l.file)}` : ''}</p>${l.done ? '' : `<button class="link" data-act="cancelLeave" data-id="${l.ref}">Withdraw application</button>`}`)).join('') || '<p class="empty">No leave applications yet.</p>'}</div>`
    };
  },

  /* Financial */
  financial(tab = 'invoice') {
    const inv = openInvoice(),
      tabs = [
        ['invoice', 'Invoice'],
        ['penalty', 'Penalty Charges'],
        ['swf', 'SWF Loan'],
        ['statement', 'Student Statement']
      ];
    if (!tabs.some(t => t[0] === tab)) tab = 'invoice';
    const none = t =>
        notice(t, 'Nothing is recorded here.', '<button class="btn ghost" data-act="clearView">Demo: show the sample record</button>'),
      tryNone = t => `<button class="btn ghost" data-act="clearView">Demo: show ${t}</button>`;
    const body = {
      invoice: () =>
        `<a class="pdfLink" href="#financial-doc">${icon('t-pdf')}View Financial Statement</a>` +
        (inv
          ? `<div class="due"><div><b>${inv.no}</b><span>Tuition Fees Invoice Generated for ${inv.code}</span><span>Due ${longDate(inv.due)}, ${inDays(inv.due)}</span></div><div class="end"><b class="owe">${rm(invoiceDue(inv))}</b>${go('pay-guide', 'Payment Guide', 'link')}</div></div>`
          : '') +
        DATA.invoices
          .map(i =>
            fold(
              `<b>Tuition fees, ${i.sem}</b><small>${i.no}</small><small><b>${invoiceDue(i) ? rm(invoiceDue(i)) + ' to pay' : 'Paid'}</b></small>`,
              lines([
                ['Billed', shortDate(i.date), rm(i.amount)],
                ...i.paid.map(p => ['Payment', shortDate(p[0]), '- ' + rm(p[1])]),
                ['Balance', '', rm(invoiceDue(i))]
              ])
            )
          )
          .join(''),
      penalty: () =>
        clearView
          ? none('No Penalty Charges')
          : DATA.penalties
              .map(
                p =>
                  `<div class="card row"><div><b>${p.name}</b><small>${p.dept}, ${shortDate(p.date)}</small></div><div class="end"><b>${rm(p.amount)}</b><small>${p.paid >= p.amount ? 'Paid' : 'Not paid'}</small></div></div>`
              )
              .join('') +
            `<p class="total"><span>Still to pay</span><b>${rm(finesDue())}</b></p>` +
            tryNone('no charges'),
      swf: () =>
        clearView
          ? none('No SWF Loan')
          : `<div class="card"><p>Student Welfare Fund loan ${DATA.swf.ref}</p><div class="track plain"><i style="width:${percent(paidSum(DATA.swf.paid), DATA.swf.amount)}%"></i></div><p>${rm(paidSum(DATA.swf.paid))} of ${rm(DATA.swf.amount)} repaid</p></div>${lines([['Loan', shortDate(DATA.swf.date), rm(DATA.swf.amount)], ...DATA.swf.paid.map(p => ['Repayment', shortDate(p[0]), '- ' + rm(p[1])])])}<p class="total"><span>Balance</span><b>${rm(swfDue())}</b></p>` +
            tryNone('no loan'),
      statement: () =>
        go('student-doc', 'Student Statement') +
        '<p class="note">Every charge and payment, with the balance after each one.</p>' +
        go('clearance-doc', 'Clearance Statement') +
        '<p class="note">What each department still needs you to clear.</p>'
    };
    return {
      title: 'Financial',
      up: 'home',
      html:
        info([['Outstanding', rm(outstanding())]]) +
        `<nav class="tabs" aria-label="Financial">${tabs.map(t => `<a href="#financial-${t[0]}" ${t[0] === tab ? 'aria-current="page"' : ''}>${t[1]}</a>`).join('')}</nav><div class="pad">${
          tab === 'invoice'
            ? lines([
                ['Tuition fees', '', rm(feesDue())],
                ['Penalty charges', '', rm(finesDue())],
                ['SWF loan', '', rm(swfDue())]
              ])
            : ''
        }${body[tab]()}</div>`
    };
  },
  'financial-doc': docScreen('financial'),
  'student-doc': docScreen('student'),
  'clearance-doc': docScreen('clearance'),
  'slip-doc': docScreen('slip'),
  'pay-guide'() {
    const inv = openInvoice();
    return {
      title: 'Payment Guide',
      up: 'financial',
      html: `<div class="pad"><h2>How to pay</h2><ol class="steps"><li>Open your bank’s app or website, or go to a bank counter.</li><li>Choose the university as the payee.</li><li>Use your invoice number as the reference${inv ? `: <b>${inv.no}</b>` : ''}.</li><li>Enter the amount${inv ? `: <b>${rm(invoiceDue(inv))}</b>` : ''} and pay.</li><li>Keep the receipt until your balance is updated.</li></ol>${inv ? `<button class="btn ghost" data-act="copy" data-id="${inv.no}">Copy invoice number</button>` : ''}${go('slip-doc', 'Bank Slip Guide', 'btn ghost')}<p class="note">Sample steps for this prototype. No real payment is made here.</p><h2>Can’t pay in full?</h2><p>Ask Finance for an instalment plan before the due date.</p><button class="btn" data-act="instalment">Request an instalment plan</button></div>`
    };
  },

  /* Residential and Disciplinary */
  residential() {
    const w = DATA.windows.residential,
      r = state.residential,
      title = 'Residential',
      up = 'home';
    if (r)
      return {
        title,
        up,
        html:
          previewBar('residential') +
          `<div class="pad"><h2>Your application for ${w.name}</h2><div class="card"><p class="status">Under review</p>${stepper(['Sent', 'Under review', 'Offer'], 1)}</div>${lines(
            [
              ['Hostel', '', r.hostel],
              ['Room', '', r.room],
              ['Move-in date', '', shortDate(fromKey(r.date))],
              ['Sent', '', shortDate(new Date(r.at))]
            ]
          )}${r.note ? `<p>${esc(r.note)}</p>` : ''}<button class="btn ghost" data-act="cancelRes">Withdraw application</button></div>`
      };
    if (windowStatus('residential') !== 'open') return { title, up, html: closedWindow('residential', 'Accommodation application') };
    return {
      title,
      up,
      html:
        previewBar('residential') +
        `<form class="pad" data-form="res"><h2>Apply for ${w.name}</h2>${pick('rsHostel', 'Hostel', DATA.hostels)}${pick(
          'rsRoom',
          'Room type',
          DATA.rooms.map(x => `${x[0]}, ${rm(x[1])} a month`)
        )}${field('rsDate', 'Move-in date', `type="date" required min="${dayKey(w.close)}"`, dayKey(addDays(DATA.windows.registration.open, -2)))}${area('rsNote', 'Anything we should know? (optional)', 'maxlength="300"')}${contact()}<button class="btn">Send application</button></form>`
    };
  },
  disciplinary() {
    return {
      title: 'Disciplinary',
      up: 'home',
      html: notice(
        'No disciplinary case',
        'Your record is clear. You don’t need to do anything.',
        lines([
          ['Open cases', '', 0],
          ['Closed cases', '', 0],
          ['Last updated', '', shortDate(DATA.recordsUntil)]
        ]) + go('desk-Enquiry', 'Ask about my record', 'btn ghost'),
        'i-ok'
      )
    };
  },

  /* FAQ */
  faq(path = '') {
    const c = DATA.faq[path.split('-')[0]] && path;
    if (c !== faqScope) {
      faqScope = c;
      faqText = '';
    }
    return {
      title: c ? 'FAQ Questions' : 'FAQ',
      up: c ? 'faq' : 'home',
      html: `<div class="search"><label for="faqQ" class="vh">Search all questions</label><input id="faqQ" type="search" placeholder="Search all questions" data-input="faq" value="${esc(faqText)}" autocomplete="off"></div><div class="pad" id="faqOut">${faqBody()}</div>`
    };
  },

  /* Service Desk */
  desk(type) {
    type = ['Enquiry', 'Suggestion', 'Lodge Complaint', 'Service Request'].find(t => t === (type || '').replace(/-/g, ' ')) || 'Enquiry';
    const d = draft && draft.type === type ? draft : {},
      svc = pick('service', type === 'Suggestion' ? 'What is it about?' : 'Service', DATA.services, d.service),
      title = label => field('title', label, 'required maxlength="90" data-input="deskTitle"', d.title);
    const form = {
      Enquiry: `<p>Ask a question when you need information.</p>${svc}${title('Your question')}<div id="tips"></div>${area('Description', 'More details (optional)', 'maxlength="600"', d.text)}${contact()}`,
      Suggestion: `<p>Share an idea to improve the university.</p>${svc}${title('Your idea')}${area('Benefit', 'How would it help students?', 'required maxlength="600"', d.text)}<label class="tick"><input type="checkbox" name="anon" id="anon"><span>Send without my name</span></label>`,
      'Lodge Complaint': `<p>Report something that went wrong.</p>${svc}${title('What happened?')}${field('Date', 'When did it happen?', `type="date" required max="${dayKey(today())}"`, dayKey(today()))}${field('Location', 'Where?', 'required maxlength="80"')}${area('Description', 'Details', 'required maxlength="600"', d.text)}${upload()}${contact()}`,
      'Service Request': `<p>Ask staff to do or fix something.</p>${svc}${pick('Request', 'What do you need?', ['Wi-Fi or network', 'Password reset', 'Student card replacement', 'Repair', 'Instalment plan', 'Letter or document', 'Something else'], d.request || guessRequest(d.text || ''))}${title('Short title')}<div id="tips"></div>${field('Location', 'Location or room (if any)', 'maxlength="80"')}${field('Needed by', 'Needed by', `type="date" min="${dayKey(today())}"`)}${area('Description', 'Details', 'required maxlength="600"', d.text)}${upload()}${contact()}`
    };
    return {
      title: type,
      up: 'home',
      html: `<form class="pad" data-form="desk" data-type="${type}">${form[type]}<button class="btn">Submit</button></form>`,
      init: () => {
        draft = null;
      }
    };
  },
  tickets(tab = 'unresolved') {
    const all = state.tickets,
      un = all.filter(t => ticketStage(t) < 3),
      done = all.filter(t => ticketStage(t) === 3),
      show = { unresolved: un, resolved: done, all }[tab] || un;
    return {
      title: 'History',
      up: 'home',
      html: `<div class="info"><div class="counts">${[
        ['unresolved', 'Unresolved', un],
        ['resolved', 'Resolved', done],
        ['all', 'History', all]
      ]
        .map(t => `<a href="#tickets-${t[0]}" ${t[0] === tab ? 'aria-current="page"' : ''}><b>${t[2].length}</b>${t[1]}</a>`)
        .join(
          ''
        )}</div></div><div class="pad">${show.map(t => `<a class="card ticket" href="#ticket-${t.ref}"><small>${t.ref}, ${t.type}, ${t.service}</small><b>${esc(t.title)}</b><small>${shortDate(new Date(t.at))}</small><span class="pill p${ticketStage(t)}">${STAGES[ticketStage(t)]}</span></a>`).join('') || '<p class="empty">No tickets here.</p>'}</div>`,
      live: 1
    };
  },
  ticket(ref) {
    const t = state.tickets.find(t => t.ref === ref);
    if (!t) return SCREENS.tickets();
    const s = ticketStage(t);
    return {
      title: t.ref,
      up: 'tickets',
      html: `<div class="pad"><h2>${esc(t.title)}</h2><p>${t.type} to ${t.service}, sent ${shortDate(new Date(t.at))}</p><div class="card">${stepper(STAGES, s)}</div><dl class="det">${t.details.map(d => `<dt>${esc(d[0])}</dt><dd>${esc(d[1])}</dd>`).join('')}</dl>${t.image ? `<img class="shot" src="${esc(t.image)}" alt="Photo sent with this ticket">` : ''}<button class="btn ghost" data-act="${s < 3 ? 'closeTicket' : 'reopenTicket'}" data-id="${t.ref}">${s < 3 ? 'Mark as resolved' : 'Reopen ticket'}</button><p class="note">Progress is simulated and moves faster than a real request.</p></div>`,
      live: 1
    };
  },

  /* New modules */
  alerts() {
    const list = shownAlerts(),
      names = { fees: 'Fees and fines', attendance: 'Attendance', registration: 'Course registration', residential: 'Accommodation' };
    /* What was new on arrival stays under New until the student leaves the screen. */
    newAlerts ??= new Set(unread().map(a => a.id));
    const fresh = list.filter(a => newAlerts.has(a.id)),
      old = list.filter(a => !newAlerts.has(a.id));
    const row = a =>
      `<div class="swipe" data-id="${a.id}"><a class="alert lv-${a.level}" href="#${a.go}" draggable="false">${icon(a.icon)}<span><b>${esc(a.title)}</b>${esc(a.text)}<em>${a.label}</em></span></a><button class="vh" data-act="clearAlert" data-id="${a.id}">Clear ${esc(a.title)}</button></div>`;
    return {
      title: 'Notification',
      up: 'home',
      html: `<div class="pad">${list.length ? '<p class="note">Swipe a notification sideways to clear it.</p>' : notice('No notifications', 'New reminders will appear here.')}
      ${fresh.length ? `<h2>New</h2>${fresh.map(row).join('')}` : ''}
      ${old.length ? `<div class="group"><h2>Older</h2><button data-act="clearOld" aria-label="Delete all older notifications">${icon('i-x')}</button></div>${old.map(row).join('')}` : ''}
      <h2>Reminders</h2>${state.consent ? '' : `<p class="warn">Reminders are off because you have not agreed to the privacy notice. ${go('privacy', 'Open Privacy and Consent', 'link')}</p>`}${Object.keys(
        names
      )
        .map(
          k =>
            `<label class="switch"><span>${names[k]}</span><input type="checkbox" role="switch" data-change="reminder" data-id="${k}" id="r-${k}" ${state.reminders[k] && state.consent ? 'checked' : ''} ${state.consent ? '' : 'disabled'}></label>`
        )
        .join('')}</div>`,
      init: () => {
        state.read = [...new Set([...state.read, ...list.map(a => a.id)])].slice(-80);
        save();
      }
    };
  },
  account() {
    const has = !!savedPasskey();
    return {
      title: 'Profile and Security',
      up: 'home',
      html: `<div class="pad"><h2>${esc(DATA.student.name)}</h2>${lines([
        ['Student ID', '', DATA.student.id],
        ['Programme', '', DATA.student.programme],
        ['Email', '', DATA.student.email],
        ['Phone', '', DATA.student.phone]
      ])}
      <h2>Sign-in</h2>${state.signedWith ? `<p>You signed in with ${esc(state.signedWith)}.</p>` : ''}<p>${has ? 'This device has a passkey, so you can sign in with Face ID.' : 'No passkey on this device yet. One is created the first time you use Face ID, if the browser allows it.'}</p>${has ? '<button class="btn ghost" data-act="dropPasskey">Forget this passkey</button>' : ''}
      <label class="switch"><span>Lock when I close the app<small>Asks for Face ID each time you open it</small></span><input type="checkbox" role="switch" id="lock" data-change="lock" ${state.lock ? 'checked' : ''}></label>
      <h2>Your data</h2>${menu('privacy', 't-shield', 'Privacy and Consent', state.consent ? 'You agreed on ' + shortDate(new Date(state.consent)) : 'Not agreed yet')}<button class="item" data-act="exportData">${icon('t-save')}<span>Download My Data</span>${icon('i-down', 'arrow')}</button>${menu('delete-data', 't-bin', 'Delete My Data')}<p class="note">Tickets, applications and chats in this prototype stay in this browser only.</p>
      <h2>About</h2>${menu('system', 't-pc', 'How UniKL Pro works')}<button class="btn ghost" data-act="reset">Reset the prototype</button><button class="btn" data-act="logout">Log out</button></div>`
    };
  },
  changes() {
    return {
      title: 'What’s new',
      up: 'home',
      html: `<div class="pad">${DATA.changes.map(c => `<section class="card change"><h2>${c[0]}</h2><p><b>UniKL Link</b>${esc(c[2])}</p><p class="now"><b>UniKL Pro</b>${esc(c[3])}</p><small>Problem ${c[4]} in our report</small>${go(c[1], 'Try it', 'link')}</section>`).join('')}</div>`
    };
  },
  chat() {
    if (!state.chat.length)
      state.chat.push({
        bot: 1,
        html: asP(
          `Hi ${esc(DATA.student.name.split(' ')[0])}, I’m Terra. Ask me about your studies, fees or classes. I can also send a request to staff for you.`
        )
      });
    const chips = [
      'What is my attendance in Software Testing?',
      'What needs my attention?',
      'How much do I owe?',
      'What classes do I have tomorrow?',
      'What do I need for a CGPA of 3.35?',
      'When does course registration open?',
      'Is my attendance at risk in any subject?',
      'The Wi-Fi in Lab 1-1903 is not working'
    ];
    return {
      title: 'Ask Terra',
      up: 'home',
      chat: 1,
      html: '<div id="log" aria-live="polite"></div>',
      foot: `<div class="chips">${chips.map(c => `<button data-act="chip">${c}</button>`).join('')}</div><form id="ask" data-form="ask"><input id="q" aria-label="Your question" placeholder="Ask Terra" autocomplete="off" enterkeyhint="send" maxlength="300"><button>Send</button></form><p class="tiny">Simulated answers from sample data. <button class="link" data-act="clearChat">Clear chat</button></p>`,
      init: drawChat
    };
  }
};

/* Course registration: one panel for each tab */
const when = s => `<span class="nb">${DAYS[s.day].slice(0, 3)} ${clock(s.from)} to ${clock(s.to)}</span>`;
const groupRows = r => {
  const { lec, lab } = groupSlots(r);
  return `<dl class="groups"><div><dt>Lecture</dt><dd><b>${lec.group}</b> ${when(lec)}<br>${lec.room}</dd></div><div><dt>Lab</dt><dd>${lab ? `<b>${lab.room}</b> ${when(lab)}` : 'No lab'}</dd></div></dl>`;
};
const subjectHead = c => `<b>${esc(c.name)}</b><small>${c.code}, ${plural(c.credit, 'credit hour')}</small>`;
function groupChoice(name, label, list, id, note) {
  return `<fieldset class="choice"><legend>${label}</legend>${list
    .map(s => {
      const hit = clashWith(s);
      return `<label><input type="radio" name="${name}" value="${s[id]}" data-change="pickGroup" ${adding[name] === s[id] ? 'checked' : ''} ${hit ? 'disabled' : ''}><span><b>${s[id]}</b> ${when(s)}${note(s)}${hit ? `<small class="bad">Clashes with ${esc(offer(hit.code).name)}</small>` : ''}</span></label>`;
    })
    .join('')}</fieldset>`;
}
function addPanel() {
  const free = DATA.offered.filter(c => !state.subjects.some(r => r.code === c.code)),
    c = adding && offer(adding.code),
    full = c && creditTotal(state.subjects) + c.credit > DATA.maxCredits;
  const group = (label, list) =>
    list.length
      ? `<optgroup label="${label}">${list.map(o => `<option value="${o.code}"${o === c ? ' selected' : ''}>${esc(o.name)} (${o.credit})</option>`).join('')}</optgroup>`
      : '';
  return `<section class="panel"><form data-form="addSubject"><label class="f" for="subject">Subject<select id="subject" data-change="pickSubject"><option value="">Choose a subject</option>${group(
    'In your study plan',
    free.filter(o => o.planned)
  )}${group(
    'Other subjects',
    free.filter(o => !o.planned)
  )}</select></label>
    ${c ? `<b>${esc(c.name)}</b><p class="code">${c.code}, ${plural(c.credit, 'credit hour')}</p>` : ''}${c && !full ? groupChoice('lec', 'Lecture group', c.lectures, 'group', s => `<small>${s.room}</small>`) + (c.labs.length ? groupChoice('lab', 'Lab group', c.labs, 'room', () => '') : '<p class="note">This subject has no lab.</p>') : ''}
    ${c ? `<p id="addMsg" role="status"></p><button class="btn" id="addGo">Add subject</button>` : ''}</form></section>`;
}
function checkAdd() {
  if (!adding) return;
  const text = addProblem(adding);
  $('addMsg').textContent = text;
  $('addMsg').className =
    creditTotal(state.subjects) + offer(adding.code).credit > DATA.maxCredits || /same time|clash/.test(text) ? 'warn' : 'note';
  $('addMsg').hidden = !text;
  $('addGo').disabled = !!text;
}
function pendingPanel(open) {
  const list = state.subjects.filter(isPending);
  return `${list.map(r => `<div class="card subj"><span class="mark ${r.status}">${r.status === 'add' ? 'Add' : 'Drop'}</span><div>${subjectHead(offer(r.code))}</div>${groupRows(r)}${open ? `<p class="acts"><button class="link" data-act="approve" data-id="${r.code}">Demo: approve</button><button class="link" data-act="cancelRequest" data-id="${r.code}">Cancel request</button></p>` : ''}</div>`).join('') || '<p class="empty">Nothing is waiting for approval.</p>'}${open && list.length > 1 ? '<button class="btn ghost" data-act="approve">Demo: approve all</button>' : ''}`;
}
function registeredPanel(open) {
  const list = state.subjects.filter(isRegistered);
  return `${list.map(r => `<div class="card subj"><div>${subjectHead(offer(r.code))}</div>${r.status === 'drop' ? '<span class="mark drop">Drop pending</span>' : open ? `<button class="bin" data-act="dropSubject" data-id="${r.code}" aria-label="Drop ${esc(offer(r.code).name)}">${icon('i-bin')}</button>` : ''}${groupRows(r)}</div>`).join('') || '<p class="empty">Approved subjects will show here.</p>'}${list.length ? '<button class="btn ghost" data-act="nextTimetable">See these in My Timetable</button>' : ''}`;
}
function regNote() {
  const s = windowStatus('registration'),
    w = DATA.windows.registration;
  return s === 'open' ? 'Open now' : s === 'before' ? 'Opens ' + shortDate(w.open) : 'Closed';
}
const stepper = (names, at) =>
  `<ol class="stepper">${names.map((n, i) => `<li class="${i <= at ? 'on' : ''}" ${i === at ? 'aria-current="step"' : ''}>${n}</li>`).join('')}</ol>`;
const guessRequest = t =>
  /wi-?fi|network|internet/i.test(t)
    ? 'Wi-Fi or network'
    : /password/i.test(t)
      ? 'Password reset'
      : /card/i.test(t)
        ? 'Student card replacement'
        : /instal/i.test(t)
          ? 'Instalment plan'
          : /letter|document/i.test(t)
            ? 'Letter or document'
            : /leak|broken|repair|fix|air.?con|light/i.test(t)
              ? 'Repair'
              : 'Something else';
const noResult = (text, extra) => `<div class="notice">${icon('t-none')}<h2>No Result Found</h2><p>${text}</p>${extra}</div>`;
const faqList = qs => qs.map(q => fold(esc(q[0]), `<p>${answer(q[1])}</p>`)).join('');
function faqBody() {
  if (faqText.trim()) {
    const hits = searchFaq(faqText).slice(0, 8);
    return hits.length
      ? hits.map(f => fold(`${esc(f.q)}<small>${esc(f.cat)}, ${esc(f.topic)}</small>`, `<p>${answer(f.a)}</p>`)).join('')
      : noResult(
          `No question matches “${esc(faqText)}”. Try other words.`,
          `<button class="btn" data-act="askTerra" data-id="${esc(faqText)}">Ask Terra instead</button>`
        );
  }
  if (!faqScope)
    return DATA.faq
      .map(
        (c, i) =>
          `<details class="fold cat" name="faq"><summary>${icon(c[1])}<div>${esc(c[0])}</div>${icon('i-down', 'arrow')}</summary><div class="body">${go('faq-' + i, 'View All', 'sub1')}${Object.keys(
            c[2]
          )
            .map((t, j) => go(`faq-${i}-${j}`, esc(t), 'sub1'))
            .join('')}</div></details>`
      )
      .join('');
  const [i, j] = faqScope.split('-').map(Number),
    c = DATA.faq[i],
    topics = Object.entries(c[2]);
  if (!topics.length)
    return (
      `<h2>${esc(c[0])}</h2>` +
      noResult(
        'There are no questions here yet.',
        (c[0] === 'Convocation' ? go('faq-0-4', 'Convocation questions in Academic') : '') + go('chat', 'Ask Terra', 'btn ghost')
      )
    );
  const one = topics[j];
  return one
    ? `<h2>${esc(one[0])}</h2>${faqList(one[1])}`
    : `<h2>${esc(c[0])}</h2>` + topics.map(([t, qs]) => `<h3>${esc(t)}</h3>${faqList(qs)}`).join('');
}
