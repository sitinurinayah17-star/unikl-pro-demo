# UniKL Pro demo

A student project prototype in plain HTML, CSS and JavaScript. This is not an official UniKL application. The student, results, fees, attendance and dates are all made up, and Terra's answers are simulated.

## Run it

Serve the folder and open it, for example `python3 -m http.server`, then go to `http://localhost:8000`. Passkey sign-in and the camera need HTTPS or localhost. If the browser does not support passkeys, the app shows a simulated Face ID step.

## Files

| File | What it does |
|---|---|
| `js/data.js` | Sample student record, timetable, fees and programme structure |
| `js/faq.js` | FAQ categories, topics, questions and answers |
| `js/model.js` | Saved state, dates, and attendance, CGPA and fee calculations |
| `js/screens.js` | One function for each screen |
| `js/terra.js` | Ask Terra: finds the topic, reads the record, drafts tickets |
| `js/documents.js` | Phone view, A4 page and PDF of each document |
| `js/scan.js` | Lecturer QR code and camera scan |
| `js/system.js` | How UniKL Pro works: services, busy times and updates, all simulated |
| `js/privacy.js` | Privacy notice, consent, data download and deletion |
| `js/auth.js` | Passkey sign-in and the simulated Microsoft sign-in |
| `js/app.js` | Navigation, forms and buttons |

## Showing the QR scan

Open `#lecturer` on a laptop and start a class. On the phone, open Attendance, then Self-Attend, and scan the screen. The code changes every 10 seconds and the old one stops working at that moment. After End class, the last code finishes within 10 seconds and the screen then says the class has ended. Keep both devices on automatic time. Computer Graphics is a class the student is not registered for, so scanning it shows "Class not registered".

`js/vendor` holds two open-source libraries: jsQR (Apache 2.0, licence in `jsQR-LICENSE.txt`) and qrcode-generator (MIT, licence at the top of the file).
