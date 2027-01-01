/* Terra, the assistant. It finds the topic of a question, reads the student's record
   and builds the reply. When something needs a person, it drafts a Service Desk ticket. */
const terra = { topic: '', code: '' };
const asP = t => `<p>${t}</p>`;
const money = rows => `<ul class="mini">${rows.map(r => `<li><span>${esc(r[0])}</span><b>${esc(r[1])}</b></li>`).join('')}</ul>`;
const bar = c => {
  const a = attendance(c.code);
  return `<li class="at-${a.level}"><span>${esc(c.name)}</span><b>${a.pct}%</b>${track(a)}</li>`;
};

const TOPICS = [
  ['register', /regist|daftar|add.?(and|or|\/)?.?drop/],
  ['residential', /hostel|resident|accommodat|accomodat|asrama/],
  ['disciplinary', /disciplin|misconduct/],
  ['ticket', /ticket|my (request|complaint|enquiry|enquiries)|service desk/],
  ['leave', /\bleave\b|\bcuti\b|\bmc\b|medical cert/],
  ['swf', /\bswf\b|welfare/],
  ['fine', /\bfines?\b|penalt|denda/],
  ['fees', /\bfees?\b|\bowe|outstanding|\bpay|invoice|balance|yuran|hutang|bayar|tuition/],
  ['target', /(need|get|reach|target|achieve).*(cgpa|gpa|pointer)|(cgpa|gpa|pointer).*(need|reach|target)/],
  ['results', /cgpa|\bgpa\b|pointer|result|grade|keputusan|did i pass/],
  ['credits', /credit|graduat|study plan|planner|kredit/],
  ['exam', /\bexams?\b|examination|\bfinals\b|final week|peperiksaan|revision/],
  ['attendance', /attend|absen|kehadiran|\bmiss(ed|ing)?\b|barred|below|80 ?%|\bskip/],
  ['timetable', /class|timetable|schedule|today|tomorrow|lecture|\blab\b|kelas|jadual|esok|hari ini|\broom\b/],
  ['week', /which week|what week|current week|minggu/],
  ['alerts', /attention|remind|notif|urgent|alert|important|to.?do/]
];
/* Words that mean something is wrong or the student wants a person to act */
const PROBLEM =
  /not work|n.t work|broken|can.?not|can.t|cant |unable|fail|error|slow|leak|dirty|noisy|spoil|rosak|tak boleh|problem|issue|lost|locked out|no (wifi|wi-fi|water|internet)/;
const ACT = /raise|lodge|submit|report|complain|suggest|request|\bfix\b|replace|reset|talk to|speak to|contact|ticket for|repair/;

function draftTicket(text) {
  const q = text.toLowerCase();
  const type = /complain|dirty|noisy|rude|unfair/.test(q)
    ? 'Lodge Complaint'
    : /suggest|idea|should have|would be (nice|good|better)/.test(q)
      ? 'Suggestion'
      : PROBLEM.test(q) || /reset|replace|\bfix\b|request|repair/.test(q)
        ? 'Service Request'
        : 'Enquiry';
  const service = /wi-?fi|password|vle|login|log in|internet|network|email|\bapp\b|qr|scan/.test(q)
    ? 'ICT Services'
    : /hostel|\broom\b|accommodat/.test(q)
      ? 'Residential'
      : /fee|pay|invoice|refund|ptptn|instal/.test(q)
        ? 'Financial'
        : /librar|book/.test(q)
          ? 'Library'
          : /toilet|air.?con|parking|light|leak|lift|cafe|classroom|projector|chair|gym/.test(q)
            ? 'Facilities'
            : /course|class|regist|lecturer|result|grade|exam|attend/.test(q)
              ? 'Academic'
              : 'Others';
  const title = text
    .replace(/^(hi|hello|please|terra|can you|could you|i want to|i would like to|i need to)[, ]+/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return { type, service, title: (title.charAt(0).toUpperCase() + title.slice(1)).slice(0, 90), text };
}

function terraReply(text) {
  const q = ' ' + text.toLowerCase().replace(/’/g, "'") + ' ';
  const named = DATA.courses.find(c => c.match.test(q) || q.includes(c.code.toLowerCase()));
  const low = DATA.courses.filter(c => attendanceLow(attendance(c.code)));
  let topic = (TOPICS.find(t => t[1].test(q)) || [''])[0];

  if (/^\s*(hi|hello|hey|salam|assalam\w*|good (morning|afternoon|evening))\b[\s!.a-z]{0,12}$/.test(q))
    return { html: asP(`Hi ${esc(DATA.student.name.split(' ')[0])}. What would you like to know?`) };
  if (/thank|terima kasih/.test(q)) return { html: asP('You’re welcome.') };
  if (/who are you|what are you|your name|are you (a |an )?(real|human|person|bot|ai|robot)/.test(q))
    return { html: asP('I’m Terra, the assistant in UniKL Pro. In this prototype my answers are simulated from a sample student record.') };
  if (/what can you|help me with what|^\s*help\s*$|what else/.test(q))
    return {
      html:
        asP('Ask me about attendance, classes, results, credits, fees, exams, registration, accommodation or your tickets.') +
        asP('If something is broken or you need staff to act, describe it and I’ll prepare a Service Desk ticket.')
    };

  /* Something to act on: draft a ticket, with the closest FAQ answer first if there is a good one */
  const wantsPerson =
    (ACT.test(q) && !/^\s*(how|when|what|where)/.test(q.trim()) && topic !== 'leave') || (PROBLEM.test(q) && !/if i can|what if/.test(q));
  if (wantsPerson && !(topic === 'ticket' && /status|my ticket|check/.test(q))) {
    const d = draftTicket(text),
      tip = searchFaq(text)[0];
    terra.topic = '';
    return {
      html:
        (tip && tip.score >= 1.5 && tip.cover >= 0.5 ? asP(answer(tip.a)) : '') +
        asP('I can send this to staff for you. Please check the details first.'),
      ticket: d
    };
  }
  const old = pastRows().find(r => q.includes(r[1].toLowerCase()) || q.includes(r[0].toLowerCase()));
  if (old && !topic) topic = 'results';
  if (/how\b.*\bpay\b|cara bayar/.test(q) && !/instal|full/.test(q)) {
    const inv = openInvoice();
    return {
      html:
        asP('Pay by online banking or at a bank counter, and use your invoice number as the reference.') +
        (inv ? asP(`Your invoice is <b>${inv.no}</b> and the balance is <b>${rm(invoiceDue(inv))}</b>.`) : ''),
      links: [['Payment guide', 'pay-guide']]
    };
  }
  if (!topic && named) topic = terra.topic || 'attendance';
  const again = !named && /\b(it|that|this)\b/.test(q) && terra.code;
  const c = named || (again ? course(terra.code) : null);
  if (topic) terra.topic = ['attendance', 'timetable', 'results'].includes(topic) ? topic : '';
  if (c) terra.code = c.code;
  const best = searchFaq(text)[0];
  const howTo = /^\s*(how (do|can|to)|can i|what (happens|if|should|payment|is the)|where)/.test(q.trim()) || /instal/.test(q);
  if (howTo && best && best.score >= 1.6 && best.cover >= 0.6 && !/how (many|much)/.test(q) && !named)
    return { html: asP(answer(best.a)), links: [['See more in FAQ', 'faq-' + DATA.faq.findIndex(f => f[0] === best.cat)]] };

  const reg = DATA.windows.registration,
    res = DATA.windows.residential;
  const windowText = (key, w, what) =>
    ({
      before: asP(`${what} opens on <b>${longDate(w.open)}</b>, ${inDays(w.open)}.`) + asP(`It closes on ${longDate(w.close)}.`),
      open: asP(`${what} is open now. It closes on <b>${longDate(w.close)}</b>.`),
      after: asP(`${what} closed on ${longDate(w.close)}.`)
    })[windowStatus(key)];

  switch (topic) {
    case 'register':
      return {
        html:
          windowText('registration', reg, `Course registration for ${reg.name}`) +
          (() => {
            const chosen = registrationStarted() ? state.subjects : [],
              ok = chosen.filter(isRegistered),
              wait = chosen.filter(isPending).length;
            return (
              (ok.length ? asP(`You have registered ${plural(ok.length, 'subject')}, ${creditTotal(ok)} credit hours in total.`) : '') +
              (wait ? asP(`${plural(wait, 'request')} ${wait === 1 ? 'is' : 'are'} waiting for approval.`) : '') +
              (!(registrationStarted() && state.semesterReg)
                ? asP('You need to confirm your semester registration before you can add subjects.')
                : '')
            );
          })(),
        links: [['Open Course Registration', 'course-reg']]
      };
    case 'residential':
      return {
        html:
          (state.residential ? asP(`Your application for ${esc(state.residential.hostel)} is under review.`) : '') +
          windowText('residential', res, 'The accommodation application'),
        links: [['Open Residential', 'residential']]
      };
    case 'disciplinary':
      return { html: asP('You have no disciplinary cases.'), links: [['Open Disciplinary', 'disciplinary']] };
    case 'ticket': {
      const open = state.tickets.filter(t => ticketStage(t) < 3);
      return {
        html: open.length
          ? asP(`You have ${plural(open.length, 'open ticket')}.`) +
            money(open.slice(0, 4).map(t => [`${t.ref} ${t.title}`, STAGES[ticketStage(t)]]))
          : asP('You have no open tickets.'),
        links: [['Open ticket history', 'tickets']]
      };
    }
    case 'leave': {
      const l = state.leaves[0];
      return {
        html:
          asP('You can apply for leave for a class you missed. Choose the subject and session, then give your reason.') +
          (l ? asP(`Your latest application, ${l.ref}, is: <b>${esc(leaveStatus(l).toLowerCase())}</b>.`) : ''),
        links: [
          ['Apply for leave', 'leave' + (c ? '-' + c.code : '')],
          ['Leave history', 'leave-history']
        ]
      };
    }
    case 'swf':
      return {
        html: asP(
          `Your Student Welfare Fund balance is <b>${rm(swfDue())}</b>. You borrowed ${rm(DATA.swf.amount)} and have repaid ${rm(paidSum(DATA.swf.paid))}.`
        ),
        links: [['Open SWF Loan', 'financial-swf']]
      };
    case 'fine':
      return {
        html: finesDue()
          ? asP(`You have <b>${rm(finesDue())}</b> in unpaid fines.`) +
            money(DATA.penalties.filter(p => p.amount > p.paid).map(p => [p.name, rm(p.amount - p.paid)]))
          : asP('You have no unpaid fines.'),
        links: [['Open Penalty Charges', 'financial-penalty']]
      };
    case 'fees': {
      const inv = openInvoice();
      return {
        html:
          asP(`You owe <b>${rm(outstanding())}</b> in total.`) +
          money([
            ['Tuition fees', rm(feesDue())],
            ['Fines', rm(finesDue())],
            ['Student Welfare Fund', rm(swfDue())]
          ]) +
          (inv ? asP(`The tuition fees are due on <b>${longDate(inv.due)}</b>, ${inDays(inv.due)}.`) : ''),
        links: [
          ['Open Financial', 'financial'],
          ['Payment guide', 'pay-guide']
        ]
      };
    }
    case 'target': {
      const m = q.match(/([0-4]\.\d{1,2}|[1-4])(?!\d)/),
        t = m ? Number(m[1]) : null;
      if (!t || t > 4)
        return {
          html: asP(`Your CGPA is <b>${two(cgpaNow())}</b>. Tell me your target, for example “What do I need for a CGPA of 3.35?”`),
          links: [['Open CGPA Calculator', 'cgpa']]
        };
      const g = neededGpa(t);
      return {
        html: asP(
          g > 4
            ? `A CGPA of ${two(t)} is out of reach this semester. Straight As would bring you to ${two((cgpaNow() * credits(pastRows()) + 4 * currentCredits()) / (credits(pastRows()) + currentCredits()))}.`
            : g <= 0
              ? `You will stay above ${two(t)} this semester whatever your results are.`
              : `You need a GPA of <b>${two(Math.ceil(g * 100 - 1e-6) / 100)}</b> this semester to reach a CGPA of ${two(t)}.`
        ),
        links: [['Open CGPA Calculator', 'cgpa']]
      };
    }
    case 'results': {
      if (old)
        return {
          html: asP(`You got <b>${old[3]}</b> in ${esc(old[1])} (${DATA.past.find(x => x.courses.includes(old)).name}).`),
          links: [['Open My Results', 'results']]
        };
      if (c)
        return {
          html: asP(`${esc(c.name)} is still in progress, so there is no grade yet.`),
          links: [['Try the CGPA Calculator', 'cgpa']]
        };
      return {
        html: asP(
          `Your CGPA is <b>${two(cgpaNow())}</b>. Your GPA in ${DATA.past[0].name} was ${two(gpa(DATA.past[0].courses))}, compared with ${two(gpa(DATA.past[1].courses))} in ${DATA.past[1].name}.`
        ),
        links: [['Open My Results', 'results']]
      };
    }
    case 'credits':
      return {
        html:
          asP(`You have earned <b>${earned()} of ${DATA.student.required}</b> credits.`) +
          asP(
            `You are taking ${currentCredits()} this semester, which leaves ${DATA.student.required - earned() - currentCredits()} after that.`
          ),
        links: [['Open Study Planner', 'planner']]
      };
    case 'exam':
      return {
        html:
          asP(
            `The final examination runs from <b>${longDate(DATA.finals[0])}</b> to ${longDate(DATA.finals[1])}. Revision week starts on ${longDate(DATA.revision[0])}.`
          ) +
          low
            .map(x => {
              const a = attendance(x.code);
              return asP(`<b>${esc(x.name)}</b> is at ${a.pct}%. ${attendanceAdvice(a)}`);
            })
            .join(''),
        links: [['Open Academic Calendar', 'calendar']]
      };
    case 'attendance': {
      const skip = /\b(miss|skip)\b/.test(q);
      if (c) {
        const a = attendance(c.code),
          link = [['Open ' + c.name, 'course-' + c.code]];
        if (skip)
          return {
            html:
              asP(
                `Your attendance in ${esc(c.name)} is <b>${a.pct}%</b>. Try to go to every class. If you can’t make one, apply for leave.`
              ) + (attendanceLow(a) ? asP(attendanceAdvice(a)) : ''),
            links: [['Apply for leave', 'leave-' + c.code], ...link]
          };
        return {
          html:
            asP(`Your attendance in ${esc(c.name)} is <b>${a.pct}%</b>. You went to ${a.present} of ${a.held} classes.`) +
            (attendanceLow(a) ? asP(attendanceAdvice(a)) : ''),
          links: link
        };
      }
      if (/below|low|risk|barred|80/.test(q))
        return {
          html: low.length
            ? low
                .map(x => {
                  const a = attendance(x.code);
                  return asP(`<b>${esc(x.name)}</b> is at ${a.pct}%. ${attendanceAdvice(a)}`);
                })
                .join('')
            : asP(`None of your subjects is below ${DATA.minAttendance}%.`),
          links: [['Open Attendance', 'attendance']]
        };
      return {
        html:
          asP(`Here is your attendance this semester. The dark line marks ${DATA.minAttendance}%.`) +
          `<ul class="bars">${DATA.courses.map(bar).join('')}</ul>`,
        links: [['Open Attendance', 'attendance']]
      };
    }
    case 'timetable': {
      const slots = DATA.timetable[DATA.semester.name];
      const wanted = DAYS.findIndex(d => q.includes(d.toLowerCase()));
      if (c && wanted < 0 && !/today|tomorrow|esok/.test(q))
        return {
          html:
            asP(`${esc(c.name)} classes:`) +
            money(slots.filter(s => s.code === c.code).map(s => [`${DAYS[s.day]} ${clock(s.from)}, ${s.type}`, s.room])),
          links: [['Open My Timetable', 'timetable']]
        };
      let d = today(),
        label = 'today';
      if (/tomorrow|esok/.test(q)) {
        d = addDays(d, 1);
        label = 'tomorrow';
      } else if (wanted >= 0) {
        d = addDays(d, (wanted - d.getDay() + 7) % 7);
        label = 'on ' + d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      } else if (/next class/.test(q)) {
        const now = new Date(),
          hm = now.toTimeString().slice(0, 5);
        for (let i = 0; i < 14; i++) {
          const x = addDays(d, i),
            s =
              weekOf(x) <= DATA.semester.weeks && !DATA.holidays[dayKey(x)] && slots.find(s => s.day === x.getDay() && (i || s.from > hm));
          if (s)
            return {
              html: asP(`Your next class is <b>${esc(course(s.code).name)}</b> on ${longDate(x)} at ${clock(s.from)}, ${esc(s.room)}.`),
              links: [['Open My Timetable', 'timetable']]
            };
        }
      }
      if (DATA.holidays[dayKey(d)])
        return {
          html: asP(`There are no classes ${label} because of ${DATA.holidays[dayKey(d)]}.`),
          links: [['Open My Timetable', 'timetable']]
        };
      const w = weekOf(d),
        list = w >= 1 && w <= DATA.semester.weeks ? slots.filter(s => s.day === d.getDay()) : [];
      return {
        html: list.length
          ? asP(`You have ${plural(list.length, 'class')} ${label}.`) +
            money(list.map(s => [`${clock(s.from)} ${course(s.code).name}`, s.room]))
          : asP(`You have no classes ${label}.`),
        links: [['Open My Timetable', 'timetable']]
      };
    }
    case 'week': {
      const p = periodName();
      return {
        html: asP(/^\d+$/.test(p) ? `It is week <b>${p}</b> of ${DATA.semester.weeks}.` : `The semester status is: ${p.toLowerCase()}.`),
        links: [['Open Academic Calendar', 'calendar']]
      };
    }
    case 'alerts': {
      const l = alerts().filter(a => a.level !== 'info');
      return {
        html: l.length
          ? asP(`${plural(l.length, 'thing')} ${l.length === 1 ? 'needs' : 'need'} your attention.`) +
            l.map(a => asP(`<b>${esc(a.title)}.</b> ${esc(a.text)}`)).join('')
          : asP('Nothing urgent right now.'),
        links: [['Open Notifications', 'alerts']]
      };
    }
  }
  if (best && best.score >= 1.2 && best.cover >= 0.5)
    return {
      html: asP(`<b>${esc(best.q)}</b>`) + asP(answer(best.a)),
      links: [['See more in FAQ', 'faq-' + DATA.faq.findIndex(f => f[0] === best.cat)]]
    };
  return {
    html: asP('I don’t have an answer for that. I can send it to staff as an enquiry, or you can ask it another way.'),
    ticket: { ...draftTicket(text), type: 'Enquiry' }
  };
}
