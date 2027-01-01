/* How the full app is built: separate services behind one mobile API, extra copies at busy times,
   and one release for Android and iOS. Everything here is simulated in the browser. */
const SERVICES = [
  {
    id: 'login',
    name: 'Login',
    does: 'Signs students in and gives the app a pass that the mobile API checks on every request.',
    opens: [['Profile and Security', 'account']],
    call: 'GET /v1/session',
    reply: () => ({ student: DATA.student.id, signedInWith: state.signedWith || 'Sample account', canRead: 'own records only' }),
    down: 'Nobody new can sign in. Students who are already signed in can keep using the app.'
  },
  {
    id: 'results',
    name: 'Results',
    does: 'Keeps grades, GPA and CGPA. Sends them as data, so the phone can show them without opening a PDF.',
    opens: [['My Results', 'results']],
    call: 'GET /v1/results/summary',
    reply: () => ({ cgpa: two(cgpaNow()), creditsEarned: earned(), semesters: DATA.past.length }),
    down: 'Results can’t be opened for now.'
  },
  {
    id: 'finance',
    name: 'Finance',
    does: 'Keeps invoices, payments, fines and the SWF loan.',
    opens: [['Financial', 'financial']],
    call: 'GET /v1/finance/balance',
    reply: () => ({ currency: 'MYR', fees: feesDue(), fines: finesDue(), swfLoan: swfDue() }),
    down: 'Fees and statements can’t be opened for now.'
  },
  {
    id: 'attendance',
    name: 'Attendance',
    does: 'Checks each QR scan and works out the percentage for every subject.',
    opens: [
      ['Attendance', 'attendance'],
      ['Self-Attend', 'scan']
    ],
    call: 'GET /v1/attendance/ISB38104',
    reply: () => {
      const a = attendance('ISB38104');
      return { subject: 'ISB38104', attended: a.present, held: a.held, percent: a.pct };
    },
    down: 'QR scans and attendance records wait until it is back.'
  },
  {
    id: 'registration',
    name: 'Registration',
    does: 'Opens and closes registration, checks clashes and the credit limit, and holds requests for approval.',
    opens: [['Course Registration', 'course-reg']],
    call: 'GET /v1/registration/window',
    reply: () => {
      const w = DATA.windows.registration;
      return { semester: w.name, opens: dayKey(w.open), closes: dayKey(w.close), maxCredits: DATA.maxCredits };
    },
    down: 'Students can’t add or drop subjects for now.'
  }
];
/* Made-up loads: how many copies of each service run, in the order above */
const LOADS = {
  normal: {
    label: 'Normal day',
    online: '400',
    copies: [2, 2, 2, 2, 2],
    text: 'Two copies of each service run, so one can fail or be updated while the other answers.'
  },
  results: {
    label: 'Results day',
    online: '6,000',
    copies: [5, 8, 2, 2, 2],
    text: 'Everyone checks their results at once. Only Login and Results get more copies.'
  },
  registration: {
    label: 'Registration',
    online: '5,000',
    copies: [5, 2, 4, 2, 9],
    text: 'Students pay and pick subjects at the same time, so Login, Finance and Registration get more copies.'
  }
};
const STEPS = [
  ['Save the change', 'A developer saves new code for the app or for one service.'],
  ['Run the tests', 'Every test runs by itself. One failure stops the update.'],
  ['Check security', 'The code and its libraries are scanned for known weaknesses.'],
  ['Build both apps', 'Android and iOS are built from the same code.'],
  ['Release together', 'Both go to Google Play and the App Store at the same time.']
];
let stopped = '',
  load = 'normal',
  patch = 0,
  release = null,
  releaseTimer = 0;

function toggleService(id) {
  stopped = stopped === id ? '' : id;
  render();
}
function pickLoad(id) {
  load = id;
  render();
}
/* Leaving the screen ends a release that is still running */
function stopRelease() {
  clearInterval(releaseTimer);
  if (release && !release.ended) release = null;
}
function runRelease(kind) {
  clearInterval(releaseTimer);
  release = { at: 0, fails: kind === 'fail', ended: '' };
  render();
  releaseTimer = setInterval(() => {
    if (release.fails && release.at === 1) release.ended = 'fail';
    else if (++release.at === STEPS.length) {
      release.ended = 'ok';
      patch++;
    }
    if (release.ended) clearInterval(releaseTimer);
    render();
  }, 900);
}

const SYSTEM_TABS = {
  services: () => ({
    band: [
      ['Services running', `${SERVICES.length - (stopped ? 1 : 0)} <small>/ ${SERVICES.length}</small>`],
      ['Mobile API', 'v1']
    ],
    html: `<div class="arch"><div class="node app"><b>UniKL Pro app</b><small>Android and iOS</small></div><div class="node api"><b>Mobile API</b><small>Checks the sign-in on every request, then passes it to one service</small></div>
      <div class="branch">${SERVICES.map(s => {
        const off = stopped === s.id;
        return fold(
          `<b>${s.name}</b><span class="mark ${off ? 'drop' : 'add'}">${off ? 'Stopped' : 'Running'}</span>`,
          `<p>${s.does}</p><p>It has its own database. Used by ${s.opens.map(o => go(o[1], o[0], 'url')).join(' and ')}.</p><p class="api1"><small>The app asks</small><code>${s.call}</code><small>The service answers</small><code>${off ? '503 Service unavailable' : esc(JSON.stringify(s.reply(), null, 1).replace(/[{}"]/g, '').trim().replace(/\n\s*/g, '\n'))}</code></p><button class="btn ghost" data-act="toggleService" data-id="${s.id}">Demo: ${off ? 'start' : 'stop'} ${s.name}</button>${off ? `<p class="warn" role="status">${s.down} The other four services still work.</p>` : ''}`,
          off
        );
      }).join('')}</div></div>
      <p class="note">Each service runs and is updated separately. Open one and stop it to see what happens to the rest.</p>`
  }),
  busy: () => {
    const l = LOADS[load];
    return {
      band: [
        ['Students online', l.online],
        ['Copies running', l.copies.reduce((a, b) => a + b)]
      ],
      html: `<div class="seg" role="group" aria-label="Kind of day">${Object.entries(LOADS)
        .map(([id, x]) => `<button data-act="pickLoad" data-id="${id}" aria-pressed="${id === load}">${x.label}</button>`)
        .join('')}</div><p class="busyText" role="status">${l.text}</p>
      <ul class="lines copies">${SERVICES.map((s, i) => `<li><b>${s.name}</b><span aria-hidden="true">${'<i></i>'.repeat(2)}${'<i class="extra"></i>'.repeat(l.copies[i] - 2)}</span><small>${l.copies[i]} copies</small></li>`).join('')}</ul>
      <p class="note">The darker blocks are the two copies that always run. Extra copies start when a service gets busy and switch off when the rush ends.</p>`
    };
  },
  updates: () => {
    const r = release,
      running = r && !r.ended,
      version = '1.0.' + patch;
    return {
      band: [
        ['Android', version],
        ['iOS', version]
      ],
      html: `<ol class="pipe">${STEPS.map((s, i) => {
        const failed = r?.ended === 'fail' && i === r.at,
          cls = !r ? '' : failed ? 'failed' : i < r.at ? 'done' : i === r.at ? 'now' : '';
        return `<li class="${cls}"${cls === 'now' ? ' aria-current="step"' : ''}><b>${s[0]}</b><small>${failed ? 'A test failed, so the update stopped here.' : s[1]}</small></li>`;
      }).join('')}</ol>
      <p class="${r?.ended === 'fail' ? 'warn' : 'note'}" role="status">${
        running
          ? `Working on version 1.0.${patch + 1}…`
          : r?.ended === 'ok'
            ? `Version ${version} went out to Android and iOS together.`
            : r?.ended === 'fail'
              ? `The faulty update never reached students. They stay on version ${version}.`
              : 'Each update goes through these steps by itself, so small fixes can go out often.'
      }</p>
      <button class="btn" data-act="runRelease" data-id="ok"${running ? ' disabled' : ''}>Demo: release an update</button><button class="btn ghost" data-act="runRelease" data-id="fail"${running ? ' disabled' : ''}>Demo: release one with a fault</button>`
    };
  }
};
SCREENS.system = (tab = 'services') => {
  const tabs = [
    ['services', 'Services'],
    ['busy', 'Busy Times'],
    ['updates', 'Updates']
  ];
  if (!SYSTEM_TABS[tab]) tab = 'services';
  const { band, html } = SYSTEM_TABS[tab]();
  return {
    title: 'How UniKL Pro works',
    up: 'home',
    html:
      info(band) +
      `<nav class="tabs three" aria-label="How UniKL Pro works">${tabs.map(t => `<a href="#system-${t[0]}" ${t[0] === tab ? 'aria-current="page"' : ''}>${t[1]}</a>`).join('')}</nav><p class="demo simNote">This is the design for the full app. The prototype runs in your browser, so the services and numbers here are simulated.</p><div class="pad">${html}</div>`
  };
};
