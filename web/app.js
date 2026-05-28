'use strict';

const inputEl    = document.getElementById('input');
const outputEl   = document.getElementById('output');
const inputCount = document.getElementById('input-count');
const outCount   = document.getElementById('output-count');
const statusBar  = document.getElementById('status-bar');
const statusMsg  = document.getElementById('status-msg');
const ratioBadge = document.getElementById('ratio-badge');

const btnEncode  = document.getElementById('btn-encode');
const btnDecode  = document.getElementById('btn-decode');
const btnCopy    = document.getElementById('btn-copy');
const btnClearIn = document.getElementById('btn-clear-in');
const btnClearOut= document.getElementById('btn-clear-out');
const btnSwap    = document.getElementById('btn-swap');

// ── Sandboxed decoder ─────────────────────────────────────────────────────────
// Evaluation happens inside a sandboxed iframe (sandbox.html) that:
//   - has allow-scripts but NOT allow-modals → alert/confirm/prompt are silently blocked
//   - has NO allow-same-origin → iframe cannot access parent DOM, cookies, or localStorage
// This prevents any malicious JSFuck payload from affecting the parent page.

const sandboxFrame = document.getElementById('jsfuck-sandbox');
let   sandboxReady = false;
const pendingDecodes = new Map(); // id → { resolve, reject, timer }
let   decodeIdCounter = 0;

sandboxFrame.addEventListener('load', () => { sandboxReady = true; });

window.addEventListener('message', (e) => {
  // Only accept messages from our sandbox iframe
  if (e.source !== sandboxFrame.contentWindow) return;
  const { id, result, error } = e.data || {};
  const pending = pendingDecodes.get(id);
  if (!pending) return;
  clearTimeout(pending.timer);
  pendingDecodes.delete(id);
  if (error !== undefined) pending.reject(new Error(error));
  else                     pending.resolve(result);
});

function sandboxDecode(code) {
  return new Promise((resolve, reject) => {
    if (!sandboxReady) {
      reject(new Error('Sandbox not ready yet — please try again in a moment.')); return;
    }
    const id = ++decodeIdCounter;
    const timer = setTimeout(() => {
      pendingDecodes.delete(id);
      reject(new Error('Decode timed out (5 s).'));
    }, 5000);
    pendingDecodes.set(id, { resolve, reject, timer });
    sandboxFrame.contentWindow.postMessage({ id, code }, '*');
  });
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatCount(n) {
  return n.toLocaleString() + (n === 1 ? ' char' : ' chars');
}

function showStatus(msg, type) {
  statusBar.className = 'status-bar ' + type;
  statusBar.style.display = 'flex';
  statusMsg.textContent = msg;
  clearTimeout(showStatus._t);
  if (type !== 'err') {
    showStatus._t = setTimeout(() => { statusBar.style.display = 'none'; }, 3000);
  }
}

function highlight(text) {
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return '<span class="jsf">' + esc
    .replace(/[\[\]]/g, m => `<span class="jsf-bracket">${m}</span>`)
    .replace(/[()]/g,   m => `<span class="jsf-paren">${m}</span>`)
    .replace(/!/g,      m => `<span class="jsf-bang">${m}</span>`)
    .replace(/\+/g,     m => `<span class="jsf-plus">${m}</span>`)
    + '</span>';
}

function setOutput(text, isJSFuck) {
  if (!text) {
    outputEl.className = 'output-placeholder';
    outputEl.innerHTML = 'Output will appear here…';
    outCount.textContent = '0 chars';
    ratioBadge.style.display = 'none';
    return;
  }
  outputEl.className = '';
  outputEl.innerHTML = isJSFuck ? highlight(text) : text;
  outCount.textContent = formatCount(text.length);
}

function updateRatio(input, output) {
  if (!input || !output) { ratioBadge.style.display = 'none'; return; }
  ratioBadge.textContent = `${(output.length / input.length).toFixed(1)}× size`;
  ratioBadge.style.display = '';
}

function setLoading(on) {
  btnDecode.disabled = on;
  btnDecode.textContent = on ? '⏳ Decoding…' : '← Decode';
}

// ── Input counter ─────────────────────────────────────────────────────────────

inputEl.addEventListener('input', () => {
  inputCount.textContent = formatCount(inputEl.value.length);
});

// ── Encode ────────────────────────────────────────────────────────────────────

btnEncode.addEventListener('click', () => {
  const input = inputEl.value;
  if (!input.trim()) { showStatus('Please enter some text to encode.', 'info'); return; }
  try {
    const result = JSFuck.encode(input);
    setOutput(result, true);
    updateRatio(input, result);
    showStatus(`Encoded ${formatCount(input.length)} → ${formatCount(result.length)}`, 'ok');
  } catch (e) {
    showStatus('Encode error: ' + e.message, 'err');
  }
});

// ── Decode (via sandboxed iframe) ─────────────────────────────────────────────

btnDecode.addEventListener('click', async () => {
  const input = inputEl.value.trim();
  if (!input) { showStatus('Please enter JSFuck code to decode.', 'info'); return; }
  setLoading(true);
  try {
    const result = await sandboxDecode(input);
    setOutput(result, false);
    ratioBadge.style.display = 'none';
    showStatus(`Decoded successfully (${formatCount(result.length)})`, 'ok');
  } catch (e) {
    showStatus('Decode error: ' + e.message, 'err');
  } finally {
    setLoading(false);
  }
});

// ── Copy ──────────────────────────────────────────────────────────────────────

btnCopy.addEventListener('click', () => {
  const text = outputEl.textContent;
  if (!text || text === 'Output will appear here…') {
    showStatus('Nothing to copy.', 'info'); return;
  }
  navigator.clipboard.writeText(text).then(() => {
    btnCopy.classList.add('copied');
    btnCopy.textContent = '✓ Copied!';
    showStatus('Copied to clipboard.', 'ok');
    setTimeout(() => {
      btnCopy.classList.remove('copied');
      btnCopy.textContent = '⎘ Copy';
    }, 1800);
  }).catch(() => {
    showStatus('Copy failed — select & copy manually.', 'err');
  });
});

// ── Clear ─────────────────────────────────────────────────────────────────────

btnClearIn.addEventListener('click', () => {
  inputEl.value = '';
  inputCount.textContent = '0 chars';
  statusBar.style.display = 'none';
});

btnClearOut.addEventListener('click', () => {
  setOutput('', false);
  statusBar.style.display = 'none';
});

// ── Swap ──────────────────────────────────────────────────────────────────────

btnSwap.addEventListener('click', () => {
  const outText = outputEl.textContent;
  if (outText && outText !== 'Output will appear here…') {
    inputEl.value = outText;
    inputCount.textContent = formatCount(inputEl.value.length);
    setOutput('', false);
  }
});

// ── Ctrl+Enter to encode ──────────────────────────────────────────────────────

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    btnEncode.click();
  }
});
