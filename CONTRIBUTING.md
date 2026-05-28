# Contributing

Contributions are welcome!

## Getting started

```bash
git clone https://github.com/helmi/jsfuck-tool
cd jsfuck-tool
node test/test.js   # run tests
```

## Guidelines

- **Tests first.** Add a test case in `test/test.js` before changing encoding logic.
- **No dependencies.** The core `src/jsfuck.js` must have zero runtime dependencies.
- **Output purity.** Encoded output must contain only `[ ] ( ) ! +` — the test suite checks this.
- **Rebuild the browser bundle** after changing `src/jsfuck.js`:
  ```bash
  node scripts/build-browser.js
  ```

## Areas for contribution

- Additional CLI flags (e.g. `--eval` to run the encoded output)
- Performance optimisations for large inputs
- Better syntax highlighting in the web app
- Browser extension

## Submitting changes

1. Fork the repo
2. Create a feature branch: `git checkout -b my-feature`
3. Commit with a clear message
4. Open a pull request
