#!/usr/bin/env node
'use strict';

const fs   = require('fs');
const path = require('path');
const { encode, decode } = require('../src/jsfuck.js');

// ── Minimal color helpers (no chalk dependency) ───────────────────────────────
const tty = process.stdout.isTTY;
const color = {
  reset:  s => tty ? `\x1b[0m${s}\x1b[0m`  : s,
  bold:   s => tty ? `\x1b[1m${s}\x1b[0m`  : s,
  green:  s => tty ? `\x1b[32m${s}\x1b[0m` : s,
  cyan:   s => tty ? `\x1b[36m${s}\x1b[0m` : s,
  yellow: s => tty ? `\x1b[33m${s}\x1b[0m` : s,
  red:    s => tty ? `\x1b[31m${s}\x1b[0m` : s,
  dim:    s => tty ? `\x1b[2m${s}\x1b[0m`  : s,
  magenta:s => tty ? `\x1b[35m${s}\x1b[0m` : s,
};

function banner() {
  console.log(color.cyan(color.bold(`
  ██╗███████╗███████╗██╗   ██╗ ██████╗██╗  ██╗
  ██║██╔════╝██╔════╝██║   ██║██╔════╝██║ ██╔╝
  ██║███████╗█████╗  ██║   ██║██║     █████╔╝
  ██║╚════██║██╔══╝  ██║   ██║██║     ██╔═██╗
  ██║███████║██║     ╚██████╔╝╚██████╗██║  ██╗
  ╚═╝╚══════╝╚═╝      ╚═════╝  ╚═════╝╚═╝  ╚═╝`)));
  console.log(color.dim('  Encode/decode using only: [ ] ( ) ! +\n'));
}

function help() {
  banner();
  console.log(color.bold('USAGE'));
  console.log(`  ${color.green('jsfuck encode')} ${color.yellow('"your text"')}          Encode a string`);
  console.log(`  ${color.green('jsfuck decode')} ${color.yellow('"[][(![]+[])..."')}      Decode JSFuck`);
  console.log(`  ${color.green('jsfuck --file')} ${color.yellow('input.txt')} ${color.green('--encode')}   Encode file contents`);
  console.log(`  ${color.green('jsfuck --file')} ${color.yellow('input.js')}  ${color.green('--decode')}   Decode file contents`);
  console.log('');
  console.log(color.bold('OPTIONS'));
  console.log(`  ${color.cyan('-e, --encode')}           Encode mode`);
  console.log(`  ${color.cyan('-d, --decode')}           Decode mode`);
  console.log(`  ${color.cyan('-f, --file <path>')}      Read input from file`);
  console.log(`  ${color.cyan('-o, --output <path>')}    Write output to file`);
  console.log(`  ${color.cyan('-s, --stats')}            Show size statistics`);
  console.log(`  ${color.cyan('-h, --help')}             Show this help`);
  console.log(`  ${color.cyan('-v, --version')}          Show version`);
  console.log('');
  console.log(color.bold('EXAMPLES'));
  console.log(`  ${color.dim('$')} jsfuck encode "hello"`);
  console.log(`  ${color.dim('$')} jsfuck decode "[][(![]+[])...]"`);
  console.log(`  ${color.dim('$')} jsfuck encode "alert(1)" --file script.js --output out.js --stats`);
  console.log('');
}

function version() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
    console.log(pkg.version);
  } catch {
    console.log('1.0.0');
  }
}

function printResult(label, result, input, showStats) {
  console.log(color.bold(color.green(`\n✓ ${label}`)));
  console.log(color.dim('─'.repeat(60)));
  console.log(result);
  console.log(color.dim('─'.repeat(60)));
  if (showStats) {
    const ratio = (result.length / input.length).toFixed(1);
    console.log(color.cyan(`\nInput:  ${input.length.toLocaleString()} chars`));
    console.log(color.cyan(`Output: ${result.length.toLocaleString()} chars`));
    console.log(color.yellow(`Ratio:  ${ratio}×`));
  }
  console.log('');
}

// ── Argument parsing ─────────────────────────────────────────────────────────

const argv = process.argv.slice(2);
if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
  help(); process.exit(0);
}
if (argv.includes('-v') || argv.includes('--version')) {
  version(); process.exit(0);
}

let mode = null;     // 'encode' | 'decode'
let inputText = null;
let filePath  = null;
let outPath   = null;
let showStats = false;

for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === 'encode' || a === '-e' || a === '--encode') { mode = 'encode'; }
  else if (a === 'decode' || a === '-d' || a === '--decode') { mode = 'decode'; }
  else if (a === '-f' || a === '--file') { filePath = argv[++i]; }
  else if (a === '-o' || a === '--output') { outPath = argv[++i]; }
  else if (a === '-s' || a === '--stats') { showStats = true; }
  else if (!a.startsWith('-') && mode && inputText === null && !filePath) {
    inputText = a;
  } else if (!a.startsWith('-') && !mode) {
    // first positional without a mode → check next
    inputText = a;
  }
}

// Handle: jsfuck encode "text"  or  jsfuck decode "text"
// where mode is set by first positional and text is second positional
if (!mode) {
  // Maybe argv[0] was the text and no mode given
  console.error(color.red('Error: specify encode or decode.\n'));
  help(); process.exit(1);
}

// Read input
let input;
if (filePath) {
  try {
    input = fs.readFileSync(filePath, 'utf8');
  } catch (e) {
    console.error(color.red(`Error reading file: ${e.message}`));
    process.exit(1);
  }
} else if (inputText !== null) {
  input = inputText;
} else if (!process.stdin.isTTY) {
  // Read from stdin
  input = fs.readFileSync('/dev/stdin', 'utf8');
} else {
  console.error(color.red('Error: no input provided. Use a string argument or --file.\n'));
  help(); process.exit(1);
}

// Encode or decode
let result;
try {
  if (mode === 'encode') {
    result = encode(input);
    printResult('Encoded', result, input, showStats);
  } else {
    result = decode(input);
    printResult('Decoded', result, input, showStats);
  }
} catch (e) {
  console.error(color.red(`\n✗ Error: ${e.message}\n`));
  process.exit(1);
}

// Write to file if requested
if (outPath) {
  try {
    fs.writeFileSync(outPath, result, 'utf8');
    console.log(color.green(`Output written to: ${outPath}`));
  } catch (e) {
    console.error(color.red(`Error writing output: ${e.message}`));
    process.exit(1);
  }
}
