/* Documents are described once here. "parts" is the phone view. "sheet" is the A4 page, used on screen and in the PDF.
   A sheet has pages of blocks: a table, a list of fields, or text. Widths are in points, 495 across. */
const groupName = c => c.replace(' #', '');
const planRows = () =>
  DATA.plan.map(([y, m, code, name, credit, group, need], i) => {
    const term = DATA.past.find(s => s.courses.some(c => c[0] === code)),
      moved = DATA.transfer.some(c => c[0] === code),
      now = course(code);
    return {
      no: i + 1,
      y: y || '',
      m: m || '',
      code,
      name,
      credit,
      group,
      need,
      term: term ? term.name : now ? DATA.semester.name : '',
      status: term ? 'PASS' : moved ? 'CT' : now ? 'ST' : '',
      gained: term || moved ? credit : ''
    };
  });
const planDone = () =>
  Object.entries(DATA.planNeeds).map(([g, need]) => [
    g,
    need,
    planRows()
      .filter(r => groupName(r.group) === g && r.gained)
      .reduce((s, r) => s + r.credit, 0)
  ]);
const amount = n => n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dashDate = d => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }).replace(/ /g, '-').toUpperCase();
function ledger() {
  let bal = 0,
    n = 0;
  const rows = [
    ...DATA.invoices.flatMap(i => [
      [i.date, i.no, `Tuition Fees Invoice Generated for ${i.code}`, i.amount],
      ...i.paid.map(p => [p[0], 'RNDEMO0' + i.no.slice(-2), `Payment for Tuition Fees Invoice ${i.code}`, -p[1]])
    ]),
    ...DATA.penalties.flatMap((p, k) => [
      [p.date, 'PCDEMO0' + (k + 1), p.name, p.amount],
      ...(p.paid ? [[p.date, 'RPDEMO0' + (k + 1), 'Payment for ' + p.name.toLowerCase(), -p.paid]] : [])
    ])
  ].sort((a, b) => a[0] - b[0]);
  return rows.map(r => ({
    no: ++n,
    date: r[0],
    doc: r[1],
    text: r[2],
    debit: Math.max(0, r[3]),
    credit: Math.max(0, -r[3]),
    balance: (bal += r[3])
  }));
}
/* Whole ringgit in Malay words, for the bank slip */
function inWords(n) {
  const d = ['', 'SATU', 'DUA', 'TIGA', 'EMPAT', 'LIMA', 'ENAM', 'TUJUH', 'LAPAN', 'SEMBILAN'],
    part = (k, one, many) => (k ? [k === 1 ? one : d[k] + ' ' + many] : []);
  const th = Math.floor(n / 1000),
    h = Math.floor((n % 1000) / 100),
    r = n % 100,
    t = Math.floor(r / 10),
    u = r % 10;
  return [
    ...part(th, 'SERIBU', 'RIBU'),
    ...part(h, 'SERATUS', 'RATUS'),
    ...(t === 1 ? [u === 0 ? 'SEPULUH' : u === 1 ? 'SEBELAS' : d[u] + ' BELAS'] : [...(t ? [d[t] + ' PULUH'] : []), ...(u ? [d[u]] : [])])
  ].join(' ');
}
const student = DATA.student,
  upper = s => String(s).toUpperCase();

const DOCS = {
  planner: () => {
    const rows = planRows(),
      done = planDone(),
      all = rows.reduce((s, r) => s + r.credit, 0),
      got = done.reduce((s, r) => s + r[2], 0),
      need = done.reduce((s, r) => s + r[1], 0);
    const head = {
      fields: [
        ['Institute', 'MALAYSIAN INSTITUTE OF INFORMATION TECHNOLOGY'],
        ['Programme', upper(student.programme)],
        ['Student ID', student.id],
        ['Name', upper(student.name)],
        ['Intake Sem', student.intake],
        ['Acad Sem', student.semester],
        ['Status', 'In Study'],
        ['Total Credit to Graduate', student.required],
        ['Elective', DATA.planNeeds.ELECTIVE],
        ['Academic Advisor', upper(student.advisor)]
      ]
    };
    const table = list => ({
      head: 'Study Plan - Subjects',
      cols: ['', 'Year', 'Sem', 'Subject', 'Name', 'Credit', 'Category', 'Pre-Requisite', 'Semester', 'Status', 'Credit Gained'],
      w: [18, 22, 20, 46, 142, 28, 48, 56, 56, 28, 31],
      rows: list.map(r => [r.no, r.y, r.m, r.code, upper(r.name), r.credit, r.group, r.need, upper(r.term), r.status, r.gained])
    });
    const summary = [
      ['Cumulative Credits Taken (CCT)', got],
      ['Cumulative Credits Gain (CCG)', got],
      ['Total Credits to Graduate (TCG)', student.required],
      ['Credits Transfer (CT)', credits(DATA.transfer)],
      ['Total Credits Passed from Other Results', 0],
      ['Semester Credit Taken (SCT)', currentCredits()],
      ['Current Student Status', 'In Study - Not Yet Completed']
    ];
    const mpu = [
      ['Malaysian', 1, 'Hubungan Etnik (MPU3113)', 3],
      ['', 2, 'Tamadun Islam & Tamadun Asia (TITAS) (MPU3123)', 3],
      ['', 3, 'Technopreneurship (MPU3232) / Innovation Management (MPU3242)', 2],
      ['', 4, 'Isu-isu Kontemporari Muslim di Malaysia (MPU3333) / Culture and Lifestyle in Malaysia (MPU3343)', 3],
      ['', 5, 'Co-curriculum 2 (MPU34**)', 2],
      ['International', 1, 'Malaysian Studies (MPU3173)', 3],
      ['', 2, 'Bahasa Melayu Komunikasi 3 (MPU3143)', 3],
      ['', 3, 'Technopreneurship (MPU3232)', 2],
      ['', 4, 'Culture and Lifestyle in Malaysia (MPU3343)', 3],
      ['', 5, 'Co-curriculum 2 (MPU34**)', 2]
    ];
    const abbr = [
      ['UCS', 'University Compulsory Subjects'],
      ['UCS(L)', 'University Compulsory Subjects (Foreign Language Options)'],
      ['MPW', 'Matapelajaran Wajib - MQA Compulsory Subjects (Effective for Intake before September 2013)'],
      ['MPU', 'Matapelajaran Umum - MQA Requirements subjects (Effective From Intake September 2013)'],
      ['FYP', 'Final Year Project'],
      ['INTRA', 'Industrial Training']
    ];
    const legend =
      'Legend/Note: CT - Credit Transfer, Rpt - Repeat, NC - not counted in the Cumm Credits Gain, R - Exempted, but need Replacement, ST - Subject is currently taken, # - Option Subject\nFrom intake September 2013 only.\nMPU34** - choice subjects. Require to pass only ONE subject';
    const group = (title, list, state) => ({
      head: title,
      rows: list.map(r => [
        r.name,
        `${r.code}, ${r.credit} Cr, ${r.group}${r.term ? ', ' + r.term : ''}${r.need ? `. Needs ${r.need.split(' ').join(', ')}` : ''}`,
        state || r.status
      ])
    });
    return {
      title: 'Study Planner',
      back: 'courses',
      summary: [
        ['Credits earned', `${earned()} of ${student.required}`],
        ['This semester', currentCredits()],
        ['Status', 'In Study']
      ],
      parts: [
        {
          head: 'Completion status',
          rows: done.map(r => [r[0], `${r[1]} credits required`, `${r[2]} done`]),
          total: ['Total', `${got} of ${need}`]
        },
        group(
          `Current: ${DATA.semester.name}`,
          rows.filter(r => r.status === 'ST')
        ),
        group(
          'Still to take',
          rows.filter(r => !r.status && !['ELECTIVE #', 'MPU #', 'UCS(L) #'].includes(r.group)),
          '-'
        ),
        group(
          'Option subjects (#)',
          rows.filter(r => !r.status && ['ELECTIVE #', 'MPU #', 'UCS(L) #'].includes(r.group)),
          'Option'
        ),
        ...DATA.past.map(s =>
          group(
            'Completed: ' + s.name,
            rows.filter(r => r.status === 'PASS' && r.term === s.name)
          )
        ),
        group(
          'Credit transfer',
          rows.filter(r => r.status === 'CT')
        ),
        { head: 'Summary', rows: summary.map(r => [r[0], '', r[1]]) },
        {
          head: 'Abbreviations',
          rows: [...abbr.map(r => [r[0], r[1], '']), ['CT, ST, PASS', 'Credit transfer, currently taken, passed', '']]
        }
      ],
      sheet: {
        name: 'Study Plan',
        report: 'Report ID : PGR-DEMO',
        ...head,
        pages: [
          [table(rows.slice(0, 32))],
          [
            { ...table(rows.slice(32)), total: ['Total credits listed', all] },
            { text: legend, red: 1 },
            {
              head: 'Other Subjects',
              cols: ['Subject', 'Name', 'Credit', 'Semester', 'Repeat', 'Status', 'Indicator'],
              w: [70, 165, 50, 70, 45, 45, 50],
              rows: [['', '', '', '', '', '', '']]
            }
          ],
          [
            { head: 'SUMMARY', text: 'Report any discrepancies to Academic Services Institutes.' },
            { head: `Current Performance (Date: ${dashDate(today())})`, fields: summary },
            {
              text: 'Note:\n*CCG refers to all passed subjects including those NOT in the programme structure (Other Subjects). Refer to Academic Advisor on the Actual Total Credits accepted for graduation especially one year before expected date to complete study.'
            },
            {
              head: 'COMPLETION STATUS :',
              cols: ['CATEGORY', 'REQUIRED', 'COMPLETED'],
              w: [165, 165, 165],
              rows: [
                ...done.map(r => [r[0], r[1], r[2] || '']),
                ['TOTAL :', need, got],
                ['OTHER SUBJECTS', '', 0],
                ['BAHASA MELAYU (SPM) **', '-', '']
              ]
            },
            {
              head: 'ABBREVIATIONS : Subjects Categorisation for Self Monitoring of Study Completion',
              cols: ['', ''],
              w: [60, 435],
              rows: abbr
            },
            {
              text: '**Applicable for Malaysian Students (From Intake September 2013)\nStudents must register and pass subject MPU3213 Bahasa Kebangsaan A before graduation if attain grade D and E in Bahasa Melayu at SPM level and never passed Bahasa Kebangsaan A in their previous programme. Other conditions, refer to your Academic Advisor. Students under this category will graduate with additional of 3 credits on top of TCG.\nAdditional Information (Applicable From Intake September 2013 - January 2022):\n*National Requirements (MPU Subjects) for Bachelor Programmes - 13 Credits'
            },
            { cols: ['Category of Students', '', 'MPU Subjects', 'Credit'], w: [90, 20, 345, 40], rows: mpu },
            {
              cols: ['Checked by ( Student )', 'Verified by ( Academic Advisor / Authorised personnel )'],
              w: [247, 248],
              rows: [
                ['Signature :', 'Signature :'],
                [`Name : ${upper(student.name)} (${student.id})`, 'Name :'],
                ['Date :', 'Date :'],
                ['', 'Remark :']
              ]
            }
          ]
        ]
      }
    };
  },
  transfer: () => ({
    title: 'Credit Transfer',
    back: 'courses',
    summary: [
      ['Credits transferred', credits(DATA.transfer)],
      ['Courses', DATA.transfer.length],
      ['Status', 'Approved']
    ],
    parts: [{ head: 'Approved transfers', rows: DATA.transfer.map(c => [c[1], `${c[0]}, ${c[2]} Cr`, c[3]]) }],
    sheet: {
      pages: [
        [{ head: 'Approved transfers', cols: ['Code', 'Course', 'Credit', 'Previous course'], w: [70, 210, 50, 165], rows: DATA.transfer }]
      ]
    }
  }),
  results: () => ({
    title: 'Results Statement',
    back: 'results',
    summary: [
      ['CGPA', two(cgpaNow())],
      ['Credits earned', earned()],
      ['Semesters', DATA.past.length]
    ],
    parts: DATA.past.map((s, i) => ({
      head: `${s.name}: GPA ${two(gpa(s.courses))}, CGPA ${two(cgpaAt(i))}`,
      rows: s.courses.map(c => [c[1], `${c[0]}, ${c[2]} Cr`, c[3]])
    })),
    sheet: {
      pages: [
        DATA.past.map((s, i) => ({
          head: `${s.name}: GPA ${two(gpa(s.courses))}, CGPA ${two(cgpaAt(i))} (${standing(cgpaAt(i))})`,
          cols: ['Code', 'Course', 'Credit', 'Grade'],
          w: [80, 285, 60, 70],
          rows: s.courses
        }))
      ]
    }
  }),
  financial: () => {
    const rows = DATA.invoices.map(i => [
      i.no,
      `Tuition Fees Invoice Generated for ${i.code}`,
      rm(i.amount),
      rm(paidSum(i.paid)),
      rm(invoiceDue(i))
    ]);
    return {
      title: 'Financial Statement',
      back: 'financial',
      summary: [
        ['Billed', rm(DATA.invoices.reduce((s, i) => s + i.amount, 0))],
        ['Paid', rm(DATA.invoices.reduce((s, i) => s + paidSum(i.paid), 0))],
        ['Balance', rm(feesDue())]
      ],
      parts: [
        {
          head: 'Tuition fee invoices',
          rows: DATA.invoices.map((i, k) => [i.sem, `${i.no}. Billed ${rows[k][2]}, paid ${rows[k][3]}`, rows[k][4]]),
          total: ['Balance to pay', rm(feesDue())]
        }
      ],
      sheet: {
        pages: [
          [
            {
              head: 'Tuition fee invoices',
              cols: ['Invoice', 'Description', 'Billed', 'Paid', 'Balance'],
              w: [80, 205, 70, 70, 70],
              rows,
              total: ['Balance to pay', rm(feesDue())]
            }
          ]
        ]
      }
    };
  },
  student: () => {
    const list = ledger(),
      bal = list[list.length - 1].balance;
    return {
      title: 'Student Statement',
      back: 'financial-statement',
      summary: [
        ['Balance', rm(bal)],
        ['Transactions', list.length],
        ['Status', 'Active']
      ],
      parts: [
        {
          head: 'Transactions, newest first',
          rows: [...list]
            .reverse()
            .map(r => [r.text, `${shortDate(r.date)}, ${r.doc}`, r.credit ? '- ' + rm(r.credit) : rm(r.debit), 'Balance ' + rm(r.balance)]),
          total: ['Balance to pay', rm(bal)]
        }
      ],
      sheet: {
        name: 'CUSTOMER STATEMENT',
        fields: [
          ['Student Name', upper(student.name)],
          ['ID No', student.id],
          ['Address', upper(student.address)],
          ['Date', shortDate(today())],
          ['Parent / Guardian', upper(student.guardian)],
          ['Status', 'ACTIVE'],
          ['Sponsor Reference No', student.sponsor],
          ['IC No', student.ic],
          ['Course', upper(student.programme)],
          ['Intake Semester', student.intake]
        ],
        pages: [
          [
            {
              cols: ['Bil', 'Date', 'Document No', 'Description', 'Debit', 'Credit', 'Balance'],
              w: [24, 56, 72, 178, 55, 55, 55],
              rows: list.map(r => [r.no, dashDate(r.date), r.doc, r.text, amount(r.debit), amount(r.credit), amount(r.balance)]),
              total: ['Balance to pay', rm(bal)]
            }
          ]
        ]
      }
    };
  },
  clearance: () => {
    const fine = d => DATA.penalties.filter(p => p.dept === d && p.amount > p.paid),
      sum = (l, k) => l.reduce((s, p) => s + p[k], 0);
    const line = (code, name, dept) => {
      const l = fine(dept);
      return l.length
        ? [code, name, l.map(p => p.name).join(', '), rm(sum(l, 'amount')), rm(sum(l, 'paid')), rm(sum(l, 'amount') - sum(l, 'paid'))]
        : [code, name, 'No outstanding', '', '', ''];
    };
    const a = [
      line('LIBRARY', 'Library', 'Library'),
      line('SDCL', 'Student Development and Campus Lifestyle', 'SDCL'),
      line('ADMIN', 'Administration', 'Admin'),
      [
        'FINANCE',
        'Finance',
        feesDue() ? 'Other Fees' : 'No outstanding',
        feesDue() ? 'Refer Student Statement' : '',
        '',
        feesDue() ? rm(feesDue()) : ''
      ]
    ];
    const b = [
      [
        'CL',
        'Campus Lifestyle',
        swfDue() ? 'SWF loan' : 'No outstanding',
        swfDue() ? rm(DATA.swf.amount) : '',
        swfDue() ? rm(paidSum(DATA.swf.paid)) : '',
        swfDue() ? rm(swfDue()) : ''
      ]
    ];
    const phone = l => l.map(r => [r[1], r[2] + (r[4] ? `. ${r[3]}, paid ${r[4]}` : ''), r[5] || 'RM 0.00']),
      sheet = l => l.map(r => [r[0], ...r.slice(2)]);
    const cols = ['DEPARTMENT', 'ITEM', 'AMOUNT', 'PAID', 'OUTSTANDING'],
      w = [75, 190, 90, 65, 75];
    const end = 'Kindly make immediate payment to avoid barring. For any enquiry, please contact respective department.';
    return {
      title: 'Clearance Statement',
      back: 'financial-statement',
      summary: [
        ['Still to clear', rm(outstanding())],
        ['Status', outstanding() ? 'Not cleared' : 'Cleared'],
        ['Deposit', rm(student.deposit)]
      ],
      parts: [
        {
          head: 'Section A: Fees / Penalties',
          note: 'Payment made to Finance',
          rows: phone(a),
          total: ['Total', rm(feesDue() + finesDue())]
        },
        {
          head: 'Section B: Student Welfare Fund',
          note: 'Payment made to Campus Lifestyle',
          rows: phone(b),
          total: ['Total', rm(swfDue())]
        },
        { head: 'Total to clear', rows: [], total: ['Sections A and B', rm(outstanding())], after: end }
      ],
      sheet: {
        name: 'CLEARANCE STATEMENT',
        fields: [
          ['Student Name', upper(student.name)],
          ['Student ID', student.id],
          ['IC No', student.ic],
          ['Student', 'Active'],
          ['Contact No.', student.phone],
          ['Program', upper(student.programme)],
          ['Address', student.address],
          ['Deposit', 'RM ' + student.deposit],
          ['Bank Name', '-'],
          ['Bank Acc No.', '-']
        ],
        pages: [
          [
            {
              head: 'SECTION A: FEES / PENALTIES',
              note: 'Payment made to Finance',
              cols,
              w,
              rows: sheet(a),
              total: ['Total', rm(feesDue() + finesDue())]
            },
            {
              head: 'SECTION B: STUDENT WELFARE FUND',
              note: 'Payment made to Campus Lifestyle',
              cols,
              w,
              rows: sheet(b),
              total: ['Total', rm(swfDue())]
            },
            { total: ['TOTAL', rm(outstanding())] },
            { text: end },
            { text: `This document is computer generated. No signature is required.     Generated on ${shortDate(today())}` }
          ]
        ]
      }
    };
  },
  slip: () => {
    const inv = openInvoice() || DATA.invoices[0],
      due = invoiceDue(inv) || inv.amount,
      serial = 'DEMO-SERIAL';
    const detail = [
      ['Program / Programme', student.programme],
      ['No Kad Pengenalan / IC No *', student.ic],
      ['No ID Pelajar / Student ID No *', student.id],
      ['No Invois / Invoice No *', inv.no],
      ['Nama / Name *', student.name],
      ['Student Ctc No', student.phone]
    ];
    const warn = '** PERINGATAN : SILA PASTIKAN NOMBOR SIRI / SERIAL NO DITULIS DI SLIP BANK ASAL.',
      or =
        'ATAU Bayaran boleh dibuat melalui CIMBClicks dengan menggunakan maklumat di atas. Payment To : UniKL(Campus)\n* BAGI PELAJAR BARU YANG TIADA "NO ID PELAJAR/STUDENT ID NO" SILA MASUKKAN NO. KAD PENGENALAN DALAM CIMBClicks.\n* Indicate compulsory field.';
    return {
      title: 'Bank Slip Guide',
      back: 'pay-guide',
      summary: [
        ['Pay', rm(due)],
        ['Invoice no', inv.no]
      ],
      parts: [
        {
          head: 'Write this on the slip',
          rows: [
            ['Nama / Name', '', 'Akaun Pungutan UniKL (sample)'],
            ['Ringgit Malaysia', '', inWords(due) + ' SAHAJA'],
            ['No Siri / Serial No **', '', serial],
            ['Tuition Fees', '', rm(due)]
          ],
          total: ['* Total', rm(due)]
        },
        { head: 'Butir Pelajar / Student Detail', rows: detail.map(d => [d[0], '', d[1]]) },
        { head: 'Peringatan / Reminder', rows: [], after: warn + '\n' + or }
      ],
      sheet: {
        name: 'PANDUAN MENGISI SLIP BANK (COLLECT SERVICE)',
        report: 'SIMPANAN WANG TUNAI / CASH DEPOSIT (COLLECT SERVICE)',
        fields: [
          ['No Akaun / Account No.', ''],
          ['Cawangan / Branch', ''],
          ['Nama / Name', 'AKAUN PUNGUTAN UNIKL (SAMPLE)'],
          ['No Siri / Serial No **', serial],
          ['Ringgit Malaysia', inWords(due) + ' SAHAJA']
        ],
        pages: [
          [
            {
              note: 'SILA TULIS AMAUN BAGI SETIAP DENOMINASI DI KOTAK YANG BERKENAAN / PLEASE WRITE AMOUNT FOR EACH DENOMINATION IN THE BOX PROVIDED',
              cols: ['DENOMINASI / DENOMINATION', 'KEPINGAN / PIECES', 'RM', 'SEN'],
              w: [165, 130, 130, 70],
              rows: [
                ...[100, 50, 20, 10, 5, 2, 1].map(n => ['RM ' + n, '', '', '']),
                ['SYILING', '', '', ''],
                ['JUMLAH / TOTAL', '', '', '']
              ]
            },
            {
              head: 'CETAKAN KOMPUTER / COMPUTER VALIDATION. COLLECTION SERVICE',
              cols: ['TELER / TELLER', 'PEGAWAI / OFFICER'],
              w: [247, 248],
              rows: [['', '']]
            },
            {
              text: 'PERINGATAN: Keratan ini adalah diakui sah apabila terdapat cetakan komputer oleh pihak bank.\nREMINDER: This counter foil is valid provided it bears a computer validation by the bank.'
            },
            { head: 'BUTIR PELAJAR / STUDENT DETAIL', fields: detail.map(d => [d[0], upper(d[1])]) },
            { cols: ['', ''], w: [395, 100], rows: [['TUITION FEES', amount(due)]], total: ['* TOTAL', amount(due)] },
            { head: warn, text: or }
          ]
        ]
      }
    };
  }
};
const sheetFields = d =>
  d.sheet.fields || [
    ['Name', student.name],
    ['Student ID', student.id],
    ['Programme', student.programme]
  ];
const SAMPLE = 'Sample only. Student project prototype with made-up data. Not an official document.';

const keep = t => esc(t).replace(/(- )?RM [\d,.]+/g, '<span class="nb">$&</span>');
function docHtml(d) {
  return `<div class="paper"><p class="who">${esc(student.name)}, ${esc(student.id)}<br>${esc(student.programme)}</p>
    <dl class="sum">${d.summary.map(s => `<div><dt>${esc(s[0])}</dt><dd>${esc(s[1])}</dd></div>`).join('')}</dl>
    ${d.parts.map(p => `<section><h2>${esc(p.head)}</h2>${p.note ? `<p class="who">${esc(p.note)}</p>` : ''}<ul class="lines">${p.rows.map(r => `<li><div><b>${esc(r[0])}</b>${r[1] ? `<small>${keep(r[1])}</small>` : ''}</div>${r[2] === '' ? '' : `<div class="end"><b>${keep(r[2])}</b>${r[3] ? `<small>${keep(r[3])}</small>` : ''}</div>`}</li>`).join('')}</ul>${p.total ? `<p class="total"><span>${esc(p.total[0])}</span><b>${esc(p.total[1])}</b></p>` : ''}${p.after ? `<p class="who">${answer(p.after)}</p>` : ''}</section>`).join('')}</div>`;
}

/* The A4 page on screen, 595 by 842 points */
function sheetHtml(d, n) {
  const s = d.sheet,
    kv = f => `<dl>${f.map(x => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>`;
  const table = b =>
    `<table><colgroup>${b.w.map(w => `<col style="width:${w}px">`).join('')}</colgroup>${b.cols.some(Boolean) ? `<thead><tr>${b.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>` : ''}<tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c) || '&nbsp;'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  return `<div class="a4"><p class="stamp">${SAMPLE}</p><p class="org">UniKL Pro <span>(sample)</span></p>${s.report ? `<p>${esc(s.report)}</p>` : ''}<h2>${esc(s.name || d.title)}</h2><p class="pg">${shortDate(today())}<br>Page ${n + 1} of ${s.pages.length}</p>${kv(sheetFields(d))}
    ${s.pages[n].map(b => `<section>${b.head ? `<h3>${esc(b.head)}</h3>` : ''}${b.note ? `<p>${esc(b.note)}</p>` : ''}${b.fields ? kv(b.fields) : ''}${b.cols ? table(b) : ''}${b.text ? `<p class="${b.red ? 'red' : ''}">${esc(b.text).replace(/\n/g, '<br>')}</p>` : ''}${b.total ? `<p class="tot"><b>${esc(b.total[0])}</b><b>${esc(b.total[1])}</b></p>` : ''}</section>`).join('')}</div>`;
}

/* A small PDF writer: Helvetica text and lines on A4 pages, no library needed. */
function docPdf(d) {
  const s = d.sheet,
    pages = [];
  let ops = [],
    y = 0;
  const clean = t =>
    String(t)
      .replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[^\x20-\x7e]/g, '-')
      .replace(/[\\()]/g, '\\$&');
  const text = (x, t, size = 9, bold, at = y) =>
    t !== '' && ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${x} ${at} Td (${clean(t)}) Tj ET`);
  const line = at => ops.push(`0.6 G 50 ${at} m 545 ${at} l S`);
  const size = t => [...String(t)].reduce((n, c) => n + (/[A-Z#&@%mwMW]/.test(c) ? 0.7 : /[ilIj.,:;'()|\- /]/.test(c) ? 0.31 : 0.55), 0);
  const wrap = (t, width, pt) =>
    String(t)
      .split('\n')
      .flatMap(p => {
        const out = [''];
        for (const w of p.split(' ')) {
          const last = out[out.length - 1],
            next = last ? last + ' ' + w : w;
          if (last && size(next) * pt > width) out.push(w);
          else out[out.length - 1] = next;
        }
        return out;
      });
  const newPage = () => {
    if (ops.length) {
      text(470, `Page ${pages.length + 1} of TOTAL`, 8, 0, 795);
      pages.push(ops);
    }
    ops = [];
    y = 795;
  };
  const room = n => {
    if (y - n < 45) newPage();
  };
  const para = (t, pt = 8, bold) => {
    for (const l of wrap(t, 495, pt)) {
      room(pt + 3);
      text(50, l, pt, bold);
      y -= pt + 3;
    }
  };
  const fields = list => {
    for (const f of list) {
      const v = wrap(f[1], 330, 8);
      room(v.length * 11);
      text(50, f[0], 8, 1);
      v.forEach(l => {
        text(210, l, 8);
        y -= 11;
      });
      if (!v.length) y -= 11;
    }
  };
  s.pages.forEach(blocks => {
    newPage();
    text(50, 'UniKL Pro (sample)', 11, 1);
    y -= 13;
    text(50, `Printed ${shortDate(new Date())}. ${SAMPLE}`, 7);
    y -= 18;
    if (s.report) {
      text(50, s.report, 8);
      y -= 14;
    }
    text(50, s.name || d.title, 14, 1);
    y -= 16;
    fields(sheetFields(d));
    y -= 4;
    line(y + 8);
    for (const b of blocks) {
      y -= 8;
      room(50);
      if (b.head) para(b.head, 9, 1);
      if (b.note) para(b.note, 7);
      if (b.fields) fields(b.fields);
      if (b.cols) {
        const pt = b.cols.length > 8 ? 6 : 7.5,
          xs = b.w.map((_, i) => 50 + b.w.slice(0, i).reduce((a, c) => a + c, 0));
        const row = (r, bold) => {
          const cells = r.map((c, i) => wrap(c, b.w[i] - 4, pt)),
            h = Math.max(...cells.map(c => c.length)) * (pt + 1.5) + 3;
          room(h);
          cells.forEach((c, i) => c.forEach((l, k) => text(xs[i], l, pt, bold, y - k * (pt + 1.5))));
          y -= h;
          line(y + pt + 0.5);
        };
        if (b.cols.some(Boolean)) row(b.cols, 1);
        b.rows.forEach(r => row(r));
      }
      if (b.text) para(b.text, 7.5);
      if (b.total) {
        y -= 3;
        room(14);
        text(50, b.total[0], 9, 1);
        text(460, b.total[1], 9, 1);
        y -= 12;
      }
    }
  });
  newPage();
  const objs = [
    '<</Type/Catalog/Pages 2 0 R>>',
    `<</Type/Pages/Kids[${pages.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}]/Count ${pages.length}>>`,
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>',
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold>>'
  ];
  for (const p of pages) {
    const body = p.join('\n').replace('of TOTAL', 'of ' + pages.length);
    objs.push(
      `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${objs.length + 2} 0 R>>`,
      `<</Length ${body.length}>>stream\n${body}\nendstream`
    );
  }
  let out = '%PDF-1.4\n';
  const at = [];
  objs.forEach((o, i) => {
    at.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = out.length;
  return (
    out +
    `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${objs.length + 1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`
  );
}
const framed = () => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};
const savePdf = d => saveFile(d.title.replace(/ /g, '-') + '.pdf', docPdf(d), 'application/pdf');
function saveFile(name, content, type) {
  if (framed()) return toast('Downloads work on the website version.');
  const a = document.createElement('a'),
    url = URL.createObjectURL(new Blob([content], { type }));
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  toast('Saving ' + a.download);
}
