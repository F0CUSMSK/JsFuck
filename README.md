# [!] JSFuck Tool

> CLI tool to encode and decode any string using only **6 characters**: `[ ] ( ) ! +`

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js >=16](https://img.shields.io/badge/node-%3E%3D16-brightgreen)](package.json)

## What is JSFuck?

JSFuck is an esoteric JavaScript subset that encodes any text using only the characters `[`, `]`, `(`, `)`, `!`, and `+`. The encoded output is valid JavaScript that evaluates to the original string.

```
"hello" → (![]+[])[+!+[]]+(![]+[])[!+[]+!+[]+!+[]+!+[]]+(![]+[])[!+[]+!+[]]+...
```

## Installation

```bash
# Clone the repo
git clone https://github.com/helmi/jsfuck-tool
cd jsfuck-tool

# Install globally
npm install -g .
```

## Usage

```bash
# Encode a string
jsfuck encode "hello world"

# Decode JSFuck back to the original
jsfuck decode "[][(![]+[])...]"

# Encode a file
jsfuck encode --file input.txt

# Decode a file
jsfuck decode --file encoded.js

# Write output to a file
jsfuck encode "hello" --output encoded.js

# Show size statistics
jsfuck encode "hello" --stats

# Help
jsfuck --help
```

### Options

| Flag | Description |
|------|-------------|
| `encode` | Encode mode |
| `decode` | Decode mode |
| `-f, --file <path>` | Read input from file |
| `-o, --output <path>` | Write output to file |
| `-s, --stats` | Show input/output size and ratio |
| `-h, --help` | Show help menu |
| `-v, --version` | Show version |

## Programmatic API

```js
const { encode, decode } = require('jsfuck-tool');

encode('Hello World');
// → string containing only []()!+

decode(encode('Hello World'));
// → "Hello World"
```

## How it works

The encoder bootstraps a full character set using JavaScript type coercions:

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

From these building blocks, characters are extracted by index, enough to construct the `constructor` and `toString` property keys — which unlock the `String` constructor and base-36 digit conversion. Any remaining Unicode character is encoded via `String.fromCharCode`.

Output uses **only** `[ ] ( ) ! +` — verified by the test suite.

## Project Structure

```
jsfuck-tool/
├── bin/
│   └── jsfuck.js     CLI entry point
├── src/
│   └── jsfuck.js     Core encoder/decoder (zero dependencies)
├── test/
│   └── test.js       26 test cases
├── package.json
├── LICENSE
└── README.md
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
