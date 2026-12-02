# Stockfish 10 (bundled)

These files are **stockfish.js 10.0.2** by Niklas Fiekas and contributors: Stockfish compiled to
JavaScript (`stockfish.js`, asm.js) and WebAssembly (`stockfish.wasm.js` + `stockfish.wasm`).
They are copied unmodified from the npm package `stockfish.js@10.0.2`.

- Stockfish © T. Romstad, M. Costalba, J. Kiiski, G. Linscott and contributors.
- License: **GNU General Public License v3** — see `Copying.txt`. The rest of Chess Lab is MIT-licensed;
  Stockfish runs as a separate program (a Web Worker that Chess Lab talks to over the UCI text protocol).
- Corresponding source: https://github.com/niklasf/stockfish.js/tree/v10.0.2 (build scripts) and
  https://github.com/official-stockfish/Stockfish (engine).

Chess Lab loads the WebAssembly build when the browser supports it, falls back to the asm.js build,
then to the same file on cdnjs, and finally to its own built-in engine.
