/* Privacy notice in English and Bahasa Malaysia, consent, a copy of the data, and deletion. */
const PRIVACY = {
  en: {
    agreed: d => `You agreed to this notice on ${d}.`,
    not: 'You have not agreed to this notice. Terra can’t read your records, and reminders are off.',
    agree: 'I agree',
    withdraw: 'Withdraw my consent',
    sample: 'Sample notice written for this prototype. It is not UniKL’s privacy policy.',
    parts: [
      ['What we keep', 'Your student profile, results, attendance, fees, applications, Service Desk tickets and chats with Terra.'],
      [
        'Why we keep it',
        'To run your studies and answer your requests. With your consent, Terra reads your records to answer you, and the app reminds you about fees, attendance and dates.'
      ],
      ['Who can see it', 'You, and the staff who handle your request. Each part of the app can read only the data it needs.'],
      ['How long we keep it', 'Only as long as your studies or the law need it. After that it is destroyed.'],
      [
        'Your choices',
        'You can see your data, correct it through the Service Desk, download a copy, or withdraw your consent at any time. You can also delete what you added in the app.'
      ],
      [
        'If data is leaked',
        'We report it to the Personal Data Protection Commissioner within 72 hours. If it could seriously harm you, we tell you within 7 days of that report.'
      ]
    ]
  },
  ms: {
    agreed: d => `Anda bersetuju dengan notis ini pada ${d}.`,
    not: 'Anda belum bersetuju dengan notis ini. Terra tidak boleh membaca rekod anda dan peringatan dimatikan.',
    agree: 'Saya bersetuju',
    withdraw: 'Tarik balik persetujuan saya',
    sample: 'Notis contoh untuk prototaip ini sahaja. Ini bukan dasar privasi UniKL.',
    parts: [
      [
        'Data yang kami simpan',
        'Profil pelajar, keputusan, kehadiran, yuran, permohonan, tiket Service Desk dan perbualan anda dengan Terra.'
      ],
      [
        'Sebab kami menyimpannya',
        'Untuk menguruskan pengajian anda dan menjawab permintaan anda. Dengan persetujuan anda, Terra membaca rekod anda untuk menjawab soalan, dan aplikasi mengingatkan anda tentang yuran, kehadiran dan tarikh penting.'
      ],
      [
        'Siapa yang boleh melihatnya',
        'Anda, dan kakitangan yang menguruskan permintaan anda. Setiap bahagian aplikasi hanya boleh membaca data yang diperlukannya.'
      ],
      ['Tempoh simpanan', 'Hanya selagi diperlukan untuk pengajian anda atau oleh undang-undang. Selepas itu, data dimusnahkan.'],
      [
        'Pilihan anda',
        'Anda boleh melihat data anda, membetulkannya melalui Service Desk, memuat turun salinan, atau menarik balik persetujuan pada bila-bila masa. Anda juga boleh memadam apa yang anda tambah dalam aplikasi.'
      ],
      [
        'Jika data bocor',
        'Kami melaporkannya kepada Pesuruhjaya Perlindungan Data Peribadi dalam masa 72 jam. Jika kebocoran itu boleh menyebabkan kemudaratan serius kepada anda, kami memaklumkan anda dalam masa 7 hari selepas laporan itu.'
      ]
    ]
  }
};
let noticeLang = 'en';

SCREENS.privacy = () => {
  const t = PRIVACY[noticeLang],
    date =
      state.consent &&
      new Date(state.consent).toLocaleDateString(noticeLang === 'ms' ? 'ms-MY' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
  return {
    title: 'Privacy and Consent',
    up: 'account',
    html: `<div class="seg" role="group" aria-label="Language"><button data-act="noticeLang" data-id="en" aria-pressed="${noticeLang === 'en'}">English</button><button data-act="noticeLang" data-id="ms" lang="ms" aria-pressed="${noticeLang === 'ms'}">Bahasa Malaysia</button></div>
      <div class="pad" lang="${noticeLang}">${t.parts.map((p, i) => fold(`<b class="blue">${p[0]}</b>`, `<p>${p[1]}</p>`, !i)).join('')}
      <p class="${state.consent ? 'note' : 'warn'}" role="status">${state.consent ? t.agreed(date) : t.not}</p>
      <button class="btn ${state.consent ? 'ghost' : ''}" data-act="consent">${state.consent ? t.withdraw : t.agree}</button><p class="note">${t.sample}</p></div>`
  };
};
function toggleConsent() {
  state.consent = state.consent ? null : Date.now();
  save();
  render();
  toast(state.consent ? 'Thank you. Terra and reminders are on.' : 'Consent withdrawn. Terra and reminders are off.');
}
/* Without consent Terra does not look at the record. General FAQ answers still work. */
function terraWithoutConsent(text) {
  const best = searchFaq(text)[0],
    links = [['Open Privacy and Consent', 'privacy']];
  return {
    html:
      (best && best.score >= 1.6 && best.cover >= 0.6 ? asP(`<b>${esc(best.q)}</b>`) + asP(answer(best.a)) : '') +
      asP('I can’t read your records because you have not agreed to the privacy notice. I can still answer general questions.'),
    links
  };
}

const chatCount = () => state.chat.filter(m => m.text && !m.bot).length;
SCREENS['delete-data'] = () => ({
  title: 'Delete My Data',
  up: 'account',
  html: `<form class="pad" data-form="deleteData"><h2>What will be deleted</h2>${lines([
    ['Questions to Terra', 'With the answers', chatCount()],
    ['Service Desk tickets', 'With their photos', state.tickets.length],
    ['Leave applications', '', state.leaves.length],
    ['Accommodation application', '', state.residential ? 1 : 0],
    ['Passkey on this device', '', savedPasskey() ? 1 : 0],
    ['Reminder choices and consent', '', 'All']
  ])}<h2>What stays</h2><p>Your results, attendance, fees and course registration stay, because the university needs them for your studies.</p>
    <p>${'<button type="button" class="link" data-act="exportData">Download a copy first</button>'}</p>
    <label class="tick"><input type="checkbox" id="sure" required data-change="sure"><span>I understand that this can’t be undone.</span></label><button class="btn danger" id="delGo" disabled>Delete my data</button></form>`
});
function deleteData() {
  const { semesterReg, subjects, scans, nextTicket } = state;
  state = { ...freshState(), semesterReg, subjects, scans, nextTicket, tickets: [], leaves: [], consent: null };
  forgetPasskey();
  expected = {};
  draft = null;
  faqText = preview = '';
  terra.topic = terra.code = '';
  afterSignIn = 'home';
  save();
  location.hash = 'login';
  render();
  sheet(
    'i-ok',
    'Your data was deleted',
    'You are signed out. To bring the sample data back, sign in and use Reset the prototype on your profile.'
  );
}
/* A copy in JSON, a format other systems can read */
function exportData() {
  const { name, id, programme, institute, semester, email, phone, address } = DATA.student;
  const copy = {
    note: 'Made-up data from a student project prototype. Not an official UniKL record.',
    exported: new Date().toISOString(),
    profile: { name, id, programme, institute, semester, email, phone, address },
    consentGiven: state.consent ? new Date(state.consent).toISOString() : null,
    cgpa: two(cgpaNow()),
    results: DATA.past.map(s => ({
      semester: s.name,
      subjects: s.courses.map(c => ({ code: c[0], name: c[1], credit: c[2], grade: c[3] }))
    })),
    attendance: DATA.courses.map(c => {
      const a = attendance(c.code);
      return { code: c.code, name: c.name, attended: a.present, held: a.held, percent: a.pct };
    }),
    fees: {
      outstanding: outstanding(),
      invoices: DATA.invoices.map(i => ({ no: i.no, semester: i.sem, amount: i.amount, balance: invoiceDue(i) }))
    },
    registration: { confirmed: state.semesterReg && new Date(state.semesterReg).toISOString(), subjects: state.subjects },
    accommodation: state.residential,
    leave: state.leaves,
    tickets: state.tickets.map(t => ({ ...t, stage: STAGES[ticketStage(t)] })),
    questionsToTerra: state.chat.filter(m => m.text && !m.bot).map(m => m.text),
    reminders: state.reminders
  };
  saveFile('UniKL-Pro-my-data.json', JSON.stringify(copy, null, 2), 'application/json');
}
