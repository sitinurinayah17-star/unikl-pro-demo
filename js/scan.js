/* Class QR codes: the lecturer screen shows a code that changes every 10 seconds.
   Each code dies at the moment the next one replaces it. The phone reads it with the camera
   and checks the subject and the time, so both devices need the correct time.
   A real system would sign and check the code on a server. */
const CODE_STEP = 10000,
  CODE_WAIT = 1500;
const sign = s => {
  let h = 7;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h.toString(36);
};
const makeCode = (code, end = Date.now() + CODE_STEP) => {
  const body = `UKPRO.${code}.${end.toString(36)}`;
  return `${body}.${sign(body + 'class')}`;
};
const scanClasses = () => [...DATA.courses, ...DATA.otherClasses];
/* Gives 'ok', 'expired' or 'other' (a class the student is not registered for), or null when it is not a class code. */
function readCode(text, now = Date.now()) {
  const [app, code, end, sig] = text.split('.');
  if (app !== 'UKPRO' || sig !== sign(`${app}.${code}.${end}class`)) return null;
  return { code, result: !(now < parseInt(end, 36)) ? 'expired' : course(code) ? 'ok' : 'other' };
}
/* A scan ends in one of three results, shown as a title only. */
function showScan({ code, result }) {
  stopCamera();
  $('scanMsg').textContent = '';
  if (result !== 'ok')
    return sheet('i-no', result === 'expired' ? 'QR expired' : 'Class not registered', '', () => {
      if (shown === 'scan') startCamera();
    });
  const key = dayKey(today());
  if (!state.scans.some(s => s.code === code && s.key === key)) {
    state.scans.push({ code, key });
    save();
  }
  sheet('i-ok', 'Successful', '', () => visit('course-' + code));
}

let stream = null,
  scanTimer = 0;
function stopCamera() {
  clearTimeout(scanTimer);
  stream?.getTracks().forEach(t => t.stop());
  stream = null;
}
async function startCamera() {
  stopCamera();
  const video = $('video'),
    msg = $('scanMsg');
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    if (!video.isConnected) return s.getTracks().forEach(t => t.stop());
    stream = s;
    video.srcObject = s;
    await video.play();
    msg.textContent = 'Point the camera at the code';
  } catch {
    if (msg.isConnected) msg.textContent = 'The camera is not available here. Allow camera access, or use the demo option below.';
    return;
  }
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d', { willReadFrequently: true });
  let lapsed = null,
    lapsedAt = 0;
  const look = () => {
    if (!stream || !video.isConnected) return stopCamera();
    if (video.videoWidth && $('sheet').hidden) {
      const k = Math.min(1, 640 / video.videoWidth);
      canvas.width = video.videoWidth * k;
      canvas.height = video.videoHeight * k;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const hit = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
      const r = hit?.data ? readCode(hit.data) : null;
      if (r && r.result !== 'expired') return showScan(r);
      /* The code may have changed during the scan, so give the next one a moment to appear */
      if (r && !lapsed) {
        lapsed = r;
        lapsedAt = Date.now();
      }
      if (lapsed && Date.now() - lapsedAt > CODE_WAIT) return showScan(lapsed);
    }
    scanTimer = setTimeout(look, 200);
  };
  look();
}

let classTimer = 0,
  codeEnd = 0;
function drawQr(text) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  $('qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 24, scalable: true });
}
function startClass(code) {
  $('lecSetup').hidden = true;
  $('lecLive').hidden = false;
  $('lecName').textContent = scanClasses().find(c => c.code === code).name;
  clearInterval(classTimer);
  codeEnd = 0;
  const tick = () => {
    const now = Date.now();
    if (now >= codeEnd) {
      codeEnd = now + CODE_STEP;
      drawQr(makeCode(code, codeEnd));
    }
    $('lecTime').textContent = `New code in ${Math.ceil((codeEnd - now) / 1000)} s`;
  };
  tick();
  classTimer = setInterval(tick, 100);
}
/* The code goes at once. The class counts as ended when that last code has expired, so nothing scans after it. */
function endClass() {
  clearInterval(classTimer);
  $('qr').innerHTML = '';
  $('lecTime').textContent = 'Ending class…';
  $('lecEnd').disabled = true;
  classTimer = setTimeout(() => {
    render();
    toast('Class ended. The QR code has expired.');
  }, codeEnd - Date.now());
}
