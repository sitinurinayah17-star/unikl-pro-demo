/* Sample records for one made-up student. Nothing here describes a real person. */
const DATA = {
  student: {
    name: 'Nina Sample',
    id: 'DEMO-0001',
    programme: 'Bachelor of Software Engineering with Honours',
    institute: 'UniKL MIIT',
    semester: 6,
    required: 120,
    intake: '2024/2025-1',
    email: 'demo.student@example.com',
    phone: '012-555 0100',
    ic: '000000-00-0000',
    address: '1, Jalan Contoh, 00000 Bandar Contoh',
    guardian: 'Sample Guardian',
    sponsor: 'SPONSOR-DEMO',
    advisor: 'Sample Advisor',
    deposit: 100
  },
  minAttendance: 80,
  barredBelow: 50,
  recordsUntil: new Date(2026, 11, 27),
  semester: { name: 'October 2026', start: new Date(2026, 9, 19), weeks: 14 },
  revision: [new Date(2027, 0, 23), new Date(2027, 0, 29)],
  finals: [new Date(2027, 0, 30), new Date(2027, 1, 14)],
  holidays: { '2026-12-25': 'Christmas Day', '2027-01-01': 'New Year’s Day' },
  windows: {
    registration: { name: 'March 2027', open: new Date(2027, 2, 8), close: new Date(2027, 2, 19) },
    residential: { name: 'March 2027', open: new Date(2027, 1, 1), close: new Date(2027, 1, 14) }
  },

  /* A class this student does not take, to show what happens when its code is scanned */
  otherClasses: [{ code: 'ISB42103', name: 'Computer Graphics' }],
  /* missed holds [week, weekday] pairs. Weekday 1 is Monday. */
  courses: [
    { code: 'ISB37804', name: 'Reuse and Component Based Development', credit: 4, match: /reuse|component/, missed: [[5, 3]] },
    {
      code: 'ISB38104',
      name: 'Software Testing',
      credit: 4,
      match: /testing/,
      missed: [
        [3, 1],
        [6, 4]
      ]
    },
    {
      code: 'IKB21503',
      name: 'Secure Software Development',
      credit: 3,
      match: /\bsecur/,
      missed: [
        [2, 2],
        [4, 4],
        [5, 2],
        [7, 4],
        [9, 2]
      ]
    },
    {
      code: 'ISB46103',
      name: 'Web Application Framework',
      credit: 3,
      match: /\bweb\b|framework|\bwaf\b/,
      missed: [
        [1, 3],
        [2, 3],
        [3, 3],
        [4, 3],
        [5, 3],
        [6, 3],
        [7, 3],
        [8, 3],
        [1, 5],
        [2, 5],
        [3, 5],
        [4, 5]
      ]
    },
    {
      code: 'IBB32403',
      name: 'Data Science Essentials',
      credit: 3,
      match: /data science|essentials/,
      missed: [
        [2, 2],
        [6, 4],
        [9, 4]
      ]
    },
    { code: 'ISB47003', name: 'Machine Learning', credit: 3, match: /machine learning|\bml\b/, missed: [] }
  ],
  timetable: {
    'October 2026': [
      { day: 1, from: '10:00', to: '12:00', code: 'ISB38104', type: 'Lecture', room: '1-1201' },
      { day: 1, from: '14:00', to: '16:00', code: 'ISB37804', type: 'Lecture', room: '1-1004' },
      { day: 2, from: '09:00', to: '11:00', code: 'IKB21503', type: 'Lecture', room: 'Online' },
      { day: 2, from: '14:00', to: '16:00', code: 'IBB32403', type: 'Lecture', room: '1-1102' },
      { day: 3, from: '11:00', to: '13:00', code: 'ISB46103', type: 'Lecture', room: '1-1105' },
      { day: 3, from: '15:00', to: '17:00', code: 'ISB37804', type: 'Lab', room: '1-1902' },
      { day: 4, from: '10:00', to: '12:00', code: 'ISB38104', type: 'Lab', room: '1-1903' },
      { day: 4, from: '14:00', to: '16:00', code: 'IKB21503', type: 'Lab', room: '1-1905' },
      { day: 4, from: '16:30', to: '17:30', code: 'IBB32403', type: 'Tutorial', room: '1-1002' },
      { day: 5, from: '10:00', to: '12:00', code: 'ISB47003', type: 'Lecture', room: 'Online' },
      { day: 5, from: '15:00', to: '17:00', code: 'ISB46103', type: 'Lab', room: '1-1902' }
    ],
    'March 2026': [
      { day: 1, from: '10:00', to: '12:00', code: 'IEB21703', type: 'Lecture', room: '1-1203' },
      { day: 2, from: '09:00', to: '11:00', code: 'IDB30303', type: 'Lecture', room: 'Online' },
      { day: 3, from: '10:00', to: '13:00', code: 'ISB36403', type: 'Lab', room: '1-1905' },
      { day: 4, from: '14:00', to: '16:00', code: 'IDB30102', type: 'Lecture', room: '1-1105' },
      { day: 5, from: '09:00', to: '11:00', code: 'MPU3252', type: 'Lecture', room: 'Online' }
    ]
  },
  semesterStarts: { 'March 2027': new Date(2027, 2, 22), 'October 2026': new Date(2026, 9, 19), 'March 2026': new Date(2026, 2, 9) },

  /* Newest first: code, name, credits, grade */
  past: [
    {
      name: 'March 2026',
      courses: [
        ['IEB21703', 'Computer Network - A Business User’s Approach', 3, 'B-'],
        ['ISB36403', 'Interaction Design', 3, 'A-'],
        ['IDB30303', 'IT Project Management', 3, 'B'],
        ['IDB30102', 'Research Methodology', 2, 'B+'],
        ['MPU3252', 'Culture and Lifestyle 2', 2, 'A']
      ]
    },
    {
      name: 'October 2025',
      courses: [
        ['ISB26404', 'Software Requirements Engineering', 4, 'B+'],
        ['ISB26504', 'Software Design and Integration', 4, 'B'],
        ['ISB30503', 'Data Structures and Algorithms', 3, 'B'],
        ['ISB42503', 'Internet Programming', 3, 'A-'],
        ['WKD10201', 'Korean Language 2', 1, 'A-']
      ]
    },
    {
      name: 'July 2025',
      courses: [
        ['MPU3182', 'Penghayatan Etika dan Peradaban', 2, 'A'],
        ['MPU3412', 'Career Guidance 2', 2, 'A-'],
        ['WKD10101', 'Korean Language 1', 1, 'A']
      ]
    },
    {
      name: 'March 2025',
      courses: [
        ['IEB20603', 'Database Management Systems', 3, 'B+'],
        ['IEB20703', 'Object-Oriented System Analysis and Design', 3, 'B'],
        ['IGB20303', 'Probability and Statistics for IT', 3, 'C+'],
        ['ISB16003', 'Object-Oriented Programming', 3, 'B+'],
        ['ISB16204', 'Computer Organization and Operating Systems', 4, 'B-'],
        ['WEB20202', 'Professional English 1', 2, 'A-']
      ]
    },
    {
      name: 'October 2024',
      courses: [
        ['IGB10403', 'Discrete Mathematics for IT', 3, 'B+'],
        ['INB23503', 'IT Essentials', 3, 'A'],
        ['ISB10103', 'Principles of Computer Programming', 3, 'B'],
        ['ISB16103', 'Introduction to Software Engineering', 3, 'A-'],
        ['MPU3192', 'Philosophy and Current Issues', 2, 'B+'],
        ['WEB10302', 'Fundamental English', 2, 'B']
      ]
    }
  ],
  transfer: [
    ['MPU3242', 'Innovation Management', 2, 'Diploma: Entrepreneurship'],
    ['MPU3352', 'Kursus Integriti dan Anti-Rasuah 2', 2, 'Diploma: Integrity Studies']
  ],
  grades: { A: 4, 'A-': 3.67, 'B+': 3.33, B: 3, 'B-': 2.67, 'C+': 2.33, C: 2, D: 1, F: 0 },

  registrationFee: 500,
  maxCredits: 20,
  /* Subjects open for registration. Lecture groups run from L01 to L07. A lab group is known by its room:
     1-1905 is level 19, room 05. Subjects with no lab have an empty list. */
  offered: [
    {
      code: 'IPB49804',
      name: 'Final Year Project 1',
      credit: 4,
      planned: 1,
      lectures: [
        { group: 'L01', day: 1, from: '14:00', to: '15:00', room: '1-1402' },
        { group: 'L02', day: 3, from: '14:00', to: '15:00', room: 'Online' }
      ],
      labs: []
    },
    {
      code: 'ISB26603',
      name: 'Mobile and Ubiquitous Computing',
      credit: 3,
      planned: 1,
      lectures: [
        { group: 'L01', day: 2, from: '09:00', to: '11:00', room: 'Online' },
        { group: 'L02', day: 1, from: '09:00', to: '11:00', room: '1-1203' }
      ],
      labs: [
        { room: '1-1905', day: 4, from: '09:00', to: '11:00' },
        { room: '1-1906', day: 5, from: '09:00', to: '11:00' }
      ]
    },
    {
      code: 'ISB37904',
      name: 'Software Quality and Configuration Management',
      credit: 4,
      planned: 1,
      lectures: [
        { group: 'L01', day: 3, from: '10:00', to: '12:00', room: '1-1105' },
        { group: 'L03', day: 2, from: '11:00', to: '13:00', room: 'Online' }
      ],
      labs: [
        { room: '1-1803', day: 3, from: '14:00', to: '16:00' },
        { room: '1-1804', day: 4, from: '11:00', to: '13:00' }
      ]
    },
    {
      code: 'MPU3222',
      name: 'Isu-Isu Kontemporari Muslim',
      credit: 2,
      planned: 1,
      lectures: [
        { group: 'L01', day: 5, from: '09:00', to: '11:00', room: 'Online' },
        { group: 'L05', day: 2, from: '14:00', to: '16:00', room: 'Online' },
        { group: 'L07', day: 1, from: '11:00', to: '13:00', room: '1-1001' }
      ],
      labs: []
    },
    {
      code: 'ISB47103',
      name: 'Computer Vision',
      credit: 3,
      lectures: [
        { group: 'L01', day: 4, from: '14:00', to: '16:00', room: '1-1204' },
        { group: 'L02', day: 2, from: '09:00', to: '11:00', room: 'Online' }
      ],
      labs: [
        { room: '1-1907', day: 5, from: '09:00', to: '11:00' },
        { room: '1-1908', day: 1, from: '16:00', to: '18:00' }
      ]
    },
    {
      code: 'ISB42603',
      name: 'Advanced Programming',
      credit: 3,
      lectures: [
        { group: 'L01', day: 3, from: '11:00', to: '13:00', room: '1-1106' },
        { group: 'L02', day: 1, from: '14:00', to: '16:00', room: 'Online' }
      ],
      labs: [
        { room: '1-1805', day: 2, from: '16:00', to: '18:00' },
        { room: '1-1806', day: 4, from: '09:00', to: '11:00' },
        { room: '1-1807', day: 5, from: '15:00', to: '17:00' }
      ]
    },
    {
      code: 'ISB37503',
      name: 'Real Time and Embedded Systems',
      credit: 3,
      lectures: [
        { group: 'L01', day: 2, from: '14:00', to: '16:00', room: '1-1302' },
        { group: 'L04', day: 3, from: '09:00', to: '11:00', room: 'Online' }
      ],
      labs: [
        { room: '1-1704', day: 4, from: '16:00', to: '18:00' },
        { room: '1-1705', day: 1, from: '09:00', to: '11:00' }
      ]
    },
    {
      code: 'ISB46703',
      name: 'Principles of Artificial Intelligence',
      credit: 3,
      lectures: [
        { group: 'L01', day: 1, from: '11:00', to: '13:00', room: 'Online' },
        { group: 'L02', day: 4, from: '11:00', to: '13:00', room: '1-1205' }
      ],
      labs: [
        { room: '1-1901', day: 3, from: '16:00', to: '18:00' },
        { room: '1-1904', day: 5, from: '15:00', to: '17:00' }
      ]
    },
    {
      code: 'ISB46903',
      name: 'Automated Fare Collection Technology',
      credit: 3,
      lectures: [
        { group: 'L01', day: 3, from: '14:00', to: '16:00', room: '1-1303' },
        { group: 'L02', day: 5, from: '09:00', to: '11:00', room: 'Online' }
      ],
      labs: [
        { room: '1-1706', day: 2, from: '11:00', to: '13:00' },
        { room: '1-1707', day: 4, from: '14:00', to: '16:00' }
      ]
    },
    {
      code: 'MPU3142',
      name: 'Bahasa Melayu Komunikasi 2',
      credit: 2,
      lectures: [
        { group: 'L02', day: 4, from: '14:00', to: '16:00', room: 'Online' },
        { group: 'L06', day: 5, from: '15:00', to: '17:00', room: 'Online' }
      ],
      labs: []
    }
  ],

  /* Programme structure: year, semester, code, name, credit, category, pre-requisites */
  plan: [
    [1, 1, 'IGB10403', 'Discrete Mathematics for IT', 3, 'CORE', ''],
    [1, 1, 'INB23503', 'IT Essentials', 3, 'CORE', ''],
    [1, 1, 'ISB10103', 'Principles of Computer Programming', 3, 'CORE', ''],
    [1, 1, 'ISB16103', 'Introduction to Software Engineering', 3, 'CORE', ''],
    [1, 1, 'MPU3142', 'Bahasa Melayu Komunikasi 2', 2, 'MPU #', ''],
    [1, 1, 'MPU3192', 'Philosophy and Current Issues', 2, 'MPU #', ''],
    [1, 1, 'WEB10302', 'Fundamental English', 2, 'UCS', ''],
    [1, 2, 'IEB20603', 'Database Management Systems', 3, 'CORE', ''],
    [1, 2, 'IEB20703', 'Object-Oriented System Analysis and Design', 3, 'CORE', ''],
    [1, 2, 'IGB20303', 'Probability and Statistics for IT', 3, 'CORE', ''],
    [1, 2, 'ISB16003', 'Object-Oriented Programming', 3, 'CORE', 'IBB11503 ISB10103'],
    [1, 2, 'ISB16204', 'Computer Organization and Operating Systems', 4, 'CORE', ''],
    [1, 2, 'WEB20202', 'Professional English 1', 2, 'UCS', 'WEB10302'],
    [1, 3, 'MPU3182', 'Penghayatan Etika dan Peradaban', 2, 'MPU #', ''],
    [1, 3, 'MPU3352', 'Kursus Integriti dan Anti-Rasuah 2', 2, 'MPU', ''],
    [1, 3, 'MPU34112', 'Huffaz Professional 2', 2, 'MPU #', ''],
    [1, 3, 'MPU3412', 'Career Guidance 2', 2, 'MPU #', ''],
    [1, 3, 'MPU3422', 'Community Service 2', 2, 'MPU #', ''],
    [1, 3, 'MPU3432', 'Culture 2', 2, 'MPU #', ''],
    [1, 3, 'MPU3442', 'Rakan Masjid 2', 2, 'MPU #', ''],
    [1, 3, 'MPU3452', 'Siswa Siswi Bomba dan Penyelamat 2', 2, 'MPU #', ''],
    [1, 3, 'MPU3462', 'Kor Siswa Siswi Pertahanan Awam 2', 2, 'MPU #', ''],
    [1, 3, 'MPU3472', 'Sports Management 2', 2, 'MPU #', ''],
    [1, 3, 'MPU3482', 'Personal Financial Management 2', 2, 'MPU #', ''],
    [1, 3, 'MPU3492', 'Askar Wataniah 2', 2, 'MPU #', ''],
    [1, 3, 'WKD10101', 'Korean Language 1', 1, 'UCS(L) #', ''],
    [1, 3, 'WMD10101', 'Mandarin 1', 1, 'UCS(L) #', ''],
    [2, 4, 'ISB26404', 'Software Requirements Engineering', 4, 'CORE', ''],
    [2, 4, 'ISB26504', 'Software Design and Integration', 4, 'CORE', 'ISB16003'],
    [2, 4, 'ISB30503', 'Data Structures and Algorithms', 3, 'CORE', 'IQB10103 ISB16003'],
    [2, 4, 'ISB42503', 'Internet Programming', 3, 'CORE', 'ISB10103 IBB11503'],
    [2, 4, 'WKD10201', 'Korean Language 2', 1, 'UCS(L) #', 'WKD10101'],
    [2, 5, 'IEB21703', 'Computer Network - A Business User’s Approach', 3, 'CORE', ''],
    [2, 5, 'ISB26603', 'Mobile and Ubiquitous Computing', 3, 'CORE', 'IBB22403 ISB16003'],
    [2, 5, 'ISB36403', 'Interaction Design', 3, 'CORE', ''],
    [2, 5, 'MPU3222', 'Isu-Isu Kontemporari Muslim', 2, 'MPU #', ''],
    [2, 5, 'MPU3242', 'Innovation Management', 2, 'MPU #', ''],
    [2, 5, 'MPU3252', 'Culture and Lifestyle 2', 2, 'MPU #', ''],
    [2, 6, 'IDB30102', 'Research Methodology', 2, 'CORE', ''],
    [2, 6, 'IDB30303', 'IT Project Management', 3, 'CORE', ''],
    [3, 7, 'IPB49804', 'Final Year Project 1', 4, 'FYP', ''],
    [3, 7, 'ISB37804', 'Reuse and Component Based Development', 4, 'CORE', 'ISB16003'],
    [3, 7, 'ISB38104', 'Software Testing', 4, 'CORE', 'ISB26404'],
    [3, 8, 'IPB49906', 'Final Year Project 2', 6, 'FYP', 'WPB49804 IPB49804'],
    [3, 8, 'ISB37904', 'Software Quality and Configuration Management', 4, 'CORE', ''],
    [3, 9, 'WIB42009', 'Industrial Training', 9, 'INTRA', ''],
    [0, 0, 'IBB32403', 'Data Science Essentials', 3, 'ELECTIVE #', ''],
    [0, 0, 'IKB21503', 'Secure Software Development', 3, 'ELECTIVE #', ''],
    [0, 0, 'ISB37503', 'Real Time and Embedded Systems', 3, 'ELECTIVE #', 'ISB16003'],
    [0, 0, 'ISB42603', 'Advanced Programming', 3, 'ELECTIVE #', 'ISB10103 IEB20603 ISB16003'],
    [0, 0, 'ISB46103', 'Web Application Framework', 3, 'ELECTIVE #', ''],
    [0, 0, 'ISB46203', 'Emerging Trend in Software Engineering', 3, 'ELECTIVE #', 'ISB16003'],
    [0, 0, 'ISB46703', 'Principles of Artificial Intelligence', 3, 'ELECTIVE #', 'IQB10103 ISB16003'],
    [0, 0, 'ISB46903', 'Automated Fare Collection Technology', 3, 'ELECTIVE #', 'ISB16003 IEB20703'],
    [0, 0, 'ISB47003', 'Machine Learning', 3, 'ELECTIVE #', 'ISB16003 IGB20303 IQB10103'],
    [0, 0, 'ISB47103', 'Computer Vision', 3, 'ELECTIVE #', 'ISB16003 IGB20303 IQB10103'],
    [0, 0, 'MPU3212', 'Bahasa Kebangsaan A', 2, 'MPU #', '']
  ],
  /* Credits required in each category, as the study plan shows them */
  planNeeds: { CORE: 68, ELECTIVE: 12, FYP: 10, INTRA: 9, MPU: 13, UCS: 6, 'UCS(L)': 2 },

  /* no, semester, issued, amount, payments [date, amount] */
  invoices: [
    {
      no: 'BLSDEMO006',
      sem: 'October 2026',
      code: '2026/2027-1',
      date: new Date(2026, 9, 12),
      amount: 3450,
      due: new Date(2027, 0, 29),
      paid: [[new Date(2026, 9, 20), 2250]]
    },
    {
      no: 'BLSDEMO005',
      sem: 'March 2026',
      code: '2025/2026-2',
      date: new Date(2026, 2, 2),
      amount: 3200,
      paid: [[new Date(2026, 2, 10), 3200]]
    },
    {
      no: 'BLSDEMO004',
      sem: 'October 2025',
      code: '2025/2026-1',
      date: new Date(2025, 9, 6),
      amount: 3400,
      paid: [[new Date(2025, 9, 15), 3400]]
    },
    {
      no: 'BLSDEMO003',
      sem: 'July 2025',
      code: '2024/2025-3',
      date: new Date(2025, 6, 1),
      amount: 1200,
      paid: [[new Date(2025, 6, 8), 1200]]
    },
    {
      no: 'BLSDEMO002',
      sem: 'March 2025',
      code: '2024/2025-2',
      date: new Date(2025, 2, 3),
      amount: 3400,
      paid: [[new Date(2025, 2, 12), 3400]]
    },
    {
      no: 'BLSDEMO001',
      sem: 'October 2024',
      code: '2024/2025-1',
      date: new Date(2024, 9, 7),
      amount: 3400,
      paid: [[new Date(2024, 9, 16), 3400]]
    }
  ],
  penalties: [
    { name: 'Library fine, late return', dept: 'Library', date: new Date(2026, 11, 7), amount: 15, paid: 0 },
    { name: 'Late course registration', dept: 'Finance', date: new Date(2026, 2, 24), amount: 50, paid: 50 }
  ],
  swf: {
    ref: 'SWF-DEMO-01',
    date: new Date(2026, 9, 26),
    amount: 300,
    paid: [
      [new Date(2026, 10, 27), 100],
      [new Date(2026, 11, 21), 100]
    ]
  },

  hostels: ['Hostel A, near campus', 'Hostel B, city centre'],
  rooms: [
    ['Twin room', 380],
    ['Shared room for four', 260]
  ],
  services: ['Academic', 'Financial', 'Residential', 'ICT Services', 'Facilities', 'Library', 'Others'],

  /* What the current app does, and what this prototype does instead */
  changes: [
    [
      'Ask Terra',
      'chat',
      'Students search a fixed FAQ and choose a ticket form on their own.',
      'Terra answers from the student’s record and raises the right Service Desk ticket.',
      'P1, P5'
    ],
    [
      'Notifications',
      'alerts',
      'The page says “No notification”, even with fees owed and low attendance.',
      'Fees, attendance, registration and accommodation reminders appear in the app.',
      'P3'
    ],
    [
      'Attendance',
      'attendance',
      'Each subject shows a percentage only.',
      'Each subject has a colour for its attendance level. Below 80% it tells the student to consult the lecturer.',
      'P3'
    ],
    [
      'CGPA Calculator',
      'cgpa',
      'The calculator does not respond when tapped.',
      'It works out GPA and CGPA from expected grades, and the GPA needed for a target.',
      'P4'
    ],
    [
      'Study Planner and statements',
      'planner',
      'Documents open as A4 pages that need zooming. The Clearance Statement opens under the title “Study Planner”.',
      'Documents fit the phone and have the right title. The same A4 page is one tap away, and it can be saved as a PDF.',
      'P2'
    ],
    [
      'Course Registration',
      'course-reg',
      '“Course registration is currently not open for your program”, with no date.',
      'The screen shows the opening date. Once open, students pick a lecture and lab group, see what is waiting for approval and can’t go past 20 credit hours.',
      'P4'
    ],
    [
      'Residential',
      'residential',
      '“Application for residential is not open”, with no date.',
      'The screen shows when applications open and tracks the application.',
      'P4'
    ],
    [
      'FAQ',
      'faq',
      'Questions contain errors such as “can¿t” and “Accomodation”. Convocation, Student Activities and Others open to “No Result Found”.',
      'The same questions and answers with the text corrected, one search across every category, and a way to ask Terra when a category is empty.',
      'P1'
    ],
    [
      'Service Desk',
      'desk-Enquiry',
      'Four request types share one form and only a ticket count is shown.',
      'Each type has its own fields and every ticket shows its progress.',
      'P5'
    ],
    [
      'Sign-in',
      'account',
      'Two login methods, and students report being logged out.',
      'One Microsoft sign-in (simulated here), or Face ID. The session stays open until the student logs out.',
      'P6'
    ],
    [
      'Services and updates',
      'system',
      'One tightly coupled system, with slow responses and slow releases.',
      'Five separate services that grow at busy times, and one release for Android and iOS.',
      'P2, P7'
    ]
  ]
};
