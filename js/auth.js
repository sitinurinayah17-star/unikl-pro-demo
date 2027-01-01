/* Sign-in with a passkey, or a simulated Microsoft account. Passkeys: The first use creates a passkey on this device, later uses ask for it.
   There is no server here, so the result is not verified beyond the device check. */
const PASSKEY = 'uniklpro-demo-passkey';
const savedPasskey = () => {
  try {
    return localStorage.getItem(PASSKEY);
  } catch {
    return null;
  }
};
const forgetPasskey = () => {
  try {
    localStorage.removeItem(PASSKEY);
  } catch {
    /* storage may be blocked */
  }
};
const rand = n => crypto.getRandomValues(new Uint8Array(n));
const wait = ms => new Promise(r => setTimeout(r, ms));
async function passkey() {
  const id = savedPasskey();
  if (id)
    return navigator.credentials.get({
      publicKey: {
        challenge: rand(32),
        userVerification: 'required',
        timeout: 60000,
        allowCredentials: [{ type: 'public-key', id: Uint8Array.from(atob(id), c => c.charCodeAt(0)) }]
      }
    });
  const c = await navigator.credentials.create({
    publicKey: {
      challenge: rand(32),
      rp: { name: 'UniKL Pro demo' },
      user: { id: rand(16), name: 'demo.student', displayName: 'Demo student' },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 },
        { type: 'public-key', alg: -257 }
      ],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
      timeout: 60000
    }
  });
  try {
    localStorage.setItem(PASSKEY, btoa(String.fromCharCode(...new Uint8Array(c.rawId))));
  } catch {
    /* storage may be blocked */
  }
  return c;
}
async function faceLogin() {
  const button = $('faceBtn'),
    msg = $('loginMsg'),
    t = performance.now();
  button.disabled = true;
  msg.textContent = '';
  try {
    if (!window.PublicKeyCredential || !(await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()))
      throw new Error('unsupported');
    msg.textContent = 'Waiting for Face ID…';
    await passkey();
  } catch (e) {
    /* A slow refusal means the person closed the prompt. A fast one means the browser blocked it. */
    if (e.name === 'NotAllowedError' && performance.now() - t > 1500) {
      msg.textContent = 'Face ID was cancelled. Try again, or log in with the sample account.';
      button.disabled = false;
      return;
    }
    sheet('i-face', 'Face ID (simulated)', 'Real Face ID is not available on this page, so this is a simulation.', null, true);
    $('sIcon').classList.add('scan');
    await wait(1600);
  }
  sheet('i-ok', 'Signed in', 'Welcome, ' + DATA.student.name, null, true);
  await wait(800);
  msg.textContent = '';
  button.disabled = false;
  signIn('Face ID');
}
/* Microsoft single sign-on, simulated. Nothing is sent to Microsoft and no password is asked for. */
function microsoftLogin() {
  sheet(
    'i-ms',
    'Microsoft sign-in (simulated)',
    'The full app would open Microsoft’s own sign-in page here. This prototype never contacts Microsoft.',
    null,
    true
  );
  $('sBody').innerHTML =
    `<button class="item" id="msGo">${icon('i-me')}<span><b>${esc(DATA.student.name)}</b><small>${esc(DATA.student.email)}</small></span>${icon('i-right', 'arrow')}</button><button class="link" id="msNo">Cancel</button>`;
  $('msGo').focus({ preventScroll: true });
  $('msNo').onclick = closeSheet;
  $('msGo').onclick = async () => {
    for (const step of ['Checking the account…', 'Checking this device…', 'Opening your own records only…']) {
      sheet('i-ms', 'Microsoft sign-in (simulated)', step, null, true);
      await wait(800);
    }
    sheet('i-ok', 'Signed in', 'Welcome, ' + DATA.student.name, null, true);
    await wait(800);
    signIn('Microsoft (simulated)');
  };
}
