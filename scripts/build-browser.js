#!/usr/bin/env node
'use strict';
const fs   = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '../src/jsfuck.js'), 'utf8');
const browserSrc = src.replace("module.exports = { encode, decode };", "").trim();
const bundle = `// JSFuck browser bundle — generated from src/jsfuck.js
// DO NOT EDIT — run: node scripts/build-browser.js
(function(global) {
'use strict';
${browserSrc}
global.JSFuck = { encode, decode };
})(typeof window !== 'undefined' ? window : globalThis);
`;

const outPath = path.join(__dirname, '../web/jsfuck-browser.js');
fs.writeFileSync(outPath, bundle, 'utf8');
console.log(`Browser bundle written to web/jsfuck-browser.js (${bundle.length} bytes)`);
