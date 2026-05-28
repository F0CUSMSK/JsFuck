# [!] JSFuck Tool

> Encode and decode any string using only **6 characters**: `[ ] ( ) ! +`

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js >=16](https://img.shields.io/badge/node-%3E%3D16-brightgreen)](package.json)

## What is JSFuck?

JSFuck is an esoteric JavaScript subset that encodes any text using only the characters `[`, `]`, `(`, `)`, `!`, and `+`. The encoded output is valid JavaScript that evaluates to the original string.

```
"hello" → (![]+[])[+!+[]]+(![]+[])[!+[]+!+[]+!+[]+!+[]]+(![]+[])[!+[]+!+[]]+...
```

## Installation (CLI)

```bash
git clone https://github.com/helmi/jsfuck-tool
cd jsfuck-tool
npm install -g .
```

## CLI Usage

```bash
# Encode a string
jsfuck encode "hello world"

# Decode JSFuck back to the original
jsfuck decode "[][(![]+[])...]"

# Encode / decode a file
jsfuck encode --file input.txt
jsfuck decode --file encoded.js

# Write output to a file
jsfuck encode "hello" --output encoded.js

# Show size statistics
jsfuck encode "hello" --stats

# Help
jsfuck --help
```

### CLI Options

| Flag | Description |
|------|-------------|
| `encode` | Encode mode |
| `decode` | Decode mode |
| `-f, --file <path>` | Read input from file |
| `-o, --output <path>` | Write output to file |
| `-s, --stats` | Show size statistics |
| `-h, --help` | Show help menu |
| `-v, --version` | Show version |

## Web App

Open `web/index.html` in any browser — no server required.

**Features:**
- Dark modern UI with syntax highlighting (`[]` blue, `()` purple, `!` orange, `+` green)
- Encode / Decode / Copy / Clear buttons
- Character counter and size ratio badge
- Swap panels to decode what you just encoded
- `Ctrl+Enter` to encode
- 100% client-side — no data leaves your browser
- Mobile responsive

## Programmatic API

```js
const { encode, decode } = require('jsfuck-tool');

encode('Hello World');
// → string using only []()!+

decode(encode('Hello World'));
// → "Hello World"
```

## How it works

The encoder bootstraps a character set using JavaScript type coercions:

| Expression | Value |
|------------|-------|
| `![]` | `false` |
| `!![]` | `true` |
| `+[]` | `0` |
| `+!![]` | `1` |
| `![]+[]` | `"false"` |
| `!![]+[]` | `"true"` |
| `[][[]]+[]` | `"undefined"` |
| `[]['entries']()+[]` | `"[object Array Iterator]"` |

From these, individual characters are extracted by index — enough to build the `constructor` and `toString` property keys, which unlock the `String` constructor and base-36 digit conversion. Any remaining Unicode character falls back to `String.fromCharCode`. Output is verified to contain **only** `[ ] ( ) ! +`.

## Project Structure

```
jsfuck-tool/
├── bin/
│   └── jsfuck.js           CLI entry point
├── src/
│   └── jsfuck.js           Core encoder/decoder (zero dependencies)
├── web/
│   ├── index.html          Web application
│   ├── style.css
│   ├── app.js
│   └── jsfuck-browser.js   Browser bundle (generated)
├── scripts/
│   └── build-browser.js    Regenerates the browser bundle
├── test/
│   └── test.js             26 test cases
├── package.json
├── LICENSE
└── README.md
```

## Screenshots

_Add screenshots of the web app here._

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
