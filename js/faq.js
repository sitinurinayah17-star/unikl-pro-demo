/* FAQ text from the current app, with spelling and broken characters corrected.
   Each entry: category, icon, { topic: [[question, answer], ...] }. "UniKL Pro" topics belong to this prototype. */
DATA.faq = [
  [
    'Academic',
    't-book',
    {
      'Student Records': [
        [
          'What is semester registration?',
          'Semester registration refers to the process where a returning student registers himself to become an active student at a particular semester. Once a student has successfully registered at a semester, he/she is eligible to enrol in courses offered, attend lessons, attempt assessments and be given grades for those assessments that he had done for that semester.'
        ],
        [
          'What is the registration process? How does a student perform a semester registration?',
          'To register for a semester, a student needs to access the Student Portal and:\n1. Check the amount that needs to be paid. The amount is available at MyLedger at the student portal. The amount can normally be viewed 1 month before the semester begins.\n2. Pay the fees stated in MyLedger before the online registration is opened. The online registration is normally opened one week before class begins. (The date should be available during final examination week.)\n3. Click on the “Semester Registration” button.'
        ],
        [
          'When do I have to pay for the registration?',
          'Refer to the announcement made at the Student Portal. Normally, students can start to pay for the semester registration after the results have been released.'
        ],
        [
          'I have paid for the registration fee as stated in the invoice, but I cannot register online.',
          'Refer to the respective department to assist you. If you are unable to click on the semester registration button online, the system will display a specific message related to the problem:\nDepartment: Finance\n1. Registration has not been processed by Finance.\n2. You still have an outstanding fee.\nDepartment: AcSS\n3. You have been terminated due to poor academic result (status = terminated).\n4. You are not in “In Study” status.'
        ],
        [
          'Can I still register for my semester after the online registration is closed?',
          'After the deadline for the online registration, a student can still register but the registration must be done in person and over the counter at your respective institute. This is called Late Registration and it must be done within a week after the deadline.\nHowever, you will be charged RM50 for registering late.'
        ],
        [
          'I am a self-sponsored student. I have paid the registration fee but I have not paid the tuition fee. Can I register?',
          'No. You must settle all outstanding fees. Refer to the Finance Department for further discussion.'
        ],
        [
          'Do I have to inform UniKL if I decided not to register for the next semester?',
          'Yes. Please communicate with the Academic Services Section (AcSS) of your institute.'
        ],
        ['Can I attend classes if I have not made any payment?', 'No.'],
        [
          'How do I know whether my registration payment is clear?',
          'Refer to the Student Portal: you will be allowed to click on the Semester Registration button on either the MyLedger or Semester Registration screen.'
        ],
        [
          'How much do I have to pay every semester?',
          'The amount is on your invoice for the semester. Open Financial to see it, or ask the Finance Department of your institute.'
        ],
        [
          'How can I get an enrollment letter confirming my status as a full time student at UniKL?',
          'The Academic Services Section (AcSS) of your institute can provide a letter that confirms your student status.'
        ],
        [
          'May I apply to defer my studies after week 9 of the Academic Calendar?',
          'No, except if you have medical reasons and documents (report from a medical doctor/hospital) to support your medical status.'
        ],
        [
          'Can I take a leave from the university?',
          'Yes, and it is called a Deferment from study. A deferment can be applied for before the semester begins or before week 9 ends.'
        ],
        [
          'I am not interested in the current programme. Can I request to change the programme? And how?',
          'Yes. You can apply to change your academic programme. However, you must first discuss with your academic advisor to understand the full implication of changing your programme of study.\nThe application form can be obtained from the Academic Services Section (AcSS) at your institute.\nThe application process must be completed before the registration begins for a new semester.\nThe Dean of your institute must approve your application to change your academic programme.'
        ],
        [
          'What are the things I must be aware of if I decided to change the programme?',
          'There are a few matters that require your full awareness:\n1. The extension of your study duration, commonly due to item 3 below.\n2. If you receive financial assistance or sponsorship, you need to get approval to change your academic programme from your sponsor.\n3. Issues relating to credit transfer:\n• Only credits for courses in which you have attained grade C or better, and which match the new programme, will be transferred.\n• Credit and grade transferred will be calculated in the CGPA in the new programme.'
        ]
      ],
      'Course Registration and Attendance': [
        [
          'I have mistakenly registered a course code and just realised this at Week 3. What should I do?',
          'You can communicate with the Academic Services Section (AcSS) of your institute to change the course registration.\nYou will be penalised for the change to the correct course code.'
        ],
        [
          'How do I ensure the correct course code?',
          'You can refer to your Study Planner in the Student Portal.\nIf you register for the wrong course code, the course will be listed under “Course registered not in the programme structure”.'
        ],
        [
          'My academic advisor has not approved my request to add a course. What shall I do?',
          'You must contact your academic advisor and discuss with him or her. If the timeline has almost ended, contact the AcSS for assistance.'
        ],
        [
          'Can I request to drop any registered course before final examination week?',
          'No. A student is not allowed to drop any course after week 9.'
        ],
        ['How do I know the status of my attendance to class?', 'Refer to the Student Portal and then the Attendance Module.'],
        [
          'What happens if I stop attending class after week 9 since deferment is not allowed?',
          'You will be considered as being absent from lessons and may be categorised as being Barred from Sitting for Exams.\nStudents who are barred from sitting exams will get grade XB, which amounts to failing the courses (that you have not attended).\nDepending on your last CGPA, you may be terminated due to poor academic performance.'
        ]
      ],
      'Credit Transfer': [
        [
          'Can I request the transfer of credits from another university attended prior to joining UniKL? If yes, what are the conditions?',
          'Yes, with specific conditions specified in the University Rules and Regulations.'
        ],
        ['When should I apply for the credit transfer?', 'During the first semester, before the final examination week.'],
        [
          'I am in the process of applying for credit transfer. Should I register courses that I am applying for credit transfer?',
          'Not advisable.'
        ],
        [
          'What are the documents required?',
          'The academic transcript of your previous programme of studies and the syllabus for the requested courses.'
        ],
        [
          'If I was given credit transferred, will the study duration be reduced?',
          'Maybe, as it depends on the number of credits approved.'
        ],
        ['Is applying for credit transfer compulsory?', 'No.'],
        [
          'I have withdrawn from study Diploma at an IPTA. Can I apply for transfer of credits for the passed courses at my previous university?',
          'Yes, provided you have passed the courses with a minimum grade of C or equivalent and you are in good standing.\nA letter from the IPTA verifying that you have withdrawn from study is required to be submitted with your application.'
        ],
        [
          'I was terminated from study Diploma at an IPTA due to low CGPA. Can I apply for transfer of credits for the passed courses at my previous university?',
          'No, as the policy of the Ministry of Higher Education (MoHE) does not allow credit transfer for a student who is terminated from study due to poor academic performance.'
        ],
        [
          'If I was approved for change of programme, can I transfer my passed courses to the new programme?',
          'Yes, if the courses are related.'
        ],
        [
          'My parents will be leaving overseas for 1 year and I have the intention to follow and register some courses at the overseas university. Can I transfer the courses to UniKL so that I do not have to take the same course in UniKL?',
          'Yes, you can apply for the credit transfer of courses that you have completed at the previous institute. Your application, however, can only be approved by your institute if the UniKL Senate endorsed the transfer of credits.'
        ]
      ],
      'Examination and Results': [
        [
          'Where and when can I view my Exam Timetable?',
          'Refer to the Student Portal. The timetable is normally released one month before the final examination week.'
        ],
        [
          'How do I access my exam entry slip and must I print my exam slip?',
          'You can access your exam slip at the Student Portal under the menu Ecitie Online.\nYou must print your examination entry slip on a clean piece of paper to bring along to the examination. If you do not have your exam entry slip, you will not be allowed to enter the examination venue.'
        ],
        [
          'I have two exams on the same day and both are at the same time. What should I do?',
          'Please refer to the Academic Services Section (AcSS) of your institute.'
        ],
        [
          'I am not able to sit for the exam due to medical reason: who should I contact?',
          'Please refer to the Academic Services Section (AcSS) of your institute within 24 hours.'
        ],
        [
          'How can I know when the result will be released?',
          'The notice on the date of result released will be uploaded on the Student Portal.'
        ],
        [
          'I am not happy with my grade: what should I do?',
          'You can appeal to review your grade by completing the “Appeals to Review Assessment” form available at the Academic Services Section (AcSS) counter.'
        ],
        [
          'Is there any payment I need to make to appeal to review my assessment marks?',
          'A payment of RM100.00 per course is required for re-assessment. The payment is refundable if the revised grade is higher than the grade obtained earlier. However, if the revised grade is lower or unchanged, the processing fee will not be refunded.'
        ],
        [
          'What does an academic standing of “Failed and Out” mean?',
          'An Academic Standing of Failed and Out means that you have been terminated from your studies due to poor academic performance.'
        ],
        [
          'If my academic standing is Failed and Out, can I appeal? How?',
          'You can submit your appeal to the Dean of your institute within 14 days after the announcement of the official results.\nIf the appeal is rejected at institute level, you may further appeal to the Senate Appeal Committee.\nThe decision made by the Senate Appeal Committee is final.'
        ],
        [
          'How do I monitor my study performance?',
          'You can refer to your Study Planner, which is on your Student Portal, and get the assistance of your Academic Advisor if you are unclear on any matter.'
        ],
        ['Can I view results for the previous semesters?', 'You can check your previous results at the Student Portal.'],
        [
          'I am unable to view my current semester’s result. Why?',
          'Probably due to outstanding monies that need to be paid to UniKL. Refer to your Student Portal and MyLedger or directly refer to the Finance Department of your institute.'
        ]
      ],
      Convocation: [
        [
          'Where can I get information on convocation?',
          'Information relating to convocation will be available in the convo webpage: http://convo.unikl.edu.my, which is usually available within a month after the results of January semester are released.'
        ],
        [
          'Will I be getting any invitation letter to the convocation?',
          'UniKL no longer issues an invitation letter for the convocation. Announcements regarding the convocation ceremony will be made through the convo webpage: http://convo.unikl.edu.my and UniKL Official Facebook.'
        ],
        [
          'How do I confirm my attendance to the graduation?',
          'Graduates have to confirm their attendance via the convo webpage: http://convo.unikl.edu.my'
        ],
        [
          'Do I need to pay the convocation fee although I am not able to attend the ceremony?',
          'Yes. However, the fee will be as stated at the convocation webpage.'
        ],
        [
          'What are the requirements to attend convocation?',
          'No outstanding monies payable to UniKL, pay the convocation fee and complete the surveys (UniKL’s Graduates Exit Survey and MOHE’s Graduates Tracer Study Survey).'
        ],
        [
          'What is UniKL’s Graduates Exit Survey (GES)?',
          'It is one of the two surveys you must complete before you attend convocation. The convo webpage has the details: http://convo.unikl.edu.my'
        ],
        [
          'What is MOHE’s Graduates Tracer Study Survey?',
          'The MOHE’s Graduates Tracer Study Survey will be activated via http://graduan.mohe.gov.my within the specified date announced in the convo webpage.\nEvery graduate has to complete the questionnaire and accordingly print or save the “Slip Pengesahan Kajian” (confirmation slip) as documentary proof that you have done so.\nThe “Slip Pengesahan Kajian” (confirmation slip) must be shown when you collect your convocation materials, or when you collect your scroll and transcripts if you were not able to attend the convocation ceremony.'
        ],
        [
          'When can I collect my robe and convocation materials?',
          'For graduands who have confirmed to attend the convocation ceremony, you must collect your academic robe and convocation materials 1 week before the convocation day or any other as informed in the convo webpage. You may also collect the robe and materials on the rehearsal day.'
        ],
        [
          'What is the dress code for the graduand?',
          'Male\n1. Dark lounge suit with the UniKL necktie; or\n2. National attire of black “Baju Melayu” and “Sampin”.\n3. Clean dark shoes. Any form of sport shoes or sandals is not allowed.\n4. All male diploma graduands must wear “songkok”. The songkok must be black, without marks or band and not more than 9cm in height.\n5. For those wearing a suit, it is compulsory to wear the UniKL necktie.\n6. The UniKL necktie will be distributed during the robe collection day.\nFemale\nRefer to the convo webpage: http://convo.unikl.edu.my'
        ],
        [
          'When can I collect my scroll and academic transcript?',
          'All diploma and bachelor’s degree graduates may collect their scroll and transcripts at the PICC after the conclusion of the convocation ceremony. The venue will be advised at a later date. Please look for signage.'
        ],
        ['When should I return the robe?', 'To be returned after your conferment ceremony.'],
        [
          'Can I request to extend holding of robe?',
          'If you wish to extend the rental duration of the academic robe you need to inform the robe supplier. The extension may be subject to additional conditions and fees.'
        ],
        [
          'Do I need to attend the rehearsal?',
          'It is not compulsory to attend the rehearsal session. However, all graduands are strongly advised to attend the rehearsal.'
        ],
        [
          'If I am not attending the convocation, when can I collect the scroll and academic transcript?',
          'Scroll and transcripts can be collected at your respective institute 1 week after the convocation ceremony.'
        ],
        [
          'How many invitation cards will be given for each graduand? Can I get extra invitation cards?',
          'Each graduand will be given two (2) invitation cards. The invitation cards are provided based on the capacity of the hall. NO EXTRA invitation cards will be provided.'
        ],
        [
          'I am attending convocation and would like to apply for leave from my employer. Can I request a formal letter as supporting document for leave application?',
          'UniKL no longer issues an invitation letter for the convocation. You may use the Confirmation Status Slip as the supporting document.\nThe Confirmation Status Slip can be downloaded from the convo webpage: http://convo.unikl.edu.my after you have confirmed your attendance.'
        ]
      ]
    }
  ],
  [
    'My Financial',
    't-coins',
    {
      'Payment Channel': [
        [
          'What type of payment methods are available?',
          'Payment methods are as follows:\ni) Campus finance counter: Cash / Credit Card / Debit Card / Cheque\nii) CIMB counter\niii) Online banking CIMB Clicks (go to pay bills)\nWe advise students to make payment through online banking CIMB Clicks (go to pay bills) to encourage a cashless society.'
        ],
        [
          'Why are students advised to make online payment for new semester registration fees?',
          'To ensure registration is smooth and to avoid the late registration penalty.'
        ],
        [
          'When is the best time to pay tuition fees?',
          'During or after registration. Full payment for tuition fees must be made before the semester examination begins.'
        ],
        [
          'Can I pay my tuition fees by instalment?',
          'Yes. Students are required to apply for instalment and sign the Surat Aku Janji (SAJ), subject to the approval by the University.'
        ],
        [
          'How much do I need to pay if the application for instalment is approved?',
          '1st instalment 40%; 2nd instalment 30% and 3rd instalment 30%. Please ensure the 3rd instalment is made before the examination to avoid barring.'
        ],
        [
          'What if I can’t pay my tuition fees in full before the final examination?',
          'Submit an appeal at the Finance Counter. If approved, Finance will issue a release form and students are allowed to sit for the examination. The University reserves the right to withhold examination results, registration for the next semester or attendance at the convocation ceremony until outstanding fees are settled.'
        ],
        [
          'I am a PTPTN student but the sponsored fee is less than the fees per semester.',
          'Students need to top up the insufficient balance.'
        ],
        ['Can the fees be paid using the Employees’ Provident Fund (EPF)?', 'Yes.'],
        ['How do I apply for EPF withdrawal?', 'Students / parents need to apply from EPF. UniKL will issue a letter of confirmation.']
      ],
      Convocation: [
        [
          'I have an outstanding fee. Can I attend the convocation ceremony?',
          'Students with outstanding fees are not eligible to attend the convocation ceremony.'
        ],
        ['Can I use my deposit to pay off the convocation fee?', 'Yes.'],
        [
          'How do I use my deposit to pay off the convocation fee?',
          'Students need to inform Finance by walking in to the Finance Counter or sending an e-mail. Students will be guided to fill in the clearance form. Finance will issue a deposit knock-off slip. Later, students have to upload the deposit knock-off slip in the convocation portal.'
        ]
      ],
      Refund: [
        [
          'I have overpaid my fees. How do I request a refund of my deposit?',
          'Contact the Finance Counter at your campus, or send a Service Request to Financial with your receipt.'
        ],
        ['When can I get my refund?', 'The refund will be processed within 21 working days.'],
        ['Can I have the refund if the fees are paid by MARA?', 'No, the refund will be made directly to MARA.'],
        [
          'I have withdrawn EPF and later received MARA. Can the refund be made directly to me?',
          'No, the refund will be made directly to EPF.'
        ],
        [
          'Who should I contact if I need further information?',
          'If you have questions that are not answered here, contact the Finance Counter at your campus.'
        ]
      ]
    }
  ],
  [
    'Accommodation & Facilities',
    't-gym',
    {
      'Student Residential': [
        [
          'What will happen if I come back after 12.00 pm?',
          'Your name will be in the monitoring list and, for a repeat of late entry to the residential, you will be scheduled for an official counselling session. Repeat offences will lead to a disciplinary inquiry that may incur a penalty or revoked right of tenancy.'
        ],
        ['Can I change my roommate?', 'No. Unless you get an official permission from the Warden’s Office.'],
        ['Can I bring my friends to stay in my room?', 'No. Non-hostel residents must not be allowed to be in your room.'],
        [
          'What will happen if I do not return my room key at the end of the semester when I check out?',
          'A fine of RM50.00 will be imposed.'
        ],
        [
          'Can I park my vehicle in the hostel or administration areas?',
          'No. Unless you have the official sticker or permission from the Management of UniKL.'
        ],
        [
          'Can I smoke in any of the campus area?',
          'No. Students are strictly prohibited from smoking and a summon of RM50.00 will be issued each time if you are caught smoking in campus.'
        ],
        [
          'Who should I call in cases of emergency?',
          'You should call any of the Fellows or Assistant Fellows on duty or Maintenance personnel. The duty roster (fellows on duty and their contact numbers) is put up in campus (noticeboards at the hostel).'
        ],
        [
          'What are the criteria to be considered for hostel registration?',
          'Criteria and application conditions:\na. All undergraduate students of UniKL BMI are qualified to apply.\nb. GPA of above 2.50 is preferred.\nc. There are no outstanding debts with Finance Unit.\nd. Clean from any disciplinary records.\ne. Activities involvement and active in clubs & student association.\nf. For students with GPA of below 2.50, application will be considered upon appeal and is subject to hostel vacancy.'
        ],
        [
          'What should I do if the furniture in the hostel or my room is damaged?',
          'Please fill in the feedback form at the Campus Lifestyle Office and/or Maintenance Office. Alternatively, students can use the student Service Desk in the student portal and submit an online ticket.'
        ],
        [
          'What are among the prohibited items in the hostel?',
          'Television set, fridge, washing machine, stove, multi-purpose cooker and electrical musical instruments (unless provided by university or with permission). A disciplinary inquiry will be raised if you are in possession of dangerous weapons, pornographic materials, liquor and drugs.'
        ]
      ]
    }
  ],
  ['Convocation', 't-cap', {}],
  ['Student Activities', 't-people', {}],
  [
    'Financial Assistance',
    't-coins',
    {
      'Loan / Sponsorship': [
        [
          'What should I do if I want to apply for the loan / sponsorship for my studies?',
          'You can access the online application through http://eduloan.mara.gov.my for MARA and http://www.ptptn.gov.my for PTPTN loan applications.'
        ],
        [
          'What should I do if my parents are blacklisted?',
          'You are suggested to discuss with the Finance Department to pay your study fees as scheduled and at the same time to settle your parents’ blacklist status with the loan institutions. You can apply for the loan in the next semester.'
        ],
        ['What are the supporting documents for loan application?', 'Please refer to the checklist on the loan website.'],
        [
          'How can I know if my application is rejected?',
          'The staff from the Student Services Department will notify you through UniKL Student Email, SMS, WhatsApp or phone call.'
        ],
        [
          'How can I know if my application is approved?',
          'The staff from the Student Services Department will notify you through UniKL Student Email, SMS, WhatsApp or phone call. The loan institution will send your notification through Offer Letter or email.'
        ],
        [
          'What are the criteria to be considered for loan application?',
          'The criteria are as below:\n1. Your parents’ income per year\n2. Your qualifications based on UniKL requirements\n3. No blacklist problem\n4. CGPA above 2.50 from previous result if you are not from Institusi Pengajian MARA (IPMA)'
        ],
        [
          'How can I get the payment from the loan institution?',
          'The staff from the Student Services Department will notify you through UniKL Student Email, SMS, WhatsApp or phone call, or they will pay you directly to your bank account.'
        ],
        ['What happens if my CGPA is below 2.50?', 'Your loan will be suspended and you must pay for your study fees on your own.'],
        [
          'What should I do to activate my study loan?',
          'You need to fill in the BPPM/B/05A form at the Welfare and Residential Unit at Campus Lifestyle office and attach the supporting documents as requested.'
        ],
        [
          'Where can I get the information if I have a problem related to my study loan?',
          'You can liaise with the staff from the Welfare and Residential Unit at Campus Lifestyle office for more information.'
        ]
      ],
      'Student Insurance': [
        [
          'What is the insurance company employed by UniKL to cover UniKL students?',
          'UniKL students are covered by Etiqa Takaful Insurance.'
        ],
        ['How much does the insurance policy cover for each student?', 'The insurance policy covers RM 15,000.00 per year per student.'],
        ['What does the insurance policy cover?', 'The UniKL insurance policy covers only admitted / hospitalisation cases.'],
        [
          'Where should I refer for the list of panel hospitals covered by the insurance?',
          'The student can refer to the Insurance Notice Board at the Student Bulletin board at your campus, the Etiqa website, or you can contact Etiqa directly (03-8026 7799).'
        ],
        [
          'If there are no panel hospitals at the students’ hometown, can the students go to any hospitals or government hospitals?',
          'Yes they may, but the student has to pay for the hospital bills first and then can claim the amount charged from the insurance company.'
        ],
        [
          'If I want to know more information about the students’ insurance, who should I refer to?',
          'You can go to the SDCL Department and meet the person in charge for students’ insurance.'
        ]
      ],
      'Student Welfare Fund (SWF)': [
        [
          'What is the Student Welfare Fund (SWF)?',
          'SWF is additional financial assistance for UniKL students which includes but is not limited to emergencies, illness or injuries, bereavements and student financial loans, subject only to unforeseen circumstances.'
        ],
        ['Who can apply for SWF?', 'All UniKL students are eligible to apply for this financial assistance.'],
        [
          'What kind of fund can the students apply for?',
          'The students are eligible to apply for:\n• Out-patient Contribution\n• Bereavement Contribution\n• Natural Disaster Contribution\n• Medical Deposit (Loan)\n• Travelling (Loan)\n• Registration Fee (Loan)\n• Financial Aid (Loan)'
        ],
        [
          'How can the students apply for the SWF?',
          'Students need to fill up and submit the completed form SWF 2001A and SWF 2001B with the loan and financial assistance agreement (if necessary) to the person in charge for SWF at campus for the approval process.'
        ],
        [
          'If I want to know more information about the SWF, who should I refer to?',
          'You can go to the SDCL Department and meet the person in charge for SWF.'
        ]
      ]
    }
  ],
  [
    'ICT Services',
    't-pc',
    {
      'Email & Office 365': [
        [
          'What is Office 365?',
          'Office 365 is a cloud-based service offered by Microsoft. It is a set of productivity and collaborative tools.'
        ],
        [
          'Why should you use Office 365?',
          '• Access to your files, documents, contacts, calendar, emails etc. virtually from anywhere with any devices.\n• Cloud-based office suite: you can perform online document creation, editing and collaboration via web browsers.\n• Communicate with friends and lecturers using Skype for Business, Teams or Outlook (Email) and many more features and functions.'
        ],
        [
          'What are the tools included in UniKL Office 365?',
          'Microsoft Word, PowerPoint, Excel, Outlook, OneDrive for Business, Skype for Business, OneNote, Sway, SharePoint, Teams, Video, Planner.'
        ],
        [
          'How do I obtain my UniKL ID & password for the first time?',
          '1. Log in to your Student Portal: http://online.unikl.edu.my\n2. From the menu (on the left side of the screen), click Student E-Mail.\n3. Next, click the First Time Login and follow the given procedure.'
        ],
        [
          'How do I access UniKL Email via browser?',
          'Visit https://login.microsoftonline.com and enter your credentials. Then, select the Outlook app to start using Office 365 email services.'
        ],
        ['Everything you have to know about Office 365 services.', 'The brochure is on the Student Portal: http://online.unikl.edu.my']
      ],
      Helpdesk: [
        [
          'What does the IT helpdesk do and how do I contact the IT helpdesk?',
          'The IT helpdesk offers a single point of contact for users to get IT service related assistance.\nThere are a variety of ways you can request support:\nPhone: Contact the IT Helpdesk by calling 03-2175 4488 during office hours (Monday to Friday, 8.30 am - 5.30 pm).\nWalk-in: The IT Helpdesk is located at IT Division, UniKL City Campus, Level 17 (Monday to Friday, 8.30 am - 5.30 pm).\nEmail: Send your request to helpdesk@unikl.edu.my\nServiceDesk: As the primary point of contact, ServiceDesk is used to handle requests and to keep track of the users’ requests. Other features include user satisfaction ratings where users are able to rate and give feedback on helpdesk operations, on each response or at the end of helpdesk support (i.e. on closing a ticket). ServiceDesk can be accessed from the UniKL Staff/Student Portal.'
        ]
      ],
      WiFi: [
        ['I have issues connecting to WiFi. What should I do?', 'Contact the IT personnel at your institute for help.'],
        ['What is the WiFi password?', 'To be updated.']
      ],
      'Online Services': [
        [
          'What is the Student Portal?',
          'A student portal is an online gateway where students can access information about themselves at any time and anywhere. Students are able to view information pertaining to themselves and their studies, which includes personal information, subjects, study planner, credit transfer/exemption, class and exam timetables, examination results and financial ledger. Self-service functions are also available for the students to do their semester/subject registration and also hostel booking. Other features include links to the e-learning management system (VLE), library and other online services exclusive for UniKL students.'
        ],
        ['How do I access the Student Portal?', 'You can access the Student Portal at http://online.unikl.edu.my'],
        [
          'What is VLE?',
          'UniKL Virtual Learning Environment (UniKL VLE) is the platform to create e-learning content/lessons, organise it into courses, deliver the content, enrol students to courses and finally, monitor and assess their performance. It is powered by the latest version of Moodle 3.0, which offers better features and more online-learning apps which are optimised for mobile devices.'
        ],
        ['How do I access VLE?', 'You can access VLE through the Student Portal. In the Student Portal, click VLE on the side menu.']
      ],
      'Student Card': [['I lost my student card. What should I do?', 'Contact the IT personnel at your institute for help.']]
    }
  ],
  [
    'Others',
    't-dots',
    {
      'Using UniKL Pro': [
        [
          'What happens if my attendance is below 80%?',
          'You are at risk of being barred from the final exam for that subject, so consult your lecturer. Below 50%, you are barred from the final exam and need to contact your lecturer.'
        ],
        [
          'How do I apply for leave for a missed class?',
          'Open Attendance, tap Leave Application, choose the subject and the session, then give your reason. You can follow the status under History.'
        ],
        [
          'The QR code will not scan in class. What should I do?',
          'Move closer, clean the lens and scan the newest code on the screen. If it still fails, tell your lecturer before class ends.'
        ],
        ['How do I reset my password?', 'Send a Service Request to ICT Services. Never share your password with anyone, including staff.'],
        [
          'How do I contact the university?',
          'Use the Service Desk button on the Home screen. Every request gets a ticket number that you can follow.'
        ],
        ['How do I update my phone number or address?', 'Send a Service Request to Academic with your new details.']
      ]
    }
  ]
];
