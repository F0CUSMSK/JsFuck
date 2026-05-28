// JSFuck browser bundle — generated from src/jsfuck.js
// DO NOT EDIT — run: node scripts/build-browser.js
(function(global) {
'use strict';
'use strict';

/**
 * JSFuck encoder/decoder
 * Output uses ONLY the 6 characters: [ ] ( ) ! +
 *
 * Bootstrap order (each step unlocks the next):
 *  1. Chars from "false", "true", "undefined", "NaN", "Infinity" coercions
 *  2. "entries" key → []["entries"]() → "[object Array Iterator]" → b,j,c,o,space
 *  3. "constructor" key → String/Number constructors → S, g, m
 *  4. "toString" key → base-36 letters (h, p, …)
 *  5. "return escape" + "italics" → escape("<i></i>")[2] → C
 *  6. "fromCharCode" key → universal fallback for any char
 */

// ── Pure number helpers ──────────────────────────────────────────────────────

// JSFuck numeric expression for n (no string coercion)
function N(n) {
  if (n === 0) return '+[]';
  return Array(n).fill('+!![]').join('');
}

// JSFuck string coercion for a single digit d → the character "d"
function digitJSF(d) {
  if (d === 0) return '(+[]+[])';
  return '(' + N(d) + '+[])';
}

// JSFuck numeric value for integer n (avoids toString)
function numJSF(n) {
  if (n <= 9) return N(n);
  const parts = String(n).split('').map(d => digitJSF(Number(d)));
  return '+(' + parts.join('+') + ')';
}

// ── Step 1: chars from basic string coercions ─────────────────────────────────
// No property access at all — just string indexing with N(k).

const C = {};  // char → JSFuck expression

const sF = '(![]+[])';    // "false"
const sT = '(!![]+[])';   // "true"
const sU = '([][[]]+[])'; // "undefined"
const sN = '(+[![]]+[])'; // "NaN"
// "Infinity": +(1+"true"[3]+"1"+"0"+"0"+"0") = +"1e1000"
const INF_NUM = '+(+!+[]+(!+[]+[])[!+[]+!+[]+!+[]]+[+!+[]]+[+[]]+[+[]]+[+[]])';
const sINF = '(' + INF_NUM + '+[])';  // "Infinity"

C['f'] = sF + '[+[]]';
C['a'] = sF + '[+!+[]]';
C['l'] = sF + '[!+[]+!+[]]';
C['s'] = sF + '[!+[]+!+[]+!+[]]';
C['e'] = sF + '[!+[]+!+[]+!+[]+!+[]]';   // "false"[4] = 'e'
C['t'] = sT + '[+[]]';
C['r'] = sT + '[+!+[]]';
C['u'] = sU + '[+[]]';
C['n'] = sU + '[+!+[]]';
C['d'] = sU + '[!+[]+!+[]]';
C['i'] = sU + '[!+[]+!+[]+!+[]+!+[]+!+[]]';
C['N'] = sN + '[+[]]';
C['I'] = sINF + '[+[]]';
C['y'] = sINF + '[!+[]+!+[]+!+[]+!+[]+!+[]+!+[]+!+[]]';

// Helper: build a JSFuck *string key* from an array of per-char expressions
function joinKey(chars) { return chars.join('+'); }
function charRef(ch) {
  if (!C[ch]) throw new Error(`C['${ch}'] not yet defined`);
  return C[ch];
}
function key(str) { return str.split('').map(charRef).join('+'); }

// ── Step 2: chars from []["entries"]() ───────────────────────────────────────
// "entries" = e,n,t,r,i,e,s  — all in step 1 ✓
// []["entries"]() is an Array Iterator; coerced: "[object Array Iterator]"
//   [ o b j e c t   A r r a y   I t e r a t o r ]
//   0 1 2 3 4 5 6 7 8 9 ...
// → o[1], b[2], j[3], c[5], ' '[7]

const ENTRIES_KEY = key('entries');
const ITER_STR = '([][' + ENTRIES_KEY + ']()+[])'; // "[object Array Iterator]"

C['o'] = ITER_STR + '[+!+[]]';                                          // [1]
C['b'] = ITER_STR + '[+!+[]+!+[]]';                                    // [2]
C['j'] = ITER_STR + '[!+[]+!+[]+!+[]]';                               // [3]
C['c'] = ITER_STR + '[!+[]+!+[]+!+[]+!+[]+!+[]]';                    // [5]
C[' '] = ITER_STR + '[!+[]+!+[]+!+[]+!+[]+!+[]+!+[]+!+[]]';         // [7]

// ── Step 3: S, g, m from constructor function strings ─────────────────────────
// "constructor" = c,o,n,s,t,r,u,c,t,o,r — all in steps 1-2 ✓

const CTOR = key('constructor');
const FLAT = key('flat');   // f,l,a,t — all in step 1 ✓

// String constructor: (+"")[constructor] where +"" is... hmm
// Actually: "0"[constructor] — use (+[]+[])[CTOR]
// (+[]+[]) = "0" (string), its constructor = String
const STR_CTOR_EXPR = '(+[]+[])[' + CTOR + ']';
const NUM_CTOR_EXPR = '(+[])[' + CTOR + ']';

// "function String() { [native code] }":  f u n c t i o n   S  t  r  i  n  g
//  index:                                  0 1 2 3 4 5 6 7 8 9 10 11 12 13 14
C['S'] = '(' + STR_CTOR_EXPR + '+[])[' + N(9)  + ']';
C['g'] = '(' + STR_CTOR_EXPR + '+[])[' + N(14) + ']';

// "function Number() { [native code] }":  f u n c t i o n   N  u  m
//  index:                                  0 1 2 3 4 5 6 7 8 9 10 11
C['m'] = '(' + NUM_CTOR_EXPR + '+[])[' + N(11) + ']';

// ── Step 4: build "toString" and derive more letters ─────────────────────────
// "toString" = t,o,S,t,r,i,n,g  — all now available ✓

const TOSTR = key('toString');

// (val).toString(36) for single letter results (val 10-35 → 'a'-'z')
function letterViaToStr(ch) {
  const val = parseInt(ch, 36);
  if (val < 10 || val > 35 || val.toString(36) !== ch) return null;
  return '(' + numJSF(val) + ')[' + TOSTR + '](' + numJSF(36) + ')';
}

// Derive chars not obtainable from coercions
C['h'] = letterViaToStr('h');  // (17).toString(36)
C['p'] = letterViaToStr('p');  // (25).toString(36)
C['v'] = letterViaToStr('v');  // (31).toString(36)
C['w'] = letterViaToStr('w');  // (32).toString(36)
C['x'] = letterViaToStr('x');  // (33).toString(36)
C['z'] = letterViaToStr('z');  // (35).toString(36)
C['q'] = letterViaToStr('q');  // (26).toString(36)
C['k'] = letterViaToStr('k');  // (20).toString(36)

// ── Step 5: uppercase C via escape("<i></i>")[2] ─────────────────────────────
// "return escape" uses r,e,t,u,r,n,' ',e,s,c,a,p,e  — 'p' added in step 4 ✓
// "italics" uses i,t,a,l,i,c,s                       — all available ✓
//
// ([]+[])["italics"]() = "<i></i>"
// escape("<i></i>") starts with "%3C..." → [2] = 'C'

const RET_ESC  = key('return escape');
const ITALICS  = key('italics');

// Function("return escape")()   ← uses [][FLAT][CTOR](...)()
const ESC_FN   = '[][' + FLAT + '][' + CTOR + '](' + RET_ESC + ')()';
const ITSTR    = '([]+[])[' + ITALICS + ']()';   // "<i></i>"

C['C'] = ESC_FN + '(' + ITSTR + ')[!+[]+!+[]]'; // escape("<i></i>")[2] = 'C'

// ── Step 6: "fromCharCode" key and universal char encoder ─────────────────────
// "fromCharCode" = f,r,o,m,C,h,a,r,C,o,d,e  — all now available ✓

const FCC_KEY = key('fromCharCode');

function fromCharCode(code) {
  return '(' + STR_CTOR_EXPR + '[' + FCC_KEY + '](' + numJSF(code) + '))';
}

// ── Single character encoder ─────────────────────────────────────────────────

function encodeChar(ch) {
  if (/^[0-9]$/.test(ch)) return digitJSF(Number(ch));
  if (C[ch])               return '(' + C[ch] + ')';
  if (/^[a-z]$/.test(ch)) {
    const v = letterViaToStr(ch);
    if (v) return '(' + v + ')';
  }
  return fromCharCode(ch.charCodeAt(0));
}

// ── Public API ────────────────────────────────────────────────────────────────

function encode(input) {
  if (typeof input !== 'string') input = String(input);
  if (input.length === 0) return '([]+[])';
  return input.split('').map(encodeChar).join('+');
}

function decode(jsfuckCode) {
  if (typeof jsfuckCode !== 'string') throw new TypeError('Input must be a string');
  const cleaned = jsfuckCode.trim().replace(/;+$/, '');
  if (!/^[\[\]()+!\s]*$/.test(cleaned)) {
    throw new Error('Input contains non-JSFuck characters. Only [ ] ( ) ! + are allowed.');
  }
  try {
    return String((new Function('return ' + cleaned))());
  } catch (e) {
    throw new Error('Decode failed: ' + e.message);
  }
}
global.JSFuck = { encode, decode };
})(typeof window !== 'undefined' ? window : globalThis);
