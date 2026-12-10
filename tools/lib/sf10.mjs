// Runs the app's bundled Stockfish 10 (vendor/stockfish, the same WebAssembly build the Play tab uses) in a Node
// worker thread, by giving the Web Worker script the few browser globals it needs. Dev only (tools/calibrate-bots.mjs).
import { Worker } from 'node:worker_threads';
import { join } from 'node:path';
import { ROOT } from './load.mjs';
const DIR = join(ROOT, 'vendor/stockfish') + '/';
const boot = `const __fs=require('fs'),__vm=require('vm'),{parentPort}=require('worker_threads'),DIR=${JSON.stringify(DIR)};
globalThis.self=globalThis;globalThis.fetch=undefined;globalThis.location={href:'file://'+DIR+'x.js'};globalThis.importScripts=function(){};
globalThis.postMessage=m=>parentPort.postMessage(m);globalThis.close=()=>process.exit(0);
globalThis.XMLHttpRequest=class{open(m,u){u=u.replace('file://','');this.u=u.startsWith('/')?u:DIR+u}
  send(){try{const b=__fs.readFileSync(this.u);this.status=200;this.response=this.responseType==='arraybuffer'?b.buffer.slice(b.byteOffset,b.byteOffset+b.length):b.toString();this.responseText=String(b)}catch(e){this.status=404}if(this.onload)setTimeout(()=>this.onload(),0)}};
parentPort.on('message',m=>{if(globalThis.onmessage)globalThis.onmessage({data:m})});
__vm.runInThisContext(__fs.readFileSync(DIR+'stockfish.wasm.js','utf8'),{filename:'stockfish.wasm.js'});`;
export class SF10 {
  constructor() { this.w = new Worker(boot, { eval: true }); this.ls = []; this.w.on('message', (l) => { for (const f of [...this.ls]) f(String(l)); }); }
  send(s) { this.w.postMessage(s); }
  wait(p) { return new Promise((ok) => { const f = (l) => { if (p(l)) { this.ls.splice(this.ls.indexOf(f), 1); ok(l); } }; this.ls.push(f); }); }
  async ready() { this.send('uci'); await this.wait((l) => l === 'uciok'); return this; }
  // the Play tab's call: Skill Level, then a fixed think time
  async move(fen, skill, ms) { this.send('setoption name Skill Level value ' + skill); this.send('position fen ' + fen); this.send('go movetime ' + ms);
    return (await this.wait((l) => l.startsWith('bestmove'))).split(' ')[1]; }
  // Game review's call: full strength, a fixed think time; returns the last score (cp or mate, side to move) and PV per line
  async analyse(fen, ms, multipv = 1) { this.send('setoption name Skill Level value 20'); this.send('setoption name MultiPV value ' + multipv);
    const lines = {}, h = (l) => { const m = l.match(/ multipv (\d+) score (cp|mate) (-?\d+).* pv (.+)$/); if (m) lines[m[1]] = { cp: m[2] === 'cp' ? +m[3] : null, mate: m[2] === 'mate' ? +m[3] : null, pv: m[4].split(' ') }; };
    this.ls.push(h); this.send('position fen ' + fen); this.send('go movetime ' + ms); await this.wait((l) => l.startsWith('bestmove'));
    this.ls.splice(this.ls.indexOf(h), 1); return Object.keys(lines).sort((a, b) => a - b).map((k) => lines[k]); }
  quit() { this.w.terminate(); }
}
