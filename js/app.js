/* Navigation, forms and buttons. */
const $ = id => document.getElementById(id);
let afterSignIn = 'home',
  shown = '',
  image = null,
  imageName = '',
  busy = false,
  afterSheet = null,
  toastTimer = 0,
  toastAt = 0;

function toast(text, undo) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  if (undo) {
    const b = document.createElement('button');
    b.textContent = 'Undo';
    b.onclick = () => {
      t.hidden = true;
      undo();
    };
    t.append(b);
  }
  toastAt = undo ? Infinity : Date.now();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(
    () => {
      t.hidden = true;
    },
    undo ? 7000 : 3000
  );
}
function sheet(ico, title, text, after = null, locked = false) {
  $('toast').hidden = true;
  $('sIcon').firstElementChild.setAttribute('href', '#' + ico);
  $('sIcon').classList.remove('scan');
  $('sTitle').textContent = title;
  $('sText').textContent = text;
  $('sBody').replaceChildren();
  afterSheet = after;
  $('sClose').hidden = locked;
  $('sheet').hidden = false;
  if (!locked) $('sClose').focus({ preventScroll: true });
}
function closeSheet() {
  $('sheet').hidden = true;
  const f = afterSheet;
  afterSheet = null;
  f?.();
}
function openDesk(on) {
  $('deskMenu').hidden = $('shade').hidden = !on;
  $('deskBtn').setAttribute('aria-expanded', on);
  $('deskBtn')
    .querySelector('use')
    .setAttribute('href', on ? '#i-x' : '#i-agent');
}

function findScreen(route) {
  if (SCREENS[route]) return [SCREENS[route]];
  /* The longest matching name wins, so "course-reg-pending" opens course-reg and not course */
  for (let i = route.lastIndexOf('-'); i > 0; i = route.lastIndexOf('-', i - 1))
    if (SCREENS[route.slice(0, i)]) return [SCREENS[route.slice(0, i)], route.slice(i + 1)];
  return [SCREENS.home];
}
/* Draws the screen named in the address. Keeps the scroll position when the same screen is redrawn. */
function render() {
  let route = location.hash.slice(1) || 'home';
  if (!state.signedIn && route !== 'lecturer') {
    if (route !== 'login') afterSignIn = route;
    route = 'login';
  }
  if (state.signedIn && route === 'login') route = 'home';
  const same = route === shown,
    top = $('main').scrollTop;
  /* A message about the last screen goes with it. One with Undo stays, and so does one sent along with this change of screen. */
  if (!same && Date.now() - toastAt > 300) $('toast').hidden = true;
  if (!same) {
    stopCamera();
    stopRelease();
    clearInterval(classTimer);
    image = null;
    newAlerts = null;
    $('sheet').hidden = true;
    if (!route.startsWith('course-reg')) adding = null;
    docA4 = false;
    docPage = docZoom = 0;
    clearView = false;
  }
  shown = route;
  openDesk(false);
  document.body.classList.toggle('lecturer', route === 'lecturer');
  $('login').hidden = route !== 'login';
  $('app').hidden = route === 'login';
  if (route === 'login') {
    document.title = 'UniKL Pro demo';
    return;
  }
  const [fn, arg] = findScreen(route),
    s = fn(arg);
  document.title = s.title + ' | UniKL Pro demo';
  $('app').className = 'view' + (s.home ? ' is-home' : '') + (s.chat ? ' is-chat' : '');
  $('hTitle').textContent = s.title;
  $('back').hidden = !s.up;
  if (s.up) $('back').href = '#' + s.up;
  /* Home shows all three icons, every other screen only the home icon */
  $('hHome').hidden = !state.signedIn;
  $('hBell').hidden = $('hOut').hidden = !s.home;
  $('main').innerHTML = s.html;
  $('foot').innerHTML = s.foot || '';
  $('foot').hidden = !s.foot;
  $('desk').hidden = $('tag').hidden = !s.home;
  badge();
  s.init?.();
  if (!s.chat && route !== 'calendar') $('main').scrollTop = same ? top : 0;
  live = s.live ? state.tickets.map(ticketStage).join() : null;
}
function badge() {
  const n = state.signedIn ? unread().length : 0;
  $('dot').hidden = !n;
  $('dot').textContent = n;
  $('hBell').setAttribute('aria-label', n ? `Notifications, ${n} new` : 'Notifications');
}
let live = null;
setInterval(() => {
  if (!state.signedIn) return;
  badge();
  if (live !== null && live !== state.tickets.map(ticketStage).join()) render();
}, 3000);
const visit = route => {
  if (location.hash === '#' + route) render();
  else location.hash = route;
};
function signIn(how) {
  state.signedIn = true;
  state.signedWith = how;
  preview = '';
  save();
  $('sheet').hidden = true;
  const r = afterSignIn;
  afterSignIn = 'home';
  visit(r);
}

/* Notifications: clear one by swiping it, or the whole older group with the X */
function clearAlerts(ids, text) {
  if (!ids.length) return;
  state.cleared = [...new Set([...state.cleared, ...ids])].slice(-80);
  save();
  render();
  toast(text, () => {
    state.cleared = state.cleared.filter(id => !ids.includes(id));
    save();
    if (shown === 'alerts' || shown === 'home') render();
    else badge();
  });
}
/* Laptop view: shrink the iPhone-size screen until the whole phone fits the window */
const phone = document.querySelector('.phone'),
  phoneScale = () => phone.getBoundingClientRect().width / phone.offsetWidth || 1;
function fitPhone() {
  const tall = Number(getComputedStyle(document.documentElement).getPropertyValue('--phone-h')) + 24;
  phone.style.setProperty('--fit', Math.min(1, (innerHeight - 24) / tall));
}
addEventListener('resize', fitPhone);
fitPhone();
function tick() {
  const d = new Date();
  $('clock').textContent = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
}
tick();
setInterval(tick, 10000);
let swipe = null,
  swiped = false;
function endSwipe(e) {
  if (!swipe || e.pointerId !== swipe.id) return;
  const { row, card, dx, at, on } = swipe;
  swipe = null;
  if (!on) return;
  row.classList.remove('moving');
  const quick = Math.abs(dx) > 40 && Math.abs(dx) / (e.timeStamp - at) > 0.6;
  if (e.type === 'pointercancel' || !(Math.abs(dx) > row.offsetWidth * 0.35 || quick)) {
    card.style.transform = '';
    return;
  }
  card.style.transform = `translateX(${dx > 0 ? 110 : -110}%)`;
  row.classList.add('gone');
  setTimeout(() => {
    if (row.isConnected) clearAlerts([row.dataset.id], 'Notification cleared');
  }, 200);
}
document.addEventListener('pointerdown', e => {
  swiped = false;
  const card = e.target.closest('.swipe:not(.gone) > .alert');
  if (!card || swipe || !e.isPrimary || e.button) return;
  swipe = { id: e.pointerId, row: card.parentElement, card, x: e.clientX, y: e.clientY, dx: 0, at: e.timeStamp, on: false };
});
document.addEventListener('pointermove', e => {
  if (!swipe || e.pointerId !== swipe.id) return;
  const dx = e.clientX - swipe.x,
    dy = e.clientY - swipe.y;
  if (!swipe.on) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
      swipe = null;
      return;
    }
    if (Math.abs(dx) < 8) return;
    swipe.on = swiped = true;
    swipe.row.classList.add('moving');
    swipe.card.setPointerCapture(e.pointerId);
  }
  swipe.dx = dx / phoneScale();
  swipe.card.style.transform = `translateX(${swipe.dx}px)`;
});
document.addEventListener('pointerup', endSwipe);
document.addEventListener('pointercancel', endSwipe);
document.addEventListener('dragstart', e => {
  if (e.target.closest?.('.swipe')) e.preventDefault();
});
document.addEventListener(
  'click',
  e => {
    if (swiped && e.detail && e.target.closest('.swipe')) {
      e.preventDefault();
      e.stopPropagation();
    }
    swiped = false;
  },
  true
);

/* Chat */
function drawChat() {
  const log = $('log');
  if (!log) return;
  log.innerHTML =
    state.chat
      .map((m, i) =>
        m.bot
          ? `<div class="m bot">${m.html}${m.ticket ? ticketCard(m, i) : ''}${m.links ? `<div class="links">${m.links.map(l => go(l[1], esc(l[0]), 'chip')).join('')}</div>` : ''}</div>`
          : `<div class="m me">${asP(esc(m.text))}</div>`
      )
      .join('') + (busy ? '<div class="m bot typing">Terra is checking your records…</div>' : '');
  $('main').scrollTop = $('main').scrollHeight;
}
function ticketCard(m, i) {
  const t = m.ticket;
  if (m.sent) return `<div class="draft"><b>${m.sent} sent</b><a href="#ticket-${m.sent}">Follow this ticket</a></div>`;
  if (m.dropped) return '<p class="tiny">Not sent.</p>';
  return `<div class="draft"><small>${t.type} to ${t.service}</small><b>${esc(t.title)}</b><div class="two"><button class="btn" data-act="sendDraft" data-id="${i}">Send</button><button class="btn ghost" data-act="editDraft" data-id="${i}">Edit</button></div><button class="link" data-act="dropDraft" data-id="${i}">Don’t send</button></div>`;
}
function ask(text) {
  text = text.trim();
  if (!text || busy) return;
  state.chat.push({ text });
  busy = true;
  drawChat();
  setTimeout(() => {
    busy = false;
    state.chat.push({ bot: 1, ...(state.consent ? terraReply : terraWithoutConsent)(text) });
    state.chat = state.chat.slice(-60);
    save();
    drawChat();
  }, 650);
}

/* CGPA calculator */
function calcCgpa() {
  const rows = DATA.courses.map(c => [c.code, c.name, c.credit, expected[c.code] || 'B']);
  $('outG').textContent = two(gpa(rows));
  $('outC').textContent = two(gpa([...pastRows(), ...rows]));
  calcTarget();
}
function calcTarget() {
  const t = Number($('target').value.replace(',', '.')),
    g = neededGpa(t);
  $('need').innerHTML =
    !$('target').value.trim() || !(t > 0 && t <= 4)
      ? 'Enter a target from 0.01 to 4.00.'
      : g > 4
        ? `A CGPA of ${two(t)} is not possible this semester, even with straight As.`
        : g <= 0
          ? 'You will reach this target whatever your results are.'
          : `You need a GPA of <b>${two(Math.ceil(g * 100 - 1e-6) / 100)}</b> this semester.`;
}

/* Photo: made smaller in the browser before it is kept with a ticket */
async function readImage(input) {
  const f = input.files[0];
  if (!f) return;
  const url = URL.createObjectURL(f),
    img = new Image();
  try {
    img.src = url;
    await img.decode();
    const k = Math.min(1, 480 / Math.max(img.width, img.height)),
      c = document.createElement('canvas');
    c.width = img.width * k;
    c.height = img.height * k;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    image = c.toDataURL('image/jpeg', 0.7);
    imageName = f.name;
    $('shot').src = image;
    $('shot').hidden = $('unshot').hidden = false;
  } catch {
    toast('That file could not be opened as a photo.');
  }
  URL.revokeObjectURL(url);
}

const ACTIONS = {
  clearAlert: id => clearAlerts([id], 'Notification cleared'),
  clearOld: () => {
    const ids = shownAlerts()
      .filter(a => !newAlerts.has(a.id))
      .map(a => a.id);
    clearAlerts(ids, `${plural(ids.length, 'older notification')} deleted`);
  },
  pdf: id => savePdf(DOCS[id]()),
  docView: id => {
    docA4 = id === 'a4';
    docPage = docZoom = 0;
    render();
    $('main').scrollTop = 0;
  },
  docPage: id => {
    docPage += Number(id);
    render();
    $('main').scrollTop = 0;
  },
  docZoom: id => {
    docZoom *= Number(id) > 0 ? 1.3 : 1 / 1.3;
    zoomDoc();
  },
  clearView: () => {
    clearView = !clearView;
    render();
  },
  watch: id => {
    state.watch[id] = !state.watch[id];
    if (state.watch[id]) state.reminders[id] = true;
    save();
    render();
    toast(state.watch[id] ? `We will remind you in Notifications. It opens on ${shortDate(DATA.windows[id].open)}.` : 'Reminder cancelled');
  },
  preview: id => {
    preview = id;
    adding = null;
    render();
  },
  ttDay: id => {
    ttDay = Number(id);
    render();
  },
  cancelSem: () => {
    const old = [state.semesterReg, state.subjects];
    state.semesterReg = null;
    state.subjects = [];
    save();
    render();
    toast('Registration cancelled', () => {
      [state.semesterReg, state.subjects] = old;
      save();
      render();
    });
  },
  /* Demo only: stands in for the staff member who approves requests. With no id it approves everything. */
  approve: id => {
    const due = state.subjects.filter(r => isPending(r) && (!id || r.code === id)),
      one = due.length === 1 && due[0];
    const text = one
      ? `${offer(one.code).name} ${one.status === 'add' ? 'is registered' : 'has been dropped'}`
      : `${due.length} requests approved`;
    state.subjects = state.subjects.filter(r => !(due.includes(r) && r.status === 'drop'));
    due.forEach(r => {
      r.status = 'ok';
    });
    save();
    render();
    toast(text);
  },
  dropSubject: id => {
    const r = state.subjects.find(r => r.code === id);
    r.status = 'drop';
    save();
    render();
    toast(`Request to drop ${offer(id).name} sent`);
  },
  cancelRequest: id => {
    const r = state.subjects.find(r => r.code === id);
    if (r.status === 'drop') r.status = 'ok';
    else state.subjects = state.subjects.filter(x => x !== r);
    save();
    render();
    toast('Request cancelled');
  },
  nextTimetable: () => {
    ttSem = DATA.windows.registration.name;
    ttWeek = 1;
    ttDay = nextSlots()[0].day;
    visit('timetable');
  },
  cantScan: () =>
    sheet(
      'i-info',
      'Can’t scan?',
      'Move closer, wipe the lens and scan the newest code. If it still fails, tell your lecturer before class ends so they can mark you present.'
    ),
  simScan: () => showScan(readCode(makeCode($('simCourse').value))),
  startClass: () => startClass($('lecCourse').value),
  endClass,
  cancelLeave: id => {
    state.leaves = state.leaves.filter(l => l.ref !== id);
    save();
    render();
    toast('Application withdrawn');
  },
  cancelRes: () => {
    state.residential = null;
    save();
    render();
    toast('Application withdrawn');
  },
  copy: async id => {
    try {
      await navigator.clipboard.writeText(id);
      toast('Copied ' + id);
    } catch {
      toast('Copy did not work. The number is ' + id);
    }
  },
  instalment: () => {
    draft = {
      type: 'Service Request',
      service: 'Financial',
      request: 'Instalment plan',
      title: `Instalment plan for ${DATA.semester.name} fees`,
      text: ''
    };
    visit('desk-Service-Request');
  },
  closeTicket: id => {
    state.tickets.find(t => t.ref === id).stage = 3;
    save();
    render();
    toast('Ticket resolved');
  },
  reopenTicket: id => {
    state.tickets.find(t => t.ref === id).stage = 2;
    save();
    render();
    toast('Ticket reopened');
  },
  removeImage: () => {
    image = null;
    $('image').value = '';
    $('shot').hidden = $('unshot').hidden = true;
  },
  askTerra: id => {
    visit('chat');
    setTimeout(() => ask(id), 60);
  },
  chip: (_, el) => ask(el.textContent),
  clearChat: () => {
    state.chat = [];
    terra.topic = terra.code = '';
    save();
    render();
  },
  sendDraft: id => {
    const m = state.chat[id],
      t = m.ticket;
    m.sent = addTicket(t.type, t.service, t.title, [
      ['Message', t.text],
      ['Sent by', 'Terra, for ' + DATA.student.name]
    ]).ref;
    save();
    drawChat();
    badge();
  },
  editDraft: id => {
    draft = { ...state.chat[id].ticket };
    visit('desk-' + draft.type.replace(/ /g, '-'));
  },
  dropDraft: id => {
    state.chat[id].dropped = 1;
    save();
    drawChat();
  },
  dropPasskey: () => {
    forgetPasskey();
    render();
    toast('Passkey forgotten here. You can also delete it in your phone’s password settings.');
  },
  toggleService,
  pickLoad,
  runRelease,
  noticeLang: id => {
    noticeLang = id;
    render();
  },
  consent: toggleConsent,
  exportData,
  reset: () => {
    state = { ...freshState(), signedIn: true, signedWith: state.signedWith };
    expected = {};
    preview = '';
    faqText = '';
    save();
    visit('home');
    toast('The prototype is back to its starting data');
  },
  logout: () => {
    state.signedIn = false;
    state.signedWith = '';
    preview = '';
    afterSignIn = 'home';
    save();
    visit('login');
  }
};
const CHANGES = {
  ttSem: v => {
    ttSem = v;
    render();
  },
  ttWeek: v => {
    ttWeek = Number(v);
    render();
  },
  grade: (v, el) => {
    expected[el.dataset.id] = v;
    calcCgpa();
  },
  leaveCourse: v => visit('leave-' + v),
  paid: (_, el) => {
    $('semGo').disabled = !el.checked;
  },
  sure: (_, el) => {
    $('delGo').disabled = !el.checked;
  },
  pickSubject: v => {
    adding = v ? { code: v, lec: '', lab: '' } : null;
    render();
    $('subject').focus({ preventScroll: true });
  },
  pickGroup: (v, el) => {
    adding[el.name] = v;
    checkAdd();
  },
  reminder: (_, el) => {
    state.reminders[el.dataset.id] = el.checked;
    save();
    render();
  },
  lock: (_, el) => {
    state.lock = el.checked;
    save();
  }
};
const INPUTS = {
  faq: v => {
    faqText = v;
    $('faqOut').innerHTML = faqBody();
  },
  target: calcTarget,
  deskTitle: v => {
    const box = $('tips');
    if (!box) return;
    const hits = searchFaq(v)
      .filter(f => f.score >= 1.5 && f.cover >= 0.5)
      .slice(0, 2);
    box.innerHTML = hits.length
      ? '<p class="note">This may already answer you:</p>' + hits.map(f => fold(esc(f.q), `<p>${answer(f.a)}</p>`)).join('')
      : '';
  }
};
const FORMS = {
  ask: f => {
    if (busy) return;
    const q = f.querySelector('input');
    ask(q.value);
    q.value = '';
  },
  addSubject: () => {
    if (!adding || addProblem(adding)) return;
    state.subjects.push({ ...adding, status: 'add' });
    const { name } = offer(adding.code);
    adding = null;
    save();
    render();
    toast(`${name} is waiting for approval`);
  },
  deleteData,
  sem: () => {
    state.semesterReg = Date.now();
    save();
    render();
  },
  res: f => {
    const v = Object.fromEntries(new FormData(f));
    state.residential = { hostel: v.rsHostel, room: v.rsRoom, date: v.rsDate, note: v.rsNote, at: Date.now() };
    save();
    render();
    toast('Application sent');
  },
  leave: f => {
    const v = Object.fromEntries(new FormData(f));
    if (v.lvReason === 'Medical' && !image) return toast('Add a photo of your medical certificate.');
    const ref = 'LV-' + (1001 + Math.max(0, ...state.leaves.map(l => Number(l.ref.slice(3)) - 1000)));
    state.leaves.unshift({
      ref,
      code: v.lvCourse,
      date: v.lvDate,
      reason: v.lvReason,
      note: v.lvNote,
      file: image ? imageName : '',
      at: Date.now()
    });
    save();
    sheet('i-ok', 'Leave application sent', `${ref} is waiting for your lecturer.`, () => visit('leave-history'));
  },
  desk: f => {
    const type = f.dataset.type,
      v = Object.fromEntries(new FormData(f)),
      details = Object.entries(v)
        .filter(([k, x]) => !['service', 'title', 'anon'].includes(k) && x.trim())
        .map(([k, x]) => [k, k === 'Date' || k === 'Needed by' ? shortDate(fromKey(x)) : x.trim()]);
    if (type === 'Suggestion') details.push(['Sent as', v.anon ? 'Anonymous' : DATA.student.name]);
    const t = addTicket(type, v.service, v.title.trim(), details, image);
    sheet('i-ok', `${type === 'Lodge Complaint' ? 'Complaint' : type} sent`, `Your ticket number is ${t.ref}.`, () =>
      visit('ticket-' + t.ref)
    );
  }
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b && ACTIONS[b.dataset.act]) ACTIONS[b.dataset.act](b.dataset.id, b);
});
document.addEventListener('change', e => {
  const f = e.target;
  if (f.id === 'image') return readImage(f);
  CHANGES[f.dataset.change]?.(f.value, f);
});
document.addEventListener('input', e => INPUTS[e.target.dataset.input]?.(e.target.value));
document.addEventListener('submit', e => {
  e.preventDefault();
  FORMS[e.target.dataset.form]?.(e.target);
});
$('faceBtn').onclick = faceLogin;
$('msBtn').onclick = microsoftLogin;
$('demoBtn').onclick = () => signIn('Sample account');
$('sClose').onclick = closeSheet;
$('shade').onclick = () => openDesk(false);
/* A mouse wheel scrolls up and down, so turn it sideways over the row of suggested questions */
document.addEventListener(
  'wheel',
  e => {
    const row = e.target.closest?.('.chips');
    if (row && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      row.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  },
  { passive: false }
);
$('deskBtn').onclick = () => openDesk($('deskMenu').hidden);
$('deskMenu').innerHTML = [
  ['History', 'tickets', 'i-past'],
  ['Enquiry', 'desk-Enquiry', 'i-ask'],
  ['Suggestion', 'desk-Suggestion', 'i-pen'],
  ['Lodge Complaint', 'desk-Lodge-Complaint', 'i-bang'],
  ['Service Request', 'desk-Service-Request', 'i-plus']
]
  .map(o => `<a href="#${o[1]}"><span>${o[0]}</span><i>${icon(o[2])}</i></a>`)
  .join('');
window.addEventListener('hashchange', render);
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('sheet').hidden && (!$('sClose').hidden || $('msNo'))) closeSheet();
  else if (!$('deskMenu').hidden) {
    openDesk(false);
    $('deskBtn').focus();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopCamera();
  else if (shown === 'scan') startCamera();
});

loadState();
if (state.lock) state.signedIn = false;
render();

/* Browsers can keep an old copy of this page for a few minutes, so load the newest version once if there is one. */
const pageVersion = text => text.match(/js\/app\.js\?v=(\d+)/)?.[1];
fetch(location.pathname, { cache: 'no-store' })
  .then(r => (r.ok ? r.text() : ''))
  .then(text => {
    const newest = pageVersion(text);
    if (!newest || +newest <= +pageVersion(document.documentElement.innerHTML) || sessionStorage.getItem('uniklpro-update') === newest)
      return;
    sessionStorage.setItem('uniklpro-update', newest);
    location.reload();
  })
  .catch(() => {
    /* offline or blocked: keep the copy we have */
  });
