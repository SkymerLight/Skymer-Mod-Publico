(() => {
  if (window.__mmKeepAlive || window.__skymerCelular) return;
  window.__mmKeepAlive = true;
  const raf = window.requestAnimationFrame.bind(window);
  const caf = window.cancelAnimationFrame.bind(window);
  const nST = window.setTimeout.bind(window), nSI = window.setInterval.bind(window);
  const nCT = window.clearTimeout.bind(window), nCI = window.clearInterval.bind(window);
  let quadros = Object.create(null), temQ = 0, seqQ = 0;
  const timers = Object.create(null);
  let seqT = 10000000, relogio = null;
  const escondido = () => !!window.__mmMinimized || document.hidden;
  const pingar = () => {
    try {
      if (!escondido() || typeof send !== 'function' || typeof connection === 'undefined' || !connection || connection.readyState !== 1) return;
      if (typeof last_ping === 'number' && Date.now() - last_ping < 9000) return;
      send({ type: 'P' });
      last_ping = Date.now();
    } catch (e) {}
  };
  let ultimoPing = 0;
  const aoTick = ev => {
    const id = ev.data;
    if (id === 0) {
      const agora = Date.now();
      if (agora - ultimoPing > 1000) { ultimoPing = agora; pingar(); }
      if (!temQ) return;
      const cbs = Object.values(quadros);
      quadros = Object.create(null); temQ = 0;
      const t = performance.now();
      for (const cb of cbs) { try { cb(t); } catch (e) { console.error(e); } }
      return;
    }
    const tm = timers[id];
    if (!tm) return;
    if (!tm.rep) delete timers[id];
    try { tm.fn.apply(window, tm.args); } catch (e) { console.error(e); }
  };
  const ligar = () => {
    if (relogio) return relogio !== 'falhou';
    try {
      const cod = 'const t={};onmessage=e=>{const d=e.data;if(d.c===1){const f=()=>{postMessage(d.id);if(!d.r)delete t[d.id];};t[d.id]=d.r?setInterval(f,d.ms):setTimeout(f,d.ms);}else{clearTimeout(t[d.id]);clearInterval(t[d.id]);delete t[d.id];}};setInterval(()=>postMessage(0),16);';
      relogio = new Worker(URL.createObjectURL(new Blob([cod], { type: 'text/javascript' })));
      relogio.onmessage = aoTick;
      return true;
    } catch (e) { relogio = 'falhou'; return false; }
  };
  const agendar = (rep, fn, ms, args) => {
    if (typeof fn !== 'function' || !ligar()) return (rep ? nSI : nST)(fn, ms, ...args);
    const id = ++seqT;
    timers[id] = { fn, args, rep };
    relogio.postMessage({ c: 1, id, ms: Math.max(0, Number(ms) || 0), r: rep });
    return id;
  };
  const cancelar = (nativo, id) => {
    if (timers[id]) { delete timers[id]; relogio.postMessage({ c: 0, id }); } else nativo(id);
  };
  window.setTimeout = function (fn, ms, ...args) { return agendar(false, fn, ms, args); };
  window.setInterval = function (fn, ms, ...args) { return agendar(true, fn, ms, args); };
  window.clearTimeout = function (id) { cancelar(nCT, id); };
  window.clearInterval = function (id) { cancelar(nCI, id); };
  window.requestAnimationFrame = function (cb) {
    if (!escondido() || !ligar()) return raf(cb);
    const id = -(++seqQ);
    quadros[id] = cb; temQ++;
    return id;
  };
  window.cancelAnimationFrame = function (id) {
    if (id < 0) { if (quadros[id]) { delete quadros[id]; temQ--; } } else caf(id);
  };
  try { if (navigator.locks) navigator.locks.request('skymer-ativo', () => new Promise(() => {})); } catch (e) {}
  ligar();
})();

(async function() {

    await new Promise(function(resolve) {
        var check = setInterval(function() {
            if (typeof jv !== 'undefined' &&
                typeof myself !== 'undefined' &&
                typeof game_state !== 'undefined' &&
                game_state === 2) {
                clearInterval(check);
                resolve();
            }
        }, 1000);
    });

  class EventEmitter3 {

    constructor() { this._events = Object.create(null); }
    on(evento, fn) {
      (this._events[evento] || (this._events[evento] = [])).push({ fn, once: false });
      return this;
    }
    once(evento, fn) {
      (this._events[evento] || (this._events[evento] = [])).push({ fn, once: true });
      return this;
    }
    off(evento, fn) {
      const lista = this._events[evento];
      if (!lista) return this;
      const resto = fn ? lista.filter(l => l.fn !== fn) : [];
      if (resto.length) this._events[evento] = resto; else delete this._events[evento];
      return this;
    }
    removeListener(evento, fn) { return this.off(evento, fn); }
    removeAllListeners(evento) {
      if (evento === undefined) this._events = Object.create(null); else delete this._events[evento];
      return this;
    }
    listenerCount(evento) { return (this._events[evento] || []).length; }
    emit(evento, ...args) {
      const lista = this._events[evento];
      if (!lista || !lista.length) return false;
      for (const l of lista.slice()) {
        if (l.once) this.off(evento, l.fn);
        l.fn.apply(this, args);
      }
      return true;
    }
  }

  const _corCtx = document.createElement('canvas').getContext('2d');
  function chroma(cor) {
    let r = 0, g = 0, b = 0, a = 1;
    if (typeof cor === 'number') {
      r = (cor >> 16) & 255; g = (cor >> 8) & 255; b = cor & 255;
    } else {
      _corCtx.fillStyle = '#000';
      _corCtx.fillStyle = '' + cor;
      const s = _corCtx.fillStyle;
      if (s[0] === '#') {
        r = parseInt(s.slice(1, 3), 16); g = parseInt(s.slice(3, 5), 16); b = parseInt(s.slice(5, 7), 16);
      } else {
        const n = s.match(/[\d.]+/g) || [];
        r = +n[0] || 0; g = +n[1] || 0; b = +n[2] || 0; a = n[3] !== undefined ? +n[3] : 1;
      }
    }
    const h = v => v.toString(16).padStart(2, '0');
    return {
      hex: () => `#${h(r)}${h(g)}${h(b)}`,
      gl: () => [r / 255, g / 255, b / 255, a],
    };
  }

  console.log('SKYMER: dependências locais prontas, iniciando mod...');

  (function() {
    if (typeof jv === 'undefined') return;
    if (jv.klist) {
        try { document.removeEventListener('keydown', jv.klist, true); } catch {}
        delete jv.klist;
    }
    if (jv.effect_func) {
        try { clearInterval(jv.effect_func); } catch {}
        delete jv.effect_func;
    }
    if (jv.stage) {
        delete jv.stage.mousedown;
        delete jv.stage.touchend;
        delete jv.mouseDown;
        delete jv.last_mouseDown;
    }
    delete jv.last_key;
    delete jv.last_key_time;
    const originalSetInterval = window.setInterval;
    window.setInterval = function(fn, interval) {
        try {
            const fnStr = fn.toString();
            if (fnStr.includes('mi') && fnStr.includes("type:'c'")) {
                console.log('[Anti-Monitor] Intervalo bloqueado');
                return { id: -1 };
            }
        } catch {}
        return originalSetInterval(fn, interval);
    };
    console.log('[Anti-Monitor] Ativo');
  })();

window.dsk = new EventEmitter3();

function _getXY(e) {
  if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
  if (e.changedTouches && e.changedTouches.length > 0) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
  return { x: e.clientX, y: e.clientY };
}
function _addDragListeners(el, onStart, onMove, onEnd) {
  el.addEventListener('mousedown',  onStart);
  el.addEventListener('touchstart', onStart, { passive: false });
  window.addEventListener('mousemove',  onMove);
  window.addEventListener('touchmove',  onMove, { passive: false });
  window.addEventListener('mouseup',  onEnd);
  window.addEventListener('touchend', onEnd);
}

dsk.commands = {};
const SK = (() => {
  const TEMAS = {
    padrao: '#32E6C4', newbi: '#68C879', wcave: '#6AA9FF', cemetery: '#A78BFA', snake: '#A3D65C',
    snow: '#8BDCF5', ssd: '#E5B65B', mine: '#D7A86E', discord: '#8B9BFF', alerta: '#E5B65B', perigo: '#F16B78',
  };
  const P = {
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    menos: '<path d="M5 12h14"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none"/>',
    busca: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    engrenagem: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4L5.3 5.3"/><circle cx="12" cy="12" r="6.5"/>',
    ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6"/><path d="M12 17.2h.01"/>',
    alvo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    espada: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/>',
    espadas: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="M14.5 6.5L18 3h3v3l-3.5 3.5"/><path d="M5 14l4 4"/><path d="M7 17l-3 3"/><path d="M3 19l2 2"/>',
    martelo: '<path d="M15 12l-8.5 8.5a2.1 2.1 0 1 1-3-3L12 9"/><path d="M17.6 15L22 10.6"/><path d="M20.9 11.7l-1.2-1.2a1.8 1.8 0 0 1-.4-1.9l.6-1.4a3 3 0 0 0-.7-3.3L17.2 2.8a3 3 0 0 0-2.1-.8h-3.3l1.3 1.3a3.5 3.5 0 0 1 1 2.4V7l2 2h2.5l2.3 1.9"/>',
    chama: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    panela: '<path d="M3 10.5h18"/><path d="M5 10.5v5.5a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4v-5.5"/><path d="M9 7c0-1 1-1.5 1-2.6M14 7c0-1 1-1.5 1-2.6"/><path d="M1.5 10.5H3M21 10.5h1.5"/>',
    machado: '<path d="M14 12l-8.5 8.5a2.1 2.1 0 1 1-3-3L11 9"/><path d="M15 13L9 7l4-4 6 6h3a8 8 0 0 1-7 7z"/>',
    raio: '<path d="M13 2.5L4.5 14H11l-1 7.5L18.5 10H12z"/>',
    picareta: '<path d="M14.5 12.5l-7.9 7.9a1 1 0 1 1-3-3l7.9-7.9"/><path d="M15.7 4.3A12.5 12.5 0 0 0 5.5 3a1 1 0 0 0 .1 1.7 22 22 0 0 1 6.3 3.4"/><path d="M17.7 3.7a1 1 0 0 0-1.4 0l-4.6 4.6a1 1 0 0 0 0 1.4l2.6 2.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4z"/><path d="M19.7 8.3A12.5 12.5 0 0 1 21 18.5a1 1 0 0 1-1.7-.1 22 22 0 0 0-3.4-6.3"/>',
    coracao: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
    maca: '<path d="M12 7c-1.5-1.3-4.5-1.8-6.3.3-2 2.4-1.2 7 1 9.9 1.4 1.8 2.8 2.9 4 2.3.8-.4 1.8-.4 2.6 0 1.2.6 2.6-.5 4-2.3 2.2-2.9 3-7.5 1-9.9-1.8-2.1-4.8-1.6-6.3-.3z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
    pegadas: '<path d="M4 16v-2.4C4 11.5 3 10.5 3 8c0-2.7 1.5-6 4.5-6C9.4 2 10 3.8 10 5.5c0 3.1-2 5.7-2 8.7V16a2 2 0 1 1-4 0z"/><path d="M20 20v-2.4c0-2.1 1-3.1 1-5.6 0-2.7-1.5-6-4.5-6C14.6 6 14 7.8 14 9.5c0 3.1 2 5.7 2 8.7V20a2 2 0 1 0 4 0z"/><path d="M16 17h4M4 13h4"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    olhoOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.1 3.9M6.6 6.6C3.9 8.3 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    vento: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
    chave: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9l-3.8 3.8z"/>',
    gema: '<path d="M6 3h12l4 6-10 13L2 9z"/><path d="M2 9h20"/><path d="M12 22L8.5 9 12 3l3.5 6z"/>',
    tora: '<ellipse cx="7" cy="12" rx="4" ry="6"/><path d="M7 6h10.5a4 6 0 0 1 0 12H7"/><ellipse cx="7" cy="12" rx="1.4" ry="2.4"/>',
    peixe: '<path d="M6.5 12c.9-3.5 4.9-6 8.5-6s6 2.5 7 6c-.9 3.5-3.4 6-7 6s-7.6-2.5-8.5-6z"/><path d="M18 11.5v.5"/><path d="M6.5 12L2 8v8z"/>',
    arvore: '<path d="M12 22v-5"/><path d="M12 2.5L6 10h3l-4 6.5h14l-4-6.5h3z"/>',
    pena: '<path d="M20.2 12.2a6 6 0 0 0-8.5-8.5L5 10.5V19h8.5z"/><path d="M16 8L2 22"/><path d="M17.5 15H9"/>',
    novelo: '<circle cx="12" cy="12" r="9"/><path d="M5 8c4 0 9 2 12 8M3.5 13.5c4-1 9 0 11 6M9 3.5c3 2 5 6 5 10"/>',
    broto: '<path d="M7 20h10"/><path d="M12 20v-8"/><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6z"/><path d="M12 12c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
    pa: '<path d="M2.5 21.5L12 12"/><path d="M14.5 3.5l6 6c-1 1-3.5 2-5.5 0l-.5-.5c-2-2-1-4.5 0-5.5z"/><path d="M11 13l-1.5-1.5"/>',
    folha: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6C9.5 14.5 12 13 13 12"/>',
    caveira: '<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="M16 20a2 2 0 0 0 1.6-3.3 8 8 0 1 0-11.1 0A2 2 0 0 0 8 20"/>',
    floco: '<path d="M12 2v20M4.9 7l14.2 10M4.9 17L19.1 7"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2"/>',
    cobra: '<path d="M4 18.5c0 1.8 1.8 2.5 4 2.5s4-.8 4-2.6-1.6-2.6-4-2.6-4-.9-4-2.8 1.9-2.8 4-2.8h6c2.4 0 4-.9 4-2.8S16.4 3 14 3"/><path d="M14 3h3.5"/><circle cx="16.3" cy="3" r=".4" fill="currentColor"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    mapa: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    girar: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    voltar: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    pino: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    ajustes: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    janela: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    pessoas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    grafico: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    trofeu: '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    paleta: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A5.5 5.5 0 0 0 22 10c0-4.4-4.5-8-10-8z"/>',
    sorriso: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
    pergaminho: '<path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/>',
    sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    carrinho: '<circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6"/>',
    moeda: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2A3 3 0 0 0 12 8c-1.7 0-3 .9-3 2s1.3 1.8 3 2 3 .9 3 2-1.3 2-3 2a3 3 0 0 1-2.8-1.2M12 6.5v11"/>',
    livro: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/>',
    bussola: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    mochila: '<path d="M5 9a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M9 5V3.5h6V5"/><path d="M8 13h8v4H8z"/>',
    barras: '<path d="M3 20h18"/><path d="M6 16v-4M10 16V8M14 16v-6M18 16V5"/>',
    zoom: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M11 8.5v5M8.5 11h5"/>',
    wifi: '<path d="M2 8.8a15 15 0 0 1 20 0M5 12.4a10 10 0 0 1 14 0M8.5 15.9a5 5 0 0 1 7 0"/><path d="M12 19.5h.01"/>',
    casa: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/>',
    filtro: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    raios: '<path d="M12 2v4M12 18v4M4.9 4.9l2.9 2.9M16.2 16.2l2.9 2.9M2 12h4M18 12h4M4.9 19.1l2.9-2.9M16.2 7.8l2.9-2.9"/>',
    ovelha: '<path d="M7 9.5a3 3 0 0 1 5-2.3 3 3 0 0 1 5 2.3 3 3 0 0 1 0 5 3 3 0 0 1-5 2.3 3 3 0 0 1-5-2.3 3 3 0 0 1 0-5z"/><path d="M9 17v3M15 17v3"/>',
    dot: '<circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
    seta: '<path d="M9 6l6 6-6 6"/>',
    minimizar: '<path d="M6 15l6-6 6 6"/>',
    maximizar: '<path d="M6 9l6 6 6-6"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    teclado: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    estrela: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/>',
  };
  function icone(nome, tam = 16, extra = '') {
    return `<svg class="sk-ic ${extra}" viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[nome] || P.dot}</svg>`;
  }
  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined && txt !== null) e.textContent = txt;
    return e;
  }
  function ic(nome, tam, cls) {
    const s = el('span', 'sk-ico' + (cls ? ' ' + cls : ''));
    s.innerHTML = icone(nome, tam);
    return s;
  }

  const CSS = `
:root{--sk-bg:#0B1018;--sk-panel:#111923;--sk-elev:#17212D;--sk-surf:#1D2A39;--sk-hover:#263648;--sk-borda:#283849;--sk-borda2:#1B2734;--sk-ac:#32E6C4;--sk-ac-d:rgba(50,230,196,.12);--sk-ac2:#56A8FF;--sk-roxo:#A78BFA;--sk-t1:#E8F1F5;--sk-t2:#9DAEBE;--sk-t3:#728599;--sk-ok:#43D98B;--sk-warn:#E5B65B;--sk-err:#F16B78;--sk-r1:6px;--sk-r2:8px;--sk-r3:10px;--sk-r4:12px;--sk-fonte:"Segoe UI Variable Text","Segoe UI",Inter,Roboto,system-ui,sans-serif;--sk-sombra:0 22px 48px -16px rgba(0,0,0,.8),0 3px 10px rgba(0,0,0,.45);--sk-t:150ms;--sk-op:1}
@keyframes sk-entra{from{opacity:0}to{opacity:var(--sk-op)}}
.skw,#skymer-hub,#skymer-pena,#skymer-fogo,#skymer-guia{opacity:var(--sk-op);transition:opacity var(--sk-t)}
.skw:hover,#skymer-hub:hover,#skymer-pena:hover,#skymer-fogo:hover,#skymer-guia:hover{opacity:1}
.sk-ic{display:block;flex:none}
.sk-ico{display:inline-grid;place-items:center;flex:none;line-height:0}
.skw{--tema:var(--sk-ac);background:var(--sk-panel)!important;border:1px solid var(--sk-borda)!important;border-radius:var(--sk-r4)!important;box-shadow:var(--sk-sombra),inset 0 1px 0 rgba(255,255,255,.03)!important;color:var(--sk-t1);font-family:var(--sk-fonte)!important;animation:sk-entra 160ms ease-out;scrollbar-width:thin;scrollbar-color:#2c3e52 transparent}
.skw *{font-family:var(--sk-fonte)!important;box-sizing:border-box}
.skw ::-webkit-scrollbar,.skw::-webkit-scrollbar{width:8px;height:8px}
.skw ::-webkit-scrollbar-thumb,.skw::-webkit-scrollbar-thumb{background:#2a3b4e;border-radius:8px;border:2px solid var(--sk-panel)}
.skw ::-webkit-scrollbar-track,.skw::-webkit-scrollbar-track{background:transparent}
.skw-legado>:first-child{background:linear-gradient(180deg,var(--sk-elev),var(--sk-panel))!important;border-bottom:1px solid var(--sk-borda2)!important;border-radius:var(--sk-r4) var(--sk-r4) 0 0!important;padding:10px 10px 10px 12px!important;gap:8px;position:relative}
.skw-legado>:first-child::before{content:'';position:absolute;left:14px;right:14px;top:0;height:1px;background:linear-gradient(90deg,transparent,var(--tema),transparent);opacity:.55}
.skw .sk-tit{display:flex!important;align-items:center;gap:9px;color:var(--sk-t1)!important;font-size:13.5px!important;font-weight:600!important;letter-spacing:.2px;min-width:0}
.skw .sk-tit-ico{width:26px;height:26px;border-radius:var(--sk-r2);display:grid;place-items:center;color:var(--tema);background:color-mix(in srgb,var(--tema) 14%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tema) 30%,transparent);flex:none}
.skw .sk-fechar{width:26px!important;height:26px!important;padding:0!important;display:grid!important;place-items:center;border-radius:var(--sk-r1)!important;border:0!important;background:transparent!important;color:var(--sk-t3)!important;cursor:pointer;transition:background var(--sk-t),color var(--sk-t)}
.skw .sk-fechar:hover{background:rgba(241,107,120,.14)!important;color:var(--sk-err)!important}
.skw-legado button{border-radius:var(--sk-r2)!important;transition:background var(--sk-t),border-color var(--sk-t),color var(--sk-t),filter var(--sk-t),transform 80ms;font-weight:600!important;letter-spacing:.15px}
.skw-legado button:hover{filter:brightness(1.18)}
.skw-legado button:active{transform:translateY(1px)}
.skw-legado button .sk-ico,.skw-legado div>.sk-ico,.skw-legado span>.sk-ico{display:inline-grid;vertical-align:-3px;margin-right:5px}
.skw-legado input,.skw-legado select,.skw-legado textarea{background:var(--sk-bg)!important;color:var(--sk-t1)!important;border:1px solid var(--sk-borda)!important;border-radius:var(--sk-r1)!important;outline:none!important;transition:border-color var(--sk-t)}
.skw-legado input:focus,.skw-legado select:focus,.skw-legado textarea:focus{border-color:var(--tema)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--tema) 18%,transparent)}
.skw-legado input[type=checkbox],.skw-legado input[type=radio]{accent-color:var(--tema)}
.skw-legado input[type=range]{accent-color:var(--tema);background:transparent!important;border:0!important}
.skw button:focus-visible,.skw [tabindex]:focus-visible,#skymer-hub button:focus-visible{outline:2px solid var(--sk-ac);outline-offset:2px}
.skw-nova{display:flex;flex-direction:column;position:fixed;z-index:99997;max-height:calc(100vh - 16px);overflow:hidden;user-select:none}
.skw-cab{display:flex;align-items:center;gap:10px;padding:12px 12px 11px 14px;background:linear-gradient(180deg,var(--sk-elev),var(--sk-panel));border-bottom:1px solid var(--sk-borda2);cursor:move;position:relative;flex:none}
.skw-cab::before{content:'';position:absolute;left:16px;right:16px;top:0;height:1px;background:linear-gradient(90deg,transparent,var(--tema),transparent);opacity:.55}
.skw-cab .sk-tit-ico{width:32px;height:32px;border-radius:var(--sk-r3)}
.skw-cab .sk-titulos{display:flex;flex-direction:column;min-width:0;flex:1}
.skw-cab .sk-t1{font-size:15px;font-weight:650;color:var(--sk-t1);line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skw-cab .sk-t2{font-size:11.5px;color:var(--sk-t3);line-height:1.3;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skw-corpo{padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;flex:1;min-height:0}
.skw-pe{padding:10px 12px 12px;border-top:1px solid var(--sk-borda2);display:flex;gap:8px;flex:none;background:linear-gradient(0deg,rgba(0,0,0,.12),transparent)}
.sk-secao{display:flex;flex-direction:column;gap:6px}
.sk-secao-tit{display:flex;align-items:center;gap:8px;font-size:10.5px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;color:var(--sk-t3);padding:0 2px}
.sk-secao-tit::after{content:'';flex:1;height:1px;background:var(--sk-borda2)}
.sk-card{background:var(--sk-elev);border:1px solid var(--sk-borda2);border-radius:var(--sk-r3);padding:10px 12px}
.sk-status{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px}
.sk-status .k{font-size:10.5px;color:var(--sk-t3);text-transform:uppercase;letter-spacing:.8px}
.sk-status .v{font-size:13px;font-weight:600;color:var(--sk-t1);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sk-chip{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;padding:3px 9px;border-radius:20px;background:var(--sk-surf);color:var(--sk-t2);white-space:nowrap}
.sk-chip::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--sk-t3)}
.sk-chip.on{background:rgba(67,217,139,.12);color:var(--sk-ok)}
.sk-chip.on::before{background:var(--sk-ok);box-shadow:0 0 0 3px rgba(67,217,139,.18)}
.sk-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:32px;padding:0 14px;border-radius:var(--sk-r2);border:1px solid var(--sk-borda);background:var(--sk-surf);color:var(--sk-t1);font:600 12.5px var(--sk-fonte);cursor:pointer;white-space:nowrap;transition:background var(--sk-t),border-color var(--sk-t),color var(--sk-t),transform 80ms}
.sk-btn:hover{background:var(--sk-hover);border-color:#34485e}
.sk-btn:active{transform:translateY(1px)}
.sk-btn.pri{background:var(--sk-ac);border-color:var(--sk-ac);color:#062019}
.sk-btn.pri:hover{background:#4ff0d2;border-color:#4ff0d2}
.sk-btn.perigo{background:rgba(241,107,120,.14);border-color:rgba(241,107,120,.45);color:var(--sk-err)}
.sk-btn.perigo:hover{background:rgba(241,107,120,.22)}
.sk-btn.warn{background:rgba(229,182,91,.08);border-color:rgba(229,182,91,.35);color:var(--sk-warn)}
.sk-btn.warn:hover{background:rgba(229,182,91,.16)}
.sk-btn.grande{height:38px;font-size:13.5px}
.sk-btn.cheio{flex:1}
.sk-ibtn{width:28px;height:28px;display:grid;place-items:center;border-radius:var(--sk-r1);border:1px solid transparent;background:transparent;color:var(--sk-t3);cursor:pointer;flex:none;transition:background var(--sk-t),color var(--sk-t),border-color var(--sk-t)}
.sk-ibtn:hover{background:var(--sk-surf);color:var(--sk-t1)}
.sk-ibtn.fechar:hover{background:rgba(241,107,120,.14);color:var(--sk-err)}
.sk-sw{width:34px;height:20px;border-radius:20px;background:#2a3949;position:relative;flex:none;cursor:pointer;transition:background var(--sk-t);box-shadow:inset 0 0 0 1px rgba(255,255,255,.04)}
.sk-sw::after{content:'';position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:#8a9bad;transition:transform var(--sk-t),background var(--sk-t);box-shadow:0 1px 2px rgba(0,0,0,.4)}
.sk-sw.on{background:var(--sk-ac)}
.sk-sw.on::after{transform:translateX(14px);background:#06201a}
.sk-step{display:inline-flex;align-items:center;height:28px;border-radius:var(--sk-r2);background:var(--sk-bg);border:1px solid var(--sk-borda2);overflow:hidden;flex:none}
.sk-step button{width:26px;height:100%;border:0;background:transparent;color:var(--sk-t2);cursor:pointer;display:grid;place-items:center;transition:background var(--sk-t),color var(--sk-t)}
.sk-step button:hover{background:var(--sk-surf);color:var(--sk-t1)}
.sk-step .v{min-width:34px;text-align:center;font-size:13px;font-weight:650;color:var(--sk-t1);font-variant-numeric:tabular-nums}
.sk-vazio{color:var(--sk-t3);text-align:center;padding:18px 0;font-size:12px}
@media (prefers-reduced-motion:reduce){.skw,.skw *,#skymer-hub,#skymer-hub *{animation:none!important;transition:none!important}}`;

  function instalarCss() {
    if (document.getElementById('skymer-ds')) return;
    const st = el('style'); st.id = 'skymer-ds'; st.textContent = CSS; document.head.appendChild(st);
  }

  let zTopo = 100000;
  function trazerFrente(w) { zTopo++; w.style.zIndex = String(zTopo); }

  function limitarNaTela(w) {
    const r = w.getBoundingClientRect();
    if (!r.width) return;
    let x = r.left, y = r.top;
    if (r.right > window.innerWidth) x = Math.max(4, window.innerWidth - r.width - 4);
    if (r.bottom > window.innerHeight) y = Math.max(4, window.innerHeight - r.height - 4);
    if (x < 0) x = 4;
    if (y < 0) y = 4;
    if (x !== r.left || y !== r.top) { w.style.transform = 'none'; w.style.left = x + 'px'; w.style.top = y + 'px'; }
  }

  function arrastar(w, alca, aoSoltar) {
    let ini = null;
    const xy = e => (e.touches?.[0] ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY });
    const comeca = e => {
      if (e.target.closest('button,input,select,textarea,.sk-sw,.sk-step')) return;
      const p = xy(e), r = w.getBoundingClientRect();
      ini = { ox: p.x - r.left, oy: p.y - r.top };
      w.style.transform = 'none';
      w.style.left = r.left + 'px'; w.style.top = r.top + 'px';
      e.preventDefault();
    };
    const move = e => {
      if (!ini) return;
      const p = xy(e);
      w.style.left = Math.min(Math.max(0, p.x - ini.ox), window.innerWidth - 60) + 'px';
      w.style.top = Math.min(Math.max(0, p.y - ini.oy), window.innerHeight - 40) + 'px';
    };
    const fim = () => { if (ini) { ini = null; if (aoSoltar) aoSoltar(); } };
    alca.addEventListener('mousedown', comeca);
    alca.addEventListener('touchstart', comeca, { passive: false });
    window.addEventListener('mousemove', move);
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('mouseup', fim);
    window.addEventListener('touchend', fim);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('mouseup', fim);
      window.removeEventListener('touchend', fim);
    };
  }

  function janela({ titulo, sub, icone: nomeIc, tema, largura = 320, aoFechar, chavePos }) {
    instalarCss();
    const w = el('div', 'skw skw-nova');
    w.style.setProperty('--tema', TEMAS[tema] || tema || TEMAS.padrao);
    w.style.width = typeof largura === 'number' ? largura + 'px' : largura;
    let pos = null;
    if (chavePos) { try { pos = JSON.parse(localStorage.getItem(chavePos) || 'null'); } catch (_) {} }
    if (pos) { w.style.left = pos.x + 'px'; w.style.top = pos.y + 'px'; }
    else { w.style.left = '50%'; w.style.top = '70px'; w.style.transform = 'translateX(-50%)'; }
    ['keydown', 'keyup', 'keypress'].forEach(t => w.addEventListener(t, ev => ev.stopPropagation()));
    w.addEventListener('mousedown', () => trazerFrente(w));
    const cab = el('div', 'skw-cab');
    const tIco = el('div', 'sk-tit-ico'); tIco.innerHTML = icone(nomeIc || 'janela', 18);
    const tits = el('div', 'sk-titulos');
    const t1 = el('div', 'sk-t1', titulo);
    tits.append(t1);
    let t2 = null;
    if (sub) { t2 = el('div', 'sk-t2', sub); tits.append(t2); }
    const acoes = el('div'); acoes.style.cssText = 'display:flex;gap:2px;align-items:center';
    const x = el('button', 'sk-ibtn fechar'); x.title = 'Fechar'; x.innerHTML = icone('x', 16);
    acoes.append(x);
    cab.append(tIco, tits, acoes);
    const corpo = el('div', 'skw-corpo');
    w.append(cab, corpo);
    let pe = null;
    const api = {
      root: w, cab, corpo, acoes, titulo: t1, subtitulo: t2,
      get pe() { if (!pe) { pe = el('div', 'skw-pe'); w.append(pe); } return pe; },
      fechar: () => { soltar(); w.remove(); if (aoFechar) aoFechar(); },
      mostrar: () => { document.body.appendChild(w); trazerFrente(w); requestAnimationFrame(() => limitarNaTela(w)); return api; },
    };
    const soltar = arrastar(w, cab, () => {
      limitarNaTela(w);
      if (chavePos) { const r = w.getBoundingClientRect(); try { localStorage.setItem(chavePos, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch (_) {} }
    });
    x.onclick = () => api.fechar();
    return api;
  }

  function toggle(on, aoMudar) {
    const t = el('span', 'sk-sw' + (on ? ' on' : ''));
    t.setAttribute('role', 'switch'); t.tabIndex = 0;
    t.setAttribute('aria-checked', on ? 'true' : 'false');
    const set = v => { t.classList.toggle('on', !!v); t.setAttribute('aria-checked', v ? 'true' : 'false'); };
    const clicar = e => { e.stopPropagation(); const v = !t.classList.contains('on'); set(v); if (aoMudar) aoMudar(v); };
    t.onclick = clicar;
    t.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); clicar(e); } };
    t.set = set;
    return t;
  }

  function stepper(valor, { min = 0, max = 999, passo = 1 } = {}, aoMudar) {
    const s = el('span', 'sk-step');
    const m = el('button'); m.innerHTML = icone('menos', 14); m.title = 'Diminuir';
    const v = el('span', 'v', String(valor));
    const p = el('button'); p.innerHTML = icone('mais', 14); p.title = 'Aumentar';
    let atual = valor;
    const set = n => { atual = Math.max(min, Math.min(max, n)); v.textContent = String(atual); };
    const mudar = d => { set(atual + d); if (aoMudar) aoMudar(atual); };
    m.onclick = e => { e.stopPropagation(); mudar(-passo); };
    p.onclick = e => { e.stopPropagation(); mudar(passo); };
    s.append(m, v, p);
    s.set = set;
    return s;
  }

  function botao(texto, { tipo = '', icone: nomeIc, titulo } = {}, aoClicar) {
    const b = el('button', 'sk-btn' + (tipo ? ' ' + tipo : ''));
    b.innerHTML = (nomeIc ? icone(nomeIc, 15) : '') + '<span></span>';
    b.lastChild.textContent = texto;
    if (titulo) b.title = titulo;
    if (aoClicar) b.onclick = aoClicar;
    b.setTexto = (t, ic2) => { b.innerHTML = (ic2 ? icone(ic2, 15) : '') + '<span></span>'; b.lastChild.textContent = t; };
    return b;
  }

  function secao(titulo, ...filhos) {
    const s = el('div', 'sk-secao');
    if (titulo) s.append(el('div', 'sk-secao-tit', titulo));
    s.append(...filhos);
    return s;
  }

  const EMOJI_ICONE = [
    [/^(🔄|↻|⟳)/, 'girar'], [/^(↺|🔁)/, 'voltar'], [/^(▶️?|►)/, 'play'], [/^(⏹️?|■|⏸️?)/, 'stop'], [/^(⚙️?)/, 'engrenagem'],
    [/^(🔧|🛠️?|🔨)/, 'chave'], [/^(🗺️?)/, 'mapa'], [/^(📍|📌)/, 'pino'], [/^(✅|✔️?)/, 'check'], [/^(❌|✖️?)/, 'x'],
    [/^(🔴|🟥)/, 'dot', 'var(--sk-err)'], [/^(🟢|🟩)/, 'dot', 'var(--sk-ok)'], [/^(🟡|🟨|🟠)/, 'dot', 'var(--sk-warn)'],
    [/^(🎯)/, 'alvo'], [/^(⚔️?|🗡️?)/, 'espadas'], [/^(❄️?)/, 'floco'], [/^(🐍)/, 'cobra'], [/^(⚰️?|💀|☠️?)/, 'caveira'],
    [/^(🦊|💎)/, 'gema'], [/^(🐭|🌱)/, 'broto'], [/^(🎒)/, 'mochila'], [/^(🌲|🌳)/, 'arvore'], [/^(⛏️?)/, 'picareta'],
    [/^(🏆)/, 'trofeu'], [/^(🎨)/, 'paleta'], [/^(💬)/, 'chat'], [/^(😀|🙂)/, 'sorriso'], [/^(⚒️?)/, 'martelo'],
    [/^(📊|📈)/, 'grafico'], [/^(❤️?|💖|💜)/, 'coracao'], [/^(🍖|🍗|🍎)/, 'maca'], [/^(🔍|🔎)/, 'busca'], [/^(🧹|🗑️?)/, 'lixo'],
    [/^(⚠️?)/, 'sino', 'var(--sk-warn)'], [/^(🛡️?)/, 'escudo'], [/^(⏱️?|⌛|⏳)/, 'girar'], [/^(🪵)/, 'tora'], [/^(🪶)/, 'pena'],
    [/^(📜|📋)/, 'pergaminho'], [/^(💰|🪙)/, 'moeda'], [/^(🔥)/, 'chama'], [/^(⚡)/, 'raio'], [/^(🧭)/, 'bussola'],
  ];
  const TEMA_TITULO = [
    [/newbi/i, 'newbi', 'broto'], [/wcave/i, 'wcave', 'gema'], [/cemetery/i, 'cemetery', 'caveira'], [/snake/i, 'snake', 'cobra'],
    [/snow/i, 'snow', 'floco'], [/ssd/i, 'ssd', 'sol'], [/mine|mining|loot|itens coletados/i, 'mine', 'picareta'], [/discord/i, 'discord', 'chat'],
    [/rotation/i, 'padrao', 'girar'], [/craft/i, 'padrao', 'martelo'], [/armas|skill/i, 'padrao', 'espadas'], [/top skill/i, 'padrao', 'trofeu'],
    [/recursos/i, 'padrao', 'arvore'], [/color/i, 'padrao', 'paleta'], [/emoji/i, 'padrao', 'sorriso'], [/death/i, 'perigo', 'caveira'],
    [/quest/i, 'padrao', 'pergaminho'], [/hunt/i, 'padrao', 'alvo'],
  ];

  function hexRgb(s) {
    if (!s) return null;
    s = String(s).trim();
    let m = s.match(/^#([0-9a-f]{3,8})$/i);
    if (m) {
      let h = m[1];
      if (h.length <= 4) h = h.split('').map(c => c + c).join('');
      return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
    }
    m = s.match(/^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,/]+([\d.]+))?\s*\)$/i);
    if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
    if (/^(white)$/i.test(s)) return { r: 255, g: 255, b: 255, a: 1 };
    if (/^(black)$/i.test(s)) return { r: 0, g: 0, b: 0, a: 1 };
    return null;
  }
  function hsl({ r, g, b }) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return { h: 0, s: 0, l };
    const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    let h;
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    return { h: h * 60, s, l };
  }
  const TOK = { err: [241, 107, 120], warn: [229, 182, 91], ok: [67, 217, 139], ac: [50, 230, 196], ac2: [86, 168, 255], roxo: [167, 139, 250] };
  function tomDe(h) {
    if (h < 18 || h >= 330) return 'err';
    if (h < 70) return 'warn';
    if (h < 160) return 'ok';
    if (h < 200) return 'ac';
    if (h < 250) return 'ac2';
    return 'roxo';
  }
  const rgba = (t, a) => `rgba(${TOK[t][0]},${TOK[t][1]},${TOK[t][2]},${a})`;
  function mapear(valor, uso, papel) {
    const c = hexRgb(valor);
    if (!c || c.a < 0.95) return null;
    const { h, s, l } = hsl(c);
    const neutro = s < 0.3 || l < 0.06 || l > 0.93;
    if (uso === 'fg') {
      if (neutro) return l > 0.82 ? 'var(--sk-t1)' : l > 0.55 ? 'var(--sk-t2)' : 'var(--sk-t3)';
      return `var(--sk-${tomDe(h)})`;
    }
    if (uso === 'borda') {
      if (neutro) return l > 0.4 ? 'var(--sk-borda)' : 'var(--sk-borda2)';
      return rgba(tomDe(h), 0.5);
    }
    if (neutro) {
      if (l > 0.6) return null;
      if (papel === 'raiz') return 'var(--sk-panel)';
      if (papel === 'botao') return l > 0.165 ? 'var(--sk-hover)' : 'var(--sk-surf)';
      return l < 0.075 ? 'var(--sk-bg)' : l > 0.165 ? 'var(--sk-surf)' : 'var(--sk-elev)';
    }
    if (l < 0.32) return rgba(tomDe(h), 0.13);
    return `var(--sk-${tomDe(h) === 'ac' ? 'ac' : tomDe(h)})`;
  }
  const BG_ESCURO = '#0B1018';
  function normalizar(n, raiz) {
    if (!(n instanceof HTMLElement) || n.closest('.sk-ico,svg') || n.closest('[data-sk-livre]')) return;
    const st = n.style;
    const papel = n === raiz ? 'raiz' : n.tagName === 'BUTTON' ? 'botao' : 'caixa';
    const bg = st.backgroundColor || (st.background && !/gradient|url\(|var\(/.test(st.background) ? st.background : '');
    if (bg && !bg.startsWith('var(')) {
      const nv = mapear(bg, 'bg', papel);
      if (nv) st.background = nv;
    }
    const fundoForte = /var\(--sk-(ok|err|warn|ac|ac2|roxo)\)/.test(st.background || '');
    if (fundoForte) { if (st.color !== 'rgb(11, 16, 24)') st.color = BG_ESCURO; }
    else if (st.color && !st.color.startsWith('var(')) {
      const nv = mapear(st.color, 'fg', papel);
      if (nv) st.color = nv;
    }
    const bc = st.borderColor || (st.border && (st.border.match(/(rgba?\([^)]*\)|#[0-9a-f]{3,8})/i) || [])[0]);
    if (bc && !String(bc).startsWith('var(')) {
      const nv = mapear(bc, 'borda', papel);
      if (nv) st.borderColor = nv;
    }
    if (n.classList.contains('sk-tit') && !n.querySelector('.sk-tit-ico')) montarTitulo(n, raiz.dataset.skIcone || 'janela');
    if (n.tagName === 'BUTTON' || n.tagName === 'SPAN' || n.tagName === 'DIV' || n.tagName === 'LABEL') trocarEmoji(n);
  }
  function trocarEmoji(n) {
    const t = n.firstChild;
    if (!t || t.nodeType !== 3) return;
    const txt = t.nodeValue.replace(/^\s+/, '');
    if (!txt) return;
    for (const [re, nome, cor] of EMOJI_ICONE) {
      const m = txt.match(re);
      if (!m) continue;
      if (n.closest('[data-sk-emoji]')) return;
      t.nodeValue = txt.slice(m[0].length).replace(/^[\uFE0F\s]+/, '');
      const i = ic(nome, 14);
      if (cor) i.style.color = cor;
      n.insertBefore(i, t);
      return;
    }
  }

  function montarTitulo(tituloEl, nomeIc) {
    const limpo = tituloEl.textContent.trim().replace(/^[^\p{L}\p{N}]+/u, '').trim();
    tituloEl.textContent = '';
    const ti = el('span', 'sk-tit-ico'); ti.innerHTML = icone(nomeIc, 16);
    const tx = el('span', null, limpo);
    tx.style.cssText = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    tituloEl.append(ti, tx);
    tituloEl.style.color = '';
  }

  function pele(w) {
    if (w.classList.contains('skw')) return;
    const cab = w.firstElementChild;
    instalarCss();
    w.classList.add('skw', 'skw-legado');
    w.addEventListener('mousedown', () => trazerFrente(w));
    const tituloEl = cab && [...cab.children].find(c => c.tagName !== 'BUTTON' && c.textContent.trim());
    const fecharEl = cab && [...cab.querySelectorAll('button')].find(b => /^[✕×xX✖]$/.test(b.textContent.trim()));
    const nome = (tituloEl?.textContent || '').trim();
    let tema = 'padrao', nomeIc = 'janela';
    for (const [re, t, i] of TEMA_TITULO) { if (re.test(nome)) { tema = t; nomeIc = i; break; } }
    if (/emoji/i.test(nome)) w.dataset.skEmoji = '1';
    if (/color picker/i.test(nome)) w.dataset.skLivre = '1';
    w.dataset.skIcone = nomeIc;
    w.style.setProperty('--tema', TEMAS[tema] || TEMAS.padrao);
    if (tituloEl) { tituloEl.classList.add('sk-tit'); montarTitulo(tituloEl, nomeIc); }
    if (fecharEl) { fecharEl.classList.add('sk-fechar'); fecharEl.innerHTML = icone('x', 16); }
    const tudo = () => { normalizar(w, w); w.querySelectorAll('*').forEach(n => normalizar(n, w)); };
    tudo();
    const fila = new Set();
    let agendado = false;
    const obs = new MutationObserver(lista => {
      for (const m of lista) {
        if (m.type === 'attributes') fila.add(m.target);
        else if (m.type === 'characterData') fila.add(m.target.parentElement);
        else { fila.add(m.target); m.addedNodes.forEach(a => { if (a.nodeType === 1) { fila.add(a); a.querySelectorAll('*').forEach(x => fila.add(x)); } }); }
      }
      if (agendado) return;
      agendado = true;
      queueMicrotask(() => {
        agendado = false;
        const itens = [...fila]; fila.clear();
        itens.forEach(n => n && w.contains(n) && normalizar(n, w));
      });
    });
    obs.observe(w, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style'] });
    requestAnimationFrame(() => limitarNaTela(w));
  }

  function ehPainelLegado(n) {
    if (!(n instanceof HTMLDivElement) || n.classList.contains('skw') || n.id === 'skymer-hub' || n.id === 'skymer-btn') return false;
    if (n.style.position !== 'fixed') return false;
    const c = n.firstElementChild;
    return !!c && c.style.cursor === 'move';
  }
  function vigiar() {
    instalarCss();
    aplicarOpacidade();
    [...document.body.children].forEach(n => { if (ehPainelLegado(n)) pele(n); });
    new MutationObserver(lista => {
      for (const m of lista) m.addedNodes.forEach(n => { if (ehPainelLegado(n)) pele(n); });
    }).observe(document.body, { childList: true });
  }

  function opacidade() {
    const v = parseInt(localStorage.getItem('dsk_ui_opacidade'), 10);
    return v >= 35 && v <= 100 ? v : 100;
  }
  function aplicarOpacidade(v) {
    if (v !== undefined) { try { localStorage.setItem('dsk_ui_opacidade', String(v)); } catch (_) {} }
    document.documentElement.style.setProperty('--sk-op', String(opacidade() / 100));
  }

  function emblema(tam) {
    return `<svg viewBox="0 0 64 64" width="${tam}" height="${tam}" aria-hidden="true"><defs><linearGradient id="skeg${tam}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#56A8FF"/><stop offset="1" stop-color="#32E6C4"/></linearGradient><radialGradient id="skeb${tam}" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#1c3442"/><stop offset="1" stop-color="#0a1119"/></radialGradient></defs><rect x="2" y="2" width="60" height="60" rx="15" fill="url(#skeb${tam})"/><rect x="2.75" y="2.75" width="58.5" height="58.5" rx="14.3" fill="none" stroke="url(#skeg${tam})" stroke-opacity=".55" stroke-width="1.5"/><path d="M15 47 C 22 31, 34 19, 51 12 C 44 23, 33 35, 20 50 Z" fill="url(#skeg${tam})"/><path d="M19 50 C 29 40, 39 33, 52 28 C 45 37, 34 45, 23 52 Z" fill="url(#skeg${tam})" opacity=".8"/><path d="M23 53 C 32 49, 42 46, 50 44 C 43 50, 33 53, 26 54 Z" fill="url(#skeg${tam})" opacity=".6"/><path d="M19 12 L21 18 L27 20 L21 22 L19 28 L17 22 L11 20 L17 18 Z" fill="#E8F1F5"/></svg>`;
  }

  return { TEMAS, icone, ic, el, emblema, janela, toggle, stepper, botao, secao, pele, vigiar, instalarCss, opacidade, aplicarOpacidade, trazerFrente, limitarNaTela };
})();
SK.vigiar();

dsk.setCmd = (prefix, callback) => { dsk.commands[prefix] = callback; };
dsk.deleteCmd = prefix => { delete dsk.commands[prefix]; };

dsk.botActive = false;
window.xMovingNow   = false;
window.xCheckingNow = false;
window.xCanMov      = false;
window.xGCost = window.xACost = window.xGOpen = null;
window.xGCostCH = window.xACostCH = window.xGOpenCH = null;
window.xSolids = window.xSolidsCH = null;
window.xSolidsPos   = [0, 0];
window.xSolidsPosCH = [0, 0];
window.xStartPos    = [0, 0];
window.xStartPosCH  = [0, 0];
window.xEndPos      = [0, 0];
window.xEndPosCH    = [0, 0];
window.xMoveList    = [];
window.xMoveListCH  = [];
window.xTemp        = new Array(200).fill(undefined);

window.dskPaused = false;

dsk.on('postPacket:quit', () => {
  dskPaused = true;
  for (let i = 0; i < 250; i++) xGoing[i] = false;
  xMovingNow = false;
});

dsk.on('postPacket:accepted', () => {
  window.__skymerLogout = 0;
  dskPaused = false;
  xMovingNow = false;
  _sendQueue.length = 0;
  for (let i = 0; i < 250; i++) xGoing[i] = false;
  xDoKeyUp(0); xDoKeyUp(1);
  xDoKeyUp(2); xDoKeyUp(3);
  xDoKeyUp(6);
});

function _protectConnection() {
    const originalSend = connection?.send;
    if (!originalSend || connection._protected) return;

    let lastSendTime = 0;
    const safeDelay = 200;

    connection.send = function(msg) {

        if (!dsk.botActive) {
            originalSend.call(connection, msg);
            return;
        }

        const now = Date.now();
        const diff = now - lastSendTime;
        if (diff < safeDelay) {
            setTimeout(() => originalSend.call(connection, msg), safeDelay - diff);
        } else {
            originalSend.call(connection, msg);
        }
        lastSendTime = now;
    };
    connection._protected = true;
}

_protectConnection();

dsk.on('postPacket:accepted', () => {
    setTimeout(_protectConnection, 1000);
});

let _originalSend = send;

const _sendQueue = [];
const _sendCooldown = 220;
let _lastSendTime = 0;
let _sendProcessing = false;

function _processSendQueue() {
  if (_sendProcessing) return;
  _sendProcessing = true;

  const now = Date.now();
  const diff = now - _lastSendTime;

  if (diff >= _sendCooldown && _sendQueue.length > 0) {
    const packet = _sendQueue.shift();
    _lastSendTime = Date.now();
    _originalSend(packet);
  }

  _sendProcessing = false;
  if (_sendQueue.length > 0) {
    setTimeout(_processSendQueue, _sendCooldown);
  }
}

const _sendWrapper = function(packet) {

  if (packet.type === 'chat' && packet.data) {
    const msg = packet.data.trim();
    const parts = msg.split(' ');
    const prefix = parts[0];
    const context = parts.slice(1).join(' ');
    if (dsk.commands[prefix]) {
      dsk.commands[prefix](context);
      return;
    }
  }

  if (packet.type === 'm' && packet.d !== undefined) dsk.ultimaDir = { d: packet.d, t: Date.now() };

  if (packet.type === 'A' && dsk.autoTool && dsk.autoTool.enabled) {
    try { dsk.autoTool.beforeAttack(); } catch (e) { console.error('[AutoTool]', e); }
  }

  if (!dsk.botActive) {
    _originalSend(packet);
    return;
  }

  const noRepeat = ['m', 't', 'bld'];
  if (noRepeat.includes(packet.type)) {
    const last = _sendQueue[_sendQueue.length - 1];
    if (last && JSON.stringify(last) === JSON.stringify(packet)) return;
  }

  if (_sendQueue.length >= 10) _sendQueue.shift();

  _sendQueue.push(packet);
  _processSendQueue();
};

window.send = _sendWrapper;

setInterval(() => {
  if (window.send !== _sendWrapper) {
    _originalSend = window.send;
    window.send = _sendWrapper;
  }
}, 1000);

(function loop() {
  dsk.emit('postLoop');
  requestAnimationFrame(loop);
})();

let _originalParse = parse;

const _parseWrapper = function(packet) {
  _originalParse(packet);
  if (packet.type) dsk.emit(`postPacket:${packet.type}`, packet);
};

window.parse = _parseWrapper;

setInterval(() => {
  if (window.parse !== _parseWrapper) {
    _originalParse = window.parse;
    window.parse = _parseWrapper;
  }
}, 1000);

dsk.on('postPacket:quit', () => {
  _sendQueue.length = 0;
});

dsk.rand = () => Math.random();
dsk.rand01 = () => Math.round(dsk.rand());
dsk.wait = e => new Promise(res => setTimeout(res, e));
dsk.randFromArr = e => e[Math.floor(dsk.rand() * e.length)];
dsk.removeFromArr = (e, arr) => {
  const idx = arr.indexOf(e);
  if (idx !== -1) arr.splice(idx, 1);
};
dsk.timestamp = () => new Date().toLocaleTimeString();
dsk.datestamp = () => new Date().toLocaleDateString();
dsk.formatTime = ms => {
  let totalSeconds = Math.floor(ms / 1000);
  let h = Math.floor(totalSeconds / 3600);
  let m = Math.floor((totalSeconds % 3600) / 60);
  let s = totalSeconds % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  } else {
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
};
dsk.quit = () => send({ type: 'chat', data: '/quit' });
dsk.fquit = () => parse({ type: 'quit', text: 'bubye' });
dsk.appendWithColor = (msg, color) => {
  color = color ?? '#0ff';

  const label = jv.text(msg, {
    font: '12px Segoe UI',
    fill: chroma(color).hex(),
    stroke: 0x000000,
    strokeThickness: 3,
    lineJoin: 'round',
  });

  label.alpha = 1;
  ui_container.addChild(label);

  label.x = jv.game_width / 2 - label.width / 2;
  label.y = jv.game_height / 2 - 80;

  const start = Date.now();
  (function fade() {
    const elapsed = Date.now() - start;
    label.alpha = Math.max(0, 1 - elapsed / 4000);
    if (label.alpha > 0) requestAnimationFrame(fade);
    else ui_container.removeChild(label);
  })();
};
dsk.localMsg = (msg, color) => dsk.appendWithColor(msg, color);
dsk.copyToClipboard = data => {
  const tempItem = document.createElement('input');
  tempItem.setAttribute('type', 'text');
  tempItem.setAttribute('display', 'none');
  let content = data instanceof HTMLElement ? data.innerHTML : data;
  tempItem.setAttribute('value', content);
  document.body.appendChild(tempItem);
  tempItem.select();
  document.execCommand('Copy');
  tempItem.parentElement.removeChild(tempItem);
};
dsk.copy = text => dsk.copyToClipboard(text);
dsk.stripHTMLTags = str => str.replace(/<[^>]*>/g, '');
dsk.removeSpecialChars = str => str.replace(/[^a-zA-Z ]/g, '');
dsk.spr2pos = spr => new PIXI.Point(spr % 16, Math.floor(spr / 16));
dsk.pos2spr = (x, y) => x + y * 16;
dsk.colorToInt = color => {
  const gl = chroma(color).gl();
  const r = Math.round(gl[0] * 255);
  const g = Math.round(gl[1] * 255);
  const b = Math.round(gl[2] * 255);
  return (r << 16) | (g << 8) | b;
};
dsk.hsvToInt = (h, s, v) => {
  let r, g, b;
  let i = Math.floor(h * 6);
  let f = h * 6 - i;
  let p = v * (1 - s);
  let q = v * (1 - f * s);
  let t = v * (1 - (1 - f) * s);
  switch (i % 6) {
    case 0: (r = v), (g = t), (b = p); break;
    case 1: (r = q), (g = v), (b = p); break;
    case 2: (r = p), (g = v), (b = t); break;
    case 3: (r = p), (g = q), (b = v); break;
    case 4: (r = t), (g = p), (b = v); break;
    case 5: (r = v), (g = p), (b = q); break;
  }
  return (Math.round(r * 255) << 16) + (Math.round(g * 255) << 8) + Math.round(b * 255);
};
dsk.bgr = color => {
  const rgb = dsk.colorToInt(color);
  const r = (rgb >> 16) & 0xff;
  const g = (rgb >> 8) & 0xff;
  const b = rgb & 0xff;
  return (b << 16) | (g << 8) | r;
};
dsk.randColorInt = () => {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  return (r << 16) | (g << 8) | b;
};
dsk.startAction = () => send({ type: 'A' });
dsk.stopAction = () => send({ type: 'a' });
dsk.action = () => { dsk.startAction(); dsk.stopAction(); };
dsk.textureById = (id = 0) => {
  if (id === 0) return items[0][0];
  if (id < 0) {
    const pos = dsk.spr2pos(Math.abs(id));
    return tiles[pos.x][pos.y];
  }
  const pos = dsk.spr2pos(id);
  return items[pos.x][pos.y];
};

dsk.bars = {
  enabled: false,
  loop: null
};

dsk.setCmd('/bars', () => {
  dsk.bars.enabled = !dsk.bars.enabled;

  if (dsk.bars.enabled) {
    dsk.bars.start();
    dsk.localMsg('Barras: Ativada', '#5f5');
  } else {
    dsk.bars.stop();
    dsk.localMsg('Barras: Desativada', '#f55');
  }
});

dsk.bars.start = () => {
  (function loop() {
    if (!dsk.bars.enabled) return;

    if (hp_status && hp_status.title) {
      hp_status.title.text =
        `Vida ${Math.floor(hp_status.val)}%`;

      hp_status.title.alpha = 1;
    }

    if (hunger_status && hunger_status.title) {
      hunger_status.title.text =
        `Fome ${Math.floor(hunger_status.val)}%`;

      hunger_status.title.alpha = 1;
    }

    if (exp_status && exp_status.title) {
      exp_status.title.text =
        `Experience ${Math.floor(exp_status.val)}%`;

      exp_status.title.alpha = 1;
    }

    if (
      skill_status &&
      skill_status.title &&
      skill_status.val !== undefined
    ) {
      const nomeSkill =
        skill_status.title.text.split(' ')[0];

      skill_status.title.text =
        `${nomeSkill} ${Math.floor(skill_status.val)}%`;

      skill_status.title.alpha = 1;
    }

    dsk.bars.loop = requestAnimationFrame(loop);
  })();
};

dsk.bars.stop = () => {
  if (dsk.bars.loop) {
    cancelAnimationFrame(dsk.bars.loop);
    dsk.bars.loop = null;
  }

  if (hp_status)
    hp_status.title.text = 'Vida';

  if (hunger_status)
    hunger_status.title.text = 'Fome';

  if (exp_status)
    exp_status.title.text = 'Experience';
};

dsk.setCmd('/cmd', () => {
  const cmds = Object.keys(dsk.commands).filter(e => e !== '/cmd');
  cmds.forEach(cmd => append(cmd));
});

dsk.setCmd('/id', () => {
  jv.mapping_dialog.show();
});

dsk.setCmd('/craft', () => {
  dsk.craft.enabled = !dsk.craft.enabled;

  if (dsk.craft.enabled) {
    dsk.localMsg('AutoCraft: Ativado', '#5f5');
    dsk.craft.loop();
  } else {
    dsk.localMsg('AutoCraft: Desativado', '#f55');
  }
});

(function () {
  let cmPanel = null;

  const CRAFT_TPLS = [
    { key: 'grass_band',  label: '🌿 Grass Band'   },
    { key: 'wood_arrow',  label: '🏹 Wood Arrow'   },
    { key: 'spindle',     label: '🪡 Spindle'       },
    { key: 'clay_floor',  label: '🟫 Clay Floor'   },
    { key: 'wood_floor',  label: '🪵 Wood Floor'   },
    { key: 'stone_floor', label: '🪨 Stone Floor'  },
    { key: 'stone_road',  label: '🛣️ Stone Road'   },
    { key: 'gravel_road', label: '🪦 Gravel Road'  },
  ];

  const cm = {
    get visible() { return !!cmPanel; },
    set visible(v) { if (!v && cmPanel) removePanel(); else if (v && !cmPanel) createPanel(); },
  };
  dsk.craftManager = cm;

  dsk.on('postLoop', () => {
    if (!cmPanel) return;
    const btn = cmPanel.querySelector('[data-cm="playbtn"]');
    if (!btn) return;
    const on = !!dsk.craft?.enabled;
    if (btn._skOn === on) return;
    btn._skOn = on;
    btn.textContent       = on ? '⏹ Stop' : '▶ Play';
    btn.style.background  = on ? '#3a1622' : '#123a33';
    btn.style.borderColor = on ? '#ff5c7a' : '#2ee6a6';
    btn.style.color       = on ? '#ff5c7a' : '#2ee6a6';
  });

  function removePanel() {
    if (cmPanel) { cmPanel.remove(); cmPanel = null; }
  }

  function createPanel() {
    if (cmPanel) { removePanel(); return; }

    cmPanel = document.createElement('div');
    Object.assign(cmPanel.style, {
      position: 'fixed', top: '60px', left: '50%',
      transform: 'translateX(-50%)',
      width: '240px',
      background: '#11171d', border: '1px solid #555',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.7)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #2c3a46',
    });
    const titleEl = document.createElement('span');
    titleEl.textContent = '⚒️ Craft Config';
    Object.assign(titleEl.style, { color: '#01ffe6', fontWeight: 'bold', fontSize: '12px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      background: 'none', border: 'none', color: '#aaa',
      cursor: 'pointer', fontSize: '15px', padding: '0 2px',
    });
    closeBtn.onclick = () => removePanel();
    header.appendChild(titleEl);
    header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault();
      dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - cmPanel.getBoundingClientRect().left;
      oy = _xy.y - cmPanel.getBoundingClientRect().top;
      cmPanel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDragMove);
    window.addEventListener('touchmove',  _onDragMove, { passive: false });
    window.addEventListener('mouseup',  _onDragEnd);
    window.addEventListener('touchend', _onDragEnd);
    function _onDragMove(e) { if (!dragging) return; const _xy = _getXY(e); cmPanel.style.left = (_xy.x - ox) + 'px'; cmPanel.style.top = (_xy.y - oy) + 'px'; }
    function _onDragEnd() { dragging = false; }

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' });

    const secLabel = document.createElement('div');
    secLabel.textContent = '── Selecionar Template ──';
    Object.assign(secLabel.style, {
      color: '#777', fontSize: '10px', textAlign: 'center',
      paddingBottom: '2px',
    });
    body.appendChild(secLabel);

    const tplBtns = {};
    CRAFT_TPLS.forEach(({ key, label }) => {
      const btn = document.createElement('button');
      btn.textContent = label;

      function updateTplBtn() {
        const sel = craftConfig.tpl === key;
        btn.style.background  = sel ? '#123a33' : '#1b242d';
        btn.style.borderColor = sel ? '#2ee6a6' : '#2c3a46';
        btn.style.color       = sel ? '#2ee6a6' : '#ccc';
        btn.style.fontWeight  = sel ? 'bold'    : 'normal';
      }

      Object.assign(btn.style, {
        width: '100%', padding: '7px 8px', borderRadius: '6px',
        border: '1px solid #2c3a46', background: '#1b242d',
        color: '#ccc', cursor: 'pointer', fontSize: '11px',
        textAlign: 'left', transition: 'all .15s',
      });
      btn.onmouseenter = () => { if (craftConfig.tpl !== key) btn.style.background = '#26323d'; };
      btn.onmouseleave = () => updateTplBtn();
      btn.onclick = () => {
        craftConfig.tpl = key;
        Object.values(tplBtns).forEach(b => b.upd());
      };
      tplBtns[key] = { el: btn, upd: updateTplBtn };
      updateTplBtn();
      body.appendChild(btn);
    });

    const divider = document.createElement('div');
    Object.assign(divider.style, {
      borderTop: '1px solid #333', marginTop: '2px', paddingTop: '6px',
    });
    body.appendChild(divider);

    const playBtn = document.createElement('button');
    playBtn.dataset.cm = 'playbtn';

    function updatePlayBtn() {
      const on = !!dsk.craft?.enabled;
      playBtn.textContent       = on ? '⏹ Stop' : '▶ Play';
      playBtn.style.background  = on ? '#3a1622' : '#123a33';
      playBtn.style.borderColor = on ? '#ff5c7a' : '#2ee6a6';
      playBtn.style.color       = on ? '#ff5c7a' : '#2ee6a6';
    }

    Object.assign(playBtn.style, {
      width: '100%', padding: '8px 0', borderRadius: '6px',
      border: '1px solid #2ee6a6', background: '#123a33',
      color: '#2ee6a6', cursor: 'pointer', fontSize: '12px',
      fontWeight: 'bold', fontFamily: '"Segoe UI", Verdana, sans-serif', transition: 'background .15s',
    });
    playBtn.onclick = () => {
      dsk.commands['/craft']();
      setTimeout(updatePlayBtn, 100);
    };
    updatePlayBtn();
    body.appendChild(playBtn);

    cmPanel.appendChild(header);
    cmPanel.appendChild(body);
    document.body.appendChild(cmPanel);
  }

  dsk.setCmd('/craftconfig', () => {
    cm.visible = !cm.visible;
  });

  window.cm = cm;
})();

dsk.setCmd('/speed', (context) => {

  if (context) {
    const val = parseInt(context);
    if (!isNaN(val) && val > 0) {
      dsk.speed.value = val;
      dsk.localMsg(`Speed: valor alterado para ${val}`, '#0ff');

      if (dsk.speed.enabled) {
        dsk.speed.stop();
        dsk.speed.start();
      }
      return;
    }
  }

  dsk.speed.enabled = !dsk.speed.enabled;

  if (dsk.speed.enabled) {
    dsk.speed.start();
  } else {
    dsk.speed.stop();
  }
});

dsk.follow = {
  enabled: false,
  targetName: null
};

dsk.setCmd('/follow', (context) => {

  if (context) {
    dsk.follow.targetName = context.trim();
    dsk.follow.enabled = true;
    dsk.localMsg(`Follow: ${dsk.follow.targetName}`, '#5f5');
    return;
  }

  if (dsk.follow.enabled) {
    dsk.follow.enabled = false;
    dsk.localMsg(
      `Follow: Desativado (último: ${dsk.follow.targetName ?? 'nenhum'})`,
      '#f55'
    );
  } else {
    if (!dsk.follow.targetName) {
      dsk.localMsg('Follow: Nenhum alvo salvo. Use /follow <nome>', '#fa5');
      return;
    }
    dsk.follow.enabled = true;
    dsk.localMsg(`Follow: ${dsk.follow.targetName}`, '#5f5');
  }
});

dsk.ginfo = new EventEmitter3();
dsk.ginfo.directions = ['North', 'East', 'South', 'West'];
dsk.ginfo.showTime = false;
dsk.ginfo.showSessionTime = false;
dsk.ginfo.sessionStartTime = Date.now();

dsk.ginfo.label = jv.text('Ginfo label', {
  font: '13px Segoe UI',
  fill: '0xFFFFFF',
  stroke: jv.color_medium,
  strokeThickness: 4,
  lineJoin: 'round',
  align: 'left',
});
ui_container.addChild(dsk.ginfo.label);
dsk.ginfo.label.visible = false;

dsk.ginfo.getData = () => ({
  x: myself.x,
  y: myself.y,
  location: jv.map_title.text,
  direction: dsk.ginfo.directions[myself.dir],
});

dsk.setCmd('/compass', () => {
  const visible = !dsk.ginfo.label.visible;
  dsk.ginfo.label.visible = visible;
  dsk.localMsg(`Bussula: ${visible ? 'Ativada' : 'Disativada'}`, visible ? '#5f5' : '#f55');
});

dsk
  .on('postPacket:accepted', () => { dsk.ginfo.sessionStartTime = Date.now(); })
  .on('connection:closed',   () => { dsk.ginfo.sessionStartTime = 0; })
  .on('postLoop', () => {
    if (!myself) return;
    const { x, y, location, direction } = dsk.ginfo.getData();
    let text = `${location.replaceAll(' ', '')} (${x}, ${y})[${direction}]`;
    if (dsk.ginfo.showTime)        text += ` [${dsk.timestamp()}]`;
    if (dsk.ginfo.showSessionTime) text += ` [${dsk.formatTime(Date.now() - dsk.ginfo.sessionStartTime)}]`;
    dsk.ginfo.label.text = text;
  });

dsk.invManager = jv.Dialog.create(560, 240);

dsk.setCmd('/inv', () => {
  const visible = !dsk.invManager.visible;
  dsk.invManager.visible = visible;
  dsk.localMsg(`InvManager: ${visible ? 'Ativado' : 'Desativado'}`, visible ? '#5f5' : '#f55');
});

dsk.invManager.heading = jv.text('Inventory Manager', {
  font: '16px Segoe UI',
  fill: 0xffffff,
  lineJoin: 'round',
  stroke: 0x555555,
  strokeThickness: 2,
});
dsk.invManager.addChild(dsk.invManager.heading);
jv.center(dsk.invManager.heading);
jv.top(dsk.invManager.heading, 4);

dsk.invManager.move = jv.Button.create(0, 0, 24, '@', dsk.invManager, 24);
jv.top(dsk.invManager.move, 4);
jv.right(dsk.invManager.move, 28);

dsk.invManager.close = jv.Button.create(0, 0, 24, 'X', dsk.invManager, 24);
jv.top(dsk.invManager.close, 4);
jv.right(dsk.invManager.close, 4);
dsk.invManager.close.on_click = () => { dsk.invManager.visible = 0; };

dsk.invManager._px = 0;
dsk.invManager._py = 0;
window.addEventListener('mousemove', e => {
  dsk.invManager._px = e.clientX;
  dsk.invManager._py = e.clientY;
});
window.addEventListener('touchmove', e => {
  dsk.invManager._px = e.touches[0].clientX;
  dsk.invManager._py = e.touches[0].clientY;
});

dsk.invManager.update = () => {
  const im = dsk.invManager;
  if (im.move.is_pressed) {

    const canvas = document.querySelector('canvas');
    const rect = canvas ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: jv.game_width, height: jv.game_height };
    const scaleX = jv.game_width / rect.width;
    const scaleY = jv.game_height / rect.height;
    im.x = (im._px - rect.left) * scaleX - im.w / 2;
    im.y = (im._py - rect.top) * scaleY - 12;
  }

  if (im.x < 0) im.x = 0;
  if (im.y < 0) im.y = 0;
  if (im.x + im.w > jv.game_width)  im.x = jv.game_width - im.w;
  if (im.y + im.h > jv.game_height) im.y = jv.game_height - im.h;
};
dsk.on('postLoop', dsk.invManager.update);

dsk.invManager.drag = null;
dsk.invManager.slots = [];
dsk.invManager.marginLeft = 10;
dsk.invManager.marginTop = 50;
dsk.invManager.offsetX = 112;

dsk.invManager.dragMove = e => {
  const im = dsk.invManager;
  if (im.drag) {
    if (!im.visible) im.endDrag();
    else if (e) {
      im.drag.x = e.data.getLocalPosition(im).x - 16;
      im.drag.y = e.data.getLocalPosition(im).y - 16;
    }
  }
};

dsk.invManager.endDrag = () => {
  const im = dsk.invManager;
  if (!im.drag) return;
  im.drag.off('pointermove', im.dragMove);
  im.drag.off('pointerup', im.dragEnd);
  im.drag.off('pointerupoutside', im.dragEnd);
  const page = Math.floor(im.drag.slot / 15);
  im.drag.x = im.marginLeft + im.offsetX * page + (im.drag.slot % 3) * 32;
  im.drag.y = im.marginTop + Math.floor((im.drag.slot % 15) / 3) * 32;
  im.drag.scale.set(1);
  im.drag.z = 50;
  im.drag = null;
};

dsk.invManager.dragEnd = e => {
  const im = dsk.invManager;
  const tX = e.data.getLocalPosition(im).x - im.marginLeft;
  const tY = e.data.getLocalPosition(im).y - im.marginTop;
  const slot = im.slots.find(s => {
    const eX = s.x - im.marginLeft;
    const eY = s.y - im.marginTop;
    return s !== im.drag && tX > eX && tX < eX + s.width && tY > eY && tY < eY + s.height;
  });
  if (slot) send({ type: 'sw', slot: im.drag.slot, swap: slot.slot });
  im.endDrag();
};

dsk.invManager.setDrag = w => {
  const im = dsk.invManager;
  im.drag = w;
  im.drag.on('pointermove', im.dragMove);
  im.drag.on('pointerup', im.dragEnd);
  im.drag.on('pointerupoutside', im.dragEnd);
  im.drag.scale.set(2);
  im.drag.z = 100;
  im.children.sort(zCompare);
};

dsk.invManager.initSlots = function () {
  for (let i = 0; i < 75; i++) {
    const page = Math.floor(i / 15);
    const item = item_data[i];
    const sprite = new PIXI.Sprite(dsk.textureById(item?.spr !== undefined ? item.spr : 791));
    sprite.slot = i;
    sprite.z = 50;
    this.slots.push(sprite);
    sprite.x = this.marginLeft + this.offsetX * page + (i % 3) * 32;
    sprite.y = this.marginTop + Math.floor((i % 15) / 3) * 32;
    sprite.interactive = true;
    sprite.buttonMode = true;
    sprite.on('pointerdown', function () {
      dsk.invManager.setDrag(this);
    });
    this.addChild(sprite);
  }
};
dsk.invManager.initSlots();

dsk.invManager.updateSlots = () => {
  const im = dsk.invManager;
  for (let i = 0; i < 75; i++) {
    const item = item_data[i];
    im.slots[i].texture = dsk.textureById(item?.spr !== undefined ? item.spr : 791);
  }
};
dsk.on('postPacket:inv', dsk.invManager.updateSlots);

dsk.discord = {
  globalUrl: '',
  tribeUrl:  '',
  deathUrl:  '',
  respawnUrl: '',
  whoUrl:     '',
  enabled:   false,
};

dsk.discord.loadConfig = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('dsk_discord_config') || '{}');
    if (saved.globalUrl)  dsk.discord.globalUrl  = saved.globalUrl;
    if (saved.tribeUrl)   dsk.discord.tribeUrl   = saved.tribeUrl;
    if (saved.deathUrl)   dsk.discord.deathUrl   = saved.deathUrl;
    if (saved.respawnUrl) dsk.discord.respawnUrl  = saved.respawnUrl;
    if (saved.whoUrl)     dsk.discord.whoUrl      = saved.whoUrl;
  } catch(e) {}
};

dsk.discord.saveConfig = () => {
  try {
    localStorage.setItem('dsk_discord_config', JSON.stringify({
      globalUrl:  dsk.discord.globalUrl,
      tribeUrl:   dsk.discord.tribeUrl,
      deathUrl:   dsk.discord.deathUrl,
      respawnUrl: dsk.discord.respawnUrl,
      whoUrl:     dsk.discord.whoUrl,
    }));
    dsk.localMsg('Discord Config: Salvo!', '#5f5');
  } catch(e) {}
};

dsk.setCmd('/setwebook', (context) => {

  const parts = context.trim().split(' ');
  const tipo  = parts[0];
  const url   = parts[1];

  const keys = {
    global: 'globalUrl', tribe: 'tribeUrl',
    death: 'deathUrl', respawn: 'respawnUrl', who: 'whoUrl'
  };

  if (!keys[tipo] || !url?.includes('discord.com/api/webhooks/')) {
    dsk.localMsg('Uso: /setwebook global|tribe|death|respawn|who <url>', '#ff0');
    return;
  }

  dsk.discord[keys[tipo]] = url;
  dsk.discord.saveConfig();
  dsk.localMsg(`Webhook ${tipo}: atualizado!`, '#5f5');
});

dsk.discord.loadConfig();

(function () {
  let dcmPanel = null;

  const dcmFields = [
    { label: 'Global',  key: 'globalUrl'  },
    { label: 'Tribe',   key: 'tribeUrl'   },
    { label: 'Death',   key: 'deathUrl'   },
    { label: 'Respawn', key: 'respawnUrl' },
    { label: 'Who',     key: 'whoUrl'     },
  ];

  dsk.discordManager = { refresh: () => renderFields() };

  function renderFields() {
    if (!dcmPanel) return;
    dcmPanel.querySelectorAll('[data-dcm-val]').forEach(el => {
      const key = el.dataset.dcmVal;
      const url = dsk.discord[key] || '';
      el.textContent = url ? '.../' + url.split('/').slice(-2).join('/').slice(0, 38) : '(vazio)';
    });
  }

  function createPanel() {
    if (dcmPanel) { removePanel(); return; }

    dcmPanel = document.createElement('div');
    Object.assign(dcmPanel.style, {
      position: 'fixed', top: '80px', left: '50%',
      transform: 'translateX(-50%)',
      width: '400px',
      background: '#11171d', border: '1px solid #7289DA',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.7)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '10px 10px 0 0', cursor: 'move',
      borderBottom: '1px solid #7289DA',
    });

    const title = document.createElement('span');
    title.textContent = '💬 Discord Webhook Config';
    Object.assign(title.style, { color: '#7289DA', fontWeight: 'bold', fontSize: '13px' });

    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      background: 'none', border: 'none', color: '#aaa',
      cursor: 'pointer', fontSize: '15px', padding: '0 2px',
    });
    closeBtn.onclick = () => removePanel();

    header.appendChild(title);
    header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown',  _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault();
      dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - dcmPanel.getBoundingClientRect().left;
      oy = _xy.y - dcmPanel.getBoundingClientRect().top;
      dcmPanel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDragMove);
    window.addEventListener('touchmove',  _onDragMove, { passive: false });
    window.addEventListener('mouseup',  _onDragEnd);
    window.addEventListener('touchend', _onDragEnd);
    function _onDragMove(e) { if (!dragging) return; const _xy = _getXY(e); dcmPanel.style.left = (_xy.x - ox) + 'px'; dcmPanel.style.top = (_xy.y - oy) + 'px'; }
    function _onDragEnd() { dragging = false; }

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px' });

    dcmFields.forEach(({ label, key }) => {
      const row = document.createElement('div');
      Object.assign(row.style, {
        background: '#1b242d', borderRadius: '7px',
        padding: '7px 10px', display: 'flex',
        alignItems: 'center', justifyContent: 'space-between', gap: '8px',
      });

      const info = document.createElement('div');
      Object.assign(info.style, { flex: '1', minWidth: 0 });

      const lbl = document.createElement('div');
      lbl.textContent = label;
      Object.assign(lbl.style, { color: '#aaa', fontSize: '10px', marginBottom: '2px' });

      const val = document.createElement('div');
      val.dataset.dcmVal = key;
      val.textContent = '(vazio)';
      Object.assign(val.style, {
        color: '#fff', fontSize: '9px',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      });

      info.appendChild(lbl);
      info.appendChild(val);

      const btnPaste = document.createElement('button');
      btnPaste.textContent = '📋 Colar';
      Object.assign(btnPaste.style, {
        padding: '4px 10px', borderRadius: '6px', border: '1px solid #7289DA',
        background: '#11171d', color: '#7289DA', cursor: 'pointer',
        fontSize: '10px', whiteSpace: 'nowrap', flexShrink: '0',
      });
      btnPaste.onmouseenter = () => { btnPaste.style.background = '#7289DA'; btnPaste.style.color = '#fff'; };
      btnPaste.onmouseleave = () => { btnPaste.style.background = '#11171d'; btnPaste.style.color = '#7289DA'; };
      btnPaste.onclick = async () => {
        try {
          const text = await navigator.clipboard.readText();
          if (text.includes('discord.com/api/webhooks/')) {
            dsk.discord[key] = text.trim();
            renderFields();
            dsk.localMsg(`Discord ${label}: URL atualizada`, '#5f5');
          } else {
            dsk.localMsg('URL inválida! Precisa ser um webhook do Discord.', '#f55');
          }
        } catch(e) {
          dsk.localMsg('Erro ao colar. Copie o link primeiro.', '#f55');
        }
      };

      row.appendChild(info);
      row.appendChild(btnPaste);
      body.appendChild(row);
    });

    const footer = document.createElement('div');
    Object.assign(footer.style, {
      display: 'flex', gap: '8px', padding: '8px 12px',
      borderTop: '1px solid #333',
    });

    const btnSave = document.createElement('button');
    btnSave.textContent = '💾 Salvar Config';
    Object.assign(btnSave.style, {
      flex: '1', padding: '7px 0', borderRadius: '7px',
      border: '1px solid #5f5', background: '#1a2e1a',
      color: '#5f5', cursor: 'pointer', fontFamily: '"Segoe UI", Verdana, sans-serif', fontSize: '11px',
    });
    btnSave.onmouseenter = () => { btnSave.style.background = '#2a4e2a'; };
    btnSave.onmouseleave = () => { btnSave.style.background = '#1a2e1a'; };
    btnSave.onclick = () => { dsk.discord.saveConfig(); dsk.localMsg('Discord Config: Salvo!', '#5f5'); };

    const btnClear = document.createElement('button');
    btnClear.textContent = '🗑 Limpar';
    Object.assign(btnClear.style, {
      flex: '1', padding: '7px 0', borderRadius: '7px',
      border: '1px solid #f55', background: '#2e1a1a',
      color: '#f55', cursor: 'pointer', fontFamily: '"Segoe UI", Verdana, sans-serif', fontSize: '11px',
    });
    btnClear.onmouseenter = () => { btnClear.style.background = '#4e2a2a'; };
    btnClear.onmouseleave = () => { btnClear.style.background = '#2e1a1a'; };
    btnClear.onclick = () => {
      localStorage.removeItem('dsk_discord_config');
      dsk.localMsg('Discord Config: Limpo! Recarregue o mod.', '#ff0');
    };

    footer.appendChild(btnSave);
    footer.appendChild(btnClear);
    dcmPanel.appendChild(header);
    dcmPanel.appendChild(body);
    dcmPanel.appendChild(footer);
    document.body.appendChild(dcmPanel);
    renderFields();
  }

  function removePanel() {
    if (dcmPanel) { dcmPanel.remove(); dcmPanel = null; }
  }

  dsk.setCmd('/discordconfig', () => {
    if (dcmPanel) {
      removePanel();
      dsk.localMsg('Discord Config: Fechado', '#f55');
    } else {
      createPanel();
      dsk.localMsg('Discord Config: Aberto', '#5f5');
    }
  });
})();

dsk.discord.send = (webhookUrl, username, message) => {
  if (!dsk.discord.enabled) return;
  if (!/^https:\/\/(discord\.com|discordapp\.com)\/api\/webhooks\//.test(webhookUrl || '')) return;
  fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: username,
      content:  message,
    }),
  });
};

dsk.setCmd('/discord', () => {
  dsk.discord.enabled = !dsk.discord.enabled;
  dsk.localMsg(`Discord: ${dsk.discord.enabled ? 'enabled' : 'disabled'}`, dsk.discord.enabled ? '#5f5' : '#f55');
});

dsk.on('postPacket:pkg', packet => {
  if (!dsk.discord.enabled) return;
  if (!packet?.data) return;

  try {
    const arr = JSON.parse(packet.data);
    arr.forEach(raw => {
      const item = JSON.parse(raw);
      if (item.type !== 'message') return;

      const color = (item.text.match(/style=['"]?color:\s*(#[0-9a-fA-F]{6})['"]?/) || [])[1]?.toLowerCase();
      const text = dsk.stripHTMLTags(item.text).trim();

      if (!text) return;

      if (color === '#ff9900') {
        dsk.discord.send(dsk.discord.tribeUrl, '[TRIBE]', text);
      } else if (color === '#ff0000') {
        dsk.discord.send(dsk.discord.deathUrl, '[DEATH] 💀', text);
      } else if (color === '#339966') {
        dsk.discord.send(dsk.discord.respawnUrl, '[RESPAWN] ✅', text);
      } else if (item.name) {
                  let decoded;
                  try { decoded = unescape(text); } catch { decoded = text; }
                  dsk.discord.send(dsk.discord.globalUrl, `[GLOBAL] ${item.name}`, decoded);
                }
    });
  } catch (e) { console.log('Discord parse error:', e); }
});

async function xDoMove(ex, wy) {
    if (xMovingNow)
        return;
    xMovingNow = true;
    xGCost = new Array(46);
    for (var i = 0; i < xGCost.length; i++) {
        xGCost[i] = new Array(16).fill(undefined);
    }
    xACost = new Array(46);
    for (var i = 0; i < xGCost.length; i++) {
        xACost[i] = new Array(16).fill(undefined);
    }
    xGOpen = new Array(46);
    for (var i = 0; i < xGOpen.length; i++) {
        xGOpen[i] = new Array(16).fill(false);
    }
    xMoveList = new Array(0);
    xSolidsPos[0] = myself.x - 23;
    xSolidsPos[1] = myself.y - 8;
    xStartPos[0] = 23;
    xStartPos[1] = 8;
    xEndPos[0] = ex - xSolidsPos[0];
    xEndPos[1] = wy - xSolidsPos[1];
    if (xEndPos[0] >= 46) {
        xEndPos[0] = 45;
    }
    if (xEndPos[0] <= 0) {
        xEndPos[0] = 1;
    }
    if (xEndPos[1] >= 16) {
        xEndPos[1] = 15;
    }
    if (xEndPos[1] <= 0) {
        xEndPos[1] = 1;
    }
    xSolids = new Array(46);
    for (var i = 0; i < xSolids.length; i++) {
        xSolids[i] = new Array(16).fill(undefined);
    }

    for (j = 0; j < 46; j++) {

        for (k = 0; k < 16; k++) {
            if (xGetTileByPos((j + xSolidsPos[0]), (k + xSolidsPos[1])) == 325) {
                xSolids[j][k] = "Water";
            }
        }
    }

    for (i in objects.items) {
        if (objects.items[i] != undefined) {
            if (objects.items[i].can_pickup == 0) {

                for (j = 0; j < 46; j++) {
                    for (k = 0; k < 16; k++) {
                        if ((objects.items[i].x == (j + xSolidsPos[0])) && (objects.items[i].y == (k + xSolidsPos[1]))) {
                            if (objects.items[i].can_block == 1) {
                                xSolids[j][k] = objects.items[i].name;
                            }
                        }
                    }
                }
            }
        }
    }

        for (j = 0; j < 46; j++) {
                for (k = 0; k < 16; k++) {
                        if (xSolids[j][k] !== undefined) continue;
                        const wall = xGetWallByPos((j + xSolidsPos[0]), (k + xSolidsPos[1]));
                        if (wall && wall.can_block === 1) {
                                xSolids[j][k] = wall.name;
                        }
                }
        }
    let _bound = 0;
        for (k = 0; k < 16; k++) {
                for (j = 0; j < 46; j++) {
                        if (xSolids[j][k] != undefined) {
                                _bound = k - 1;
                                break;
                        }
                }
        }
        if (_bound >= 4) {
                _bound = 4;
        }
        for (k = 0; k < 16; k++) {
                for (j = 0; j < _bound; j++) {
                        xSolids[j][k] = "Void";
                }
        }

    _bound = 0;
        for (k = 0; k < 16; k++) {
                for (j = 45; j > 0; j--) {
                        if (xSolids[j][k] != undefined) {
                                _bound = k - 1;
                                break;
                        }
                }
        }
        if (_bound <= 42) {
                _bound = 42;
        }
        for (k = 0; k < 16; k++) {
                for (j = _bound; j < 46; j++) {
                        xSolids[j][k] = "Void";
                }
        }

    for (i in mobs.items) {
        if (mobs.items[i] != undefined) {

            for (j = 0; j < 46; j++) {
                for (k = 0; k < 16; k++) {
                    if (mobs.items[i].x == (j + xSolidsPos[0]) && mobs.items[i].y == (k + xSolidsPos[1])) {
                        if (mobs.items[i].name != myself.name) {
                            xSolids[j][k] = mobs.items[i].name;
                        }
                    }
                }
            }
        }
    }

    xGCost[xStartPos[0]][xStartPos[1]] = 1;
    xACost[xStartPos[0]][xStartPos[1]] = xGetDistance(xStartPos[0], xStartPos[1], xEndPos[0], xEndPos[1]);
    xGOpen[xStartPos[0]][xStartPos[1]] = true;
    xGetOpenTiles();
}
async function xGetCanMove(ex, wy) {
    xCheck(ex, wy);
    await WaitForCheck();
    return xCanMov;
}
async function WaitForCheck() {
    if (xCheckingNow) {
        await xDelay(300);
        await WaitForCheck();
    }

}
async function xCheck(ex, wy) {
    if (xCheckingNow)
        return;
    xCheckingNow = true;
    xGCostCH = new Array(46);
    for (var i = 0; i < xGCostCH.length; i++) {
        xGCostCH[i] = new Array(16).fill(undefined);
    }
    xACostCH = new Array(46);
    for (var i = 0; i < xACostCH.length; i++) {
        xACostCH[i] = new Array(16).fill(undefined);
    }
    xGOpenCH = new Array(46);
    for (var i = 0; i < xGOpenCH.length; i++) {
        xGOpenCH[i] = new Array(16).fill(false);
    }
    xMoveListCH = new Array(0);
    xSolidsPosCH[0] = myself.x - 23;
    xSolidsPosCH[1] = myself.y - 8;
    xStartPosCH[0] = 23;
    xStartPosCH[1] = 8;
    xEndPosCH[0] = ex - xSolidsPosCH[0];
    xEndPosCH[1] = wy - xSolidsPosCH[1];
    if (xEndPosCH[0] >= 46) {
        xEndPosCH[0] = 45;
    }
    if (xEndPosCH[0] <= 0) {
        xEndPosCH[0] = 1;
    }
    if (xEndPosCH[1] >= 16) {
        xEndPosCH[1] = 15;
    }
    if (xEndPosCH[1] <= 0) {
        xEndPosCH[1] = 1;
    }
    xSolidsCH = new Array(46);
    for (var i = 0; i < xSolidsCH.length; i++) {
        xSolidsCH[i] = new Array(16).fill(undefined);
    }

    for (j = 0; j < 46; j++) {

        for (k = 0; k < 16; k++) {
            if (xGetTileByPos((j + xSolidsPosCH[0]), (k + xSolidsPosCH[1])) == 325) {
                xSolidsCH[j][k] = "Water";
            }
        }
    }

    for (i in objects.items) {
        if (objects.items[i] != undefined) {
            if (objects.items[i].can_pickup == 0) {

                for (j = 0; j < 46; j++) {
                    for (k = 0; k < 16; k++) {
                        if ((objects.items[i].x == (j + xSolidsPosCH[0])) && (objects.items[i].y == (k + xSolidsPosCH[1]))) {
                            if (objects.items[i].can_block == 1) {
                                xSolidsCH[j][k] = objects.items[i].name;
                            }
                        }
                    }
                }
            }
        }
    }

        for (j = 0; j < 46; j++) {
                for (k = 0; k < 16; k++) {
                        if (xSolidsCH[j][k] !== undefined) continue;
                        const wall = xGetWallByPos((j + xSolidsPosCH[0]), (k + xSolidsPosCH[1]));
                        if (wall && wall.can_block === 1) {
                                xSolidsCH[j][k] = wall.name;
                        }
                }
        }
    let _bound = 0;
        for (k = 0; k < 16; k++) {
                for (j = 0; j < 46; j++) {
                        if (xSolidsCH[j][k] != undefined) {
                                _bound = k - 1;
                                break;
                        }
                }
        }
        if (_bound >= 4) {
                _bound = 4;
        }
        for (k = 0; k < 16; k++) {
                for (j = 0; j < _bound; j++) {
                        xSolidsCH[j][k] = "Void";
                }
        }

    _bound = 0;
        for (k = 0; k < 16; k++) {
                for (j = 45; j > 0; j--) {
                        if (xSolidsCH[j][k] != undefined) {
                                _bound = k - 1;
                                break;
                        }
                }
        }
        if (_bound <= 42) {
                _bound = 42;
        }
        for (k = 0; k < 16; k++) {
                for (j = _bound; j < 46; j++) {
                        xSolidsCH[j][k] = "Void";
                }
        }

    for (i in mobs.items) {
        if (mobs.items[i] != undefined) {

            for (j = 0; j < 46; j++) {
                for (k = 0; k < 16; k++) {
                    if (mobs.items[i].x == (j + xSolidsPosCH[0]) && mobs.items[i].y == (k + xSolidsPosCH[1])) {
                        if (mobs.items[i].name != myself.name) {
                            xSolidsCH[j][k] = mobs.items[i].name;
                        }
                    }
                }
            }
        }
    }

    xGCostCH[xStartPosCH[0]][xStartPosCH[1]] = 1;
    xACostCH[xStartPosCH[0]][xStartPosCH[1]] = xGetDistance(xStartPosCH[0], xStartPosCH[1], xEndPosCH[0], xEndPosCH[1]);
    xGOpenCH[xStartPosCH[0]][xStartPosCH[1]] = true;
    xGetOpenTilesCH();
}
function xGetOpenTilesCH() {
    xTemp[115] = 10000000;
    xTemp[116] = 0;
    xTemp[117] = 0;
    for (j = 0; j < 46; j++) {
        for (k = 0; k < 16; k++) {
            if (xGOpenCH[j][k]) {
                if (xACostCH[j][k] + xGCostCH[j][k] <= xTemp[115]) {
                    xTemp[115] = xACostCH[j][k] + xGCostCH[j][k];
                    xTemp[116] = j;
                    xTemp[117] = k;
                }
            }
        }
    }
    if (xTemp[116] == 0 || xTemp[117] == 0 || xTemp[116] == 46 || xTemp[117] == 16) {
        var oldEnd11 = xEndPosCH[0];
        var oldEnd22 = xEndPosCH[1];
        xSetEndLowACH();
        if (xGetDistance(oldEnd11, oldEnd22, xEndPosCH[0], xEndPosCH[1]) <= 1) {
            xCanMov = true;
            xCheckingNow = false;
        } else {
            xCanMov = false;
            xCheckingNow = false;
        }
    } else {
        xSetOpenCH(xTemp[116], xTemp[117]);
    }
}
async function xSetOpenCH(ex, wy) {
    if (xGetSolidsCH(ex, wy) != true) {
        xGOpenCH[ex][wy] = false;
        if (ex == xEndPosCH[0] && wy == xEndPosCH[1]) {
            xCanMov = true;
            xCheckingNow = false;
        } else {
            if (xGetSolidsCH(ex + 1, wy) != true && xGCostCH[ex + 1][wy] == undefined) {

                xGCostCH[ex + 1][wy] = xGCostCH[ex][wy] + 1;
                xACostCH[ex + 1][wy] = xGetDistance(ex + 1, wy, xEndPosCH[0], xEndPosCH[1]);
                xGOpenCH[ex + 1][wy] = true;
            }
            if (xGetSolidsCH(ex - 1, wy) != true && xGCostCH[ex - 1][wy] == undefined) {

                xGCostCH[ex - 1][wy] = xGCostCH[ex][wy] + 1;
                xACostCH[ex - 1][wy] = xGetDistance(ex - 1, wy, xEndPosCH[0], xEndPosCH[1]);
                xGOpenCH[ex - 1][wy] = true;
            }
            if (xGetSolidsCH(ex, wy + 1) != true && xGCostCH[ex][wy + 1] == undefined) {

                xGCostCH[ex][wy + 1] = xGCostCH[ex][wy] + 1;
                xACostCH[ex][wy + 1] = xGetDistance(ex, wy + 1, xEndPosCH[0], xEndPosCH[1]);
                xGOpenCH[ex][wy + 1] = true;
            }
            if (xGetSolidsCH(ex, wy - 1) != true && xGCostCH[ex][wy - 1] == undefined) {

                xGCostCH[ex][wy - 1] = xGCostCH[ex][wy] + 1;
                xACostCH[ex][wy - 1] = xGetDistance(ex, wy - 1, xEndPosCH[0], xEndPosCH[1]);
                xGOpenCH[ex][wy - 1] = true;
            }
            xGetOpenTilesCH();
        }
    } else {
        xGOpenCH[ex][wy] = false;
        xGetOpenTilesCH();

    }

}
async function xSetOpen(ex, wy) {
    if (xGetSolids(ex, wy) != true) {
        xGOpen[ex][wy] = false;
        if (ex == xEndPos[0] && wy == xEndPos[1]) {
            xACost = new Array(46);
            for (var i = 0; i < xGCost.length; i++) {
                xACost[i] = new Array(16).fill(undefined);
            }
            xFindPath(xEndPos[0], xEndPos[1], -1);
        } else {
            if (xGetSolids(ex + 1, wy) != true && xGCost[ex + 1][wy] == undefined) {

                xGCost[ex + 1][wy] = xGCost[ex][wy] + 1;
                xACost[ex + 1][wy] = xGetDistance(ex + 1, wy, xEndPos[0], xEndPos[1]);
                xGOpen[ex + 1][wy] = true;
            }
            if (xGetSolids(ex - 1, wy) != true && xGCost[ex - 1][wy] == undefined) {

                xGCost[ex - 1][wy] = xGCost[ex][wy] + 1;
                xACost[ex - 1][wy] = xGetDistance(ex - 1, wy, xEndPos[0], xEndPos[1]);
                xGOpen[ex - 1][wy] = true;
            }
            if (xGetSolids(ex, wy + 1) != true && xGCost[ex][wy + 1] == undefined) {

                xGCost[ex][wy + 1] = xGCost[ex][wy] + 1;
                xACost[ex][wy + 1] = xGetDistance(ex, wy + 1, xEndPos[0], xEndPos[1]);
                xGOpen[ex][wy + 1] = true;
            }
            if (xGetSolids(ex, wy - 1) != true && xGCost[ex][wy - 1] == undefined) {

                xGCost[ex][wy - 1] = xGCost[ex][wy] + 1;
                xACost[ex][wy - 1] = xGetDistance(ex, wy - 1, xEndPos[0], xEndPos[1]);
                xGOpen[ex][wy - 1] = true;
            }
            xGetOpenTiles();
        }
    } else {
        xGOpen[ex][wy] = false;
        xGetOpenTiles();

    }

}
function xSetEndLowA() {
    xTemp[85] = 10000;
    xTemp[86] = 0;
    xTemp[87] = 0;
    for (j = 0; j < 46; j++) {
        for (k = 0; k < 16; k++) {
            if (xACost[j][k] != undefined) {
                if (xACost[j][k] <= xTemp[85]) {
                    xTemp[85] = xACost[j][k];
                    xTemp[86] = j;
                    xTemp[87] = k;
                }
            }
        }
    }
    xEndPos[0] = xTemp[86];
    xEndPos[1] = xTemp[87];
}
function xSetEndLowACH() {
    xTemp[115] = 10000;
    xTemp[116] = 0;
    xTemp[117] = 0;
    for (j = 0; j < 46; j++) {
        for (k = 0; k < 16; k++) {
            if (xACostCH[j][k] != undefined) {
                if (xACostCH[j][k] <= xTemp[115]) {
                    xTemp[115] = xACostCH[j][k];
                    xTemp[116] = j;
                    xTemp[117] = k;
                }
            }
        }
    }
    xEndPosCH[0] = xTemp[116];
    xEndPosCH[1] = xTemp[117];
}
function xGetOpenTiles() {
    xTemp[85] = 10000000;
    xTemp[86] = 0;
    xTemp[87] = 0;
    for (j = 0; j < 46; j++) {
        for (k = 0; k < 16; k++) {
            if (xGOpen[j][k]) {
                if (xACost[j][k] + xGCost[j][k] <= xTemp[85]) {
                    xTemp[85] = xACost[j][k] + xGCost[j][k];
                    xTemp[86] = j;
                    xTemp[87] = k;
                }
            }
        }
    }
    if (xTemp[86] == 0 || xTemp[87] == 0 || xTemp[86] == 46 || xTemp[87] == 16) {
        xSetEndLowA();
        xACost = new Array(46);
        for (var i = 0; i < xGCost.length; i++) {
            xACost[i] = new Array(16).fill(undefined);
        }
        xFindPath(xEndPos[0], xEndPos[1], -1);
    } else {
        xSetOpen(xTemp[86], xTemp[87]);
    }
}
function xGetSolids(ex, wy) {
    if (ex >= 46 || ex <= 0 || wy >= 16 || wy <= 0) {
        return true;
    } else if (xSolids[ex][wy] != undefined) {
        return true;
    } else {
        return false;
    }
}
function xGetSolidsCH(ex, wy) {
    if (ex >= 46 || ex <= 0 || wy >= 16 || wy <= 0) {
        return true;
    } else if (xSolidsCH[ex][wy] != undefined) {
        return true;
    } else {
        return false;
    }
}
function xGetCheckLoaded(ex, wy) {
    if (xGetTileByPos(ex, wy) == 0 || xGetTileByPos(ex, wy) == undefined) {
        return false;
    } else {
        return true;
    }
}

function xGetDistance(x1, y1, x2, y2) {
    return Math.abs(x1 - x2) + Math.abs(y1 - y2);
}

function xGetDistanceTwo(x1, x2) {
    return Math.abs(x1 - x2);
}
async function xFindPath(ex, wy, Direc) {

    if (xGCost[ex - 1][wy] == xGCost[ex][wy] - 1) {
        if (Direc == 4) {
            xGCost[ex][wy] = 111;
            xACost[ex][wy] = 4;
        } else {
            xGCost[ex][wy] = 222;
            xACost[ex][wy] = 4;

        }
        xFindPath(ex - 1, wy, 4)
    } else if (xGCost[ex + 1][wy] == xGCost[ex][wy] - 1) {
        if (Direc == 2) {
            xGCost[ex][wy] = 111;
            xACost[ex][wy] = 2;
        } else {
            xGCost[ex][wy] = 222;
            xACost[ex][wy] = 2;

        }
        xFindPath(ex + 1, wy, 2)
    } else if (xGCost[ex][wy - 1] == xGCost[ex][wy] - 1) {
        if (Direc == 1) {
            xGCost[ex][wy] = 111;
            xACost[ex][wy] = 1;
        } else {
            xGCost[ex][wy] = 222;
            xACost[ex][wy] = 1;

        }
        xFindPath(ex, wy - 1, 1)
    } else if (xGCost[ex][wy + 1] == xGCost[ex][wy] - 1) {
        if (Direc == 3) {
            xGCost[ex][wy] = 111;
            xACost[ex][wy] = 3;
        } else {
            xGCost[ex][wy] = 222;
            xACost[ex][wy] = 3;

        }
        xFindPath(ex, wy + 1, 3)
    }
    if (ex == xStartPos[0] && wy == xStartPos[1]) {

        xDoMoveMaker();
    }
}
function xGetTileByPos(ex, wy) {
    if (map[loc2tile(ex, wy)] != undefined) {
        if (map[loc2tile(ex, wy)].spr == 771) {
            return 325;
        } else {
            return map[loc2tile(ex, wy)].spr;
        }
    }
}
function xDelay(milliseconds) {
    return new Promise(function (resolve) {
        setTimeout(resolve, milliseconds + ((Math.random() * (milliseconds) / 10) + 25));
    });
}

window.xMoveAbort = false;

async function xStopMove(timeout = 800) {
  if (!xMovingNow) return;
  window.xMoveAbort = true;
  const t0 = Date.now();
  while (xMovingNow && Date.now() - t0 < timeout) await xDelay(30);
  if (xMovingNow) {
    xDoKeyUp(0); xDoKeyUp(1); xDoKeyUp(2); xDoKeyUp(3);
    xMovingNow = false;
  }
  window.xMoveAbort = false;
}

async function xMoveTo(x, y, { timeout = 6000, until = null } = {}) {
  await xStopMove();
  const t0 = Date.now();
  let lx = myself.x, ly = myself.y, parado = Date.now();
  while (Date.now() - t0 < timeout) {
    if ((dskPaused && !dsk.autoReparo?.rodando) || !myself || game_state !== 2) break;
    if (myself.x === x && myself.y === y) return true;
    if (until && until()) return true;
    if (!xMovingNow) await xDoMove(x, y);
    await xDelay(80);
    if (myself.x !== lx || myself.y !== ly) { lx = myself.x; ly = myself.y; parado = Date.now(); }
    else if (Date.now() - parado > 1500) break;
  }
  await xStopMove();
  return !!myself && ((myself.x === x && myself.y === y) || !!(until && until()));
}
async function xDoMoveMaker() {

    if (window.xMoveAbort) {
        window.xMoveAbort = false;
        xDoKeyUp(1); xDoKeyUp(2); xDoKeyUp(3); xDoKeyUp(0);
        xMovingNow = false;
        return;
    }
    xACost[myself.x - xSolidsPos[0]][myself.y - xSolidsPos[1]] = undefined;
    if (myself.x - xSolidsPos[0] >= 45 || myself.x - xSolidsPos[0] <= 1 || myself.y - xSolidsPos[1] >= 15 || myself.y - xSolidsPos[1] <= 1) {

        xDoKeyUp(1);
        xDoKeyUp(2);
        xDoKeyUp(3);
        xDoKeyUp(0);
        xMovingNow = false;

    } else if (xACost[myself.x - xSolidsPos[0] + 1][myself.y - xSolidsPos[1]] != undefined) {

        if (xGetSolidByID(myself.x + 1, myself.y) == undefined) {
            xDoKeyDown(0);
            xDoKeyUp(1);
            xDoKeyUp(2);
            xDoKeyUp(3);
            await xDelay(40);
            xDoMoveMaker();

        } else {
            xDoKeyUp(1);
            xDoKeyUp(2);
            xDoKeyUp(3);
            xDoKeyUp(0);
            xMovingNow = false;

        }
    }
    else if (xACost[myself.x - xSolidsPos[0] - 1][myself.y - xSolidsPos[1]] != undefined) {

        if (xGetSolidByID(myself.x - 1, myself.y) == undefined) {
            xDoKeyDown(1);
            xDoKeyUp(0);
            xDoKeyUp(2);
            xDoKeyUp(3);
            await xDelay(40);
            xDoMoveMaker();

        } else {
            xDoKeyUp(1);
            xDoKeyUp(2);
            xDoKeyUp(3);
            xDoKeyUp(0);
            xMovingNow = false;

        }
    }
    else if (xACost[myself.x - xSolidsPos[0]][myself.y - xSolidsPos[1] - 1] != undefined) {

        if (xGetSolidByID(myself.x, myself.y - 1) == undefined) {
            xDoKeyDown(2);
            xDoKeyUp(1);
            xDoKeyUp(0);
            xDoKeyUp(3);
            await xDelay(40);
            xDoMoveMaker();

        } else {
            xDoKeyUp(1);
            xDoKeyUp(2);
            xDoKeyUp(3);
            xDoKeyUp(0);
            xMovingNow = false;

        }
    }
    else if (xACost[myself.x - xSolidsPos[0]][myself.y - xSolidsPos[1] + 1] != undefined) {

        if (xGetSolidByID(myself.x, myself.y + 1) == undefined) {
            xDoKeyDown(3);
            xDoKeyUp(1);
            xDoKeyUp(2);
            xDoKeyUp(0);
            await xDelay(40);
            xDoMoveMaker();

        } else {
            xDoKeyUp(1);
            xDoKeyUp(2);
            xDoKeyUp(3);
            xDoKeyUp(0);
            xMovingNow = false;

        }
    } else {
        xDoKeyUp(1);
        xDoKeyUp(2);
        xDoKeyUp(3);
        xDoKeyUp(0);
        xMovingNow = false;
    }
}
function xGetSolidByID(ex, wy) {
    xTemp[14] = undefined;
    for (i in objects.items) {
        if (objects.items[i] != undefined) {
            if (objects.items[i].can_pickup == 0) {
                if (objects.items[i].x == ex && objects.items[i].y == wy) {
                    if (objects.items[i].can_block == 1) {
                        xTemp[14] = objects.items[i];
                    }
                }
            }
        }
    }
    for (i in mobs.items) {
        if (mobs.items[i] != undefined) {
            if (mobs.items[i].x == ex && mobs.items[i].y == wy) {
                xTemp[14] = mobs.items[i];
            }
        }
    }
    try {
        if (xGetTileByPos(ex, wy) == 325) {
            return myself;
        } else {
            return xTemp[14];
        }
    } catch {
        return xTemp[14];
    }
}
async function xDoKeyUp(id) {
    await xDelay(25);
    jv.key_array[id].isDown = false;
    jv.key_array[id].isUP = true;
    await xDelay(25);
    if (id == 6) {

        await xDelay(25);
        await xDoKeyPress(6, 102);
        await xDelay(25);
    }
}
async function xDoKeyDown(id) {
    await xDelay(25);
    jv.key_array[id].isDown = true;
    jv.key_array[id].isUP = false;
    await xDelay(25);
}
async function xDoKeyPress(id, milliseconds) {
    await xDelay(25);
    if (id >= 7) {
        if (id == 7) {
            await xDelay(milliseconds / 2);
            key1.press();
            await xDelay(milliseconds / 2);
        } else if (id == 8) {
            await xDelay(milliseconds / 2);
            key2.press();
            await xDelay(milliseconds / 2);
        } else if (id == 9) {
            await xDelay(milliseconds / 2);
            key3.press();
            await xDelay(milliseconds / 2);
        } else if (id == 10) {
            await xDelay(milliseconds / 2);
            key4.press();
            await xDelay(milliseconds / 2);
        } else if (id == 11) {
            await xDelay(milliseconds / 2);
            key5.press();
            await xDelay(milliseconds / 2);
        } else if (id == 12) {
            await xDelay(milliseconds / 2);
            key6.press();
            await xDelay(milliseconds / 2);
        } else if (id == 13) {
            await xDelay(milliseconds / 2);
            key7.press();
            await xDelay(milliseconds / 2);
        } else if (id == 14) {
            await xDelay(milliseconds / 2);
            key8.press();
            await xDelay(milliseconds / 2);
        } else if (id == 15) {
            await xDelay(milliseconds / 2);
            key9.press();
            await xDelay(milliseconds / 2);
        }
    } else
        if (id == 5) {
            await xDelay(milliseconds / 2);
            keyShift.press();
            await xDelay(milliseconds / 2);
        } else {
            jv.key_array[id].isDown = true;
            jv.key_array[id].isUP = false;
            await xDelay(milliseconds);
            jv.key_array[id].isDown = false;
            jv.key_array[id].isUP = true;
        }
    await xDelay(25);
}
async function xDoPickUp() {
    await xDelay(178);
    send({
        type: "g"
    });
    await xDelay(179);
}
function xIfChatHas(chat) {
    for (i in jv.chat_box.lines) {
        if (jv.chat_box.lines[i].text.indexOf(chat) != -1) {
            return true;
        }
    }
    return false;
}
async function xDoClearChat(text) {
    for (id in jv.chat_box.lines) {
        if (jv.chat_box.lines[id].text.indexOf(text) != -1) {
            jv.chat_box.lines[id].text = jv.chat_box.lines[id].text.toLocaleLowerCase()
                .replaceAll("a", "x")
                .replaceAll("b", "x")
                .replaceAll("c", "x")
                .replaceAll("d", "x")
                .replaceAll("e", "x")
                .replaceAll("f", "x")
                .replaceAll("g", "x")
                .replaceAll("h", "x")
                .replaceAll("i", "x")
                .replaceAll("j", "x")
                .replaceAll("k", "x")
                .replaceAll("l", "x")
                .replaceAll("m", "x")
                .replaceAll("n", "x")
                .replaceAll("o", "x")
                .replaceAll("p", "x")
                .replaceAll("q", "x")
                .replaceAll("r", "x")
                .replaceAll("s", "x")
                .replaceAll("t", "x")
                .replaceAll("u", "x")
                .replaceAll("v", "x")
                .replaceAll("w", "x")
                .replaceAll("y", "x")
                .replaceAll("z", "x")
        }
    }
}
async function xDoUseSlot(slotID) {
    await xDelay(173);
    send({
        type: "u",
        slot: slotID
    })
    await xDelay(178);
}
async function xDoSwapSlot(slot1, slot2) {
    await xDelay(179);
    send({
        type: "sw",
        slot: slot1 - 1,
        swap: slot2 - 1
    });
    await xDelay(176);
}
async function xDoUseSlotByID(slotID) {
    await xDelay(181);
    send({
        type: "u",
        slot: slotID
    })
    await xDelay(183);
}

dsk.hide = {
  enabled: localStorage.getItem('dsk_hide_nick') === '1'
};
function xAplicarNick() {
  try {
    if (typeof myself !== 'undefined' && myself && myself.title) myself.title.alpha = dsk.hide.enabled ? 0 : 1;
  } catch (_) {}
}
setInterval(() => { if (dsk.hide.enabled) xAplicarNick(); }, 500);

dsk.setCmd('/hide', () => {
  dsk.hide.enabled = !dsk.hide.enabled;
  localStorage.setItem('dsk_hide_nick', dsk.hide.enabled ? '1' : '0');
  xAplicarNick();
  dsk.localMsg(dsk.hide.enabled ? 'Nick escondido (só na sua tela)' : 'Nick visível', dsk.hide.enabled ? '#f55' : '#5f5');
});

const craftConfig = {
  tpl: 'wood_arrow',
};

dsk.craft = {
  enabled: false
};

dsk.craft.loop = async () => {
  while (dsk.craft.enabled) {

        if (currentLevel > 0 && skillLevel >= currentLevel && ['crafting'].includes(skillName)) {
        await xDelay(1000);
        dsk.craft.enabled = false;
        dsk.localMsg('Craft: Desativado', '#f55');
    return;
        }
        if (dskPaused) return;
    if (!myself || game_state !== 2) return;

    if (game_state == 2) {
      send({ type: "bld", tpl: craftConfig.tpl });
      await dsk.wait(100);
    }

    await dsk.wait(15);
  }
};

dsk.on('postLoop', () => {
  if (!dsk.follow.enabled) return;
  if (!myself || !mobs?.items) return;
  if (xMovingNow) return;

  const target = mobs.items.find(el => el?.name === dsk.follow.targetName);
  if (!target) return;

  const dist = Math.abs(myself.x - target.x) + Math.abs(myself.y - target.y);
  if (dist > 1) {
    xDoMove(target.x, target.y);
  }
});

dsk.speed = {
  enabled: false,
  interval: null,
  value: 250
};

dsk.speed.start = () => {
  if (dsk.speed.interval) return;

  dsk.speed.interval = setInterval(() => {
    if (dskPaused) return;
    if (!myself || game_state !== 2) return;

    myself.cur_speed = dsk.speed.value;
    last_dest = 9e10;
  }, 5);

  dsk.localMsg(`Speed: Ativado (${dsk.speed.value})`, '#5f5');
};

dsk.speed.stop = () => {
  if (!dsk.speed.interval) return;

  clearInterval(dsk.speed.interval);
  dsk.speed.interval = null;

  dsk.localMsg('Speed: Desativado', '#f55');
};

dsk.whoManager = (function () {

  const perPage = 12;
  let currentPage = 0;
  let players = [];
  let whoWindow = null;
  let listText = [];
  let pageText = null;
  let prevBtn = null;
  let nextBtn = null;

  function totalPages() {
    return Math.ceil(players.length / perPage);
  }

  function renderPage() {

    const start = currentPage * perPage;
    const end = Math.min(start + perPage, players.length);

    for (let i = 0; i < listText.length; i++) {
      const t = listText[i];
      if (t && t.parent) t.parent.removeChild(t);
    }
    listText = [];

    for (let i = start; i < end; i++) {

      const p = players[i];
      const isEnemy = (dsk.enemyList || []).includes(p.name.toLowerCase());

      const prefix = p.name === myself.name ? "▶ " : "   ";

      const txt = jv.text(
        prefix + p.name + " - " + p.lvl,
        {
          font: "11px Verdana",
          fill: isEnemy ? 0xff4444 : 0xffffff
        }
      );

      txt.x = 10;
      txt.y = 55 + (i - start) * 14;

      txt.setParent(whoWindow);
      listText.push(txt);
    }

    pageText.text = (currentPage + 1) + "/" + totalPages();

    prevBtn.visible = currentPage > 0;
    nextBtn.visible = currentPage < totalPages() - 1;
  }

  function show(total, parsedPlayers) {

    if (whoWindow) {
      whoWindow.destroy();
      whoWindow = null;
    }

    const windowHeight = 260;

    players = parsedPlayers;
    currentPage = 0;

    whoWindow = make_dialog(160, windowHeight, "Players Online", 1);
    whoWindow.children[3].destroy();

    jv.add(whoWindow);
    whoWindow.setParent(ui_container);

    whoWindow.x = (jv.game_width / 2) - 80;
    whoWindow.y = (jv.game_height / 2) - 130;

    const closeBtn = jv.Button.create(135, 8, 20, "X", whoWindow, 23);
    closeBtn.on_click = () => {
      whoWindow.destroy();
      whoWindow = null;
    };

    const headerText = jv.text("Online: " + total, {
      font: "12px Verdana",
      fill: 0xffff00
    });

    headerText.x = 10;
    headerText.y = 35;
    headerText.setParent(whoWindow);

    listText = [];

    prevBtn = jv.Button.create(10, windowHeight - 35, 40, "<", whoWindow, 23);
    nextBtn = jv.Button.create(108, windowHeight - 35, 40, ">", whoWindow, 23);

    pageText = jv.text("", {
      font: "10px Verdana",
      fill: 0xaaaaaa
    });

    pageText.x = 70;
    pageText.y = windowHeight - 28;
    pageText.setParent(whoWindow);

    prevBtn.on_click = () => {
      if (currentPage > 0) {
        currentPage--;
        renderPage();
      }
    };

    nextBtn.on_click = () => {
      if (currentPage < totalPages() - 1) {
        currentPage++;
        renderPage();
      }
    };

    renderPage();
    whoWindow.show();
  }

  function parseWho(text) {

    const clean = text.replace(/<[^>]+>/g, '');

    const totalMatch = clean.match(/^(\d+)\s+players:/);
    const total = totalMatch ? parseInt(totalMatch[1]) - 1 : "?";

    const playersPart = clean.slice(clean.indexOf('players:') + 8).trim();

    const parsed = playersPart
      .replace(/\.$/, '')
      .split(' ')
      .map(p => {
        const parts = p.split(':');
        return { name: parts[0], lvl: parseInt(parts[1]) || 0 };
      })
      .filter(p => p.name && p.name !== 'Broadcast')
      .sort((a, b) => b.lvl - a.lvl);

    return { total, players: parsed };
  }

  const _whoOriginal = _originalParse;

  window.parse = function(packet) {

    if (packet.text?.includes('players:')) {
      const { total, players } = parseWho(packet.text);
      show(total, players);
      return;
    }

    _whoOriginal(packet);
  };

  return { show, parseWho };

})();

dsk.setCmd('/on', () => {
  _originalSend({ type: 'chat', data: '/who' });
});

try {
  const _saved = JSON.parse(localStorage.getItem('dsk_enemy_list') || '[]');
  dsk.enemyList = Array.isArray(_saved) ? _saved : [];
  if (dsk.enemyList.length > 0)
    dsk.localMsg(`Enemy list: ${dsk.enemyList.length} inimigo(s) carregado(s)`, '#f55');
} catch(_) { dsk.enemyList = []; }

dsk.setCmd('/enemy', (context) => {

  if (!context) {

    if (dsk.enemyList.length === 0) {
      dsk.localMsg('Enemy list: vazia', '#aaa');
    } else {
      dsk.localMsg(`Inimigos (${dsk.enemyList.length}): ${dsk.enemyList.join(', ')}`, '#f55');
    }
    return;
  }

  const name = context.trim().toLowerCase();

  if (dsk.enemyList.includes(name)) {
    dsk.enemyList = dsk.enemyList.filter(e => e !== name);
    dsk.localMsg(`Inimigo removido: ${context.trim()}`, '#f55');
  } else {
    dsk.enemyList.push(name);
    dsk.localMsg(`Inimigo adicionado: ${context.trim()}`, '#f44');
  }

  try { localStorage.setItem('dsk_enemy_list', JSON.stringify(dsk.enemyList)); } catch(_) {}
});

dsk.setCmd('/enemyclear', () => {
  dsk.enemyList = [];
  try { localStorage.removeItem('dsk_enemy_list'); } catch(_) {}
  dsk.localMsg('Enemy list: limpa', '#aaa');
});
async function xDoSignUp(usernameVal, passVal, emailVal) {
    await xDelay(25);
    send({
        type: "login",
        user: jv.base64_encode(usernameVal),
        email: jv.base64_encode(emailVal),
        pass: jv.base64_encode(passVal)
    });
    await xDelay(25);
}

dsk.setCmd('/signup', async (context) => {
    if (!context) {
        dsk.localMsg('Uso: /signup usuario senha email', '#ff0');
        return;
    }

    const parts = context.trim().split(' ');

    if (parts.length < 3) {
        dsk.localMsg('Uso: /signup usuario senha email', '#ff0');
        return;
    }

    const usuario = parts[0];
    const senha   = parts[1];
    const email   = parts[2];

    dsk.localMsg(`Criando conta: ${usuario}...`, '#0ff');

    await xDoSignUp(usuario, senha, email);

    dsk.localMsg(`Conta criada: ${usuario}`, '#5f5');
});

async function xWaitWall(ex, wy, tries = 0) {
    if (tries > 50) {
        dsk.localMsg('xWaitWall: timeout!', '#f55');
        return;
    }
    if (xGetWallByPos(ex, wy) === undefined) {
        await xDelay(100);
        await xWaitWall(ex, wy, tries + 1);
    }
}

async function xDoBuild(type, dir) {
    await xDelay(250);
    send({ type: 'm', x: myself.x, y: myself.y, d: dir });
    await xDelay(250);
    send({ type: 'bld', tpl: type });
    await xDelay(250);
    if      (dir == 0) await xWaitWall(myself.x,     myself.y - 1);
    else if (dir == 1) await xWaitWall(myself.x + 1, myself.y    );
    else if (dir == 2) await xWaitWall(myself.x,     myself.y + 1);
    else if (dir == 3) await xWaitWall(myself.x - 1, myself.y    );
}

dsk.setCmd('/build', async (context) => {
    if (!context) {
        dsk.localMsg('Uso: /build <tipo> <direcao> <quantidade>', '#ff0');
        dsk.localMsg('Ex: /build stone_wall 1 5', '#ff0');
        dsk.localMsg('0=cima 1=direita 2=baixo 3=esquerda', '#ff0');
        return;
    }

    const parts  = context.trim().split(' ');
    const tipo   = parts[0];
    const dir    = parseInt(parts[1]);
    const amount = parseInt(parts[2]) || 1;

    if (isNaN(dir) || dir < 0 || dir > 3) {
        dsk.localMsg('Direcao invalida!', '#f55');
        return;
    }

    const moveOffset = {
        0: { x:  1, y:  0 },
        1: { x:  0, y:  1 },
        2: { x:  1, y:  0 },
        3: { x:  0, y:  1 },
    };

    dsk.localMsg(`Build: construindo ${amount}x ${tipo}...`, '#0ff');

    for (let i = 0; i < amount; i++) {
        await xDoBuild(tipo, dir);
        await xDelay(300);

        if (i < amount - 1) {
            const nx = myself.x + moveOffset[dir].x;
            const ny = myself.y + moveOffset[dir].y;
            await xDoMove(nx, ny);
            await xDelay(400);
        }
    }

    dsk.localMsg(`Build: ${amount}x ${tipo} concluido!`, '#5f5');
});

dsk.setCmd('/buildsnake', async (context) => {
    const parts  = context?.trim().split(' ') ?? [];
    const tipo   = parts[0] || 'fire';
    const cols   = parseInt(parts[1]) || 10;
    const rows   = parseInt(parts[2]) || 2;

    dsk.localMsg(`BuildSnake: ${rows} linhas de ${cols}x ${tipo}...`, '#0ff');

    for (let row = 0; row < rows; row++) {
        const goingDown = row % 2 === 0;

        for (let i = 0; i < cols; i++) {
            await xDoBuild(tipo, 1);
            await xDelay(300);

            if (i < cols - 1) {

                const ny = goingDown ? myself.y + 1 : myself.y - 1;
                await xDoMove(myself.x, ny);
                await xDelay(400);
            }
        }

        if (row < rows - 1) {

            await xDoMove(myself.x - 1, myself.y);
            await xDelay(400);
        }
    }

    dsk.localMsg('BuildSnake: concluido!', '#5f5');
});

dsk.reconnect = { enabled: false };

if (window._alInterval) clearInterval(window._alInterval);
if (window._alIntervalStart) clearInterval(window._alIntervalStart);

window.alGoing  = false;
window.hasNotif = false;

async function autolog() {
    if (!dsk.reconnect.enabled) return;
    if (alGoing === true) return;
    alGoing = true;

    if (myself === undefined && hasNotif === true) {
        if (connection !== undefined) {
            if (connection.readyState === 3 && jv.selected_ip !== undefined) {
                await xDelay(10000);
                do_connect();
                await xDelay(5000);
            } else if (connection.readyState === 1) {
                send({
                    type: 'login',
                    user: jv.base64_encode(jv.login_dialog.username.chars.trim()),
                    pass: jv.base64_encode(jv.login_dialog.password.chars.trim()),
                });
                await xDelay(20000);
            }
        }
    } else {
        if (myself !== undefined) {
            await xDelay(8000);
            hasNotif = true;
        }
    }

    alGoing = false;
}

function startautolog() {
    if (myself !== undefined) {
        hasNotif = true;
        window._alInterval = setInterval(autolog, 8000);
        clearInterval(window._alIntervalStart);
    }
}

dsk.setCmd('/reconnect', () => {
    dsk.reconnect.enabled = !dsk.reconnect.enabled;

    if (dsk.reconnect.enabled) {
        hasNotif  = false;
        alGoing   = false;
        window._alIntervalStart = setInterval(startautolog, 1500);
        dsk.localMsg('AutoReconnect: Ativado', '#5f5');
    } else {
        clearInterval(window._alInterval);
        clearInterval(window._alIntervalStart);
        hasNotif = false;
        alGoing  = false;
        dsk.localMsg('AutoReconnect: Desativado', '#f55');
    }
});

dsk.tribeManager = jv.Dialog.create(400, 300);
const tm = dsk.tribeManager;
tm.visible = false;

tm.header = jv.text('Tribe List', {
  font: '16px Segoe UI',
  fill: 0x01ffe6,
  stroke: 0x555555,
  strokeThickness: 2,
});
tm.addChild(tm.header);
jv.center(tm.header);
jv.top(tm.header, 4);

tm.close = jv.Button.create(0, 0, 24, 'X', tm, 24);
jv.top(tm.close, 4);
jv.right(tm.close, 4);
tm.close.on_click = () => (tm.visible = 0);

tm.move = jv.Button.create(0, 0, 24, '@', tm, 24);
jv.top(tm.move, 4);
jv.right(tm.move, 28);

tm._px = 0;
tm._py = 0;
window.addEventListener('mousemove', e => { tm._px = e.clientX; tm._py = e.clientY; });
window.addEventListener('touchmove', e => { if (e.touches.length > 0) { tm._px = e.touches[0].clientX; tm._py = e.touches[0].clientY; } }, { passive: true });
window.addEventListener('touchmove', e => { tm._px = e.touches[0].clientX; tm._py = e.touches[0].clientY; });

tm.updatePosition = () => {
  if (tm.move.is_pressed) {
    const canvas = document.querySelector('canvas');
    const rect = canvas ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: jv.game_width, height: jv.game_height };
    tm.x = (tm._px - rect.left) * (jv.game_width / rect.width) - tm.w / 2;
    tm.y = (tm._py - rect.top) * (jv.game_height / rect.height) - 12;
  }
  if (tm.x < 0) tm.x = 0;
  if (tm.y < 0) tm.y = 0;
  if (tm.x + tm.w > jv.game_width)  tm.x = jv.game_width - tm.w;
  if (tm.y + tm.h > jv.game_height) tm.y = jv.game_height - tm.h;
};
dsk.on('postLoop', tm.updatePosition);

tm.content = jv.text('', {
  font: '11px Segoe UI',
  fill: 0xffffff,
  stroke: 0x000000,
  strokeThickness: 2,
  lineJoin: 'round',
});
tm.content.x = tm.w - 60;
tm.content.y = 35;
tm.addChild(tm.content);

tm.page = 0;
tm.perPage = 17;
tm.members = [];

tm.btnPrev = jv.Button.create(0, 0, 24, '<', tm, 24);
jv.bottom(tm.btnPrev, 4);
tm.btnPrev.x = tm.w - 58;
tm.btnPrev.on_click = () => {
  if (tm.page > 0) { tm.page--; tm.render(); }
};

tm.btnNext = jv.Button.create(0, 0, 24, '>', tm, 24);
jv.bottom(tm.btnNext, 4);
tm.btnNext.x = tm.w - 30;
tm.btnNext.on_click = () => {
  const maxPage = Math.ceil(tm.members.length / tm.perPage) - 1;
  if (tm.page < maxPage) { tm.page++; tm.render(); }
};

tm.pageLabel = jv.text('', {
  font: '11px Segoe UI',
  fill: 0xffffff,
  stroke: 0x000000,
  strokeThickness: 2,
});
tm.pageLabel.x = tm.w - 100;
jv.bottom(tm.pageLabel, 8);
tm.addChild(tm.pageLabel);

tm.rankColor = { L: '#01ffe6', E: '#FF8C00', M: '#00BFFF', R: '#ffffff' };

tm.parse = (text) => {
  const matches = [...text.matchAll(/(\S+)\((\d+)([A-Z])\)/g)];
  return matches.map(m => ({
    name:  m[1],
    level: parseInt(m[2]),
    rank:  m[3],
  })).sort((a, b) => b.level - a.level);
};

tm.render = () => {
  const start = tm.page * tm.perPage;
  const slice = tm.members.slice(start, start + tm.perPage);
  const maxPage = Math.ceil(tm.members.length / tm.perPage);

  if (tm.lines) tm.lines.forEach(l => tm.removeChild(l));
  tm.lines = [];

  slice.forEach((m, i) => {
    const color = tm.rankColor[m.rank] ?? '#ffffff';
    const label = jv.text(`[${m.rank}] ${m.name} — Lv ${m.level}`, {
      font: '11px Segoe UI',
      fill: color,
      stroke: 0x000000,
      strokeThickness: 2,
      lineJoin: 'round',
    });
    label.x = 10;
    label.y = 35 + i * 15;
    tm.addChild(label);
    tm.lines.push(label);
  });

  tm.header.text = `Tribe List (${tm.members.length})`;
  tm.pageLabel.text = `${tm.page + 1}/${maxPage}`;
  jv.center(tm.header);
};

tm.waiting = false;

dsk.on('postPacket:pkg', packet => {
  if (!tm.waiting) return;
  if (!packet?.data) return;

  try {
    const arr = JSON.parse(packet.data);
    arr.forEach(raw => {
      const item = JSON.parse(raw);
      if (item.type !== 'message') return;

      const text = dsk.stripHTMLTags(item.text);
      if (!text.includes('members:')) return;

      const members = tm.parse(text);
                tm.members = members;
                tm.page = 0;
                tm.render();
                tm.waiting = false;
    });
  } catch (e) {}
});

dsk.setCmd('/tlist', () => {
  tm.visible = true;
  tm.waiting = true;
  tm.content.text = 'Loading...';
  _originalSend({ type: 'chat', data: '/tribe list' });
  dsk.localMsg('Tribe List: carregando...', '#0ff');
});

dsk.ablManager = jv.Dialog.create(250, 120);
const am = dsk.ablManager;

dsk.setCmd('/abl', () => {
  const visible = !am.visible;
  am.visible = visible;
  dsk.localMsg(`AblManager: ${visible ? 'Ativado' : 'Desativado'}`, visible ? '#5f5' : '#f55');
});

am.header = jv.text('Abilities', {
  font: '16px Segoe UI',
  fill: 0xffffff,
  lineJoin: 'round',
  stroke: 0x555555,
  strokeThickness: 2,
});
am.addChild(am.header);
jv.center(am.header);
jv.top(am.header, 4);

am.close = jv.Button.create(0, 0, 24, 'X', am, 24);
jv.top(am.close, 4);
jv.right(am.close, 4);
am.close.on_click = () => (am.visible = 0);

am.move = jv.Button.create(0, 0, 24, '@', am, 24);
jv.top(am.move, 4);
jv.right(am.move, 28);

am._px = 0;
am._py = 0;
window.addEventListener('mousemove', e => { am._px = e.clientX; am._py = e.clientY; });
window.addEventListener('touchmove', e => { if (e.touches.length > 0) { am._px = e.touches[0].clientX; am._py = e.touches[0].clientY; } }, { passive: true });
window.addEventListener('touchmove', e => { am._px = e.touches[0].clientX; am._py = e.touches[0].clientY; });

am.updatePosition = () => {
  if (am.move.is_pressed) {
    const canvas = document.querySelector('canvas');
    const rect = canvas ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: jv.game_width, height: jv.game_height };
    const scaleX = jv.game_width / rect.width;
    const scaleY = jv.game_height / rect.height;
    am.x = (am._px - rect.left) * scaleX - am.w / 2;
    am.y = (am._py - rect.top) * scaleY - 12;
  }
  if (am.x < 0) am.x = 0;
  if (am.y < 0) am.y = 0;
  if (am.x + am.w > jv.game_width)  am.x = jv.game_width - am.w;
  if (am.y + am.h > jv.game_height) am.y = jv.game_height - am.h;
};
dsk.on('postLoop', am.updatePosition);

am.slots = [];
am.marginLeft = 10;
am.marginTop = 60;
am.drag = null;

am.dragMove = e => {
  if (am.drag && e) {
    am.drag.x = e.data.getLocalPosition(am).x - 16;
    am.drag.y = e.data.getLocalPosition(am).y - 16;
  }
};

am.endDrag = () => {
  if (!am.drag) return;
  am.drag.off('pointermove', am.dragMove);
  am.drag.off('pointerup', am.dragEnd);
  am.drag.off('pointerupoutside', am.dragEnd);
  am.drag.x = am.drag.staticX;
  am.drag.y = am.drag.staticY;
  am.drag.scale.set(1);
  am.drag.z = 50;
  am.drag = null;
};

am.dragEnd = e => {
  const tX = e.data.getLocalPosition(am).x - am.marginLeft;
  const tY = e.data.getLocalPosition(am).y - am.marginTop;
  const slot = am.slots.find(s => {
    const eX = s.x - am.marginLeft;
    const eY = s.y - am.marginTop;
    return s !== am.drag && tX > eX && tX < eX + s.width && tY > eY && tY < eY + s.height;
  });
  if (slot) send({ type: 'chat', data: `/swap ${am.drag.index} ${slot.index}` });
  am.endDrag();
};

am.setDrag = w => {
  am.drag = w;
  am.drag.on('pointermove', am.dragMove);
  am.drag.on('pointerup', am.dragEnd);
  am.drag.on('pointerupoutside', am.dragEnd);
  am.drag.scale.set(2);
  am.drag.z = 100;
  am.children.sort(zCompare);
};

am.clearSlots = () => {
  am.slots.forEach(s => (s.texture = dsk.textureById(791)));
};

am.drawInv = function () {
  for (let i = 1; i < 7; i++) {
    const slot = new PIXI.Sprite(dsk.textureById(791));
    slot.index = 7 - i;
    slot.z = 50;
    slot.staticX = am.marginLeft + i * 32 - 20;
    slot.staticY = am.marginTop;
    slot.x = slot.staticX;
    slot.y = slot.staticY;
    slot.interactive = true;
    slot.buttonMode = true;
    slot.on('pointerdown', () => am.setDrag(slot));
    slot.title = jv.text(slot.index, { font: '14px Segoe UI', fill: 0xffffff });
    slot.addChild(slot.title);
    slot.title.x += 10;
    slot.title.y -= 16;
    am.slots.push(slot);
    am.addChild(slot);
  }
};
am.drawInv();

am.updateInv = () => {
      if (!jv.abl) return;
  am.clearSlots();
  const arr = [...am.slots].reverse();
  for (let i = 0; i < jv.abl.length; i++) {
    const abl = jv.abl[i];
    if (abl) arr[i].texture = dsk.textureById(abl.spr);
  }
};
am.updateInv();
dsk.on('postPacket:abl', am.updateInv);

dsk.initGui = () => {

};

dsk.init = () => {

};

window.autoArmas    = false;
window.emTroca      = false;
window.slotAtual    = 2;
window.skillLevel   = 0;
window.currentLevel = 0;
window.skillName    = '';
window.xGoing       = new Array(10).fill(false);
window.xCurrentTool = undefined;
window.acao         = [];

window.skillName  = '';
window.skillLevel = 0;

dsk.on('postPacket:pkg', packet => {
  if (!packet?.data) return;
  try {
    const arr = JSON.parse(packet.data);
    arr.forEach(raw => {
      const item = JSON.parse(raw);

      if (item.type === 's' && item.t) {
        const newName = item.t.toLowerCase();
        if (newName !== skillName) {
          skillName = newName;
          skillLevel = 0;
        }

        if (jv.skills?.[skillName]?.[1] !== undefined) {
          skillLevel = Math.floor(jv.skills[skillName][1]);
        }
      }

      if (item.type === 's' && item.k !== undefined) {
        const nomePct = item.t ? item.t.toLowerCase() : skillName;
        if (nomePct) (dsk.skillPct || (dsk.skillPct = Object.create(null)))[nomePct] = Number(item.k);
      }

      if (item.type === 'message') {
        const text = dsk.stripHTMLTags(item.text);
        const match = text.match(/Your (.+?) skill is now level (\d+)/i);
        if (match) {
          skillName  = match[1].toLowerCase();
          skillLevel = parseInt(match[2]);
          if (jv.skills?.[skillName]) {
            jv.skills[skillName][1] = skillLevel;
          }
        }
      }
    });
  } catch (e) {}
});

dsk.on('postLoop', () => {
  if (!skillName) return;
  if (jv.skills?.[skillName]?.[1] !== undefined) {
    skillLevel = Math.floor(jv.skills[skillName][1]);
  }
});

dsk.skillHud = {
  enabled: false,
  dragging: false,
  ox: 0,
  oy: 0,
};

dsk.skillHud.label = jv.text('', {
  font: '13px Segoe UI',
  fill: 0x01ffe6,
  stroke: 0x000000,
  strokeThickness: 3,
  lineJoin: 'round',
  align: 'left',
});
dsk.skillHud.label.x = 8;
dsk.skillHud.label.y = 45;
dsk.skillHud.label.visible = false;
dsk.skillHud.label.interactive = true;
dsk.skillHud.label.buttonMode = true;
ui_container.addChild(dsk.skillHud.label);

dsk.skillHud.label.on('pointerdown', e => {
  dsk.skillHud.dragging = true;
  const pos = e.data.getLocalPosition(ui_container);
  dsk.skillHud.ox = pos.x - dsk.skillHud.label.x;
  dsk.skillHud.oy = pos.y - dsk.skillHud.label.y;
});
dsk.skillHud.label.on('pointermove', e => {
  if (!dsk.skillHud.dragging) return;
  const pos = e.data.getLocalPosition(ui_container);
  dsk.skillHud.label.x = pos.x - dsk.skillHud.ox;
  dsk.skillHud.label.y = pos.y - dsk.skillHud.oy;
});
dsk.skillHud.label.on('pointerup', () => { dsk.skillHud.dragging = false; });
dsk.skillHud.label.on('pointerupoutside', () => { dsk.skillHud.dragging = false; });

dsk.on('postLoop', () => {
  if (!dsk.skillHud.enabled) return;
  const name   = skillName  || '---';
  const level  = skillLevel ?? 0;
  const target = currentLevel > 0 ? ` / ${currentLevel}` : '';
  const pct    = skill_status?.val != null ? Math.floor(skill_status.val) : 0;
  dsk.skillHud.label.text = `⚔ ${name}: ${level}.${pct}${target}`;
});

dsk.setCmd('/skills', () => {
  dsk.skillHud.enabled = !dsk.skillHud.enabled;
  dsk.skillHud.label.visible = dsk.skillHud.enabled;
  dsk.localMsg(`Skill HUD: ${dsk.skillHud.enabled ? 'Ativado' : 'Desativado'}`, dsk.skillHud.enabled ? '#5f5' : '#f55');
});

(function () {
  let acmPanel = null;

  const acm = {
    get visible() { return !!acmPanel; },
    set visible(v) { if (!v && acmPanel) removePanel(); else if (v && !acmPanel) createPanel(); },
    refresh: () => renderValues(),
    enabled: false,
  };
  dsk.armasManager = acm;

  function renderValues() {
    if (!acmPanel) return;
    const elLvl   = acmPanel.querySelector('[data-acm="level"]');
    const elSlot  = acmPanel.querySelector('[data-acm="slot"]');
    const elSkill = acmPanel.querySelector('[data-acm="skill"]');
    const elCurSk = acmPanel.querySelector('[data-acm="curskill"]');
    const elCurLv = acmPanel.querySelector('[data-acm="curlvl"]');
    { const v = `atual: ${window.currentLevel ?? 0}`; if (elLvl && elLvl._skV !== v) { elLvl._skV = v; elLvl.textContent = v; } }
    { const v = `atual: ${window.slotAtual ?? 1}`; if (elSlot && elSlot._skV !== v) { elSlot._skV = v; elSlot.textContent = v; } }
    { const v = `atual: ${window.skillName || 'none'}`; if (elSkill && elSkill._skV !== v) { elSkill._skV = v; elSkill.textContent = v; } }
    { const v = `skill: ${window.skillName || 'none'}`; if (elCurSk && elCurSk._skV !== v) { elCurSk._skV = v; elCurSk.textContent = v; } }
    { const v = `nivel: ${window.skillLevel ?? 0}`; if (elCurLv && elCurLv._skV !== v) { elCurLv._skV = v; elCurLv.textContent = v; } }
  }

  dsk.on('postLoop', () => { if (acmPanel) renderValues(); });

  function createPanel() {
    if (acmPanel) { removePanel(); return; }

    acmPanel = document.createElement('div');
    Object.assign(acmPanel.style, {
      position: 'fixed', top: '80px', left: '50%',
      transform: 'translateX(-50%)',
      width: '280px',
      background: '#11171d', border: '1px solid #555',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.7)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #2c3a46',
    });
    const title = document.createElement('span');
    title.textContent = '⚔️ Armas Bot Config';
    Object.assign(title.style, { color: '#01ffe6', fontWeight: 'bold', fontSize: '13px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      background: 'none', border: 'none', color: '#aaa',
      cursor: 'pointer', fontSize: '15px', padding: '0 2px',
    });
    closeBtn.onclick = () => removePanel();
    header.appendChild(title); header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault();
      dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - acmPanel.getBoundingClientRect().left;
      oy = _xy.y - acmPanel.getBoundingClientRect().top;
      acmPanel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDragMove);
    window.addEventListener('touchmove',  _onDragMove, { passive: false });
    window.addEventListener('mouseup',  _onDragEnd);
    window.addEventListener('touchend', _onDragEnd);
    function _onDragMove(e) { if (!dragging) return; const _xy = _getXY(e); acmPanel.style.left = (_xy.x - ox) + 'px'; acmPanel.style.top = (_xy.y - oy) + 'px'; }
    function _onDragEnd() { dragging = false; }

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px' });

    function makeRow(labelTxt, dataKey, makeControls) {
      const row = document.createElement('div');
      Object.assign(row.style, {
        background: '#1b242d', borderRadius: '7px',
        padding: '7px 10px', display: 'flex',
        alignItems: 'center', justifyContent: 'space-between', gap: '6px',
      });
      const info = document.createElement('div');
      const lbl = document.createElement('div');
      lbl.textContent = labelTxt;
      Object.assign(lbl.style, { color: '#aaa', fontSize: '10px', marginBottom: '2px' });
      const val = document.createElement('div');
      val.dataset.acm = dataKey;
      val.textContent = '-';
      Object.assign(val.style, { color: '#01ffe6', fontSize: '11px', fontWeight: 'bold' });
      info.appendChild(lbl); info.appendChild(val);
      row.appendChild(info);
      if (makeControls) row.appendChild(makeControls());
      return row;
    }

    function makeBtn(txt, onclick) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, {
        padding: '3px 8px', borderRadius: '5px', border: '1px solid #555',
        background: '#0f151b', color: '#fff', cursor: 'pointer', fontSize: '11px',
      });
      b.onmouseenter = () => b.style.background = '#26323d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = onclick;
      return b;
    }

    body.appendChild(makeRow('Nivel alvo', 'level', () => {
      const wrap = document.createElement('div');
      Object.assign(wrap.style, { display: 'flex', gap: '3px' });
      wrap.appendChild(makeBtn('-10', () => { window.currentLevel = Math.max(0, (window.currentLevel ?? 0) - 10); renderValues(); }));
      wrap.appendChild(makeBtn('-',   () => { if ((window.currentLevel ?? 0) > 0) window.currentLevel--; renderValues(); }));
      wrap.appendChild(makeBtn('+',   () => { window.currentLevel = (window.currentLevel ?? 0) + 1; renderValues(); }));
      wrap.appendChild(makeBtn('+10', () => { window.currentLevel = Math.min(100, (window.currentLevel ?? 0) + 10); renderValues(); }));
      return wrap;
    }));

    body.appendChild(makeRow('Slot inicial', 'slot', () => {
      const wrap = document.createElement('div');
      Object.assign(wrap.style, { display: 'flex', gap: '3px' });
      wrap.appendChild(makeBtn('-', () => { if ((window.slotAtual ?? 2) > 2) window.slotAtual--; renderValues(); }));
      wrap.appendChild(makeBtn('+', () => { window.slotAtual = (window.slotAtual ?? 1) + 1; renderValues(); }));
      return wrap;
    }));

    const skills = ['repairing'];
    let skillIdx = 0;
    body.appendChild(makeRow('Skill name', 'skill', () => {
      const btn = makeBtn(skills[0], () => {
        skillIdx = (skillIdx + 1) % skills.length;
        window.skillName = skills[skillIdx];
        btn.textContent = window.skillName;
        renderValues();
      });
      return btn;
    }));

    const statusBox = document.createElement('div');
    Object.assign(statusBox.style, {
      background: '#0b1015', borderRadius: '7px',
      padding: '7px 10px', display: 'flex', gap: '16px',
    });
    [['curskill', 'Skill atual'], ['curlvl', 'Nível atual']].forEach(([key, lbl]) => {
      const col = document.createElement('div');
      const l = document.createElement('div');
      l.textContent = lbl;
      Object.assign(l.style, { color: '#aaa', fontSize: '9px', marginBottom: '2px' });
      const v = document.createElement('div');
      v.dataset.acm = key;
      v.textContent = '-';
      Object.assign(v.style, { color: '#fff', fontSize: '11px' });
      col.appendChild(l); col.appendChild(v);
      statusBox.appendChild(col);
    });
    body.appendChild(statusBox);

    const skipRow = document.createElement('div');
    Object.assign(skipRow.style, {
      background: '#1b242d', borderRadius: '7px',
      padding: '7px 10px', display: 'flex',
      alignItems: 'center', justifyContent: 'space-between',
    });
    const skipLbl = document.createElement('span');
    skipLbl.textContent = 'Ignorar Água';
    Object.assign(skipLbl.style, { color: '#ddd', fontSize: '11px' });

    const skipBtn = document.createElement('button');
    function updateSkipBtn() {
      const on = !!dsk.farm?.skipWater;
      skipBtn.textContent = on ? '✅ ON' : '❌ OFF';
      skipBtn.style.borderColor = on ? '#5f5' : '#f55';
      skipBtn.style.color       = on ? '#5f5' : '#f55';
    }
    Object.assign(skipBtn.style, {
      padding: '3px 12px', borderRadius: '5px', border: '1px solid #f55',
      background: '#0f151b', color: '#f55', cursor: 'pointer', fontSize: '11px',
    });
    skipBtn.onclick = () => {
      dsk.farm.skipWater = !dsk.farm.skipWater;
      updateSkipBtn();
      dsk.localMsg(`Farm skipWater: ${dsk.farm.skipWater ? 'ON' : 'OFF'}`, dsk.farm.skipWater ? '#5f5' : '#f55');
    };
    updateSkipBtn();
    skipRow.appendChild(skipLbl); skipRow.appendChild(skipBtn);
    body.appendChild(skipRow);

	const skillRow = document.createElement('div');
	Object.assign(skillRow.style, {
	  background: '#1b242d', borderRadius: '7px',
	  padding: '7px 10px', display: 'flex',
	  alignItems: 'center', justifyContent: 'space-between',
	});

	const skillLbl = document.createElement('span');
	skillLbl.textContent = 'Skill HUD';
	Object.assign(skillLbl.style, { color: '#ddd', fontSize: '11px' });

	const skillBtn = document.createElement('button');

	function updateSkillBtn() {
	  const on = !!dsk.skillHud?.enabled;
	  skillBtn.textContent = on ? '👁️ Esconder' : '👁️ Mostrar';
	  skillBtn.style.borderColor = on ? '#5f5' : '#f55';
	  skillBtn.style.color       = on ? '#5f5' : '#f55';
	}

	Object.assign(skillBtn.style, {
	  padding: '3px 12px', borderRadius: '5px', border: '1px solid #f55',
	  background: '#0f151b', color: '#f55', cursor: 'pointer', fontSize: '11px',
	});

	skillBtn.onclick = () => {

	  dsk.skillHud.enabled = !dsk.skillHud.enabled;
	  dsk.skillHud.label.visible = dsk.skillHud.enabled;

	  updateSkillBtn();

	  dsk.localMsg(
		`Skill HUD: ${dsk.skillHud.enabled ? 'Ativado' : 'Desativado'}`,
		dsk.skillHud.enabled ? '#5f5' : '#f55'
	  );
	};

	updateSkillBtn();
	skillRow.appendChild(skillLbl);
	skillRow.appendChild(skillBtn);
	body.appendChild(skillRow);

    acmPanel.appendChild(header);
    acmPanel.appendChild(body);
    document.body.appendChild(acmPanel);
    renderValues();
  }

  function removePanel() {
    if (acmPanel) { acmPanel.remove(); acmPanel = null; }
  }

  dsk.setCmd('/skillconfig', () => {
    if (acmPanel) {
      removePanel();
      dsk.localMsg('Skill Config: Fechado', '#f55');
    } else {
      createPanel();
      dsk.localMsg('Skill Config: Aberto', '#5f5');
    }
  });
})();

function xGetWallByPos(x, y) {
  for (let i in objects.items) {
    const obj = objects.items[i];
    if (obj && obj.can_pickup == 0 && obj.x == x && obj.y == y) {
      return obj;
    }
  }
  return null;
}

function xGetWallHp(x, y) {
  const wall = xGetWallByPos(x, y);
  if (wall && wall.hpbar) {
    return (wall.hpbar.val / wall.hpbar.max) * 100;
  }
  return -1;
}

function xGetSlotByID(id) {
  for (let i in inv) {
    if (inv[i]?.sprite == id) return parseInt(i);
  }
}

function xGetItemNameBySlot(id) {
  for (let i in item_data) {
    if (item_data[i].slot == id) return item_data[i].n;
  }
}

async function xDoDropSlot(amount, slot) {
  send({ type: "d", slot: slot - 1, amt: amount });
  await xDelay(269);
}

async function xDoDropByID(amount, id) {
  send({ type: "d", slot: xGetSlotByID(id), amt: amount });
  await xDelay(267);
}

async function xLookUp() {
  await xDelay(263);
  await xDoKeyDown(4);
  await xDelay(193);
  await xDoKeyPress(2, 224);
  await xDelay(181);
  await xDoKeyUp(4);
  await xDelay(262);
}

async function xLookDown() {
  await xDelay(266);
  await xDoKeyDown(4);
  await xDelay(198);
  await xDoKeyPress(3, 231);
  await xDelay(199);
  await xDoKeyUp(4);
  await xDelay(268);
}

function xSlot1Pronto() {
  const s = inv[0];
  return !!s && s.sprite !== undefined && s.sprite !== 719 && s.equip === 1;
}
const travaAviso = {};
function xTravaAtaque(nome) {
  const tecla = typeof keySpace !== 'undefined' ? keySpace : jv.key_array?.[6];
  if (!tecla || !tecla.isDown || xSlot1Pronto()) return false;
  if (inv[0]?.sprite === 719) return false;
  tecla.isDown = false;
  tecla.isUp = true;
  tecla.isUP = true;
  if (Date.now() - (travaAviso[nome] || 0) > 10000) {
    travaAviso[nome] = Date.now();
    dsk.localMsg(`${nome}: parei de bater, o slot 1 está sem arma equipada`, '#fa5');
  }
  return true;
}

async function Armas() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[0] !== true && xTravaAtaque('Armas Bot')) return;

  if (inv[0]?.sprite === 687) {
    dsk.armas.enabled = false;
    xGoing[0] = false;
    xDoKeyUp(6);
    dsk.localMsg('Armas Bot: Desativado', '#f55');
    return;
  }

  if (skillLevel >= currentLevel && currentLevel > 0 && skillName !== 'repairing' && skillName !== 'questing' && !emTroca) {
    if (inv[slotAtual - 1]?.sprite === undefined) {
      await xDoKeyUp(6);
      xGoing[0] = false;
      dsk.armas.desligar(`acabaram as armas da lista, o slot ${slotAtual} está vazio`);
      return;
    }
    emTroca = true;
    await xDoKeyUp(6);
    await xDelay(600);
    await xDoSwapSlot(1, slotAtual);
    await xDelay(500);
    await xDoUseSlot(0);
    await xDelay(500);
    skillLevel = 0;
    await xDelay(500);
    await xDoKeyUp(6);
    await xDelay(2000);
    emTroca = false;
    slotAtual++;
    await xDelay(1000);
    return;
  }

  if (xIfChatHas("Disconnected (Packet Spamming)")) {
    await xDelay(500);
    keySpace.isDown = false;
        xGoing[0] = false;
    await xDoClearChat("Disconnected (Packet Spamming)");
    await xDelay(500);
    await xDoKeyUp(6);
    await xDelay(500);
    return;
  }

  if (xIfChatHas("Welcome back ")) {
    await xDelay(800);
    await xDoClearChat("Welcome back ");
    await xDelay(800);
    await xDoKeyUp(6);
    await xDelay(500);
  }

  if (xGoing[0] === true) return;
  xGoing[0] = true;

  if (inv[0].sprite === 719) {

    if (inv[0].equip === 2) {

      if (dsk.armas.repairingTarget === 'dummy') {
                await xDoKeyUp(6);
            await xDelay(630);
        await xDoMove(myself.x - 1, myself.y);
        await xDelay(820);
        await xDoDropSlot(1, 1);
        await xDelay(610);
        await xDoMove(myself.x + 2, myself.y);
        await xDelay(1205);
        await xDoPickUp();
        await xDelay(550);
        await xDoUseSlot(0);
        await xDelay(510);
        await xDoMove(myself.x - 1, myself.y);
        await xDelay(805);
        await xDoChangeDir(0);
        await xDelay(604);
                await xDoKeyUp(6);

      } else {
                await xDoKeyUp(6);
            await xDelay(630);
        await xDoMove(myself.x - 2, myself.y);
        await xDelay(1205);
        await xDoDropSlot(1, 1);
        await xDelay(620);
        await xDoMove(myself.x + 2, myself.y);
        await xDelay(1210);
        await xDoPickUp();
        await xDelay(503);
        await xDoUseSlot(0);
        await xDelay(502);
        await xDoChangeDir(3);
        await xDelay(506);
                await xDoKeyUp(6);
      }

      dsk.armas.repairingTarget = null;
      xGoing[0] = false;
      return;
    }
        await xDelay(567);
        await xDoKeyPress(6, 189);

    if (xIfChatHas("is in perfect condition")) {
      xDoClearChat("is in perfect condition");
      dsk.armas.repairing = false;
          dsk.armas.repairingTarget = 'dummy';

          await xDelay(630);
      await xDoMove(myself.x - 1, myself.y);
      await xDelay(608);
      await xDoChangeDir(0);
      await xDelay(612);

      await xDoKeyPress(6, 185); await xDelay(560);
      while (xGetWallHp(myself.x, myself.y - 1) < 90 && xGetWallHp(myself.x, myself.y - 1) !== -1) {
        await xDoKeyPress(6, 184);
        await xDelay(561);
      }

          await xDelay(630);
      await xDoMove(myself.x + 1, myself.y);
      await xDelay(560);
      await xDoDropSlot(1, 1);
      await xDelay(652);

          await xDelay(630);
      await xDoMove(myself.x - 1, myself.y);
      await xDelay(560);
      await xDoPickUp();
      await xDelay(530);
      await xDoUseSlot(0);
      await xDelay(540);
      await xDoChangeDir(0);
          await xDelay(510);

    } else if (dsk.armas.repairing) {

      xGoing[0] = false;
      return;
    }

  } else {

    if (inv[0].equip === 0) {
      await xDoUseSlot(0);
      await xDelay(610);
    }

    if (xGetWallHp(myself.x, myself.y - 1) <= 20 && xGetWallHp(myself.x, myself.y - 1) !== -1) {
      dsk.armas.repairing = true;
          await xDelay(545);
          await xDoKeyUp(6);
          await xDelay(567);
      await xDoDropSlot(1, 1);
          await xDelay(630);

      await xDoMove(myself.x + 1, myself.y);
      await xDelay(632);
      await xDoPickUp();
      await xDelay(610);

      await xDoChangeDir(3);
      await xDelay(610);
      await xDoUseSlot(0);
      await xDelay(630);

      xGoing[0] = false;
      return;
    }

    if (inv[0].equip === 2) {
      dsk.armas.repairing = true;
      dsk.armas.repairingTarget = 'arma';

          await xDoKeyUp(6);
          await xDelay(649);
      await xDoDropSlot(1, 1);
      await xDelay(630);

          await xDelay(630);
      await xDoMove(myself.x + 1, myself.y);
      await xDelay(633);
      await xDoPickUp();
      await xDelay(540);

      await xDelay(620);
      await xDoChangeDir(3);
      await xDelay(610);
      await xDoUseSlot(0);
      await xDelay(610);

      xGoing[0] = false;
      return;
    }

    if (!keySpace.isDown && xSlot1Pronto()) {
      await xDoKeyDown(6);
      await xDelay(832);
    }
  }

  xGoing[0] = false;
}

dsk.armas = { enabled: false, repairing: false };

criarBot({ chave: 'armas', nome: 'Armas Bot', cmd: '/armas', reparo: false, intervalo: 800,
  aoLigar: (bot) => { bot.repairing = false; },
  aoDesligar: (bot) => { xGoing[0] = false; xDoKeyUp(6); bot.repairing = false; },
  passo: () => Armas() });

window.destructPosX = 0;
window.destructPosY = 0;
dsk.destruction = { enabled: false };

async function Destruction() {
        if (dskPaused) return;
    if (!myself || game_state !== 2) return;

        if (currentLevel > 0 && skillLevel >= currentLevel && ['destruction'].includes(skillName)) {
        await xDoKeyUp(6);
    await xDelay(1621);
        xGoing[110] = false;
        dsk.destruction.enabled = false;
        dsk.localMsg('Destruction: Desativado', '#f55');
    return;
        }

  if (xGoing[110] != true) {
    xGoing[110] = true;

    if (inv[0].sprite == undefined) {
      if (xGetSlotByID(719) == undefined) {
                  await xDelay(535);
                  await xDoPickUp();
                  await xDelay(537);
          }
      await xDoUseSlotByID(xGetSlotByID(719));
      await xDelay(559);
    }

    if (inv[0].equip == 0) {
      if (keySpace.isDown) keySpace.isDown = false;
          await xDelay(624);
      await xDoUseSlot(0);
      await xDelay(615);
    }

    if (myself.x == destructPosX - 1 && myself.y == destructPosY && inv[0].sprite == 719) {
      try {
                  await xDelay(523);
                  await xDoKeyPress(6, 218);
                  await xDelay(523);
        if (xIfChatHas("is in perfect condition")) {
          xDoClearChat("is in perfect condition");
          await xDelay(613);
          await xDoMove(myself.x + 1, myself.y);
          await xDelay(554);
        }
      } catch(e) {}
    } else if (myself.x == destructPosX - 1 && myself.y == destructPosY && inv[0].sprite != 719) {
      await xDelay(457);
      await xDoMove(myself.x + 1, myself.y);
      await xDelay(453);
    } else if (inv[0].sprite == 719) {

      if (xGetWallHp(myself.x + 1, myself.y) >= 90) {
                await xDelay(623);
                await xDoKeyPress(6, 186);
                await xDelay(623);
        await xDoChangeDir(0);
        await xDelay(645);
      }

      if (xGetWallHp(myself.x, myself.y - 1) >= 90) {
                await xDelay(623);
                await xDoKeyPress(6, 187);
                await xDelay(623);
        await xDoChangeDir(2);
        await xDelay(630);
      }

      if (xGetWallHp(myself.x, myself.y + 1) >= 90) {
                await xDelay(623);
                await xDoKeyPress(6, 188);
                await xDelay(623);
        await xDoMove(myself.x - 1, myself.y);
        await xDelay(415);
        await xDoDropSlot(1, 1);
        await xDelay(420);
        if (keySpace.isDown) keySpace.isDown = false;
        await xDelay(630);
        await xDoMove(myself.x + 1, myself.y);
        await xDelay(528);
      }

      if (inv[0].equip == 2) {
                if (keySpace.isDown) keySpace.isDown = false;
                await xDelay(423);
        await xDoMove(myself.x - 2, myself.y);
        await xDelay(635);
        await xDoDropSlot(1, 1);
        await xDelay(641);
        await xDoMove(myself.x + 1, myself.y);
        await xDelay(452);
        if (xGetSlotByID(719) == undefined) await xDoPickUp();
        await xDelay(430);
        await xDoUseSlot(0);
        await xDelay(654);
        await xDoMove(myself.x + 1, myself.y);
        await xDelay(453);
      }
    } else {

      if (inv[0].equip == 2) {
                  await xDelay(523);
                if (keySpace.isDown) keySpace.isDown = false;
                await xDelay(634);
        await xDoDropSlot(1, 1);
        await xDelay(756);
        await xDoMove(myself.x - 1, myself.y);
        await xDelay(740);
        await xDoChangeDir(1);
        await xDelay(723);
      }

      const wallEast = xGetWallByPos(myself.x + 1, myself.y);
      if (wallEast?.hpbar?.val <= 25) {
        await xDelay(523);
                if (keySpace.isDown) keySpace.isDown = false;
        await xDelay(626);
        await xDoDropSlot(1, 1);
        await xDelay(636);
        await xDoMove(myself.x - 1, myself.y);
        await xDelay(748);
                await xDoChangeDir(1);
                await xDelay(746);
      }
    }

    if (!keySpace.isDown && inv[0].sprite != undefined && inv[0].equip == 1) {
      await xDoKeyDown(6);
      await xDelay(840);
    }

    xGoing[110] = false;
  }
}

criarBot({ chave: 'destruction', nome: 'Destruction', cmd: '/destru', skills: ['destruction'], reparo: false, intervalo: 800,
  aoLigar: () => { if (!myself) return false; destructPosX = myself.x; destructPosY = myself.y; },
  detalhe: () => `@ (${destructPosX}, ${destructPosY})`,
  aoDesligar: (bot) => { xGoing[110] = false; xDoKeyUp(6); },
  passo: () => Destruction() });

dsk.echo = {
  enabled: false,
  targetName: 'Mandoka'
};

dsk.setCmd('/echo', (context) => {
  if (context) {
    dsk.echo.targetName = context.trim();
    dsk.echo.enabled = true;
    dsk.localMsg(`Echo: seguindo ${dsk.echo.targetName}`, '#5f5');
    return;
  }

  dsk.echo.enabled = !dsk.echo.enabled;
  dsk.localMsg(
    `Echo: ${dsk.echo.enabled ? `Ativado (${dsk.echo.targetName})` : 'Desativado'}`,
    dsk.echo.enabled ? '#5f5' : '#f55'
  );
});

dsk.on('postPacket:pkg', packet => {
  if (!dsk.echo.enabled) return;
  if (!packet?.data) return;

  try {
    const arr = JSON.parse(packet.data);
    arr.forEach(raw => {
      const item = JSON.parse(raw);
      if (item.type !== 'message') return;
      if (!item.name) return;

      if (item.name.toLowerCase() !== dsk.echo.targetName.toLowerCase()) return;

      const text = dsk.stripHTMLTags(item.text).trim();
          if (!text) return;

          const cleaned = text.replace(/^.*?:\s*/, '');
          if (!cleaned) return;

          setTimeout(() => {
            _originalSend({ type: 'chat', data: `/b ${cleaned}` });
          }, 300);
    });
  } catch (e) {}
});

const ITENS = {
  repairKit: 719,
  madeira: [249, 648],
  comidaCrua: [227, 593, 776, 486],
  minerio: [539, 538],
  panela: 941,
  fundicao1: 694,
  fundicao2: 711,
};
const WOOD_IDS = ITENS.madeira;
const FOOD_IDS = ITENS.comidaCrua;
const ORE_IDS = ITENS.minerio;

dsk.bots = dsk.bots || Object.create(null);

function criarBot(cfg) {
  dsk.bots = dsk.bots || Object.create(null);
  const bot = Object.assign(dsk[cfg.chave] || {}, {
    enabled: false,
    nome: cfg.nome,
    cmd: cfg.cmd,
    skills: cfg.skills || [],
    reparo: cfg.reparo !== false,
    ocupado: false,
    estado: {},
    execucao: 0,
  });
  dsk[cfg.chave] = bot;
  dsk.bots[cfg.chave] = bot;
  bot.pronto = () => !dskPaused && typeof myself !== 'undefined' && !!myself && game_state === 2;
  bot.nivelAtingido = () => currentLevel > 0 && skillLevel >= currentLevel && bot.skills.includes(skillName);
  bot.avisar = (texto, cor = '#fa5', cadaMs = 30000) => {
    const agora = Date.now();
    if (bot.estado.ultimoAviso === texto && agora - (bot.estado.ultimoAvisoEm || 0) < cadaMs) return;
    bot.estado.ultimoAviso = texto;
    bot.estado.ultimoAvisoEm = agora;
    dsk.localMsg(`${bot.nome}: ${texto}`, cor);
  };
  bot.ciclo = async () => {
    if (!bot.pronto() || bot.ocupado) return;
    if (bot.nivelAtingido()) { bot.desligar('nível alvo atingido'); return; }
    bot.ocupado = true;
    try {
      await cfg.passo(bot, bot.estado);
    } catch (e) {
      console.log(`SKYMER: ${bot.nome}`, e);
    } finally {
      bot.ocupado = false;
    }
  };
  bot.ligar = (ctx) => {
    if (bot.enabled) return;
    bot.estado = {};
    if (cfg.aoLigar && cfg.aoLigar(bot, bot.estado, ctx) === false) return;
    bot.enabled = true;
    dsk.localMsg(`${bot.nome}: Ativado${cfg.detalhe ? ' ' + cfg.detalhe(bot) : ''}`, '#5f5');
    const id = ++bot.execucao;
    (async () => {
      while (bot.enabled && bot.execucao === id) {
        await bot.ciclo();
        await xDelay(cfg.intervalo ?? 200);
      }
    })();
  };
  bot.desligar = (motivo) => {
    const estava = bot.enabled;
    bot.enabled = false;
    bot.execucao++;
    if (cfg.aoDesligar) cfg.aoDesligar(bot, bot.estado);
    if (estava) dsk.localMsg(`${bot.nome}: Desativado${motivo ? ` (${motivo})` : ''}`, '#f55');
  };
  dsk.setCmd(cfg.cmd, (ctx) => (bot.enabled ? bot.desligar() : bot.ligar(ctx)));
  return bot;
}

function xGetAvailableID(ids) {
  return [].concat(ids).find(id => xGetSlotByID(id) != undefined);
}
async function xDropAvailable(amount, ids) {
  const id = xGetAvailableID(ids);
  if (id != undefined) await xDoDropByID(amount, id);
}
function xGetGroundItemByPos(x, y, ids) {
  for (let i in objects.items) {
    const obj = objects.items[i];
    if (obj && obj.x == x && obj.y == y && ids.includes(obj.sprite)) return obj;
  }
  return null;
}
function xTemItem(ids) {
  return xGetAvailableID(ids) !== undefined;
}
function xHasWood() { return xTemItem(ITENS.madeira); }
function xHasFood() { return xTemItem(ITENS.comidaCrua); }
function xHasOre() { return xTemItem(ITENS.minerio); }
function xHasFirePit(direction) {
  const dy = direction === 'up' ? -1 : 1;
  return objects.items.find(el =>
    el && el.name && el.name.includes('Fire Pit') &&
    el.x === myself.x && el.y === myself.y + dy
  );
}

async function xPegarDoChaoEm(x, y, ids, tentativas = 10) {
  if (myself.x !== x || myself.y !== y) await xMoveTo(x, y, { timeout: 6000 });
  if (myself.x !== x || myself.y !== y) return false;
  for (let i = 0; i < tentativas && !xTemItem(ids); i++) {
    await xDoPickUp();
    await xDelay(500);
  }
  return xTemItem(ids);
}

const fogoConfig = {
  cooking: { colunas: parseInt(localStorage.getItem('dsk_cook_colunas'), 10) || 10 },
  smelting: { colunas: parseInt(localStorage.getItem('dsk_smelt_colunas'), 10) || 10 },
};
function xFogueiraEm(x, y) {
  return objects.items.find(el => el && el.name && el.name.includes('Fire Pit') && el.x === x && el.y === y);
}
function xLadoFogueiras(bx, by) {
  let melhor = 0, maior = 0;
  for (const d of [-1, 1]) {
    let n = 0;
    for (let c = 1; c <= 60; c++) {
      const tem = (xFogueiraEm(bx + d * c, by - 1) ? 1 : 0) + (xFogueiraEm(bx + d * c, by + 1) ? 1 : 0);
      if (!tem) break;
      n += tem;
    }
    if (n > maior) { maior = n; melhor = d; }
  }
  return { lado: melhor, total: maior };
}
function xQtdItens(ids) {
  let n = 0;
  for (const k in item_data) {
    const it = item_data[k];
    if (it && ids.includes(it.spr)) n += Number(it.qty) || 1;
  }
  return n;
}
async function xPegarPacote(x, y, ids, tentativas = 6) {
  if (myself.x !== x || myself.y !== y) await xMoveTo(x, y, { timeout: 8000 });
  if (myself.x !== x || myself.y !== y) return false;
  const antes = xQtdItens(ids);
  for (let i = 0; i < tentativas && xQtdItens(ids) <= antes; i++) {
    await xDoPickUp();
    await xDelay(500);
  }
  return xTemItem(ids);
}

async function xCicloFogueiras(bot, { base, insumo, nomeInsumo, receita, colunas }) {
  const st = bot.estado;
  const { x: bx, y: by } = base();
  if (!st.lado) {
    const det = xLadoFogueiras(bx, by);
    if (!det.lado) {
      bot.avisar('não achei fogueiras ao lado de onde liguei');
      await xDelay(3000);
      return;
    }
    st.lado = det.lado;
  }
  if (!st.col) {
    await xPegarPacote(bx, by, ITENS.madeira);
    await xPegarPacote(bx, by - 1, insumo);
    if (!xTemItem(ITENS.madeira) || !xTemItem(insumo)) {
      bot.avisar(`sem madeira ou ${nomeInsumo}, aguardando...`);
      if (myself.x !== bx || myself.y !== by) await xMoveTo(bx, by, { timeout: 8000 });
      await xDelay(2000);
      return;
    }
    st.col = st.retomar || 1;
    st.retomar = 0;
  }
  if (!xTemItem(ITENS.madeira) || !xTemItem(insumo)) {
    st.retomar = st.col;
    st.col = 0;
    return;
  }
  const x = bx + st.lado * st.col;
  if (st.col > colunas() || (!xFogueiraEm(x, by - 1) && !xFogueiraEm(x, by + 1))) {
    st.col = 0;
    st.retomar = 0;
    return;
  }
  if (myself.x !== x || myself.y !== by) {
    if (!(await xMoveTo(x, by, { timeout: 6000 }))) {
      bot.avisar(`não consegui chegar na fogueira ${st.col}`);
      st.col = 0;
      st.retomar = 0;
      return;
    }
    await xDelay(300);
  }
  for (const [olhar, dy] of [[xLookUp, -1], [xLookDown, 1]]) {
    if (!xFogueiraEm(x, by + dy)) continue;
    if (!xTemItem(ITENS.madeira) || !xTemItem(insumo)) break;
    await olhar();
    await xDelay(150);
    await xDoKeyPress(6, 100);
    for (const [acao, espera] of receita) {
      await xDelay(espera);
      await acao();
    }
    await xDelay(200);
  }
  st.col++;
}

dsk.setCmd('/itens', () => {
  dsk.localMsg('Itens no inventário: ' + Object.values(item_data).filter(i => i && i.n).map(i => `${i.n}=${i.spr}`).join(', '), '#8fa3b3');
});

window.cookPositionX = 0;
window.cookPositionY = 0;
criarBot({
  chave: 'cooking',
  nome: 'Cook Bot',
  cmd: '/cook',
  skills: ['cooking'],
  aoLigar: () => {
    if (!myself) return false;
    cookPositionX = myself.x;
    cookPositionY = myself.y;
  },
  detalhe: () => `@ (${cookPositionX}, ${cookPositionY}), até ${fogoConfig.cooking.colunas} fogueira(s) por fileira`,
  passo: (bot) => xCicloFogueiras(bot, {
    base: () => ({ x: cookPositionX, y: cookPositionY }),
    colunas: () => fogoConfig.cooking.colunas,
    insumo: ITENS.comidaCrua,
    nomeInsumo: 'comida',
    receita: [
      [() => xDropAvailable(1, ITENS.madeira), 150],
      [() => xDoDropByID(1, ITENS.panela), 150],
      [() => xDropAvailable(1, ITENS.comidaCrua), 150],
    ],
  }),
});
async function xCook() { await dsk.cooking.ciclo(); }

window.smeltPositionX = 0;
window.smeltPositionY = 0;
criarBot({
  chave: 'smelting',
  nome: 'Smelt Bot',
  cmd: '/smelt',
  skills: ['smelting'],
  intervalo: 300,
  aoLigar: () => {
    if (!myself) return false;
    smeltPositionX = myself.x;
    smeltPositionY = myself.y;
  },
  detalhe: () => `@ (${smeltPositionX}, ${smeltPositionY}), até ${fogoConfig.smelting.colunas} fogueira(s) por fileira`,
  passo: (bot) => xCicloFogueiras(bot, {
    base: () => ({ x: smeltPositionX, y: smeltPositionY }),
    colunas: () => fogoConfig.smelting.colunas,
    insumo: ITENS.minerio,
    nomeInsumo: 'minério',
    receita: [
      [() => xDoDropByID(1, ITENS.fundicao1), 380],
      [() => xDropAvailable(1, ITENS.minerio), 380],
      [() => xDoPickUp(), 300],
      [() => xDropAvailable(1, ITENS.madeira), 200],
      [() => xDoDropByID(1, ITENS.fundicao2), 200],
    ],
  }),
});
async function xSmelt() { await dsk.smelting.ciclo(); }

dsk.topHud = {
  enabled:    false,
  dragging:   false,
  ox:         0,
  oy:         0,
  _statObj:   null,
  _reincObj:  null,
  _topSkill:  '---',
  _listening: false,
  _interval:  null,
};

dsk.topHud.label = jv.text('🏆 Top Skill: ---', {
  font:            '13px Segoe UI',
  fill:            0x01ffe6,
  stroke:          0x000000,
  strokeThickness: 3,
  lineJoin:        'round',
  align:           'left',
});
dsk.topHud.label.x = 8;
dsk.topHud.label.y = 65;
dsk.topHud.label.visible = false;
dsk.topHud.label.interactive = true;
dsk.topHud.label.buttonMode  = true;
ui_container.addChild(dsk.topHud.label);

dsk.topHud.label.on('pointerdown', e => {
  dsk.topHud.dragging = true;
  const pos = e.data.getLocalPosition(ui_container);
  dsk.topHud.ox = pos.x - dsk.topHud.label.x;
  dsk.topHud.oy = pos.y - dsk.topHud.label.y;
});
dsk.topHud.label.on('pointermove', e => {
  if (!dsk.topHud.dragging) return;
  const pos = e.data.getLocalPosition(ui_container);
  dsk.topHud.label.x = pos.x - dsk.topHud.ox;
  dsk.topHud.label.y = pos.y - dsk.topHud.oy;
});
dsk.topHud.label.on('pointerup',        () => { dsk.topHud.dragging = false; });
dsk.topHud.label.on('pointerupoutside', () => { dsk.topHud.dragging = false; });

dsk.topHud._onMessage = function(e) {
  try {
    const data = JSON.parse(e.data);
    if (data.type !== 'pkg') return;
    const parsed = JSON.parse(JSON.parse(data.data)[0]);

    if (parsed.type === 'stat')  dsk.topHud._statObj  = parsed.obj;
    if (parsed.type === 'reinc') dsk.topHud._reincObj = parsed.obj;

    if (dsk.topHud._statObj && dsk.topHud._reincObj) {
      dsk.topHud._topSkill = dsk.topHud._reincObj.skill || '---';
      dsk.topHud._statObj  = null;
      dsk.topHud._reincObj = null;
    }
  } catch (_) {}
};

dsk.topHud.fetch = () => {
  if (!dsk.topHud._listening) {
    connection.addEventListener('message', dsk.topHud._onMessage);
    dsk.topHud._listening = true;
  }
  send({ type: 'c', r: 'st' });
  setTimeout(() => send({ type: 'c', r: 'rn' }), 1000);
};

dsk.on('postLoop', () => {
  if (!dsk.topHud.enabled) return;
  dsk.topHud.label.text = `🏆 Top Skill: ${dsk.topHud._topSkill}`;
});

dsk.setCmd('/top', () => {
  dsk.topHud.enabled = !dsk.topHud.enabled;
  dsk.topHud.label.visible = dsk.topHud.enabled;

  if (dsk.topHud.enabled) {

    dsk.topHud.fetch();

    dsk.topHud._interval = setInterval(() => {
      if (dsk.topHud.enabled) dsk.topHud.fetch();
    }, 90000);
    dsk.localMsg('Top Skill HUD: Ativado (refresh 90s)', '#5f5');
  } else {
    clearInterval(dsk.topHud._interval);
    dsk.topHud._interval = null;
    dsk.localMsg('Top Skill HUD: Desativado', '#f55');
  }
});

dsk.menu = jv.Dialog.create(200, 320);
dsk.menu.visible = false;

dsk.menu.header = jv.text('Skymer Mod', {
  font: '14px Segoe UI',
  fill: 0x01ffe6,
  stroke: 0x555555,
  strokeThickness: 2,
});
dsk.menu.addChild(dsk.menu.header);
jv.center(dsk.menu.header);
jv.top(dsk.menu.header, 4);

dsk.menu.close = jv.Button.create(0, 0, 24, 'X', dsk.menu, 24);
jv.top(dsk.menu.close, 4);
jv.right(dsk.menu.close, 4);
dsk.menu.close.on_click = () => (dsk.menu.visible = 0);

dsk.menu.move = jv.Button.create(0, 0, 24, '@', dsk.menu, 24);
jv.top(dsk.menu.move, 4);
jv.right(dsk.menu.move, 28);

dsk.menu._px = 0;
dsk.menu._py = 0;
window.addEventListener('mousemove', e => { dsk.menu._px = e.clientX; dsk.menu._py = e.clientY; });
window.addEventListener('touchmove', e => { if (e.touches.length > 0) { dsk.menu._px = e.touches[0].clientX; dsk.menu._py = e.touches[0].clientY; } }, { passive: true });
window.addEventListener('touchmove', e => { dsk.menu._px = e.touches[0].clientX; dsk.menu._py = e.touches[0].clientY; });

dsk.menu.updatePosition = () => {
  if (dsk.menu.move.is_pressed) {
    const canvas = document.querySelector('canvas');
    const rect = canvas ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: jv.game_width, height: jv.game_height };
    dsk.menu.x = (dsk.menu._px - rect.left) * (jv.game_width / rect.width) - dsk.menu.w / 2;
    dsk.menu.y = (dsk.menu._py - rect.top) * (jv.game_height / rect.height) - 12;
  }
  if (dsk.menu.x < 0) dsk.menu.x = 0;
  if (dsk.menu.y < 0) dsk.menu.y = 0;
  if (dsk.menu.x + dsk.menu.w > jv.game_width)  dsk.menu.x = jv.game_width - dsk.menu.w;
  if (dsk.menu.y + dsk.menu.h > jv.game_height) dsk.menu.y = jv.game_height - dsk.menu.h;
};
dsk.on('postLoop', dsk.menu.updatePosition);

dsk.menu.items = [

  { type: 'section', label: '⚔️  Skills' },
  { label: 'Skills',             state: () => !!dsk.skillHud?.enabled,       toggle: () => dsk.commands['/skills']() },
  { label: 'Skills Config',      state: () => !!dsk.armasManager?.enabled,   toggle: () => dsk.commands['/skillconfig']() },
  { label: 'Armas Bot',          state: () => !!dsk.armas?.enabled,          toggle: () => dsk.commands['/armas']() },
  { label: 'Craft Config',       state: () => !!dsk.craftManager?.visible,   toggle: () => dsk.commands['/craftconfig']() },
  { label: 'Destruction',        state: () => !!dsk.destruction?.enabled,    toggle: () => dsk.commands['/destru']() },
  { label: 'Top Skill Calc',     state: () => !!dsk.tscDialog?.visible,               toggle: () => dsk.commands['/topskill']() },

  { type: 'section', label: '🗡️  Hunt' },
  { label: 'Hunt Hub',           state: () => !!document.getElementById('skymer-hunt-hub'), toggle: () => dsk.commands['/hunt']() },
  { label: 'Rotation Config',    state: () => !!(typeof rm !== 'undefined' && rm?.visible),                 toggle: () => dsk.commands['/rotationconfig']() },
  { label: 'AutoKill',           state: () => !!dsk.autokill?.enabled,       toggle: () => dsk.commands['/autokill']() },
  { label: 'Auto Explo',         state: () => !!dsk.explo?.enabled,          toggle: () => dsk.commands['/explo']() },
  { label: 'HealBot',            state: () => !!dsk.healbot?.enabled,        toggle: () => dsk.commands['/healbot']() },
  { label: 'Auto Heal',          state: () => !!dsk.heal?.enabled,           toggle: () => dsk.commands['/heal']() },
  { label: 'Auto Food',          state: () => !!dsk.food?.enabled,           toggle: () => dsk.commands['/food']() },
  { label: 'Auto Caraway',       state: () => !!dsk.effct?.enabled,          toggle: () => dsk.commands['/effct']() },
  { label: 'Sword',              state: () => !!dsk.sword?.enabled,          toggle: () => dsk.commands['/sword']() },
  { label: 'Hammer',             state: () => !!dsk.hammer?.enabled,         toggle: () => dsk.commands['/hammer']() },

  { type: 'section', label: '⛏️  Recursos' },
  { label: '⛏️ Mine Hub',        state: () => !!(window.minm?.visible),        toggle: () => dsk.commands['/minehub']() },
  { label: 'Recursos Bot',       state: () => !!dsk.recursos?.enabled,       toggle: () => dsk.commands['/recursosconfig']() },
  { label: 'Wood Farm',          state: () => !!dsk.wood?.enabled,           toggle: () => dsk.commands['/wood']() },
  { label: 'Fishing',            state: () => !!dsk.fish?.enabled,           toggle: () => dsk.commands['/fish']() },
  { label: 'Knitting',           state: () => !!dsk.knit?.enabled,           toggle: () => dsk.commands['/knit']() },
  { label: 'Sheep Bot',          state: () => !!dsk.sheep?.enabled,          toggle: () => dsk.commands['/sheep']() },
  { label: 'Clay Bot',           state: () => !!dsk.clay?.enabled,           toggle: () => dsk.commands['/clay']() },
  { label: 'Farming',            state: () => !!dsk.farm?.enabled,           toggle: () => dsk.commands['/farm']() },
  { label: 'Aloe Bot',           state: () => !!dsk.aloe?.enabled,           toggle: () => dsk.commands['/aloe']() },
  { label: 'Cooking',            state: () => !!dsk.cooking?.enabled,        toggle: () => dsk.commands['/cook']() },
  { label: 'Smelting',           state: () => !!dsk.smelting?.enabled,       toggle: () => dsk.commands['/smelt']() },
  { label: 'Repair Bot',         state: () => !!dsk.repair?.enabled,         toggle: () => dsk.commands['/repair']() },
  { label: 'Base Repair',        state: () => !!dsk.baseRepair?.enabled,     toggle: () => dsk.commands['/baserepair']() },
  { label: 'Sort Fooders',       state: () => !!dsk.sort?.enabled,           toggle: () => dsk.commands['/sort']() },
  { label: 'Cavar',              state: () => !!dsk.cavar?.enabled,          toggle: () => dsk.commands['/cavar']() },

  { type: 'section', label: '🛠️  Utilidades' },
  { label: 'Speed',              state: () => !!dsk.speed?.enabled,          toggle: () => dsk.commands['/speed']() },
  { label: 'Bússola',            state: () => !!dsk.ginfo?.label?.visible,   toggle: () => dsk.commands['/compass']() },
  { label: '% Barras',           state: () => !!dsk.bars?.enabled,           toggle: () => dsk.commands['/bars']() },
  { label: 'Habilidades',        state: () => !!dsk.ablManager?.enabled,     toggle: () => dsk.commands['/abl']() },
  { label: 'Inventario',         state: () => !!dsk.invManager?.enabled,     toggle: () => dsk.commands['/inv']() },
  { label: 'Onlines',            state: () => !!dsk.whoManager?.enabled,     toggle: () => dsk.commands['/on']() },
  { label: 'Tribe List',         state: () => !!dsk.tribeManager?.enabled,   toggle: () => dsk.commands['/tlist']() },
  { label: 'Radar',              state: () => !!dsk.radar?.enabled,          toggle: () => dsk.commands['/radar']() },
  { label: 'Esconder meu nick',   state: () => !!dsk.hide?.enabled,           toggle: () => dsk.commands['/hide']() },
  { label: 'Follow',             state: () => !!dsk.follow?.enabled,         toggle: () => dsk.commands['/follow']() },
  { label: 'WW',                 state: () => !!dsk.ww?.enabled,             toggle: () => dsk.commands['/ww']() },
  { label: 'Diso',               state: () => !!dsk.diso?.enabled,           toggle: () => dsk.commands['/diso']() },
  { label: 'Zoom 1.5x',          state: () => !!dsk.zoom?.enabled,           toggle: () => dsk.commands['/zoom']() },
  { label: 'Reconnect',          state: () => !!dsk.reconnect?.enabled,      toggle: () => dsk.commands['/reconnect']() },

  { type: 'section', label: '⚙️  Config / UI' },
  { label: 'Color Picker',       state: () => !!(typeof cp !== 'undefined' && cp?.visible),                 toggle: () => dsk.commands['/colorpicker']() },
  { label: 'Discord Config',     state: () => !!(typeof dcm !== 'undefined' && dcm?.visible),                toggle: () => dsk.commands['/discordconfig']() },
  { label: 'Discord',            state: () => !!dsk.discord?.enabled,        toggle: () => dsk.commands['/discord']() },
  { label: 'Hub Button',         state: () => !!hubBtnVisible,               toggle: () => dsk.commands['/menu']() },
  { label: 'Auto Ferramenta',    state: () => !!dsk.autoTool?.enabled,       toggle: () => dsk.commands['/autotool']() },
  { label: 'Death Tracker',      state: () => !!dsk.deathManager?.visible,   toggle: () => dsk.commands['/deathtracker']() },
  { label: 'Loot Tracker',       state: () => !!mineHubLoot?.enabled,        toggle: () => dsk.commands['/loottracker']() },

];

dsk.menu.page = 0;
dsk.menu.perPage = 10;
dsk.menu.btns = [];

dsk.menu.btnPrev = jv.Button.create(0, 0, 24, '<', dsk.menu, 22);
jv.bottom(dsk.menu.btnPrev, 4);
dsk.menu.btnPrev.x = dsk.menu.w - 58;
dsk.menu.btnPrev.on_click = () => {
  if (dsk.menu.page > 0) { dsk.menu.page--; dsk.menu.rebuild(); }
};

dsk.menu.btnNext = jv.Button.create(0, 0, 24, '>', dsk.menu, 22);
jv.bottom(dsk.menu.btnNext, 4);
dsk.menu.btnNext.x = dsk.menu.w - 30;
dsk.menu.btnNext.on_click = () => {
  const maxPage = Math.ceil(dsk.menu.items.length / dsk.menu.perPage) - 1;
  if (dsk.menu.page < maxPage) { dsk.menu.page++; dsk.menu.rebuild(); }
};

dsk.menu.pageLabel = jv.text('', {
  font: '11px Segoe UI',
  fill: 0xffffff,
  stroke: 0x000000,
  strokeThickness: 2,
});
dsk.menu.pageLabel.x = dsk.menu.w - 100;
jv.bottom(dsk.menu.pageLabel, 8);
dsk.menu.addChild(dsk.menu.pageLabel);

dsk.menu.rebuild = () => {
  dsk.menu.btns.forEach(b => dsk.menu.removeChild(b));
  dsk.menu.btns = [];

  const start = dsk.menu.page * dsk.menu.perPage;
  const slice = dsk.menu.items.slice(start, start + dsk.menu.perPage);
  const maxPage = Math.ceil(dsk.menu.items.length / dsk.menu.perPage);

  let yOffset = 35;

  slice.forEach((item) => {

    if (item.type === 'section') {
      const lbl = jv.text(item.label, {
        font: 'bold 11px Verdana',
        fill: 0xffcc00,
        stroke: 0x000000,
        strokeThickness: 2,
      });
      lbl.x = 6;
      lbl.y = yOffset;
      dsk.menu.addChild(lbl);
      dsk.menu.btns.push(lbl);
      yOffset += 20;
      return;
    }

    const btn = jv.Button.create(0, 0, 160, '', dsk.menu, 22);
    btn.x = 20;
    btn.y = yOffset;
    yOffset += 26;

    const lbl = jv.text(item.label, {
      font: '11px Segoe UI',
      fill: 0xffffff,
      stroke: 0x000000,
      strokeThickness: 2,
    });
    lbl.x = 6;
    lbl.y = 4;
    btn.addChild(lbl);
    btn.lbl = lbl;

    const status = jv.text('OFF', {
      font: '11px Segoe UI',
      fill: 0xff4444,
      stroke: 0x000000,
      strokeThickness: 2,
    });
    status.x = 120;
    status.y = 4;
    btn.addChild(status);
    btn.status = status;

    btn.item = item;
    btn.on_click = () => {
      item.toggle();

      const dialogOpen =
        dsk.armasManager?.visible ||
        dsk.ablManager?.visible   ||
        dsk.invManager?.visible   ||
        dsk.whoManager?.visible   ||
        dsk.tribeManager?.visible;
      if (item.state() || dialogOpen) dsk.menu.visible = false;
      dsk.menu.refresh();
    };
    dsk.menu.btns.push(btn);
  });

  dsk.menu.pageLabel.text = `${dsk.menu.page + 1}/${maxPage}`;
  dsk.menu.refresh();
};

dsk.menu.refresh = () => {
  dsk.menu.btns.forEach(btn => {
    if (!btn.item || btn.item.type === 'section') return;
    const on = !!btn.item.state();
    if (btn._skOn === on && btn.lbl.text === btn.item.label) return;
    btn._skOn = on;
    btn.lbl.text    = btn.item.label;
    btn.status.text = on ? 'ON' : 'OFF';
    btn.status.style.fill = on ? 0x00ff00 : 0xff4444;
    btn.tint = on ? 0x44bb44 : 0xbb4444;
  });
};

dsk.menu.rebuild();

dsk.on('postLoop', () => {
  if (!dsk.menu.visible) return;
  dsk.menu.refresh();
});

dsk.menu.toggleBtn = jv.Button.create(0, 0, 60, '☰ Menu', ui_container, 22);
dsk.menu.toggleBtn.x = 1;
dsk.menu.toggleBtn.y = 385;
dsk.menu.toggleBtn.title.style.fill = 0x01ffe6;
dsk.menu.toggleBtn.visible = false;
dsk.menu.toggleBtn.on_click = () => {
  dsk.menu.visible = !dsk.menu.visible;
  if (dsk.menu.visible) dsk.menu.refresh();
};

var SKYMER_VERSAO = '1.26';

(function () {
  let panel = null;
  let refreshInterval = null;

  const SECTIONS = [
    { label: '⚔️  Skills', items: [
      { label: 'Skills Config',      state: () => !!dsk.armasManager?.visible,   toggle: () => dsk.commands['/skillconfig']() },
	  { label: 'Rotation Config',    state: () => !!(typeof rm !== 'undefined' && rm?.visible), toggle: () => dsk.commands['/rotationconfig']() },
	  { label: 'Armas Bot',          state: () => !!dsk.armas?.enabled,          toggle: () => dsk.commands['/armas']() },
	  { label: 'Cooking',            state: () => !!dsk.cooking?.enabled,        toggle: () => dsk.fogoPainel('cooking') },
      { label: 'Smelting',           state: () => !!dsk.smelting?.enabled,       toggle: () => dsk.fogoPainel('smelting') },
	  { label: 'Sword',              state: () => !!dsk.sword?.enabled,          toggle: () => dsk.commands['/sword']() },
      { label: 'Hammer',             state: () => !!dsk.hammer?.enabled,         toggle: () => dsk.commands['/hammer']() },
      { label: 'Destruction',        state: () => !!dsk.destruction?.enabled,    toggle: () => dsk.commands['/destru']() },
	  { label: 'Farming',            state: () => !!dsk.farm?.enabled,           toggle: () => dsk.farmPainel() },
	  { label: 'Farm Dye',           state: () => !!dsk.dye?.enabled,            toggle: () => dsk.dyePainel() },
	  { label: 'Craft Config',       state: () => !!dsk.craftManager?.visible,   toggle: () => dsk.commands['/craftconfig']() },
	  { label: 'Fishing',            state: () => !!dsk.fish?.enabled,           toggle: () => dsk.commands['/fish']() },
	  { label: 'Explo Farm',         state: () => !!dsk.explo?.enabled,          toggle: () => dsk.commands['/explo']() },
	  { label: 'HealBot',            state: () => !!dsk.healbot?.enabled,        toggle: () => dsk.commands['/healbot']() },
	  { label: 'Knitting',           state: () => !!dsk.knit?.enabled,           toggle: () => dsk.commands['/knit']() },
	  { label: 'Repair Bot',         state: () => !!dsk.repair?.enabled,         toggle: () => dsk.commands['/repair']() },
      { label: 'Digging (Clay)',     state: () => !!dsk.clay?.enabled,           toggle: () => dsk.commands['/clay']() },
      { label: 'Digging (Cavar)',    state: () => !!dsk.cavar?.enabled,          toggle: () => dsk.cavarPainel() },
      { label: 'Top Skill Calc',     state: () => !!dsk.tscDialog?.visible, toggle: () => dsk.commands['/topskill']() },
    ]},
    { label: '🗡️  Hunt', items: [
      { label: 'Hunt Hub',           state: () => !!document.getElementById('skymer-hunt-hub'), toggle: () => dsk.commands['/hunt']() },
      { label: 'AutoKill',           state: () => !!dsk.autokill?.enabled,       toggle: () => dsk.commands['/autokill']() },
      { label: 'Auto Heal',          state: () => !!dsk.heal?.enabled,           toggle: () => dsk.commands['/heal']() },
      { label: 'Auto Food',          state: () => !!dsk.food?.enabled,           toggle: () => dsk.commands['/food']() },
      { label: 'Auto Caraway',       state: () => !!dsk.effct?.enabled,          toggle: () => dsk.commands['/effct']() },
	  { label: 'Follow',             state: () => !!dsk.follow?.enabled,         toggle: () => dsk.commands['/follow']() },
      { label: 'WW',                 state: () => !!dsk.ww?.enabled,             toggle: () => dsk.commands['/ww']() },
      { label: 'Diso',               state: () => !!dsk.diso?.enabled,           toggle: () => dsk.commands['/diso']() },
	  { label: 'Quest Painel', state: () => dsk.questManager?.visible, toggle: () => dsk.commands['/questhub']() },
	  { label: 'Quest Hud', state: () => dsk.questHud?.enabled, toggle: () => dsk.commands['/questtext']() },
    ]},
    { label: '⛏️  Recursos', items: [
      { label: '⛏️ Mine Hub',        state: () => !!(window.minm?.visible),      toggle: () => dsk.commands['/minehub']() },
      { label: 'Recursos Bot',       state: () => !!dsk.recursos?.enabled,       toggle: () => dsk.commands['/recursosconfig']() },
      { label: 'Wood Farm',          state: () => !!dsk.wood?.enabled,           toggle: () => dsk.commands['/wood']() },
      { label: 'Sheep Bot',          state: () => !!dsk.sheep?.enabled,          toggle: () => dsk.commands['/sheep']() },
      { label: 'Aloe Bot',           state: () => !!dsk.aloe?.enabled,           toggle: () => dsk.aloePainel() },
      { label: 'Feather Farm',       state: () => !!dsk.pena?.enabled,           toggle: () => dsk.penaPainel() },
    ]},
    { label: '🛠️  Utilidades', items: [
      { label: 'Speed',              state: () => !!dsk.speed?.enabled,          toggle: () => dsk.commands['/speed']() },
      { label: 'Bússola',            state: () => !!dsk.ginfo?.label?.visible,   toggle: () => dsk.commands['/compass']() },
      { label: '% Barras',           state: () => !!dsk.bars?.enabled,           toggle: () => dsk.commands['/bars']() },
      { label: 'Habilidades',        state: () => !!dsk.ablManager?.enabled,     toggle: () => dsk.commands['/abl']() },
      { label: 'Inventario',         state: () => !!dsk.invManager?.enabled,     toggle: () => dsk.commands['/inv']() },
      { label: 'Onlines',            state: () => !!dsk.whoManager?.enabled,     toggle: () => dsk.commands['/on']() },
      { label: 'Tribe List',         state: () => !!dsk.tribeManager?.enabled,   toggle: () => dsk.commands['/tlist']() },
      { label: 'Radar',              state: () => !!dsk.radar?.enabled,          toggle: () => dsk.radarPainel() },
      { label: 'Esconder meu nick',   state: () => !!dsk.hide?.enabled,           toggle: () => dsk.commands['/hide']() },
      { label: 'Zoom 1.5x',          state: () => !!dsk.zoom?.enabled,           toggle: () => dsk.commands['/zoom']() },
      { label: 'Reconnect',          state: () => !!dsk.reconnect?.enabled,      toggle: () => dsk.commands['/reconnect']() },
	  { label: 'Dropar inventário',  state: () => !!document.getElementById('skymer-drop'), toggle: () => dsk.dropPainel() },
	  { label: 'Agendador',          state: () => !!dsk.agenda?.enabled,         toggle: () => dsk.agendaPainel() },
	  { label: 'Base Repair',        state: () => !!dsk.baseRepair?.enabled,     toggle: () => dsk.baseRepairPainel() },
	  { label: 'Sort Fooders',       state: () => !!dsk.sort?.enabled,           toggle: () => dsk.sortPainel() },
    ]},
    { label: '⚙️  Config / UI', items: [
      { label: 'Color Picker',       state: () => !!(typeof cp !== 'undefined' && cp?.visible),  toggle: () => dsk.commands['/colorpicker']() },
      { label: 'Discord Config',     state: () => !!(typeof dcm !== 'undefined' && dcm?.visible), toggle: () => dsk.commands['/discordconfig']() },
      { label: 'Discord',            state: () => !!dsk.discord?.enabled,        toggle: () => dsk.commands['/discord']() },
      { label: 'Hub Button',         state: () => !!hubBtnVisible,               toggle: () => dsk.commands['/menu']() },
      { label: 'Auto Ferramenta',    state: () => !!dsk.autoTool?.enabled,       toggle: () => dsk.commands['/autotool']() },
      { label: 'Reparo automático',  state: () => !!dsk.autoReparo?.enabled,     toggle: () => dsk.commands['/autoreparo']() },
      { label: 'Deslogar', state: () => true,                         toggle: () => abrirGuia('Deslogar') },
      { label: 'Desligar o mod',     state: () => !!dsk.modEscondido,             toggle: () => dsk.esconderMod(true) },
      { label: 'Perfis',             state: () => !!document.getElementById('skymer-perfis'), toggle: () => dsk.perfisPainel() },
      { label: 'Death Tracker',      state: () => !!dsk.deathManager?.visible,   toggle: () => dsk.commands['/deathtracker']() },
      { label: 'Loot Tracker',       state: () => !!mineHubLoot?.enabled,        toggle: () => dsk.commands['/loottracker']() },
    ]},
  ];

  const META_BOTS = new Set(['Cooking', 'Smelting', 'Sword', 'Hammer', 'Armas Bot', 'Destruction', 'Farming',
    'Fishing', 'Explo Farm', 'HealBot', 'Knitting', 'Repair Bot', 'AutoKill', 'Recursos Bot', 'Wood Farm',
    'Sheep Bot', 'Digging (Clay)', 'Aloe Bot', 'Farm Dye', 'Digging (Cavar)']);
  const PAINEIS = new Set(['Skills Config', 'Craft Config', 'Rotation Config', 'Top Skill Calc', 'Hunt Hub',
    'Quest Painel', 'Perfis', 'Dropar inventário', '⛏️ Mine Hub', 'Color Picker', 'Discord Config', 'Death Tracker']);

  const STOP = { 'Recursos Bot': () => dsk.commands['/recursos'](), 'Feather Farm': () => dsk.commands['/pena'](),
    'Cooking': () => dsk.commands['/cook'](), 'Smelting': () => dsk.commands['/smelt'](), 'Digging (Cavar)': () => dsk.commands['/cavar'](),
    'Radar': () => dsk.commands['/radar'](), 'Farming': () => dsk.commands['/farm'](), 'Aloe Bot': () => dsk.commands['/aloe'](), 'Farm Dye': () => dsk.commands['/dye'](), 'Base Repair': () => dsk.commands['/baserepair'](), 'Sort Fooders': () => dsk.commands['/sort'](), 'Agendador': () => dsk.commands['/agenda']() };
  const NAO_CONTA = new Set(['Desligar o mod', 'Perfis', 'Dropar inventário', 'Hub Button', 'Auto Ferramenta', 'Reparo automático', 'Deslogar']);

  let metas = {};
  try { metas = JSON.parse(localStorage.getItem('dsk_metas') || '{}') || {}; } catch (_) { metas = {}; }
  const salvarMetas = () => { try { localStorage.setItem('dsk_metas', JSON.stringify(metas)); } catch (_) {} };
  dsk.metas = metas;

  function nivelDe(sk) {
    if (!sk) return undefined;
    const v = jv.skills?.[sk]?.[1];
    if (v !== undefined) return Math.floor(v);
    if (sk === skillName && skillLevel > 0) return skillLevel;
    return undefined;
  }
  function pctDe(sk) {
    const v = dsk.skillPct?.[sk];
    return v === undefined ? undefined : Number(v);
  }

  let ultimoPedido = 0;
  function pedirSkills() {
    if (Date.now() - ultimoPedido < 120000) return;
    ultimoPedido = Date.now();
    const jaAberta = !!jv.skill_dialog?.visible;
    try { _originalSend({ type: 'c', r: 'sk' }); } catch (_) { return; }
    if (!jaAberta) setTimeout(() => { try { if (jv.skill_dialog?.visible) jv.skill_dialog.hide(); } catch (_) {} }, 1500);
  }
  function itemPorLabel(l) {
    for (const s of SECTIONS) for (const it of s.items) if (it.label === l) return it;
    return null;
  }
  function metaAtingida(m, sk) {
    const nv = nivelDe(sk);
    if (nv === undefined) return false;
    if (nv !== m.nivel) return nv > m.nivel;
    if (!(m.pct > 0)) return true;
    const p = pctDe(sk);
    return p !== undefined && p >= m.pct;
  }
  setInterval(() => {
    if (typeof myself === 'undefined' || !myself || game_state !== 2) return;
    for (const label in metas) {
      const m = metas[label], it = itemPorLabel(label);
      if (!m || !it || !(m.nivel > 0)) continue;
      let on = false;
      try { on = !!it.state(); } catch (_) {}
      if (!on) continue;
      if (!m.skill && skillName && m.auto !== skillName) { m.auto = skillName; salvarMetas(); }
      const sk = m.skill || m.auto;
      if (!sk) continue;
      if (nivelDe(sk) === undefined) { pedirSkills(); continue; }
      if (!metaAtingida(m, sk)) continue;
      try { (STOP[label] || it.toggle)(); } catch (_) {}
      try { xStopMove(); } catch (_) {}
      const p = pctDe(sk);
      dsk.localMsg(`🎯 Meta atingida: ${sk} nível ${nivelDe(sk)}${m.pct > 0 && p !== undefined ? ` (${Math.floor(p)}%)` : ''}. ${label} desligado.`, '#01ffe6');
      if (m.deslogar) setTimeout(() => { try { xDoLogOff('meta atingida'); } catch (_) {} }, 1500);
    }
  }, 1500);

  const ESC_MANTER = new Set([...NAO_CONTA, 'Reconnect', 'Discord']);
  const ESC_BOTS = new Set([...META_BOTS, ...Object.keys(STOP), 'Feather Farm', 'Recursos Bot', 'Wood Farm', 'Sheep Bot', 'Follow', 'AutoKill']);
  dsk.modEscondido = false;
  let escVoltar = [];
  const escCss = document.createElement('style');
  escCss.textContent = '[id^="skymer-"]:not(style){display:none!important}';
  dsk.esconderMod = (esconder) => {
    if (esconder === dsk.modEscondido) return;
    if (esconder) {
      try { dsk.pararTudo?.(); } catch (_) {}
      try { if (dsk.agenda?.enabled) dsk.agenda.enabled = false; } catch (_) {}
      escVoltar = [];
      for (const sec of SECTIONS) for (const it of sec.items) {
        if (ESC_MANTER.has(it.label)) continue;
        let on = false;
        try { on = !!it.state(); } catch (_) {}
        if (!on) continue;
        if (ESC_BOTS.has(it.label)) continue;
        try { it.toggle(); } catch (_) {}
        if (!PAINEIS.has(it.label)) escVoltar.push(it.label);
      }
      try { fecharGuia(); } catch (_) {}
      document.head.appendChild(escCss);
      dsk.modEscondido = true;
      dsk.localMsg('Skymer Mod desligado. Digite /mod no chat para voltar.', '#9cf');
    } else {
      escCss.remove();
      dsk.modEscondido = false;
      for (const l of escVoltar) {
        const it = itemPorLabel(l);
        if (!it) continue;
        let on = false;
        try { on = !!it.state(); } catch (_) {}
        if (!on) { try { it.toggle(); } catch (_) {} }
      }
      escVoltar = [];
      dsk.localMsg('Skymer Mod ativo de novo', '#01ffe6');
    }
  };
  dsk.setCmd('/mod', () => dsk.esconderMod(!dsk.modEscondido));
  dsk.setCmd('/esconder', () => dsk.esconderMod(true));

  const ABAS = ['⚔ Skills', '🗡 Hunt', '⛏ Coleta', '🛠 Util', '⚙ Config'];
  const DOAR_URL = 'https://pixie.gg/skymerlight';
  const ABA_NOME = ['Skills', 'Hunt', 'Coleta', 'Util', 'Config'];
  const ABA_ICONE = ['espadas', 'alvo', 'picareta', 'chave', 'engrenagem'];
  const ICONE_ITEM = {
    'Skills Config': 'ajustes', 'Rotation Config': 'girar', 'Armas Bot': 'espadas', 'Cooking': 'panela', 'Smelting': 'chama',
    'Sword': 'espada', 'Hammer': 'martelo', 'Destruction': 'raio', 'Farming': 'broto', 'Craft Config': 'martelo', 'Fishing': 'peixe',
    'Explo Farm': 'mapa', 'HealBot': 'coracao', 'Knitting': 'novelo', 'Repair Bot': 'chave', 'Digging (Clay)': 'pa', 'Digging (Cavar)': 'pa',
    'Top Skill Calc': 'trofeu', 'Hunt Hub': 'mapa', 'AutoKill': 'alvo', 'Auto Heal': 'coracao', 'Auto Food': 'maca', 'Auto Caraway': 'folha',
    'Follow': 'pegadas', 'WW': 'vento', 'Diso': 'raios', 'Quest Painel': 'pergaminho', 'Quest Hud': 'livro', 'Mine Hub': 'picareta',
    'Recursos Bot': 'arvore', 'Wood Farm': 'tora', 'Sheep Bot': 'ovelha', 'Feather Farm': 'pena', 'Farm Dye': 'paleta', 'Aloe Bot': 'folha', 'Agendador': 'relogio', 'Desligar o mod': 'olhoOff', 'Perfis': 'pessoa', 'Dropar inventário': 'lixo', 'Speed': 'raio',
    'Bússola': 'bussola', '% Barras': 'barras', 'Habilidades': 'estrela', 'Inventario': 'mochila', 'Onlines': 'pessoas', 'Tribe List': 'escudo',
    'Radar': 'radar', 'Esconder meu nick': 'olhoOff', 'Zoom 1.5x': 'zoom', 'Reconnect': 'wifi', 'Base Repair': 'casa', 'Sort Fooders': 'filtro',
    'Color Picker': 'paleta', 'Discord Config': 'chat', 'Discord': 'sino', 'Hub Button': 'janela', 'Auto Ferramenta': 'machado',
    'Reparo automático': 'chave', 'Deslogar': 'sair', 'Death Tracker': 'caveira', 'Loot Tracker': 'gema', 'Buy (use /buy N)': 'carrinho',
  };
  const nomeLimpo = l => l.replace(/^[^A-Za-z0-9%À-ú]+/, '').trim();
  const CSS = `
#skymer-hub{position:fixed;z-index:99999;width:316px;height:520px;min-width:260px;min-height:300px;max-height:94vh;display:flex;flex-direction:column;background:var(--sk-panel);border:1px solid var(--sk-borda);border-radius:var(--sk-r4);box-shadow:var(--sk-sombra),inset 0 1px 0 rgba(255,255,255,.03);font:13px var(--sk-fonte);color:var(--sk-t1);resize:both;overflow:hidden;user-select:none;animation:sk-entra 160ms ease-out}
#skymer-hub *{box-sizing:border-box;font-family:var(--sk-fonte)}
#skymer-hub .sk-top{display:flex;align-items:center;gap:10px;padding:12px 10px 10px 12px;cursor:move;position:relative;background:linear-gradient(180deg,var(--sk-elev),var(--sk-panel))}
#skymer-hub .sk-top::before{content:'';position:absolute;left:18px;right:18px;top:0;height:1px;background:linear-gradient(90deg,transparent,var(--sk-ac),transparent);opacity:.6}
#skymer-hub .sk-logo{width:36px;height:36px;display:grid;place-items:center;flex:none;filter:drop-shadow(0 4px 10px rgba(50,230,196,.25))}
#skymer-hub .sk-marca{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.2}
#skymer-hub .sk-title{font-weight:700;font-size:15px;letter-spacing:.3px;color:var(--sk-t1)}
#skymer-hub .sk-title b{color:var(--sk-ac);font-weight:700}
#skymer-hub .sk-ver{font-size:11px;color:var(--sk-t3);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#skymer-hub .sk-ativos{font-size:11px;font-weight:600;color:var(--sk-ok);background:rgba(67,217,139,.1);border-radius:20px;padding:3px 9px 3px 8px;white-space:nowrap;display:flex;align-items:center;gap:6px}
#skymer-hub .sk-ativos::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--sk-ok);box-shadow:0 0 0 3px rgba(67,217,139,.18)}
#skymer-hub .sk-ativos.zero{color:var(--sk-t3);background:var(--sk-elev)}
#skymer-hub .sk-ativos.zero::before{background:var(--sk-t3);box-shadow:none}
#skymer-hub .sk-x{width:28px;height:28px;display:grid;place-items:center;border-radius:var(--sk-r1);border:0;background:transparent;color:var(--sk-t3);cursor:pointer;flex:none;transition:background var(--sk-t),color var(--sk-t)}
#skymer-hub .sk-x:hover{background:rgba(241,107,120,.14);color:var(--sk-err)}
#skymer-hub .sk-buscaw{position:relative;margin:4px 12px 10px;display:flex;align-items:center}
#skymer-hub .sk-buscaw>.sk-ico{position:absolute;left:10px;color:var(--sk-t3);pointer-events:none}
#skymer-hub .sk-busca{width:100%;height:34px;padding:0 32px 0 34px;border-radius:var(--sk-r2);border:1px solid var(--sk-borda2);background:var(--sk-bg);color:var(--sk-t1);font:13px var(--sk-fonte);outline:none;transition:border-color var(--sk-t),box-shadow var(--sk-t)}
#skymer-hub .sk-busca::placeholder{color:var(--sk-t3)}
#skymer-hub .sk-busca:focus{border-color:rgba(50,230,196,.6);box-shadow:0 0 0 3px rgba(50,230,196,.12)}
#skymer-hub .sk-limpar{position:absolute;right:5px;width:24px;height:24px;border:0;border-radius:var(--sk-r1);background:transparent;color:var(--sk-t3);cursor:pointer;display:none;place-items:center}
#skymer-hub .sk-limpar:hover{background:var(--sk-surf);color:var(--sk-t1)}
#skymer-hub .sk-buscaw.tem .sk-limpar{display:grid}
#skymer-hub .sk-tabs{display:flex;padding:0 8px;border-bottom:1px solid var(--sk-borda2);gap:2px}
#skymer-hub .sk-tab{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 0 8px;border:0;background:transparent;color:var(--sk-t3);font:600 11px var(--sk-fonte);cursor:pointer;position:relative;border-radius:var(--sk-r1) var(--sk-r1) 0 0;transition:color var(--sk-t),background var(--sk-t)}
#skymer-hub .sk-tab:hover{color:var(--sk-t1);background:rgba(255,255,255,.025)}
#skymer-hub .sk-tab::after{content:'';position:absolute;left:22%;right:22%;bottom:-1px;height:2px;border-radius:2px;background:var(--sk-ac);transform:scaleX(0);transition:transform var(--sk-t)}
#skymer-hub .sk-tab.on{color:var(--sk-ac)}
#skymer-hub .sk-tab.on::after{transform:scaleX(1)}
#skymer-hub .sk-tab .n{position:absolute;top:2px;right:calc(50% - 20px);min-width:15px;height:15px;padding:0 4px;border-radius:8px;background:var(--sk-ok);color:#05170e;font-size:9.5px;font-weight:700;line-height:15px;text-align:center;box-shadow:0 0 0 2px var(--sk-panel)}
#skymer-hub .sk-lista{flex:1;overflow-y:auto;padding:8px 8px 10px;scrollbar-width:thin;scrollbar-color:#2c3e52 transparent}
#skymer-hub .sk-lista::-webkit-scrollbar{width:8px}
#skymer-hub .sk-lista::-webkit-scrollbar-thumb{background:#2a3b4e;border-radius:8px;border:2px solid var(--sk-panel)}
#skymer-hub .sk-grupo{display:flex;align-items:center;gap:8px;font-size:10.5px;font-weight:700;color:var(--sk-t3);letter-spacing:1.1px;text-transform:uppercase;margin:10px 6px 4px}
#skymer-hub .sk-grupo::after{content:'';flex:1;height:1px;background:var(--sk-borda2)}
#skymer-hub .sk-row{display:flex;align-items:center;gap:10px;min-height:42px;padding:6px 8px 6px 6px;margin:2px 0;border-radius:var(--sk-r2);background:transparent;border:1px solid transparent;cursor:pointer;position:relative;transition:background var(--sk-t),border-color var(--sk-t)}
#skymer-hub .sk-row:hover{background:var(--sk-elev);border-color:var(--sk-borda2)}
#skymer-hub .sk-row .sk-ri{width:30px;height:30px;border-radius:var(--sk-r2);display:grid;place-items:center;flex:none;color:var(--sk-t2);background:var(--sk-elev);box-shadow:inset 0 0 0 1px var(--sk-borda2);transition:color var(--sk-t),background var(--sk-t),box-shadow var(--sk-t)}
#skymer-hub .sk-row:hover .sk-ri{background:var(--sk-surf)}
#skymer-hub .sk-row.ativo{background:linear-gradient(90deg,rgba(50,230,196,.09),rgba(50,230,196,.02) 70%);border-color:rgba(50,230,196,.22)}
#skymer-hub .sk-row.ativo::before{content:'';position:absolute;left:-1px;top:9px;bottom:9px;width:3px;border-radius:0 3px 3px 0;background:var(--sk-ac)}
#skymer-hub .sk-row.ativo .sk-ri{color:var(--sk-ac);background:rgba(50,230,196,.12);box-shadow:inset 0 0 0 1px rgba(50,230,196,.3)}
#skymer-hub .sk-nome{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;font-weight:500;color:var(--sk-t1)}
#skymer-hub .sk-acoes{display:flex;align-items:center;gap:2px;flex:none}
#skymer-hub .sk-ajuda{width:26px;height:26px;border-radius:var(--sk-r1);display:grid;place-items:center;color:var(--sk-t3);cursor:pointer;flex:none;transition:background var(--sk-t),color var(--sk-t)}
#skymer-hub .sk-ajuda:hover{background:var(--sk-surf);color:var(--sk-t1)}
#skymer-hub .sk-meta{display:flex;align-items:center;gap:4px;height:24px;font-size:11px;font-weight:600;padding:0 6px;border-radius:var(--sk-r1);color:var(--sk-t3);cursor:pointer;white-space:nowrap;font-variant-numeric:tabular-nums;transition:background var(--sk-t),color var(--sk-t)}
#skymer-hub .sk-meta:hover{background:var(--sk-surf);color:var(--sk-t1)}
#skymer-hub .sk-meta.def{color:var(--sk-ac);background:rgba(50,230,196,.1)}
#skymer-hub .sk-sw{margin-left:4px}
#skymer-hub .sk-row.ativo .sk-sw{background:var(--sk-ac)}
#skymer-hub .sk-row.ativo .sk-sw::after{transform:translateX(14px);background:#06201a}
#skymer-hub .sk-abrir{display:flex;align-items:center;gap:3px;height:24px;padding:0 4px 0 8px;margin-left:4px;font-size:11.5px;font-weight:600;border-radius:var(--sk-r1);color:var(--sk-t2);background:var(--sk-surf);flex:none;transition:background var(--sk-t),color var(--sk-t)}
#skymer-hub .sk-row:hover .sk-abrir{background:var(--sk-hover);color:var(--sk-t1)}
#skymer-hub .sk-row.painel.ativo{background:linear-gradient(90deg,rgba(86,168,255,.09),rgba(86,168,255,.02) 70%);border-color:rgba(86,168,255,.22)}
#skymer-hub .sk-row.painel.ativo::before{background:var(--sk-ac2)}
#skymer-hub .sk-row.painel.ativo .sk-ri{color:var(--sk-ac2);background:rgba(86,168,255,.12);box-shadow:inset 0 0 0 1px rgba(86,168,255,.3)}
#skymer-hub .sk-row.ativo .sk-abrir{color:var(--sk-ac2);background:rgba(86,168,255,.12)}
#skymer-hub .sk-ed{margin:2px 0 8px;padding:12px;border-radius:var(--sk-r3);background:var(--sk-elev);border:1px solid var(--sk-borda);display:grid;grid-template-columns:auto 1fr;gap:8px 10px;align-items:center;font-size:12px;color:var(--sk-t2);cursor:default;animation:sk-entra 140ms ease-out}
#skymer-hub .sk-ed .tit{grid-column:1/3;display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:650;color:var(--sk-t1)}
#skymer-hub .sk-ed .tit .sk-ico{color:var(--sk-ac)}
#skymer-hub .sk-ed input[type=number],#skymer-hub .sk-ed input[type=text]{width:100%;height:30px;padding:0 9px;border-radius:var(--sk-r1);border:1px solid var(--sk-borda2);background:var(--sk-bg);color:var(--sk-t1);font:13px var(--sk-fonte);outline:none;transition:border-color var(--sk-t)}
#skymer-hub .sk-ed input::placeholder{color:var(--sk-t3)}
#skymer-hub .sk-ed input:focus{border-color:rgba(50,230,196,.6)}
#skymer-hub .sk-ed .lin{grid-column:1/3;display:flex;align-items:center;gap:8px;cursor:pointer;color:var(--sk-t1)}
#skymer-hub .sk-ed .lin input{accent-color:var(--sk-ac);width:15px;height:15px;margin:0}
#skymer-hub .sk-ed .info{grid-column:1/3;color:var(--sk-t3);font-size:11.5px;padding:7px 9px;border-radius:var(--sk-r1);background:var(--sk-bg)}
#skymer-hub .sk-ed .acoes{grid-column:1/3;display:flex;gap:8px;justify-content:flex-end;margin-top:2px}
#skymer-hub .sk-ed .sk-btn{height:30px;padding:0 12px;font-size:12px}
#skymer-hub .sk-aparencia{margin:2px 0 10px;padding:12px;border-radius:var(--sk-r3);background:var(--sk-elev);border:1px solid var(--sk-borda2);display:flex;flex-direction:column;gap:8px;cursor:default}
#skymer-hub .sk-aparencia .l1{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:var(--sk-t1)}
#skymer-hub .sk-aparencia .l1 .sk-ico{color:var(--sk-roxo)}
#skymer-hub .sk-aparencia .l1 .v{margin-left:auto;color:var(--sk-ac);font-variant-numeric:tabular-nums}
#skymer-hub .sk-aparencia input[type=range]{width:100%;accent-color:var(--sk-ac);margin:0;cursor:pointer}
#skymer-hub .sk-aparencia .d{font-size:11px;color:var(--sk-t3);line-height:1.4}
#skymer-hub .sk-pe{padding:8px 12px 10px;border-top:1px solid var(--sk-borda2);display:flex;align-items:center;gap:10px}
#skymer-hub .sk-doar{display:flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:var(--sk-r2);border:1px solid rgba(167,139,250,.35);background:rgba(167,139,250,.1);color:#cfc1ff;font:600 12px var(--sk-fonte);cursor:pointer;flex:none;transition:background var(--sk-t)}
#skymer-hub .sk-doar:hover{background:rgba(167,139,250,.2)}
#skymer-hub .sk-cred{font-size:10.5px;color:var(--sk-t3);line-height:1.3;min-width:0;flex:1;text-align:right}
#skymer-hub .sk-vazio{color:var(--sk-t3);text-align:center;padding:28px 0;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12.5px}
@media (prefers-reduced-motion:reduce){#skymer-hub,#skymer-hub *{animation:none!important;transition:none!important}}`;

  const LEGENDA = {
    V: ['🧍', 'Você (ligue aqui)', '#0d5c63'],
    X: ['⬜', 'Onde ele trabalha', '#1b2a33'],
    F: ['🔥', 'Fogueira (Fire Pit)', '#5a2a12'],
    C: ['🍖', 'Comida crua no chão', '#4a3218'],
    O: ['🪨', 'Minério no chão', '#3a3f46'],
    M: ['🪵', 'Madeira no chão', '#4a3218'],
    W: ['🧱', 'Parede', '#3a2a22'],
    D: ['🎯', 'Dummy / alvo com vida', '#4a1d2a'],
    K: ['🧰', 'Repair Kit no chão', '#123a33'],
    E: ['🧰', 'Kits extras (pilha)', '#0f2e29'],
    L: ['🗑', 'Kit gasto cai aqui', '#1b2228'],
    T: ['🌲', 'Árvore', '#14361f'],
    A: ['🌊', 'Água', '#0f2f4a'],
    G: ['🚪', 'Tribe Gate', '#3d2c12'],
    N: ['🚧', 'Animal Gate', '#3d3412'],
    S: ['▫️', 'Espaço livre', '#18232b'],
    P: ['🪶', 'Pena cai aqui (curral)', '#4a2a4a'],
    H: ['🐔', 'Água: onde a galinha fica', '#0f2f4a'],
    B: ['🟦', 'Corredor (onde ele fica)', '#123a52'],
    Y: ['🚧', 'Animal Gate (porteira)', '#4a4512'],
    Q: ['🟩', 'Porta do depósito', '#1f4a1f'],
    R: ['🥕', 'Cenoura', '#3d3012'],
    Z: ['🟪', 'Onde a madeira fica (ele junta e larga)', '#4a2a4a'],
    I: ['🌱', 'Onde ele planta (2 fileiras)', '#1f4a2a'],
    J: ['🫘', 'Sementes (pilha)', '#4a2a4a'],
    U: ['🧺', 'Colheita cai aqui', '#4a1f1f'],
    '.': ['', '', 'transparent'],
  };
  const COMBO = { VM: ['V', 'M'], VK: ['V', 'K'], VG: ['V', 'G'] };
  const MAPA_FARM = [['.', '.', 'A', 'A', 'A', 'A', 'A', '.'], ['.', '.', 'A', 'A', 'A', 'A', 'A', '.'], ['J', 'VG', 'I', 'I', 'I', 'I', 'I', 'W'], ['U', 'G', 'I', 'I', 'I', 'I', 'I', 'W'], ['.', '.', 'A', 'A', 'A', 'A', 'A', '.'], ['.', '.', 'A', 'A', 'A', 'A', 'A', '.']];
  const INV_CAÇA = [[1, 'Arma'], [2, 'Escudo'], [3, 'Armadura'], [6, 'Qualquer item']];
  const GUIAS = {
    'Cooking': {
      mapa: [['F', 'F', 'F', 'F', 'F', 'C'], ['B', 'B', 'B', 'B', 'B', 'VM'], ['F', 'F', 'F', 'F', 'F', '.']],
      inv: 'Panela em qualquer slot. Madeira e comida crua ele pega do chão.',
      passos: [
        'Duas fileiras de fogueiras, uma em cima e outra embaixo, com um corredor no meio (o desenho mostra 5, mas pode ter quantas quiser).',
        'No fim do corredor: pilha de madeira no tile onde você fica e liga o bot, e comida crua no tile logo acima.',
        'Clique em Cooking no Hub para abrir o painel. Por padrão ele usa 10 colunas (10 em cima e 10 embaixo = 20 fogueiras); dá para mudar no painel.',
        'Ele pega um pacote de madeira e comida, anda pelo corredor colocando madeira, panela e comida na fogueira de cima e na de baixo de cada coluna.',
        'No fim da fileira (ou se acabar madeira/comida) ele volta, pega mais e continua. Ele acha sozinho se as fogueiras estão à esquerda ou à direita.',
      ],
    },
    'Smelting': {
      mapa: [['F', 'F', 'F', 'F', 'F', 'O'], ['B', 'B', 'B', 'B', 'B', 'VM'], ['F', 'F', 'F', 'F', 'F', '.']],
      inv: 'Itens de fundição em qualquer slot. Madeira e minério ele pega do chão.',
      passos: [
        'Mesmo formato do Cooking: fileira de fogueiras em cima, corredor, fileira embaixo.',
        'Madeira no tile onde você liga (fim do corredor) e minério no tile logo acima.',
        'Clique em Smelting no Hub para abrir o painel e escolher quantas colunas usar (padrão 10, ou seja 20 fogueiras).',
        'Ele funde em cada coluna (cima e baixo), volta no fim da fileira, pega mais e recomeça.',
      ],
    },
    'Sword': {
      mapa: [['.', 'D', '.'], ['W', 'V', 'W'], ['.', 'K', '.'], ['.', 'E', '.'], ['.', 'L', '.']],
      slots: [[1, 'Espada']],
      passos: [
        'Fique com o dummy logo acima. As paredes dos lados também são reparadas.',
        'Um Repair Kit no chão logo abaixo de você e kits extras empilhados 2 tiles abaixo.',
        'Espada no slot 1. Ligue Sword.',
        'Quando o dummy chega em 25% ou a espada quebra, ele larga a espada, pega o kit, conserta tudo e volta a bater.',
      ],
    },
    'Hammer': {
      mapa: [['.', 'W', '.'], ['W', 'S', 'W'], ['.', 'V', '.'], ['.', 'K', '.'], ['.', 'E', '.']],
      slots: [[1, 'Martelo']],
      passos: [
        'Parecido com o Sword: as paredes ficam em volta do tile acima de você.',
        'Repair Kit no chão logo abaixo de você; kits extras abaixo dele.',
        'Martelo no slot 1. Ligue Hammer.',
      ],
      obs: 'Montagem aproximada: confira no jogo e me avise se for diferente.',
    },
    'Armas Bot': {
      mapa: [['.', 'D', '.', '.'], ['W', 'V', 'K', 'E']],
      slots: [[1, 'Arma atual'], [2, 'Próxima'], [3, 'Próxima']],
      passos: [
        'Dummy logo acima de você. Repair Kit no chão à direita; kits extras 2 tiles à direita.',
        'No Skills Config: escolha o "Slot inicial" (onde começam as armas) e o nível alvo.',
        'Ligue Armas Bot. Ele treina uma arma, troca para a próxima e conserta arma e dummy quando precisa.',
      ],
    },
    'Repair Bot': {
      mapa: [['.', 'W', '.'], ['.', 'VK', 'W'], ['.', 'W', '.']],
      slots: [[1, 'Arma']],
      passos: [
        'Paredes à direita, acima e abaixo de você.',
        'Repair Kit no chão no mesmo tile em que você está.',
        'Arma no slot 1. Ligue Repair Bot: ele bate nas três paredes, pega o kit, conserta as três e solta o kit de novo.',
      ],
    },
    'Fishing': {
      mapa: [['A', 'A', 'A'], ['.', 'V', '.']],
      inv: 'Vara de pesca equipada.',
      passos: ['Fique na beira, virado para a água.', 'Ligue Fishing: ele lança, espera fisgar, puxa e relança quando a nota é F.'],
    },
    'Wood Farm': {
      mapa: [
        ['.', '.', 'R', 'R', 'R', 'R', 'R', '.'],
        ['Z', 'G', 'T', 'T', 'T', 'T', 'T', 'N'],
        ['Z', 'G', 'T', 'T', 'T', 'T', 'T', '.'],
        ['.', '.', 'R', 'R', 'R', 'R', 'R', '.'],
      ],
      slots: [[1, 'Machado']],
      inv: 'Pinhas (Pinecone) para replantar e Repair Kits, em qualquer slot.',
      passos: [
        'De cima para baixo: fileira de cenoura, árvore, árvore, cenoura. Pode ter quantas árvores quiser.',
        'À esquerda das duas fileiras de árvore, um Tribe Gate; à esquerda dele, o espaço (roxo) onde a madeira fica.',
        'No fim da fileira de cima, à direita, um Animal Gate. Ele não entra nele: quando encosta, desce para a fileira de baixo.',
        'Fique no começo da fileira de cima, virado para a direita, e ligue Wood Farm.',
        'Ele corta indo para a direita, desce no Animal Gate e volta cortando para a esquerda. No Tribe Gate de baixo, abre, entra, pisa no roxo, pega toda a madeira do chão e larga toda a do inventário ali. Depois sobe para o roxo de cima, abre o Tribe Gate de cima e volta a cortar.',
        'Com o machado quebrado, ele repara ali usando o tile da cenoura de cima.',
      ],
      obs: 'Montagem a partir do código e do seu desenho: confira no jogo.',
    },
    'Feather Farm': {
      mapa: [
        ['W', 'H', 'P', 'Y', 'B', 'Y', 'P', 'H', 'W'],
        ['W', 'W', 'W', 'W', 'B', 'W', 'W', 'W', 'W'],
        ['W', 'H', 'P', 'Y', 'V', 'Y', 'P', 'H', 'W'],
        ['W', 'W', 'W', 'W', 'B', 'W', 'W', 'W', 'W'],
        ['W', 'H', 'P', 'Y', 'B', 'Y', 'P', 'H', 'W'],
        ['W', 'W', 'W', 'W', 'Q', 'W', 'W', 'W', 'W'],
      ],
      inv: 'Nada fixo. As penas juntam no inventário até o limite.',
      passos: [
        'Corredor no meio, currais dos lados: porteira (Animal Gate) colada no corredor, depois o tile onde a pena cai e a água com a galinha.',
        'Pode ser corredor em pé, deitado ou com currais de um lado só: ele acha as porteiras e as penas sozinho.',
        'Clique em Feather Farm no Hub para abrir o painel: veja se ele achou a porta do depósito e escolha com quantas penas depositar.',
        'Fique no corredor e clique em Ligar. Ao cair uma pena num curral, ele abre a porteira da fileira, pega, volta e fecha.',
        'Ao juntar o limite, vai até a porta do depósito, abre, recolhe as penas que já estão no chão ali, larga todas as penas do inventário e volta para onde você ligou.',
      ],
      obs: 'Bot novo: confira no jogo se a porteira abre e fecha certo.',
    },
    'Digging (Cavar)': {
      mapa: [['.', 'X', '.'], ['.', 'V', '.'], ['.', 'K', '.']],
      slots: [[1, 'Pá']],
      inv: 'Repair Kits no chão, no tile ao lado que você escolher no painel (no exemplo, embaixo).',
      passos: [
        'Fique no lugar, virado para onde quer cavar, e abra o Digging no Hub.',
        'Escolha para onde cavar e de que lado estão os kits, e clique em Ligar aqui.',
        'Ele fica parado cavando. Quando a pá quebra, larga a pá, dá 1 passo até os kits, conserta até 100%, larga o kit no mesmo lugar e volta a cavar.',
      ],
    },
    'Digging (Clay)': {
      slots: [[1, 'Pá']],
      inv: 'Repair Kits no inventário.',
      passos: ['Funciona nos mapas Underground e Galebrook, com rota fixa.', 'Vá até a área de argila desses mapas e ligue.'],
    },
    'Farming': {
      mapa: MAPA_FARM,
      inv: 'Pá (Shovel) e sementes (Seed) em qualquer slot. Repair Kits se quiser que ele conserte a pá.',
      passos: [
        'Clique em Farming para abrir o painel (tem o desenho da plantação).',
        'Fique em cima do portão de cima (amarelo), à esquerda das 2 fileiras verdes.',
        'Ajuste a largura (quantos tiles verdes por fileira), a espera do passo e a cada quantas voltas ele larga a colheita.',
        'Ligue: ele planta a fileira de cima indo para a direita e a de baixo voltando, larga a colheita no tile vermelho e pega semente no rosa.',
      ],
    },
    'Aloe Bot': {
      mapa: MAPA_FARM,
      inv: 'Pá (Shovel), sementes de Aloe e Repair Kits em qualquer slot.',
      passos: [
        'Clique em Aloe Bot para abrir o painel e ajuste a largura (quantos tiles verdes por fileira), a espera do passo e a cada quantas voltas ele larga a colheita.',
        'Fique em cima do portão de cima e ligue.',
        'Ele anda as 2 fileiras sem pisar na água, larga a Aloe no tile vermelho e pega semente no rosa.',
        'Quando a pá quebra, conserta com o kit e continua.',
      ],
    },
    'Farm Dye': {
      inv: 'Balde (Bucket) e Madder, Weld ou Woad em qualquer slot.',
      passos: ['Fique do lado da água.', 'Clique em Farm Dye, escolha o lado da água e a erva, e ligue.', 'Ele enche o balde, larga o balde e 1 erva, pega o balde de volta e repete.'],
    },
    'Desligar o mod': {
      passos: [
        'Clique em Desligar o mod: ele para todos os bots, desliga o que estava ligado (nick escondido, bússola/coordenadas, barras, radar, zoom...) e some com o Hub, o botão e os painéis.',
        'O jogo fica como sem o mod. O Reconnect e o Discord continuam como estavam.',
        'Para voltar, digite /mod no chat. Ele religa o que estava ligado antes (os bots não, esses você liga de novo).',
      ],
    },
    'Deslogar': {
      passos: [
        'Sempre ligado. Quando um bot precisa parar por segurança, ele desliga todos os bots e o Reconnect e sai do jogo.',
        'Motivos: vida baixa, sem comida, sem Repair Kit, equipamento quebrado ou slot obrigatório vazio.',
        'Também sai quando uma meta (o alvo ao lado de cada bot) é atingida e você marcou "Deslogar ao atingir".',
      ],
    },
    'Destruction': {
      inv: 'Repair Kit no inventário ou no chão.',
      passos: ['Ligue parado no ponto: ele quebra e conserta as paredes a leste, ao norte e ao sul do tile à direita, em ciclo.'],
      obs: 'Montagem aproximada: confira no jogo.',
    },
    'Recursos Bot': {
      inv: 'As ferramentas (picareta, machado) e Repair Kits em qualquer slot.',
      passos: [
        'Clique para abrir o painel e marque o que quer coletar.',
        'Ele vai ao recurso mais perto, troca para a ferramenta certa sozinho e pula o que não consegue alcançar.',
        'Quando a ferramenta quebra, conserta com kit do inventário ou do chão perto (/kitraio).',
      ],
    },
    'Knitting': {
      inv: 'Lã e o que o tricô pede.',
      passos: ['Abra o tricô uma vez manualmente.', 'Ligue Knitting: ele clica em Knit e segura a ação sozinho, repetindo.'],
    },
    'HealBot': {
      slots: [[1, 'Bandagem']],
      inv: 'Bandagens (Bandage) no slot 1.',
      passos: ['Equipe a bandagem no slot 1 e ligue: ele fica usando a bandagem para subir Healing.', 'Quando a bandagem do slot 1 quebra, ele larga ela 1 tile abaixo e equipa a próxima.'],
    },
    'Explo Farm': { passos: ['Rota fixa: vá até o mapa da rota e ligue. Ele anda pelos pontos e reinicia no fim.'] },
    'Sheep Bot': {
      slots: [[1, 'Tesoura'], [2, 'Reserva'], [3, 'Reserva']],
      passos: ['Mapa específico: 22 portões em linha à direita de onde você liga.', 'Ele abre cada portão e tosquia; troca de tesoura quando quebra.'],
    },
    '⛏️ Mine Hub': {
      slots: [[1, 'Arma'], [2, 'Escudo'], [3, 'Armadura'], [4, 'Picareta'], [5, 'Poção'], [6, 'Comida']],
      inv: 'Repair Kits em qualquer slot do inventário.',
      passos: [
        'Rota fixa numa área com lobos, ursos polares e Ice Elementals.',
        'Ele minera as pedras da rota e ataca os mobs que chegam perto.',
        'Come com fome em 65%. Toma poção com vida em 70%; em 40% toma outra na hora e só desloga se não tiver poção, se a vida continuar caindo ou chegar em 30%.',
        'Desloga com equipamento quebrado ou sem Repair Kit.',
        'Reparo no Mine Hub: "normal" repara onde estiver, como sempre fez. "Local fixo": marque um canto perto da rota com 📍 e ele vai até lá, larga cada peça, sai para o lado, repara, recolhe e equipa.',
        'Marcando "Só reparar sem gente na tela": com jogador na tela ele não larga nada; se aparecer alguém com o equipamento no chão, recolhe, equipa e só tenta de novo o tempo marcado depois que a pessoa sair.',
      ],
    },
    'Hunt Hub': {
      slots: INV_CAÇA,
      inv: 'Slot 6: qualquer item, só não deixe vazio. Comida e Repair Kits em qualquer outro slot.',
      passos: [
        'Vale para WCave, Snake Pit, Snow e Cemetery: cada um tem rota fixa no próprio mapa.',
        'O SSD também usa o slot 4 (picareta).',
        'Ele come sozinho e desloga se a vida ficar baixa, se o equipamento quebrar ou se faltar kit.',
      ],
    },
  };

  const CSS_GUIA = `
#skymer-guia{position:fixed;z-index:99999;width:330px;max-height:88vh;overflow-y:auto;overflow-x:hidden;background:var(--sk-panel);border:1px solid var(--sk-borda);border-radius:var(--sk-r4);box-shadow:var(--sk-sombra);font:12.5px var(--sk-fonte);color:var(--sk-t1);padding-bottom:14px;user-select:none;animation:sk-entra 160ms ease-out;scrollbar-width:thin;scrollbar-color:#2c3e52 transparent}
#skymer-guia *{box-sizing:border-box;font-family:var(--sk-fonte)}
#skymer-guia .g-top{display:flex;align-items:center;gap:10px;padding:11px 10px 10px 12px;background:linear-gradient(180deg,var(--sk-elev),var(--sk-panel));border-bottom:1px solid var(--sk-borda2);position:sticky;top:0;z-index:1}
#skymer-guia .g-top::before{content:'';position:absolute;left:16px;right:16px;top:0;height:1px;background:linear-gradient(90deg,transparent,var(--sk-ac2),transparent);opacity:.6}
#skymer-guia .g-top>.sk-ico{width:28px;height:28px;border-radius:var(--sk-r2);color:var(--sk-ac2);background:rgba(86,168,255,.12);box-shadow:inset 0 0 0 1px rgba(86,168,255,.28)}
#skymer-guia .g-tit{font-weight:650;font-size:14px;flex:1;min-width:0}
#skymer-guia .g-tit small{display:block;font-weight:500;color:var(--sk-t3);font-size:11px;margin-top:1px}
#skymer-guia .g-x{width:28px;height:28px;display:grid;place-items:center;border-radius:var(--sk-r1);background:transparent;border:0;color:var(--sk-t3);cursor:pointer;transition:background var(--sk-t),color var(--sk-t)}
#skymer-guia .g-x:hover{background:rgba(241,107,120,.14);color:var(--sk-err)}
#skymer-guia h4{display:flex;align-items:center;gap:8px;margin:14px 12px 8px;font-size:10.5px;color:var(--sk-t3);letter-spacing:1.1px;text-transform:uppercase;font-weight:700}
#skymer-guia h4::after{content:'';flex:1;height:1px;background:var(--sk-borda2)}
#skymer-guia .g-mapa{display:grid;gap:3px;margin:0 12px;justify-content:start;padding:6px;border-radius:var(--sk-r3);background:var(--sk-bg);border:1px solid var(--sk-borda2);width:max-content;max-width:calc(100% - 24px)}
#skymer-guia .g-cel{width:40px;height:40px;border-radius:var(--sk-r1);display:grid;place-items:center;font-size:19px;position:relative;border:1px solid rgba(255,255,255,.06)}
#skymer-guia .g-cel.vazio{border:1px dashed #1f2d3b;background:transparent!important}
#skymer-guia .g-cel .sub{position:absolute;right:1px;bottom:0;font-size:12px}
#skymer-guia .g-leg{display:flex;flex-wrap:wrap;gap:5px;margin:8px 12px 0;font-size:11px;color:var(--sk-t2)}
#skymer-guia .g-leg span{padding:2px 8px;border-radius:20px;background:var(--sk-elev);border:1px solid var(--sk-borda2)}
#skymer-guia .g-inv{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:0 12px}
#skymer-guia .g-slot{height:40px;min-width:0;border-radius:var(--sk-r1);background:var(--sk-elev);border:1px solid var(--sk-borda2);display:grid;place-items:center;font-size:10.5px;font-weight:600;color:var(--sk-t3);text-align:center;line-height:1.1;padding:10px 3px 2px;position:relative;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#skymer-guia .g-slot.usado{background:rgba(50,230,196,.1);border-color:rgba(50,230,196,.55);color:var(--sk-t1)}
#skymer-guia .g-slot .n{position:absolute;top:2px;left:5px;font-size:9px;font-weight:500;color:var(--sk-t3)}
#skymer-guia .g-txt{margin:8px 12px 0;color:var(--sk-t2);line-height:1.5}
#skymer-guia ol{margin:0 12px 0 30px;padding:0;line-height:1.55;color:var(--sk-t1)}
#skymer-guia li{margin-bottom:5px;padding-left:2px}
#skymer-guia li::marker{color:var(--sk-ac);font-weight:700}
#skymer-guia .g-obs{display:flex;gap:8px;align-items:flex-start;margin:12px 12px 0;padding:9px 10px;border-radius:var(--sk-r2);background:rgba(229,182,91,.08);border:1px solid rgba(229,182,91,.28);color:#efd59c;font-size:12px;line-height:1.45}
#skymer-guia .g-obs .sk-ico{color:var(--sk-warn);margin-top:1px}`;
  let guiaPanel = null;
  function fecharGuia() { if (guiaPanel) { guiaPanel.remove(); guiaPanel = null; } }
  function abrirGuia(label) {
    const g = GUIAS[label];
    if (!g) return;
    const mesmo = guiaPanel && guiaPanel.dataset.label === label;
    fecharGuia();
    if (mesmo) return;
    if (!document.getElementById('skymer-guia-css')) {
      const st = el('style'); st.id = 'skymer-guia-css'; st.textContent = CSS_GUIA; document.head.appendChild(st);
    }
    guiaPanel = el('div');
    guiaPanel.id = 'skymer-guia';
    guiaPanel.dataset.label = label;
    const largura = g.mapa ? Math.max(330, g.mapa[0].length * 43 + 30) : 330;
    guiaPanel.style.width = largura + 'px';
    const r = panel ? panel.getBoundingClientRect() : { left: 10, right: 10, top: 60 };
    const esq = r.right + largura + 10 > window.innerWidth ? Math.max(0, r.left - largura - 8) : r.right + 8;
    guiaPanel.style.left = esq + 'px';
    guiaPanel.style.top = Math.max(0, r.top) + 'px';
    const top = el('div', 'g-top');
    const tit = el('div', 'g-tit', 'Como montar: ' + label.replace(/^[^A-Za-z0-9À-ú]+/, ''));
    const x = el('button', 'g-x');
    x.innerHTML = SK.icone('x', 16);
    x.onclick = fecharGuia;
    top.append(SK.ic('livro', 16), tit, x);
    guiaPanel.append(top);
    if (g.mapa) {
      guiaPanel.append(el('h4', null, 'No mapa'));
      const grid = el('div', 'g-mapa');
      grid.style.gridTemplateColumns = `repeat(${g.mapa[0].length}, 40px)`;
      const usados = [];
      g.mapa.forEach(linha => linha.forEach(cod => {
        const partes = COMBO[cod] || [cod];
        const base = LEGENDA[partes[0]] || LEGENDA['.'];
        const c = el('div', 'g-cel' + (cod === '.' ? ' vazio' : ''), base[0]);
        c.style.background = base[2];
        if (partes[1]) {
          const sub = LEGENDA[partes[1]];
          c.append(el('span', 'sub', sub[0]));
          c.title = base[1] + ' + ' + sub[1];
        } else c.title = base[1];
        partes.forEach(pc => { if (pc !== '.' && !usados.includes(pc)) usados.push(pc); });
        grid.append(c);
      }));
      guiaPanel.append(grid);
      const leg = el('div', 'g-leg');
      usados.forEach(pc => leg.append(el('span', null, LEGENDA[pc][0] + ' ' + LEGENDA[pc][1])));
      guiaPanel.append(leg);
    }
    if (g.slots || g.inv) guiaPanel.append(el('h4', null, 'Inventário'));
    if (g.slots) {
      const inv = el('div', 'g-inv');
      for (let i = 1; i <= 8; i++) {
        const uso = g.slots.find(sl => sl[0] === i);
        const sl = el('div', 'g-slot' + (uso ? ' usado' : ''), uso ? uso[1] : '');
        sl.append(el('span', 'n', String(i)));
        inv.append(sl);
      }
      guiaPanel.append(inv);
    }
    if (g.inv) guiaPanel.append(el('div', 'g-txt', g.inv));
    if (g.passos) {
      guiaPanel.append(el('h4', null, 'Passo a passo'));
      const ol = el('ol');
      g.passos.forEach(p => ol.append(el('li', null, p)));
      guiaPanel.append(ol);
    }
    if (g.obs) { const ob = el('div', 'g-obs'); ob.append(SK.ic('sino', 14), el('span', null, g.obs)); guiaPanel.append(ob); }
    document.body.appendChild(guiaPanel);
  }

  let abaAtual = Math.min(ABAS.length - 1, Math.max(0, parseInt(localStorage.getItem('dsk_hub_aba') || '0', 10) || 0));
  let editando = null;
  let limparEventos = null;

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }

  function isolarTeclado(e) {
    ['keydown', 'keyup', 'keypress'].forEach(t => e.addEventListener(t, ev => ev.stopPropagation()));
  }

  function createPanel() {
    if (panel) { removePanel(); return; }
    if (!document.getElementById('skymer-hub-css')) {
      const st = el('style'); st.id = 'skymer-hub-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    panel = el('div');
    panel.id = 'skymer-hub';
    let pos = null;
    try { pos = JSON.parse(localStorage.getItem('dsk_hub_pos') || 'null'); } catch (_) {}
    const px = Math.min(Math.max(0, pos?.x ?? 10), window.innerWidth - 120);
    const py = Math.min(Math.max(0, pos?.y ?? 60), window.innerHeight - 60);
    panel.style.left = px + 'px';
    panel.style.top = py + 'px';
    if (pos?.w) panel.style.width = pos.w + 'px';
    if (pos?.h) panel.style.height = pos.h + 'px';
    const salvarPos = () => {
      if (!panel) return;
      const r = panel.getBoundingClientRect();
      try { localStorage.setItem('dsk_hub_pos', JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) })); } catch (_) {}
    };

    const top = el('div', 'sk-top');
    const ativos = el('span', 'sk-ativos');
    const fechar = el('button', 'sk-x');
    fechar.innerHTML = SK.icone('x', 16);
    fechar.title = 'Fechar (/hub)';
    fechar.onclick = () => removePanel();
    const logo = el('div', 'sk-logo');
    logo.innerHTML = SK.emblema(36);
    const marca = el('div', 'sk-marca');
    const tt = el('span', 'sk-title');
    tt.innerHTML = 'Skymer <b>Mod</b>';
    marca.append(tt, el('span', 'sk-ver', 'v' + SKYMER_VERSAO));
    top.append(logo, marca, ativos, fechar);

    const buscaW = el('div', 'sk-buscaw');
    const busca = el('input', 'sk-busca');
    busca.placeholder = 'Buscar função…';
    isolarTeclado(busca);
    const limparBusca = el('button', 'sk-limpar');
    limparBusca.innerHTML = SK.icone('x', 14);
    limparBusca.title = 'Limpar busca';
    limparBusca.onclick = () => { busca.value = ''; buscaW.classList.remove('tem'); editando = null; render(); busca.focus(); };
    busca.oninput = () => { buscaW.classList.toggle('tem', !!busca.value); editando = null; render(); };
    buscaW.append(SK.ic('busca', 15), busca, limparBusca);

    const tabs = el('div', 'sk-tabs');
    const tabEls = ABAS.map((nome, i) => {
      const t = el('button', 'sk-tab');
      t.title = ABA_NOME[i];
      t.onclick = () => {
        abaAtual = i; editando = null; busca.value = '';
        try { localStorage.setItem('dsk_hub_aba', String(i)); } catch (_) {}
        render();
      };
      tabs.append(t);
      return t;
    });

    const lista = el('div', 'sk-lista');
    const pe = el('div', 'sk-pe');
    const doar = el('button', 'sk-doar');
    doar.innerHTML = SK.icone('coracao', 14) + '<span>Apoie</span>';
    doar.title = 'Apoie o Skymer: ' + DOAR_URL;
    doar.onclick = () => { window.open(DOAR_URL, '_blank'); };
    pe.append(doar);

    let linhas = [];
    let infoEditor = null;

    function render() {
      lista.textContent = '';
      linhas = [];
      infoEditor = null;
      const q = busca.value.trim().toLowerCase();
      tabEls.forEach((t, i) => t.classList.toggle('on', !q && i === abaAtual));
      if (!q && abaAtual === ABAS.length - 1) lista.append(criarAparencia());
      let achou = 0;
      SECTIONS.forEach((sec, si) => {
        if (!q && si !== abaAtual) return;
        const itens = sec.items.filter(it => !q || it.label.toLowerCase().includes(q));
        if (!itens.length) return;
        if (q) lista.append(el('div', 'sk-grupo', ABA_NOME[si]));
        itens.forEach(it => { achou++; criarLinha(it); });
      });
      if (!achou) {
        const v = el('div', 'sk-vazio');
        v.append(SK.ic('busca', 22), el('span', null, 'Nada encontrado'));
        lista.append(v);
      }
      atualizar();
    }

    function criarAparencia() {
      const box = el('div', 'sk-aparencia');
      box.onclick = e => e.stopPropagation();
      const l1 = el('div', 'l1');
      const v = el('span', 'v', SK.opacidade() + '%');
      l1.append(SK.ic('paleta', 15), el('span', null, 'Opacidade dos painéis'), v);
      const r = el('input'); r.type = 'range'; r.min = '35'; r.max = '100'; r.step = '5'; r.value = String(SK.opacidade());
      r.oninput = () => { v.textContent = r.value + '%'; SK.aplicarOpacidade(parseInt(r.value, 10)); };
      box.append(l1, r, el('div', 'd', 'Deixa o Hub e as janelas do mod transparentes para ver o jogo atrás. Ao passar o mouse por cima a janela volta a ficar sólida.'));
      return box;
    }

    function criarLinha(it) {
      const row = el('div', 'sk-row');
      const nome = nomeLimpo(it.label);
      const ri = el('span', 'sk-ri');
      ri.innerHTML = SK.icone(ICONE_ITEM[nome] || 'dot', 16);
      row.append(ri, el('span', 'sk-nome', nome));
      row.title = nome;
      const acoes = el('span', 'sk-acoes');
      if (GUIAS[it.label]) {
        const aj = el('span', 'sk-ajuda');
        aj.innerHTML = SK.icone('ajuda', 15);
        aj.title = 'Como montar';
        aj.onclick = e => { e.stopPropagation(); abrirGuia(it.label); };
        acoes.append(aj);
      }
      let metaBtn = null;
      if (META_BOTS.has(it.label)) {
        metaBtn = el('span', 'sk-meta');
        metaBtn.title = 'Meta: desliga este bot quando a skill chegar no nível / % escolhido';
        metaBtn.onclick = e => { e.stopPropagation(); editando = editando === it.label ? null : it.label; render(); };
        acoes.append(metaBtn);
      }
      row.append(acoes);
      if (PAINEIS.has(it.label)) {
        const ab = el('span', 'sk-abrir');
        ab.innerHTML = '<span>abrir</span>' + SK.icone('seta', 13);
        row.append(ab);
      } else row.append(el('span', 'sk-sw'));
      if (PAINEIS.has(it.label)) row.classList.add('painel');
      row.onclick = () => { try { it.toggle(); } catch (_) {} setTimeout(atualizar, 150); };
      lista.append(row);
      linhas.push({ it, row, metaBtn });
      if (editando === it.label) lista.append(criarEditor(it));
    }

    function criarEditor(it) {
      const m = metas[it.label] || {};
      const ed = el('div', 'sk-ed');
      ed.onclick = e => e.stopPropagation();
      isolarTeclado(ed);
      const tit = el('div', 'tit');
      tit.append(SK.ic('alvo', 15), el('span', null, 'Meta de ' + nomeLimpo(it.label)));
      ed.append(tit);
      const inNivel = el('input'); inNivel.type = 'number'; inNivel.min = '1'; inNivel.max = '200';
      inNivel.value = m.nivel || ''; inNivel.placeholder = 'ex: 50';
      const inPct = el('input'); inPct.type = 'number'; inPct.min = '0'; inPct.max = '100';
      inPct.value = m.pct || ''; inPct.placeholder = 'vazio = assim que chegar no nível';
      const inSkill = el('input'); inSkill.type = 'text';
      inSkill.value = m.skill || '';
      inSkill.placeholder = m.auto ? `automático (${m.auto})` : 'automático (a que estiver subindo)';
      const dl = el('datalist'); dl.id = 'skymer-dl-skills';
      Object.keys(jv.skills || {}).sort().forEach(k => { const o = el('option'); o.value = k; dl.append(o); });
      inSkill.setAttribute('list', dl.id);
      const chkLbl = el('label', 'lin');
      const chk = el('input'); chk.type = 'checkbox'; chk.checked = !!m.deslogar;
      chkLbl.append(chk, document.createTextNode('Deslogar ao atingir'));
      infoEditor = { div: el('div', 'info'), m, inSkill };
      const acoes = el('div', 'acoes');
      const limpar = el('button', 'sk-btn', 'Remover meta');
      const salvar = el('button', 'sk-btn pri', 'Salvar');
      limpar.onclick = () => {
        delete metas[it.label]; salvarMetas(); editando = null; render();
        dsk.localMsg(`🎯 Meta de ${it.label} removida`, '#8fa3b3');
      };
      salvar.onclick = () => {
        const nivel = parseInt(inNivel.value, 10);
        if (!(nivel > 0)) { inNivel.focus(); return; }
        const pct = Math.max(0, Math.min(100, parseFloat(inPct.value) || 0));
        metas[it.label] = { nivel, pct, skill: inSkill.value.trim().toLowerCase(), deslogar: chk.checked, auto: m.auto };
        salvarMetas(); editando = null; render();
        dsk.localMsg(`🎯 Meta: ${it.label} até nível ${nivel}${pct ? ` e ${pct}% da barra` : ''}${chk.checked ? ', depois desloga' : ''}`, '#01ffe6');
      };
      acoes.append(limpar, salvar);
      ed.append(el('span', null, 'Nível'), inNivel, el('span', null, '% da barra'), inPct, el('span', null, 'Skill'), inSkill, dl, chkLbl, infoEditor.div, acoes);
      atualizarInfo();
      return ed;
    }

    function atualizarInfo() {
      if (!infoEditor) return;
      const sk = infoEditor.inSkill.value.trim().toLowerCase() || infoEditor.m.auto || skillName;
      const nv = nivelDe(sk), p = pctDe(sk);
      infoEditor.div.textContent = sk
        ? `Agora: ${sk}, nível ${nv ?? '?'}${p !== undefined ? `, ${Math.floor(p)}% da barra` : ''}`
        : 'Ligue o bot: a skill que subir é usada automaticamente.';
    }

    function atualizar() {
      linhas.forEach(({ it, row, metaBtn }) => {
        let on = false;
        try { on = !!it.state(); } catch (_) {}
        row.classList.toggle('ativo', on);
        const ab = row.querySelector('.sk-abrir > span');
        if (ab && ab.textContent !== (on ? 'aberto' : 'abrir')) ab.textContent = on ? 'aberto' : 'abrir';
        if (metaBtn) {
          const m = metas[it.label];
          const txt = m?.nivel ? `${m.nivel}${m.pct ? ' · ' + m.pct + '%' : ''}` : '';
          if (metaBtn.dataset.t !== txt || !metaBtn.firstChild) {
            metaBtn.dataset.t = txt;
            metaBtn.innerHTML = SK.icone('alvo', 14) + '<span></span>';
            metaBtn.lastChild.textContent = txt || 'meta';
          }
          metaBtn.classList.toggle('def', !!m?.nivel);
        }
      });
      let total = 0;
      SECTIONS.forEach((sec, i) => {
        let c = 0;
        sec.items.forEach(it => { if (NAO_CONTA.has(it.label) || PAINEIS.has(it.label)) return; try { if (it.state()) c++; } catch (_) {} });
        total += c;
        const t = tabEls[i];
        if (t.dataset.n !== String(c)) {
          t.dataset.n = String(c);
          t.innerHTML = SK.icone(ABA_ICONE[i], 17) + '<span></span>';
          t.lastChild.textContent = ABA_NOME[i];
          if (c) t.append(el('span', 'n', String(c)));
        }
      });
      ativos.textContent = total ? `${total} ativo${total > 1 ? 's' : ''}` : 'parado';
      ativos.classList.toggle('zero', !total);
      atualizarInfo();
    }

    let arrastando = false, ox = 0, oy = 0;
    const xy = e => (e.touches?.[0] ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY });
    const inicio = e => {
      if (e.target.closest('button')) return;
      e.preventDefault();
      const p = xy(e), r = panel.getBoundingClientRect();
      arrastando = true; ox = p.x - r.left; oy = p.y - r.top;
    };
    const mover = e => {
      if (!arrastando || !panel) return;
      const p = xy(e);
      panel.style.left = Math.min(Math.max(0, p.x - ox), window.innerWidth - 60) + 'px';
      panel.style.top = Math.min(Math.max(0, p.y - oy), window.innerHeight - 40) + 'px';
    };
    const fim = () => { if (arrastando) { arrastando = false; salvarPos(); } };
    top.addEventListener('mousedown', inicio);
    top.addEventListener('touchstart', inicio, { passive: false });
    window.addEventListener('mousemove', mover);
    window.addEventListener('touchmove', mover, { passive: false });
    window.addEventListener('mouseup', fim);
    window.addEventListener('touchend', fim);
    let tSalvar = 0;
    const ro = new ResizeObserver(() => { clearTimeout(tSalvar); tSalvar = setTimeout(salvarPos, 400); });
    ro.observe(panel);
    limparEventos = () => {
      window.removeEventListener('mousemove', mover);
      window.removeEventListener('touchmove', mover);
      window.removeEventListener('mouseup', fim);
      window.removeEventListener('touchend', fim);
      ro.disconnect();
    };

    panel.append(top, buscaW, tabs, lista, pe);
    document.body.appendChild(panel);
    render();
    refreshInterval = setInterval(() => { if (panel) atualizar(); }, 600);
  }

  function removePanel() {
    clearInterval(refreshInterval);
    refreshInterval = null;
    if (limparEventos) { limparEventos(); limparEventos = null; }
    fecharGuia();
    editando = null;
    if (panel) { panel.remove(); panel = null; }
  }

  dsk.setCmd('/hub', () => {
    if (panel) {
      removePanel();
      dsk.localMsg('Hub: Fechado', '#f55');
    } else {
      createPanel();
      dsk.localMsg('Hub: Aberto', '#5f5');
    }
  });

})();

function skMiniPainel(id, titulo, icone, montar) {
  let painel = null, timer = null, soltarEventos = null;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  function fechar() {
    clearInterval(timer); timer = null;
    if (soltarEventos) { soltarEventos(); soltarEventos = null; }
    if (painel) { painel.remove(); painel = null; }
  }
  function abrir() {
    if (painel) { fechar(); return; }
    if (!document.getElementById(id + '-css') && dsk.painelCss) {
      const st = el('style'); st.id = id + '-css'; st.textContent = dsk.painelCss(id); document.head.appendChild(st);
    }
    painel = el('div'); painel.id = id;
    const hub = document.getElementById('skymer-hub');
    const r = hub ? hub.getBoundingClientRect() : { right: 10, top: 60, left: 10 };
    painel.style.left = (r.right + 330 > window.innerWidth ? Math.max(0, r.left - 328) : r.right + 8) + 'px';
    painel.style.top = Math.max(0, r.top) + 'px';
    painel.style.width = '320px';
    ['keydown', 'keyup', 'keypress'].forEach(ev => painel.addEventListener(ev, e => e.stopPropagation()));
    const top = el('div', 'p-top');
    const x = el('button', 'p-x'); x.innerHTML = SK.icone('x', 16); x.onclick = () => fechar();
    const tit = el('span', 'p-tit'); tit.append(SK.ic(icone, 16), el('span', null, titulo));
    top.append(tit, x);
    const corpo = el('div', 'p-corpo');
    painel.append(top, corpo);
    const atualizar = montar(corpo, el) || (() => {});
    document.body.appendChild(painel);
    let arr = null;
    top.addEventListener('mousedown', ev => {
      if (ev.target.closest('button')) return;
      const b = painel.getBoundingClientRect();
      arr = { ox: ev.clientX - b.left, oy: ev.clientY - b.top };
      ev.preventDefault();
    });
    const mover = ev => { if (arr && painel) { painel.style.left = (ev.clientX - arr.ox) + 'px'; painel.style.top = (ev.clientY - arr.oy) + 'px'; } };
    const soltar = () => { arr = null; };
    window.addEventListener('mousemove', mover);
    window.addEventListener('mouseup', soltar);
    soltarEventos = () => { window.removeEventListener('mousemove', mover); window.removeEventListener('mouseup', soltar); };
    const tick = () => { if (painel) { try { atualizar(); } catch (_) {} } };
    tick();
    timer = setInterval(tick, 1000);
  }
  return abrir;
}

function skBotaoLigar(el, cmd, ligado) {
  const b = el('button', 'p-ligar');
  b.onclick = () => { dsk.commands[cmd](); setTimeout(() => b.atualizar(), 120); };
  b.atualizar = () => { const on = ligado(); b.textContent = on ? '■ Desligar' : '▶ Ligar aqui'; b.classList.toggle('on', on); };
  b.atualizar();
  return b;
}

function skNoJogo() { return typeof myself !== 'undefined' && !!myself && game_state === 2; }

dsk.radar = {
  enabled: false,
  intervalo: null,
  textos: []
};

const RADAR_NOMES = {
  'Stairs Up': 'Escada Up', 'Stairway': 'Escada Down', 'Hole': 'Buraco', 'Odd Chest': 'Baú Chaos', 'Treasure Chest': 'Baú',
  'Deep Recall': 'Recall', 'Glowing Altar': 'Glow Altar', 'Altar': 'Altar', 'Shiny Rock': 'Gold Stone',
};
const RADAR_CATS = [
  { k: 'escadas', nome: 'Escadas e buracos', cor: 0x9CC7FF, teste: o => /^(Stairs Up|Stairway|Hole)$/.test(o.name) },
  { k: 'baus', nome: 'Baús', cor: 0xE5B65B, teste: o => /^(Odd Chest|Treasure Chest)$/.test(o.name) },
  { k: 'altares', nome: 'Altares e Recall', cor: 0xC4B2FF, teste: o => /^(Altar|Glowing Altar|Deep Recall)$/.test(o.name) },
  { k: 'mining', nome: 'Mineração (Gold Stone, minérios)', cor: 0xE8C08A, teste: o => o.name === 'Shiny Rock' || /\bore\b|vein|nugget/i.test(o.name) },
  { k: 'jogadores', nome: 'Jogadores', cor: 0xFF8A95, jogador: true },
];
const radarCfg = (() => {
  let s = null;
  try { s = JSON.parse(localStorage.getItem('dsk_radar_cats') || 'null'); } catch (_) {}
  const c = {};
  RADAR_CATS.forEach(cat => { c[cat.k] = s && s[cat.k] !== undefined ? !!s[cat.k] : cat.k !== 'jogadores'; });
  return c;
})();
dsk.radarCfg = radarCfg;

function radarJogadores() {
  const lista = [];
  for (const i in mobs.items) {
    const m = mobs.items[i];
    if (!m || m === myself || m.name === myself.name) continue;
    if (!(m.id?.toString() in player_dict || xPlyrTest(m))) continue;
    lista.push(m);
  }
  return lista;
}
function radarColetar() {
  const itens = [];
  if (!myself) return itens;
  const objs = RADAR_CATS.filter(c => !c.jogador && radarCfg[c.k]);
  if (objs.length) {
    for (const o of objects.items) {
      if (!o || !o.name) continue;
      const cat = objs.find(c => c.teste(o));
      if (!cat) continue;
      const nome = RADAR_NOMES[o.name] || o.name;
      itens.push({ txt: nome, x: o.x, y: o.y, cor: cat.cor });
    }
  }
  if (radarCfg.jogadores) {
    const cat = RADAR_CATS.find(c => c.jogador);
    radarJogadores().forEach(m => itens.push({ txt: 'Jogador ' + (m.name || '?'), x: m.x, y: m.y, cor: cat.cor }));
  }
  itens.forEach(it => { it.d = Math.round(xGetDistance(myself.x, myself.y, it.x, it.y)); });
  itens.sort((a, b) => a.d - b.d);
  return itens.slice(0, 30);
}

dsk.setCmd('/radar', () => {
  dsk.radar.enabled = !dsk.radar.enabled;
  if (dsk.radar.enabled) {
    dsk.radar.start();
    dsk.localMsg('Radar: Ativado', '#5f5');
  } else {
    dsk.radar.stop();
    dsk.localMsg('Radar: Desativado', '#f55');
  }
});

dsk.radar.start = () => {
  clearInterval(dsk.radar.intervalo);
  dsk.radar.intervalo = setInterval(dsk.radar.renderizar, 1000);
};
dsk.radar.stop = () => {
  clearInterval(dsk.radar.intervalo);
  dsk.radar.intervalo = null;
  dsk.radar.limpar();
};
dsk.radar.limpar = () => {
  dsk.radar.textos.forEach(txt => { try { ui_container.removeChild(txt); } catch (_) {} });
  dsk.radar.textos = [];
};
dsk.radar.renderizar = () => {
  dsk.radar.limpar();
  if (dskPaused || !myself || game_state !== 2) return;
  radarColetar().forEach((it, i) => {
    const texto = jv.text(` ${it.txt} ${it.x} ${it.y} (${it.d})`, {
      font: "11px Verdana",
      fill: it.cor,
      lineJoin: "round",
      stroke: jv.color_dark,
      strokeThickness: 4,
      align: "right"
    });
    texto.x = 420;
    texto.y = 30 + i * 18;
    ui_container.addChild(texto);
    dsk.radar.textos.push(texto);
  });
};

dsk.radarPainel = skMiniPainel('skymer-radar', 'Radar', 'radar', (corpo, el) => {
  const ligar = skBotaoLigar(el, '/radar', () => !!dsk.radar.enabled);
  const cx = el('div', 'p-caixa');
  cx.append(el('div', 'p-info', 'O que mostrar'));
  const contagem = {};
  RADAR_CATS.forEach(cat => {
    const lin = el('div', 'p-lin');
    const nome = el('span', null, cat.nome);
    nome.style.color = '#' + cat.cor.toString(16).padStart(6, '0');
    const n = el('span', 'p-val', '');
    contagem[cat.k] = n;
    const sw = SK.toggle(radarCfg[cat.k], v => {
      radarCfg[cat.k] = v;
      try { localStorage.setItem('dsk_radar_cats', JSON.stringify(radarCfg)); } catch (_) {}
      if (dsk.radar.enabled) dsk.radar.renderizar();
    });
    lin.append(nome, n, sw);
    cx.append(lin);
  });
  corpo.append(ligar, cx,
    el('div', 'p-info', 'Mostra no canto da tela o nome, a coordenada e a distância (entre parênteses) do que estiver perto, do mais perto para o mais longe. Jogadores: só os que o jogo já carregou, mais ou menos a área da tela.'));
  return () => {
    ligar.atualizar();
    if (!skNoJogo()) return;
    RADAR_CATS.forEach(cat => {
      const qt = cat.jogador ? radarJogadores().length : objects.items.filter(o => o && o.name && cat.teste(o)).length;
      contagem[cat.k].textContent = String(qt);
    });
  };
});

dsk.setCmd('/perto', () => {
  if (!myself) return;
  const lista = objects.items
    .filter(o => o && o.name && Math.abs(o.x - myself.x) <= 10 && Math.abs(o.y - myself.y) <= 10)
    .sort((a, b) => (Math.abs(a.x - myself.x) + Math.abs(a.y - myself.y)) - (Math.abs(b.x - myself.x) + Math.abs(b.y - myself.y)));
  const vistos = new Set();
  let n = 0;
  for (const o of lista) {
    const k = o.name + o.x + ',' + o.y;
    if (vistos.has(k)) continue;
    vistos.add(k);
    dsk.localMsg(`${o.name} (${o.x}, ${o.y}) spr ${o.sprite}`, '#9cf');
    if (++n >= 25) break;
  }
  if (!n) dsk.localMsg('Nada com nome por perto (10 tiles).', '#fa5');
});

dsk.knit = {
  enabled: false,
  loop: null
};

criarBot({ chave: 'knit', nome: 'KnitBot', cmd: '/knit', skills: ['knitting'], intervalo: 50,
  aoDesligar: () => { dsk.knit.stop(); },
  passo: () => KnitBot() });

dsk.knit.start = () => {

  (function loop() {
    if (!dsk.knit.enabled) return;
    KnitBot();
    dsk.knit.loop = requestAnimationFrame(loop);
  })();
};

dsk.knit.stop = () => {
  if (dsk.knit.loop) {
    cancelAnimationFrame(dsk.knit.loop);
    dsk.knit.loop = null;
  }
};

async function KnitBot() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
    if (currentLevel > 0 && skillLevel >= currentLevel && ['knitting'].includes(skillName)) {
        await xDelay(1000);
        dsk.knit.enabled = false;
        dsk.localMsg('Knit: Desativado', '#f55');
    return;
        }

  if (xIfChatHas("Click the Knit button")) {
    xDoClearChat("Click the Knit button");
    await xDoKeyUp(6);
    await xDelay(400);
    jv.build_dialog.info.use.on_click();
    await xDelay(400);
  }

  if (xIfChatHas("You are all ready to knit")) {
    xDoClearChat("You are all ready to knit");
    await xDoKeyDown(6);
    await xDelay(400);
  }

  if (xIfChatHas("You are working on")) {
    xDoClearChat("You are working on");
    if (keySpace.isDown == false) {
      await xDoKeyDown(6);
    }
  }
}

dsk.cavar = {
  enabled: false,
  dir: null
};

const CAVAR_NOMES = ['cima', 'direita', 'baixo', 'esquerda'];
const CAVAR_DX = [0, 1, 0, -1];
const CAVAR_DY = [-1, 0, 1, 0];
const cavarCfg = {
  dir: (() => { const v = parseInt(localStorage.getItem('dsk_cavar_dir'), 10); return v >= 0 && v <= 3 ? v : -1; })(),
  kit: (() => { const v = parseInt(localStorage.getItem('dsk_cavar_kit'), 10); return v >= 0 && v <= 3 ? v : 2; })(),
};
dsk.cavarCfg = cavarCfg;

function cavarKitBom() {
  for (let i in inv) {
    if (inv[i]?.sprite === 719 && inv[i].equip !== 2) return parseInt(i);
  }
}

async function cavarPegarPa(e) {
  await xDoPickUp();
  await xDelay(450);
  const slot = e.pa !== undefined ? xGetSlotByID(e.pa) : 0;
  if (slot !== undefined && slot !== 0) { await xDoSwapSlot(slot + 1, 1); await xDelay(300); }
  if (inv[0]?.sprite !== undefined && inv[0].equip !== 1) { await xDoUseSlot(0); await xDelay(350); }
}

async function cavarReparar(bot, e) {
  const kd = cavarCfg.kit;
  const kx = e.x + CAVAR_DX[kd], ky = e.y + CAVAR_DY[kd];
  await xDoKeyUp(6);
  await xDelay(350);
  if (!xGetGroundItemByPos(kx, ky, [719])) {
    bot.avisar(`não achei Repair Kit no chão do tile de ${CAVAR_NOMES[kd]}`, '#f55', 15000);
    return;
  }
  e.pa = inv[0].sprite;
  e.reparando = true;
  await xDoDropSlot(1, 1);
  await xDelay(600);
  await xDoMove(kx, ky);
  await xDelay(700);
  if (myself.x !== kx || myself.y !== ky) {
    await xDoMove(e.x, e.y);
    await xDelay(700);
    await cavarPegarPa(e);
    e.reparando = false;
    bot.avisar(`não consegui andar até o kit (${CAVAR_NOMES[kd]})`, '#f55', 15000);
    return;
  }
  await xDoChangeDir((kd + 2) % 4);
  await xDoClearChat('is in perfect condition');
  let pronto = false;
  for (let t = 0; t < 250 && bot.enabled; t++) {
    const slot = cavarKitBom();
    if (slot === undefined) {
      if (!xGetGroundItemByPos(kx, ky, [719])) { bot.avisar('acabaram os Repair Kits do chão', '#f55', 15000); break; }
      await xDoPickUp();
      await xDelay(500);
      continue;
    }
    if (inv[slot].equip !== 1) { await xDoUseSlot(slot); await xDelay(400); continue; }
    if (xIfChatHas('is in perfect condition')) { pronto = true; break; }
    await xDoKeyPress(6, 189);
    await xDelay(400);
  }
  await xDoClearChat('is in perfect condition');
  await xDoKeyUp(6);
  for (let i = 0; i < 4; i++) {
    const slot = cavarKitBom();
    if (slot === undefined) break;
    await xDoDropSlot(1, slot + 1);
    await xDelay(450);
  }
  await xDoMove(e.x, e.y);
  await xDelay(700);
  await cavarPegarPa(e);
  await xDoChangeDir(e.dir);
  e.reparando = false;
  if (!pronto && bot.enabled) bot.avisar('a pá não chegou em 100%, vou tentar de novo quando precisar', '#fa5', 15000);
}

async function cavarPasso(bot, e) {
  if (e.x === undefined) {
    e.x = myself.x; e.y = myself.y;
    e.dir = cavarCfg.dir >= 0 ? cavarCfg.dir : myself.dir;
    if (bot.dir !== null && bot.dir !== undefined) e.dir = bot.dir;
  }
  const s = inv[0];
  if (s?.sprite !== undefined && s.equip === 2) { await cavarReparar(bot, e); return; }
  if (myself.x !== e.x || myself.y !== e.y) {
    await xDoKeyUp(6);
    await xDoMove(e.x, e.y);
    await xDelay(600);
    return;
  }
  if (!s || s.sprite === undefined) { await xDoKeyUp(6); bot.avisar('slot 1 vazio: coloque a pá (Shovel) no slot 1', '#f55', 15000); return; }
  if (s.sprite === 719) { await xDoKeyUp(6); bot.avisar('o slot 1 está com Repair Kit, coloque a pá no slot 1', '#f55', 15000); return; }
  if (s.equip !== 1) { await xDoKeyUp(6); await xDoUseSlot(0); await xDelay(350); return; }
  if (myself.dir !== e.dir) { await xDoKeyUp(6); await xDoChangeDir(e.dir); return; }
  if (!keySpace.isDown) await xDoKeyDown(6);
}

criarBot({ chave: 'cavar', nome: 'Digging', cmd: '/cavar', skills: ['digging'], reparo: false, intervalo: 400,
  aoLigar: (bot, e, ctx) => {
    const mapa = { up: 0, right: 1, down: 2, left: 3, cima: 0, direita: 1, baixo: 2, esquerda: 3 };
    const d = mapa[(ctx || '').trim().toLowerCase()];
    bot.dir = d !== undefined ? d : null;
  },
  aoDesligar: () => { xDoKeyUp(6); },
  detalhe: (bot) => {
    const d = bot.dir ?? (cavarCfg.dir >= 0 ? cavarCfg.dir : null);
    return `(parado, cavando ${d !== null ? 'para ' + CAVAR_NOMES[d] : 'para onde estiver olhando'}, kit à ${CAVAR_NOMES[cavarCfg.kit]})`;
  },
  passo: (bot, e) => cavarPasso(bot, e) });

(function () {
  let painel = null, timer = null, soltarEventos = null;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  function fechar() {
    clearInterval(timer); timer = null;
    if (soltarEventos) { soltarEventos(); soltarEventos = null; }
    if (painel) { painel.remove(); painel = null; }
  }
  function abrir() {
    if (painel) { fechar(); return; }
    if (!document.getElementById('skymer-cavar-css') && dsk.painelCss) {
      const st = el('style'); st.id = 'skymer-cavar-css'; st.textContent = dsk.painelCss('skymer-cavar'); document.head.appendChild(st);
    }
    painel = el('div'); painel.id = 'skymer-cavar';
    const hub = document.getElementById('skymer-hub');
    const r = hub ? hub.getBoundingClientRect() : { right: 10, top: 60, left: 10 };
    painel.style.left = (r.right + 310 > window.innerWidth ? Math.max(0, r.left - 308) : r.right + 8) + 'px';
    painel.style.top = Math.max(0, r.top) + 'px';
    ['keydown', 'keyup', 'keypress'].forEach(ev => painel.addEventListener(ev, e => e.stopPropagation()));
    const top = el('div', 'p-top');
    const x = el('button', 'p-x'); x.innerHTML = SK.icone('x', 16); x.onclick = () => fechar();
    const tit = el('span', 'p-tit'); tit.append(SK.ic('pa', 16), el('span', null, 'Digging'));
    top.append(tit, x);
    const corpo = el('div', 'p-corpo');
    const ligar = el('button', 'p-ligar');
    ligar.onclick = () => { dsk.commands['/cavar'](); setTimeout(atualizar, 100); };

    function grupo(titulo, opcoes, atual, aoEscolher) {
      const cx = el('div', 'p-caixa');
      cx.append(el('div', 'p-info', titulo));
      const b = el('div', 'p-btns');
      const bts = opcoes.map(([v, nome]) => {
        const bt = el('button', 'p-b', nome);
        bt.onclick = () => { aoEscolher(v); bts.forEach(o => o.classList.toggle('sel', o === bt)); atualizar(); };
        bt.classList.toggle('sel', v === atual);
        b.append(bt);
        return bt;
      });
      cx.append(b);
      return cx;
    }
    const gDir = grupo('Cavar para', [[-1, 'Olhando'], [0, 'Cima'], [1, 'Direita'], [2, 'Baixo'], [3, 'Esquerda']], cavarCfg.dir,
      v => { cavarCfg.dir = v; localStorage.setItem('dsk_cavar_dir', String(v)); });
    const gKit = grupo('Repair Kits no chão ao lado, em', [[0, 'Cima'], [1, 'Direita'], [2, 'Baixo'], [3, 'Esquerda']], cavarCfg.kit,
      v => { cavarCfg.kit = v; localStorage.setItem('dsk_cavar_kit', String(v)); });
    const infoVer = el('div', 'p-info');
    const cxVer = el('div', 'p-caixa');
    cxVer.append(el('div', 'p-info', 'O que ele está vendo'), infoVer);
    corpo.append(ligar, gDir, gKit, cxVer,
      el('div', 'p-info', 'Pá no slot 1. Fique no lugar e ligue: ele fica parado cavando o tile da frente. Quando a pá quebra, ele larga a pá, dá 1 passo até os kits, vira para a pá, conserta até 100% (se o kit quebrar pega outro), larga o kit no mesmo lugar, volta, pega a pá e continua.'));
    painel.append(top, corpo);
    document.body.appendChild(painel);

    let arr = null;
    top.addEventListener('mousedown', ev => {
      if (ev.target.closest('button')) return;
      const b = painel.getBoundingClientRect();
      arr = { ox: ev.clientX - b.left, oy: ev.clientY - b.top };
      ev.preventDefault();
    });
    const mover = ev => { if (arr && painel) { painel.style.left = (ev.clientX - arr.ox) + 'px'; painel.style.top = (ev.clientY - arr.oy) + 'px'; } };
    const soltar = () => { arr = null; };
    window.addEventListener('mousemove', mover);
    window.addEventListener('mouseup', soltar);
    soltarEventos = () => { window.removeEventListener('mousemove', mover); window.removeEventListener('mouseup', soltar); };

    function atualizar() {
      if (!painel) return;
      const on = !!dsk.cavar?.enabled;
      ligar.textContent = on ? '■ Desligar' : '▶ Ligar aqui';
      ligar.classList.toggle('on', on);
      const ok = typeof myself !== 'undefined' && myself && game_state === 2;
      if (!ok) { infoVer.textContent = 'Entre no jogo para detectar.'; return; }
      const e = dsk.cavar.estado || {};
      const bx = on && e.x !== undefined ? e.x : myself.x;
      const by = on && e.y !== undefined ? e.y : myself.y;
      const kd = cavarCfg.kit;
      const kits = objects.items.filter(o => o && o.x === bx + CAVAR_DX[kd] && o.y === by + CAVAR_DY[kd] && o.sprite === 719).length;
      const s = inv[0];
      const pa = !s || s.sprite === undefined ? 'slot 1 vazio' : s.equip === 2 ? 'pá quebrada' : s.equip === 1 ? 'pá equipada' : 'item do slot 1 não equipado';
      infoVer.classList.toggle('ruim', !kits || pa !== 'pá equipada');
      infoVer.textContent = `${kits ? kits + ' Repair Kit(s)' : 'Nenhum Repair Kit'} no tile de ${CAVAR_NOMES[kd]} · ${pa}${on && e.reparando ? ' · consertando' : ''}`;
    }
    atualizar();
    timer = setInterval(atualizar, 1000);
  }
  dsk.cavarPainel = abrir;
  dsk.setCmd('/cavarconfig', abrir);
})();

window.xWCID1         = 0;
window.xWCID2         = 0;
window.xWCID3         = 0;
window.xNeedsRep      = false;
window.RepTimer       = 0;
window.repItem        = '';
window.WCPosListX     = new Array(20).fill(0);
window.WCPosListY     = new Array(20).fill(0);
window.wcaveRepVoltas = 3;
window.xCombatEndTimer = null;
window.xRecentCombat = false;

dsk.on('postLoop', () => {
  if (!myself) return;
  if (myself.hpbar?.visible === true) {
    if (xCombatEndTimer) {
      clearTimeout(xCombatEndTimer);
      xCombatEndTimer = null;
    }
    xRecentCombat = true;
  } else if (xRecentCombat) {
    if (!xCombatEndTimer) {
      xCombatEndTimer = setTimeout(() => {
        xRecentCombat = false;
        xCombatEndTimer = null;
      }, 1000);
    }
  }
});

function xGetItemByID(id) {
  for (let i in objects.items) {
    if (objects.items[i]?.sprite === id) return objects.items[i];
  }
  return undefined;
}

function xGetSlotFood() {
  const foodIds = [220, 204, 188, 236, 487, 725];
  return foodIds.find(id => xGetSlotByID(id) !== undefined);
}

const logoutConfig = { real: true, saindo: 0, aviso: 0 };
const LOGOUT_BOTS = ['mining', 'wcave', 'snakepit', 'snow', 'cemetery', 'ssd', 'ssdhunt', 'myst', 'autokill', 'rotation', 'mine', 'recursos'];

async function xDoLogOff(motivo) {
  let m = motivo;
  if (!m) {
    if (inv[5]?.sprite === undefined) m = 'slot 6 vazio';
    else if (xGetSlotFood() === undefined) m = 'sem comida';
    else if (inv[0]?.sprite === undefined) m = 'slot 1 vazio';
    else if (inv[1]?.sprite === undefined) m = 'slot 2 vazio';
    else if (inv[2]?.sprite === undefined) m = 'slot 3 vazio';
    else m = 'vida baixa, equipamento quebrado ou sem kit';
  }
  const agora = Date.now();
  if (!logoutConfig.real) {
    if (agora - logoutConfig.aviso > 15000) {
      logoutConfig.aviso = agora;
      dsk.localMsg(`OFF: ${m} (deslogar de verdade está desligado, o bot continua)`, '#f00');
    }
    return;
  }
  if (agora - logoutConfig.saindo < 20000) return;
  logoutConfig.saindo = agora;
  window.__skymerLogout = agora;
  if (window.__mmAutoLogin) window.__mmAutoLogin.parado = true;
  if (dsk.reconnect?.enabled) { try { dsk.commands['/reconnect'](); } catch (_) {} }
  try { for (const b of Object.values(dsk.bots)) if (b.enabled) b.desligar('saindo do jogo'); } catch (_) {}
  for (const k of LOGOUT_BOTS) { try { if (dsk[k] && dsk[k].enabled) dsk[k].enabled = false; } catch (_) {} }
  try { xDoKeyUp(6); xStopMove(); } catch (_) {}
  dsk.localMsg(`Saindo do jogo: ${m}`, '#f55');
  try { dsk.quit(); } catch (_) {}
}

dsk.setCmd('/logoutreal', () => {
  dsk.localMsg('Deslogar: quando um bot precisa parar por segurança (vida baixa, sem comida, sem kit, equipamento quebrado ou meta atingida com "Deslogar ao atingir"), ele desliga os bots e o Reconnect e sai do jogo de verdade.', '#9cf');
});

async function xDoChangeDir(dir) {
  send({ type: 'm', x: myself.x, y: myself.y, d: dir });
  await xDelay(239);
}

async function xGetMobByName(...names) {
  xTemp[13] = myself;
  xTemp[15] = myself;
  let bestDist = Infinity;

  for (let i in mobs.items) {
    const mob = mobs.items[i];
    if (!mob || mob === myself) continue;
    if (xPlyrTest(mob)) continue;

    if (xTemp[100]?.[mob.id] && xTemp[100][mob.id] > Date.now()) continue;

    const mobName = mob.name.toLowerCase().replace(/ /g, '');
    const nameMatch = names.some(n => {
      const search = n.toLowerCase().replace(/ /g, '');
      return mobName.includes(search) || search.includes(mobName);
    });

    if (!nameMatch) continue;

    const dist = Math.abs(mob.x - myself.x) + Math.abs(mob.y - myself.y);
    if (dist > 7) continue;
    if (dist < bestDist) {
      bestDist = dist;
      xTemp[15] = mob;
    }
  }

  xTemp[13] = xTemp[15];
  return xTemp[13];
}

function xPlyrTest(mob) {
  return mob?.type === 'player' || mob?.is_player === true;
}

async function xRecolherGearDoChao(ids, tag) {
  let pegou = 0;
  await xDoKeyUp(6);
  for (const id of ids) {
    for (let tent = 0; tent < 3; tent++) {
      const o = id && xGetItemByID(id);
      if (!o || xGetDistance(myself.x, myself.y, o.x, o.y) > 6) break;
      if (!(await xMoveTo(o.x, o.y, { timeout: 4000 }))) break;
      for (let p = 0; p < 4 && objects.items.includes(o); p++) { await xDoPickUp(); await xDelay(150); }
      if (!objects.items.includes(o)) { pegou++; break; }
    }
  }
  if (pegou) xChangeStatus(`${tag} Recolhi ${pegou} item(ns) do chão`);
  return pegou;
}

async function xHeal() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[104] === true) return;

  xGoing[104] = true;
  const slot = xGetSlotByID(242);
  if (slot !== undefined && hp_status.val <= 70 && hp_status.val >= 0.1) {
        await xDelay(600);
    await xDoUseSlotByID(slot);
    window.xUltimaPocao = Date.now();

    setTimeout(() => { xGoing[104] = false; }, 20000);
  } else {
    xGoing[104] = false;
  }
}

function xChangeStatus(msg) { dsk.localMsg(msg, '#0ff'); }

async function xWCave() {
  if (connection !== undefined && connection.readyState === 3) xMovingNow = false;
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;

  if (game_state !== 2) {
    xMovingNow = false;
    target.id = me;
    return;
  }

  if (xIfChatHas('Welcome back ')) {
    await xDelay(600);
    xDoClearChat('Welcome back ');
    await xDelay(600);
    target.id = me;
    xMovingNow = false;
    return;
  }

  if (xGoing[110] === true) return;
  xGoing[110] = true;

  if (xNeedsRep) {
    if (xGetSlotByID(719) === undefined) {
      xGoing[110] = false;
      await xDelay(150);
      if (xGetItemByID(xWCID3) !== undefined) {
        xChangeStatus('Buscando item para reparar...');
        await xDoMove(xGetItemByID(xWCID3).x, xGetItemByID(xWCID3).y);
        xDoPickUp();
                xDoPickUp();
                xDoPickUp();
      } else {
        xChangeStatus('Sem kit de reparo, desconectando...');
        xDoLogOff();
      }
      return;
    }

    for (let i in mobs.items) {
      const mob = mobs.items[i];
      if (!mob || mob === myself) continue;
      const dist = xGetDistance(myself.x, myself.y, mob.x, mob.y);

      if (dist <= 6) {
        if (xGetItemByID(xWCID3) !== undefined) {
          await xDoMove(xGetItemByID(xWCID3).x, xGetItemByID(xWCID3).y);
          xDoPickUp();
        }
        if (inv[2]?.sprite !== undefined) {
          if (inv[0]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
          if (inv[1]?.equip === 0) { xDoUseSlot(2); await xDelay(150); }
          if (inv[2]?.equip === 0) { xDoUseSlot(3); await xDelay(150); await xDelay(2000); }
        }
        xChangeStatus('Mob próximo! Reagindo...');
        if (xTemp[13] === myself) await xGetMobByName('Dire Wolf', 'Ice Elemental', 'Wolf');
        if (xTemp[13] !== undefined && xTemp[13] !== myself) {
          if (target.id !== xTemp[13].id) {
            target.id = xTemp[13].id;
            send({ type: 't', t: target.id });
          }
          const md = Math.abs(xTemp[13].x - myself.x) + Math.abs(myself.y - xTemp[13].y);
          if (md >= 1 && md > 2) target.id = me;
        }
        xGoing[110] = false;
        return;

      } else if (xPlyrTest(mob)) {
        xChangeStatus('Jogador detectado! Fugindo...');
        if (xGetItemByID(xWCID3) !== undefined) {
          await xDoMove(xGetItemByID(xWCID3).x, xGetItemByID(xWCID3).y);
          xDoPickUp();
                  xDoPickUp();
                  xDoPickUp();
        }
        if (inv[2]?.sprite !== undefined) {
          if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(150); }
          if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
          if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(150); }
        }
        await xGetMobByName('Wolf');
        if (xTemp[13] !== undefined && xTemp[13] !== myself) {
          if (target.id !== xTemp[13].id) {
            target.id = xTemp[13].id;
            send({ type: 't', t: target.id });
          }
          const md = Math.abs(xTemp[13].x - myself.x) + Math.abs(myself.y - xTemp[13].y);
          if (md >= 1 && md > 2) target.id = me;
        }
        xGoing[110] = false;
        return;
      }
    }

    if (inv[0]?.sprite !== undefined) {
      if (myself.x === 94 && myself.y === 93) {
        if      (inv[2]?.sprite !== undefined) { await xDelay(300); xChangeStatus('Dropando slot 3...'); xDoDropSlot(0, 3); }
        else if (inv[1]?.sprite !== undefined) { xChangeStatus('Dropando slot 2...'); xDoDropSlot(0, 2); }
        else                                   { xChangeStatus('Dropando slot 1...'); xDoDropSlot(0, 1); }
      } else {
        await xDoMove(94, 93);
        await xDelay(300);
      }
    } else {
      if (myself.x === 94 && myself.y === 92 && myself.dir === 2 && inv[xGetSlotByID(719)]?.equip !== 0) {
        if (xIfChatHas('The '+ repItem +' is in perfect condition.')) {
          xDoClearChat('The '+ repItem +' is in perfect condition.');
          xDoKeyUp(6);
          if (xGetItemByID(xWCID3) !== undefined) {
            xChangeStatus('Coletando itens após reparo...');
            await xDoMove(xGetItemByID(xWCID3).x, xGetItemByID(xWCID3).y);
            for (let p = 0; p < 6; p++) { await xDelay(300); xDoPickUp(); }
            if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(300); }
            if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(300); }
            if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(1000); }
            xNeedsRep = false;
            RepTimer  = 0;
            wcStat.repairoTotal++;
            dsk.localMsg(`WCave: reparo ${wcStat.repairoTotal} completo ✅`, '#5f5');
          }
        } else {
          xDoKeyDown(6);
        }
      } else {
        xChangeStatus('Indo para posição de reparo...');
        await xDoMove(94, 92);
        await xDoChangeDir(2);
        await xDoUseSlot(xGetSlotByID(719));
        await xDelay(500);
      }
    }

    xGoing[110] = false;
    return;
  }

  if (xNeedsRep) {
    xGoing[110] = false;
    return;
  }

  const foodId = xGetSlotFood();
  if (foodId !== undefined) {
    if (hunger_status.val <= 65) {
      const foodSlot = xGetSlotByID(foodId);
      xChangeStatus('Comendo...');
      await xDoUseSlotByID(foodSlot);
      await xDelay(2000);
    }
  } else {
    xDoLogOff();
  }

  if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(150); }
  if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
  if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(150); }

  if (inv[0]?.equip === 2) { xDoLogOff(); await xDelay(150); }
  if (inv[1]?.equip === 2) { xDoLogOff(); await xDelay(150); }
  if (inv[2]?.equip === 2) { xDoLogOff(); await xDelay(150); }

  if (hp_status.val <= 70 && hp_status.val >= 0.1) {
    xChangeStatus('HP baixo, curando...');
    xHeal();
    if (hp_status.val <= 40) {
      xChangeStatus('HP crítico! Desconectando...');
      xDoLogOff();
      await xDelay(1000);
    }
  }

  const temMob = xTemp[13] !== undefined && xTemp[13] !== myself;
  const emCombate = xRecentCombat;
        if (!temMob && !emCombate && hp_status.val >= 72 && hp_status.val <= 92) {
    if (!xGoing[105]) {
      const slotBandagem = xGetSlotByID(767);
      if (slotBandagem !== undefined) {
        xGoing[105] = true;
        xDoUseSlotByID(slotBandagem);
        xDoUseSlotByID(slotBandagem);
        setTimeout(() => { xGoing[105] = false; }, 10000);
      }
    }
  }

  const pickAll = async () => {
    if (xGetItemByID(xWCID3) !== undefined) { await xDoMove(xGetItemByID(xWCID3).x, xGetItemByID(xWCID3).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
    if (xGetItemByID(xWCID1) !== undefined) { await xDoMove(xGetItemByID(xWCID1).x, xGetItemByID(xWCID1).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
    if (xGetItemByID(xWCID2) !== undefined) { await xDoMove(xGetItemByID(xWCID2).x, xGetItemByID(xWCID2).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
  };

  if (inv[0]?.sprite === undefined) { xChangeStatus('Slot 1 vazio, coletando...'); await pickAll(); xDoLogOff(); }
  if (inv[1]?.sprite === undefined) { xChangeStatus('Slot 2 vazio, coletando...'); await pickAll(); xDoLogOff(); }
  if (inv[2]?.sprite === undefined) { xChangeStatus('Slot 3 vazio, coletando...'); await pickAll(); xDoLogOff(); }
  if (inv[5]?.sprite === undefined) { xChangeStatus('Slot 6 vazio, desconectando...'); xDoLogOff(); }

  if (xTemp[70] === undefined) {
    xTemp[70] = 0;
    xTemp[71] = 19;
    const posX = [57, 68, 76, 90, 90, 78, 71, 54, 53 ,49, 51, 67, 60, 52, 61, 67, 47, 36, 40, 54, 58, 61];
    const posY = [47, 58, 42, 59, 74, 82, 92, 92, 78 ,70, 66, 57, 43, 33, 19, 11, 21,  8, 31, 36, 42, 48];
    for (let idx = 0; idx < 20; idx++) {
      WCPosListX[idx] = posX[idx];
      WCPosListY[idx] = posY[idx];
    }
  }

await xGetMobByName('Dire Wolf', 'Ice Elemental');

if (xTemp[13] !== undefined && xTemp[13] !== myself) {
  const dist = xGetDistance(myself.x, myself.y, xTemp[13].x, xTemp[13].y);

  if (target.id !== xTemp[13].id) {
    target.id = xTemp[13].id;
    send({ type: 't', t: target.id });
  }

  if (dist <= 1) {

        await xDoMove(xTemp[13].x, xTemp[13].y);
    xDelay(200);
        xDoMove(xTemp[13].x, xTemp[13].y - 1);
        xDelay(200);
        xDoMove(xTemp[13].x, xTemp[13].y + 1);
        xDelay(200);
  } else if (dist <= 7) {

    await xDoMove(xTemp[13].x, xTemp[13].y);
    await xDelay(800);
  } else {

    target.id = me;
  }
}

  if (xTemp[13] === myself || xTemp[13] === undefined) {
    const wpX = WCPosListX[xTemp[70]];
    const wpY = WCPosListY[xTemp[70]];
    const distToWP = Math.abs(myself.x - wpX) + Math.abs(myself.y - wpY);

    if (distToWP <= 2) {
      if (xTemp[70] >= xTemp[71]) {
        xTemp[70] = 0;
        RepTimer++;
      } else {
        xTemp[70]++;
      }
      if (RepTimer >= wcaveRepVoltas && xTemp[70] === 5) {
        xChangeStatus('Hora de reparar!');
        xNeedsRep = true;
        await xDoMove(94, 93);
      }
    } else {
      xDoMove(wpX, wpY, 3);
    }
  }

  xGoing[110] = false;
}

dsk.wcave = { enabled: false };

window.wcStat = window.wcStat ?? {
  startMyst:    0,
  totalMyst:    0,
  mystPerHour:  0,
  timerStart:   0,
  totalTime:    0,
  timerRunning: false,
  repairoTotal: 0,
};

(function () {
  let wcmPanel = null;

  const wcm = {
    get visible() { return !!wcmPanel; },
    set visible(v) { if (!v && wcmPanel) removePanel(); else if (v && !wcmPanel) createPanel(); },
  };
  dsk.wcaveManager = wcm;

  dsk.on('postLoop', () => {
    if (!wcmPanel) return;
    const q = k => wcmPanel.querySelector(`[data-wcm="${k}"]`);
    const set = (k, v) => { const el = q(k); if (el && el._skV !== v) { el._skV = v; el.textContent = v; } };
    const wp = xTemp[70] ?? 0, maxWp = xTemp[71] ?? 19;
    set('status', dsk.wcave?.enabled ? '🟢 Ativo' : '🔴 Pausado');
    set('wp',     `WP: ${wp} / ${maxWp}`);
    set('rep',    `Voltas: ${window.RepTimer ?? 0} / ${window.wcaveRepVoltas ?? 1}`);
    set('needs',  window.xNeedsRep ? '🔧 Reparando...' : '✅ OK');
    set('hp',     `HP: ${hp_status?.val?.toFixed(1) ?? '-'}%`);
    set('hunger', `Fome: ${hunger_status?.val?.toFixed(1) ?? '-'}%`);
    set('mob',    `Mob: ${xTemp[13]?.name ?? 'nenhum'}`);
    set('repairs',`Reparos: ${window.wcStat?.repairoTotal ?? 0}`);
    set('myst',   `Myst: +${window.wcStat?.totalMyst ?? 0}`);
    const mph = window.wcStat?.mystPerHour ?? 0;

    set('mph', mph >= 1000 ? `Myst/h: ${(mph/1000).toFixed(1)}M` : `Myst/h: ${mph}k`);
    if (window.wcStat?.timerRunning) {
      const elapsed = Math.floor((window.wcStat.totalTime + (Date.now() - window.wcStat.timerStart)) / 1000);
      const h = Math.floor(elapsed/3600), m = Math.floor((elapsed%3600)/60), s = elapsed%60;
      set('time', `Tempo: ${h>0?h+'h ':''}${m}m ${s}s`);
    }
  });

  function createPanel() {
    if (wcmPanel) { removePanel(); return; }

    wcmPanel = document.createElement('div');
    Object.assign(wcmPanel.style, {
      position: 'fixed', top: '80px', left: '50%',
      transform: 'translateX(-50%)',
      width: '270px',
      background: '#11171d', border: '1px solid #555',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.7)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #2c3a46',
    });
    const title = document.createElement('span');
    title.textContent = '🦊 WCave Config';
    Object.assign(title.style, { color: '#01ffe6', fontWeight: 'bold', fontSize: '13px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      background: 'none', border: 'none', color: '#aaa',
      cursor: 'pointer', fontSize: '15px', padding: '0 2px',
    });
    closeBtn.onclick = () => removePanel();
    header.appendChild(title); header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault();
      dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - wcmPanel.getBoundingClientRect().left;
      oy = _xy.y - wcmPanel.getBoundingClientRect().top;
      wcmPanel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDragMove);
    window.addEventListener('touchmove',  _onDragMove, { passive: false });
    window.addEventListener('mouseup',  _onDragEnd);
    window.addEventListener('touchend', _onDragEnd);
    function _onDragMove(e) { if (!dragging) return; const _xy = _getXY(e); wcmPanel.style.left = (_xy.x - ox) + 'px'; wcmPanel.style.top = (_xy.y - oy) + 'px'; }
    function _onDragEnd() { dragging = false; }

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' });

    const statusKeys = [
      ['status', '🔴 Pausado'],
      ['wp',     'WP: 0 / 19'],
      ['rep',    'Voltas: 0 / 3'],
      ['needs',  '✅ OK'],
      ['hp',     'HP: -'],
      ['hunger', 'Fome: -'],
      ['mob',    'Mob: -'],
      ['repairs','Reparos: 0'],
      ['myst',   'Myst: +0'],
      ['mph',    'Myst/h: 0k'],
      ['time',   'Tempo: 0m 0s'],
    ];

    const statusBox = document.createElement('div');
    Object.assign(statusBox.style, {
      background: '#0b1015', borderRadius: '7px', padding: '8px 10px',
      display: 'flex', flexDirection: 'column', gap: '3px',
    });
    statusKeys.forEach(([key, initial]) => {
      const el = document.createElement('div');
      el.dataset.wcm = key;
      el.textContent = initial;
      Object.assign(el.style, { color: '#ddd', fontSize: '11px' });
      statusBox.appendChild(el);
    });
    body.appendChild(statusBox);

    const voltasRow = document.createElement('div');
    Object.assign(voltasRow.style, {
      background: '#1b242d', borderRadius: '7px', padding: '7px 10px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    });
    const voltasLbl = document.createElement('div');
    const voltasTitle = document.createElement('div');
    voltasTitle.textContent = 'Voltas p/ reparar';
    Object.assign(voltasTitle.style, { color: '#aaa', fontSize: '10px', marginBottom: '2px' });
    const voltasVal = document.createElement('div');
    voltasVal.dataset.wcm = 'voltas';
    voltasVal.textContent = `Voltas p/ reparar: ${window.wcaveRepVoltas ?? 1}`;
    Object.assign(voltasVal.style, { color: '#01ffe6', fontSize: '11px' });
    voltasLbl.appendChild(voltasTitle); voltasLbl.appendChild(voltasVal);

    const voltasBtns = document.createElement('div');
    Object.assign(voltasBtns.style, { display: 'flex', gap: '4px' });
    function makeBtn(txt, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, {
        padding: '3px 10px', borderRadius: '5px', border: '1px solid #555',
        background: '#0f151b', color: '#fff', cursor: 'pointer', fontSize: '12px',
      });
      b.onmouseenter = () => b.style.background = '#26323d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = fn;
      return b;
    }
    voltasBtns.appendChild(makeBtn('-', () => { if ((window.wcaveRepVoltas ?? 1) > 1) window.wcaveRepVoltas--; }));
    voltasBtns.appendChild(makeBtn('+', () => { window.wcaveRepVoltas = (window.wcaveRepVoltas ?? 1) + 1; }));
    voltasRow.appendChild(voltasLbl); voltasRow.appendChild(voltasBtns);
    body.appendChild(voltasRow);

    const actRow = document.createElement('div');
    Object.assign(actRow.style, { display: 'flex', gap: '6px' });

    function makeActionBtn(txt, color, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, {
        flex: '1', padding: '7px 0', borderRadius: '7px',
        border: `1px solid ${color}`, background: '#0f151b',
        color: color, cursor: 'pointer', fontFamily: '"Segoe UI", Verdana, sans-serif', fontSize: '10px',
      });
      b.onmouseenter = () => b.style.background = '#1b242d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = fn;
      return b;
    }

    actRow.appendChild(makeActionBtn('↺ Reset Stats', '#ff0', () => {
      window.wcStat = { startMyst: jv.upgrade_number??0, totalMyst:0, mystPerHour:0,
                         timerStart: Date.now(), totalTime:0, timerRunning: !!dsk.wcave?.enabled,
                         repairoTotal:0 };
      window.RepTimer = 0; window.xNeedsRep = false;
      dsk.localMsg('WCave: stats resetados! (waypoint mantido)', '#ff0');
    }));
    actRow.appendChild(makeActionBtn('🗺️ Reset WP', '#888', () => {
      xTemp[70] = undefined;
      window.WCPosListX = new Array(20).fill(0);
      window.WCPosListY = new Array(20).fill(0);
      window.RepTimer = 0; window.xNeedsRep = false;
      dsk.localMsg('WCave: waypoint resetado! Vai reiniciar no WP 0.', '#fa5');
    }));
    actRow.appendChild(makeActionBtn('🔧 Forçar Reparo', '#0cf', () => {
      window.xNeedsRep = true;
      dsk.localMsg('WCave: reparo forçado!', '#ff0');
    }));
    body.appendChild(actRow);

    wcmPanel.appendChild(header);
    wcmPanel.appendChild(body);
    document.body.appendChild(wcmPanel);
  }

  function removePanel() {
    if (wcmPanel) { wcmPanel.remove(); wcmPanel = null; }
  }

  dsk.setCmd('/wcaveconfig', () => {
    if (wcmPanel) {
      removePanel();
      dsk.localMsg('WCave Config: Fechado', '#f55');
    } else {
      createPanel();
      dsk.localMsg('WCave Config: Aberto', '#5f5');
    }
  });
})();

window.xSPID1            = 0;
window.xSPID2            = 0;
window.xSPID3            = 0;
window.xSPNeedsRep       = false;
window.SPRepTimer         = 0;
window.spRepItem          = '';
window.SPPosListX         = new Array(50).fill(0);
window.SPPosListY         = new Array(50).fill(0);
window.spRepVoltas        = 3;
window.xSPCombatEndTimer  = null;
window.xSPRecentCombat    = false;

window.spStat = window.spStat ?? {
  startMyst:    0,
  totalMyst:    0,
  mystPerHour:  0,
  timerStart:   0,
  totalTime:    0,
  timerRunning: false,
  repairoTotal: 0,
};

dsk.on('postLoop', () => {
  if (!myself) return;
  if (myself.hpbar?.visible === true) {
    if (xSPCombatEndTimer) { clearTimeout(xSPCombatEndTimer); xSPCombatEndTimer = null; }
    xSPRecentCombat = true;
  } else if (xSPRecentCombat) {
    if (!xSPCombatEndTimer) {
      xSPCombatEndTimer = setTimeout(() => {
        xSPRecentCombat = false;
        xSPCombatEndTimer = null;
      }, 1000);
    }
  }
});

async function xDoMoveRaw(x, y) {
  xMovingNow = false;
  myself.move(x, y);
  await xDelay(800);
}

async function xSnakePit() {
  if (connection !== undefined && connection.readyState === 3) xMovingNow = false;
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;

  if (xIfChatHas('Welcome back ')) {
    await xDelay(600);
    xDoClearChat('Welcome back ');
    await xDelay(600);
    target.id = me;
    xMovingNow = false;
    return;
  }

  if (xGoing[130] === true) return;
  xGoing[130] = true;

  if (xSPNeedsRep) {

    if (xGetSlotByID(719) === undefined) {
      xGoing[130] = false;
      await xDelay(150);
      if (xGetItemByID(xSPID3) !== undefined) {
        xChangeStatus('[SP] Buscando item para reparar...');
        await xDoMove(xGetItemByID(xSPID3).x, xGetItemByID(xSPID3).y);
        xDoPickUp(); xDoPickUp(); xDoPickUp();
      } else {
        xChangeStatus('[SP] Sem kit de reparo, desconectando...');
        xDoLogOff();
      }
      return;
    }

    for (let i in mobs.items) {
      const mob = mobs.items[i];
      if (!mob || mob === myself) continue;
      const dist = xGetDistance(myself.x, myself.y, mob.x, mob.y);

      if (dist <= 6 && !xPlyrTest(mob)) {
        if (xGetItemByID(xSPID3) !== undefined) {
          await xDoMove(xGetItemByID(xSPID3).x, xGetItemByID(xSPID3).y);
          xDoPickUp();
        }
        if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(150); }
        if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
        if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(150); await xDelay(2000); }
        xChangeStatus('[SP] Mob próximo durante reparo! Reagindo...');
        await xGetMobByName('Snake', 'Serpent', 'Nether Leech');
        if (xTemp[13] !== undefined && xTemp[13] !== myself) {
          if (target.id !== xTemp[13].id) { target.id = xTemp[13].id; send({ type: 't', t: target.id }); }
          const md = Math.abs(xTemp[13].x - myself.x) + Math.abs(myself.y - xTemp[13].y);
          if (md >= 1 && md > 2) target.id = me;
        }
        xGoing[130] = false;
        return;

      } else if (xPlyrTest(mob)) {
        xChangeStatus('[SP] Jogador detectado! Protegendo...');
        await xRecolherGearDoChao([xSPID1, xSPID2, xSPID3], '[SP]');
        if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(150); }
        if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
        if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(150); }
        xGoing[130] = false;
        return;
      }
    }

    if (inv[0]?.sprite !== undefined) {
      if (myself.x === 43 && myself.y === 41) {
        xChangeStatus('[SP] Dropando itens para reparar...');
        if      (inv[2]?.sprite !== undefined) { await xDelay(300); xDoDropSlot(0, 3); }
        else if (inv[1]?.sprite !== undefined) { xDoDropSlot(0, 2); }
        else                                   { xDoDropSlot(0, 1); }
      } else {
        xChangeStatus('[SP] Indo para posição de drop (43,41)...');
        await xDoMove(43, 41);
        await xDelay(300);
      }
    } else {

      if (myself.x === 43 && myself.y === 40 && myself.dir === 2 && inv[xGetSlotByID(719)]?.equip !== 0) {
        if (xIfChatHas('The ' + spRepItem + ' is in perfect condition.')) {
          xDoClearChat('The ' + spRepItem + ' is in perfect condition.');
          xDoKeyUp(6);

          if (xGetItemByID(xSPID3) !== undefined) {
            xChangeStatus('[SP] Coletando itens reparados...');
            await xDoMove(xGetItemByID(xSPID3).x, xGetItemByID(xSPID3).y);
            for (let p = 0; p < 6; p++) { await xDelay(300); xDoPickUp(); }
          } else {
            await xDoMove(43, 41);
            for (let p = 0; p < 6; p++) { await xDelay(300); xDoPickUp(); }
          }
          if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(300); }
          if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(300); }
          if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(1000); }
          xSPNeedsRep  = false;
          SPRepTimer   = 0;
          spStat.repairoTotal++;
          dsk.localMsg(`Snake Pit: reparo ${spStat.repairoTotal} completo ✅`, '#5f5');
        } else {
          xDoKeyDown(6);
        }
      } else {
        xChangeStatus('[SP] Indo para posição de reparo (43,40)...');
        await xDoMove(43, 40);
        await xDoChangeDir(2);
        await xDoUseSlot(xGetSlotByID(719));
        await xDelay(500);
      }
    }

    xGoing[130] = false;
    return;
  }

  const foodId = xGetSlotFood();
  if (foodId !== undefined) {
    if (hunger_status.val <= 65) {
      xChangeStatus('[SP] Comendo...');
      await xDoUseSlotByID(xGetSlotByID(foodId));
      await xDelay(2000);
    }
  } else {
    xDoLogOff();
  }

  if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(150); }
  if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
  if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(150); }

  if (inv[0]?.equip === 2) { xDoLogOff(); await xDelay(150); }
  if (inv[1]?.equip === 2) { xDoLogOff(); await xDelay(150); }
  if (inv[2]?.equip === 2) { xDoLogOff(); await xDelay(150); }

  if (hp_status.val <= 70 && hp_status.val >= 0.1) {
    xChangeStatus('[SP] HP baixo, curando...');
    xHeal();
    if (hp_status.val <= 40) {
      xChangeStatus('[SP] HP crítico! Desconectando...');
      xDoLogOff();
      await xDelay(1000);
    }
  }

  const spTemMob  = xTemp[13] !== undefined && xTemp[13] !== myself;
  const spCombate = xSPRecentCombat;
  if (!spTemMob && !spCombate && hp_status.val >= 72 && hp_status.val <= 92) {
    if (!xGoing[135]) {
      const slotBandagem = xGetSlotByID(767);
      if (slotBandagem !== undefined) {
        xGoing[135] = true;
        xDoUseSlotByID(slotBandagem);
        xDoUseSlotByID(slotBandagem);
        setTimeout(() => { xGoing[135] = false; }, 10000);
      }
    }
  }

  const spPickAll = async () => {
    if (xGetItemByID(xSPID3) !== undefined) { await xDoMove(xGetItemByID(xSPID3).x, xGetItemByID(xSPID3).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
    if (xGetItemByID(xSPID1) !== undefined) { await xDoMove(xGetItemByID(xSPID1).x, xGetItemByID(xSPID1).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
    if (xGetItemByID(xSPID2) !== undefined) { await xDoMove(xGetItemByID(xSPID2).x, xGetItemByID(xSPID2).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
  };

  if (inv[0]?.sprite === undefined) { xChangeStatus('[SP] Slot 1 vazio, coletando...'); await spPickAll(); xDoLogOff(); }
  if (inv[1]?.sprite === undefined) { xChangeStatus('[SP] Slot 2 vazio, coletando...'); await spPickAll(); xDoLogOff(); }
  if (inv[2]?.sprite === undefined) { xChangeStatus('[SP] Slot 3 vazio, coletando...'); await spPickAll(); xDoLogOff(); }
  if (inv[5]?.sprite === undefined) { xChangeStatus('[SP] Slot 6 vazio, desconectando...'); xDoLogOff(); }

  if (xTemp[90] === undefined) {
    xTemp[90] = 0;
        xTemp[91] = 45;
        const posX = [26,41,41,25,25,40,24, 7,13,12,10, 9, 8, 9,18,18,21,30,30,31,39,38,37,18,18, 9,19,20,37,37,39,30,30,29,24,18,18,16, 9, 9, 8,12,12,25,41,41];
        const posY = [10,10,24,25,37,38,38,38,38,25,10,23,23,40,38,30,38,38,32,39,39,24,12,10,16,15,15, 9, 9,24,39,39,32,39,39,39,31,38,40,23,23,38,25,38,25,10];
        for (let i = 0; i < 46; i++) {
      SPPosListX[i] = posX[i];
      SPPosListY[i] = posY[i];
    }
  }

  await xGetMobByName('Snake', 'Serpent', 'Nether Leech');

  if (xTemp[13] !== undefined && xTemp[13] !== myself) {
    const dist = xGetDistance(myself.x, myself.y, xTemp[13].x, xTemp[13].y);
    if (target.id !== xTemp[13].id) { target.id = xTemp[13].id; send({ type: 't', t: target.id }); }

    if (dist <= 1) {
      await xDoMove(xTemp[13].x, xTemp[13].y);
      xDelay(200);
      xDoMove(xTemp[13].x, xTemp[13].y - 1);
      xDelay(200);
      xDoMove(xTemp[13].x, xTemp[13].y + 1);
      xDelay(200);
    } else if (dist <= 4) {
      await xDoMove(xTemp[13].x, xTemp[13].y);
      await xDelay(800);
    } else {
      target.id = me;
    }
  }

  if (xTemp[13] === myself || xTemp[13] === undefined) {
    const wpX = SPPosListX[xTemp[90]];
    const wpY = SPPosListY[xTemp[90]];

    if (xTemp[90] === 12 || xTemp[90] === 40) {
      if (myself.x === wpX && myself.y === wpY) {

        if (xTemp[90] >= xTemp[91]) { xTemp[90] = 0; SPRepTimer++; }
        else { xTemp[90]++; }
      } else {

        xChangeStatus('[SP] Indo para escada...');
        xMovingNow = false;
        myself.move(wpX, wpY);
        await xDelay(700);
      }
    } else {
      const distToWP = Math.abs(myself.x - wpX) + Math.abs(myself.y - wpY);
      if (distToWP <= 2) {
        if (xTemp[90] >= xTemp[91]) { xTemp[90] = 0; SPRepTimer++; }
        else { xTemp[90]++; }
        if (SPRepTimer >= spRepVoltas && xTemp[90] === 5) {
          xChangeStatus('[SP] Hora de reparar!');
          xSPNeedsRep = true;
        }
      } else {
        xDoMove(wpX, wpY, 3);
      }
    }
  }

  xGoing[130] = false;
}

dsk.snakepit = { enabled: false };

(function () {
  let spPanel = null;

  const spm = {
    get visible() { return !!spPanel; },
    set visible(v) { if (!v && spPanel) removePanel(); else if (v && !spPanel) createPanel(); },
  };
  dsk.snakepitManager = spm;

  dsk.on('postLoop', () => {
    if (!spPanel) return;
    const q   = k => spPanel.querySelector(`[data-spm="${k}"]`);
    const set  = (k, v) => { const el = q(k); if (el && el._skV !== v) { el._skV = v; el.textContent = v; } };
    const wp    = xTemp[90] ?? 0;
    const maxWp = xTemp[91] ?? 42;
    set('status', dsk.snakepit?.enabled ? '🟢 Ativo' : '🔴 Pausado');
    set('wp',     `WP: ${wp} / ${maxWp}`);
    set('rep',    `Voltas: ${window.SPRepTimer ?? 0} / ${window.spRepVoltas ?? 3}`);
    set('needs',  window.xSPNeedsRep ? '🔧 Reparando...' : '✅ OK');
    set('hp',     `HP: ${hp_status?.val?.toFixed(1) ?? '-'}%`);
    set('hunger', `Fome: ${hunger_status?.val?.toFixed(1) ?? '-'}%`);
    set('mob',    `Mob: ${xTemp[13]?.name ?? 'nenhum'}`);
    set('repairs',`Reparos: ${window.spStat?.repairoTotal ?? 0}`);
    set('myst',   `Myst: +${window.spStat?.totalMyst ?? 0}`);
    const mph = window.spStat?.mystPerHour ?? 0;
    set('mph', mph >= 1000 ? `Myst/h: ${(mph/1000).toFixed(1)}M` : `Myst/h: ${mph}k`);
    if (window.spStat?.timerRunning) {
      const elapsed = Math.floor((window.spStat.totalTime + (Date.now() - window.spStat.timerStart)) / 1000);
      const h = Math.floor(elapsed/3600), m = Math.floor((elapsed%3600)/60), s = elapsed%60;
      set('time', `Tempo: ${h>0?h+'h ':''}${m}m ${s}s`);
    }
  });

  function createPanel() {
    if (spPanel) { removePanel(); return; }

    spPanel = document.createElement('div');
    Object.assign(spPanel.style, {
      position: 'fixed', top: '80px', left: '50%', transform: 'translateX(-50%)',
      width: '270px', background: '#11171d', border: '1px solid #555',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.7)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #2c3a46',
    });
    const title = document.createElement('span');
    title.textContent = '🐍 Snake Pit Config';
    Object.assign(title.style, { color: '#2ee6a6', fontWeight: 'bold', fontSize: '13px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, { background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '15px', padding: '0 2px' });
    closeBtn.onclick = () => removePanel();
    header.appendChild(title); header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault();
      dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - spPanel.getBoundingClientRect().left;
      oy = _xy.y - spPanel.getBoundingClientRect().top;
      spPanel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDragMove);
    window.addEventListener('touchmove',  _onDragMove, { passive: false });
    window.addEventListener('mouseup',  _onDragEnd);
    window.addEventListener('touchend', _onDragEnd);
    function _onDragMove(e) { if (!dragging) return; const _xy = _getXY(e); spPanel.style.left = (_xy.x - ox) + 'px'; spPanel.style.top = (_xy.y - oy) + 'px'; }
    function _onDragEnd() { dragging = false; }

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' });

    const statusKeys = [
      ['status','🔴 Pausado'], ['wp','WP: 0 / 42'], ['rep','Voltas: 0 / 3'],
      ['needs','✅ OK'], ['hp','HP: -'], ['hunger','Fome: -'], ['mob','Mob: -'],
      ['repairs','Reparos: 0'], ['myst','Myst: +0'], ['mph','Myst/h: 0k'], ['time','Tempo: 0m 0s'],
    ];
    const statusBox = document.createElement('div');
    Object.assign(statusBox.style, { background: '#0b1015', borderRadius: '7px', padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: '3px' });
    statusKeys.forEach(([key, initial]) => {
      const el = document.createElement('div');
      el.dataset.spm = key;
      el.textContent = initial;
      Object.assign(el.style, { color: '#ddd', fontSize: '11px' });
      statusBox.appendChild(el);
    });
    body.appendChild(statusBox);

    const voltasRow = document.createElement('div');
    Object.assign(voltasRow.style, { background: '#1b242d', borderRadius: '7px', padding: '7px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
    const voltasLbl = document.createElement('div');
    const voltasTit = document.createElement('div');
    voltasTit.textContent = 'Voltas p/ reparar';
    Object.assign(voltasTit.style, { color: '#aaa', fontSize: '10px', marginBottom: '2px' });
    const voltasVal = document.createElement('div');
    voltasVal.dataset.spm = 'voltas';
    voltasVal.textContent = `Voltas p/ reparar: ${window.spRepVoltas ?? 3}`;
    Object.assign(voltasVal.style, { color: '#2ee6a6', fontSize: '11px' });
    voltasLbl.appendChild(voltasTit); voltasLbl.appendChild(voltasVal);
    dsk.on('postLoop', () => { if (!spPanel) return; const el = spPanel.querySelector('[data-spm="voltas"]'); { const v = `Voltas p/ reparar: ${window.spRepVoltas ?? 3}`; if (el && el._skV !== v) { el._skV = v; el.textContent = v; } } });

    const voltasBtns = document.createElement('div');
    Object.assign(voltasBtns.style, { display: 'flex', gap: '4px' });
    function makeBtn(txt, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, { padding: '3px 10px', borderRadius: '5px', border: '1px solid #555', background: '#0f151b', color: '#fff', cursor: 'pointer', fontSize: '12px' });
      b.onmouseenter = () => b.style.background = '#26323d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = fn;
      return b;
    }
    voltasBtns.appendChild(makeBtn('-', () => { if ((window.spRepVoltas ?? 3) > 1) window.spRepVoltas--; }));
    voltasBtns.appendChild(makeBtn('+', () => { window.spRepVoltas = (window.spRepVoltas ?? 3) + 1; }));
    voltasRow.appendChild(voltasLbl); voltasRow.appendChild(voltasBtns);
    body.appendChild(voltasRow);

    const actRow = document.createElement('div');
    Object.assign(actRow.style, { display: 'flex', gap: '6px' });
    function makeActionBtn(txt, color, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, { flex: '1', padding: '7px 0', borderRadius: '7px', border: `1px solid ${color}`, background: '#0f151b', color, cursor: 'pointer', fontFamily: '"Segoe UI", Verdana, sans-serif', fontSize: '10px' });
      b.onmouseenter = () => b.style.background = '#1b242d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = fn;
      return b;
    }
    actRow.appendChild(makeActionBtn('↺ Reset Stats', '#ff0', () => {
      window.spStat = { startMyst: jv.upgrade_number??0, totalMyst:0, mystPerHour:0, timerStart: Date.now(), totalTime:0, timerRunning: !!dsk.snakepit?.enabled, repairoTotal:0 };
      window.SPRepTimer = 0; window.xSPNeedsRep = false;
      dsk.localMsg('Snake Pit: stats resetados!', '#ff0');
    }));
    actRow.appendChild(makeActionBtn('🗺️ Reset WP', '#888', () => {
      xTemp[90] = undefined;
      window.SPPosListX = new Array(50).fill(0);
      window.SPPosListY = new Array(50).fill(0);
      window.SPRepTimer = 0; window.xSPNeedsRep = false;
      dsk.localMsg('Snake Pit: waypoints resetados!', '#fa5');
    }));
    actRow.appendChild(makeActionBtn('🔧 Forçar Reparo', '#0cf', () => {
      window.xSPNeedsRep = true;
      dsk.localMsg('Snake Pit: reparo forçado!', '#ff0');
    }));
    body.appendChild(actRow);

    spPanel.appendChild(header);
    spPanel.appendChild(body);
    document.body.appendChild(spPanel);
  }

  function removePanel() { if (spPanel) { spPanel.remove(); spPanel = null; } }

  dsk.setCmd('/snakepitconfig', () => {
    if (spPanel) { removePanel(); dsk.localMsg('Snake Pit Config: Fechado', '#f55'); }
    else         { createPanel(); dsk.localMsg('Snake Pit Config: Aberto', '#5f5'); }
  });
})();

dsk.setCmd('/snakepit', () => {
  dsk.snakepit.enabled = !dsk.snakepit.enabled;

  if (dsk.snakepit.enabled) {
    xSPID1    = inv[0]?.sprite;
    xSPID2    = inv[1]?.sprite;
    xSPID3    = inv[2]?.sprite;
    spRepItem = xGetItemNameBySlot(0) ?? '';

    if (!xSPID1 || !xSPID2 || !xSPID3) {
      dsk.localMsg('Snake Pit: coloque itens nos slots 1, 2 e 3 primeiro!', '#f55');
      dsk.snakepit.enabled = false;
      return;
    }

    spStat.timerStart   = Date.now();
    spStat.timerRunning = true;
    if (spStat.totalMyst === 0 && spStat.totalTime === 0) {
      spStat.startMyst = jv.upgrade_number ?? 0;
    }

    if (!window.SPPosListX || SPPosListX.every(v => v === 0)) {
      window.SPPosListX = new Array(50).fill(0);
      window.SPPosListY = new Array(50).fill(0);
      xTemp[90] = undefined;
    }

    dsk.localMsg(`Snake Pit: Ativado | ID1=${xSPID1} ID2=${xSPID2} ID3=${xSPID3}`, '#5f5');

    (async function loop() {
      while (dsk.snakepit.enabled) {
        const curMyst = (jv.upgrade_number ?? 0) - spStat.startMyst;
        spStat.totalMyst = curMyst;
        const elapsed = spStat.totalTime + (Date.now() - spStat.timerStart);
        if (elapsed > 5000) spStat.mystPerHour = Math.round(curMyst / elapsed * 3600);
        await xSnakePit();
        await xDelay(500);
      }
    })();
  } else {
    if (spStat.timerRunning) {
      spStat.totalTime  += Date.now() - spStat.timerStart;
      spStat.timerRunning = false;
    }
    xGoing[130]    = false;
    target.id      = me;
    xSPNeedsRep    = false;
    dsk.localMsg('Snake Pit: Desativado', '#f55');
  }
});

window.xSNID1            = 0;
window.xSNID2            = 0;
window.xSNID3            = 0;
window.xSNNeedsRep       = false;
window.SNRepTimer         = 0;
window.snRepItem          = '';
window.SNPosListX         = new Array(60).fill(0);
window.SNPosListY         = new Array(60).fill(0);
window.snRepVoltas        = 3;
window.xSNCombatEndTimer  = null;
window.xSNRecentCombat    = false;

window.snStat = window.snStat ?? {
  startMyst:    0,
  totalMyst:    0,
  mystPerHour:  0,
  timerStart:   0,
  totalTime:    0,
  timerRunning: false,
  repairoTotal: 0,
};

dsk.on('postLoop', () => {
  if (!myself) return;
  if (myself.hpbar?.visible === true) {
    if (xSNCombatEndTimer) { clearTimeout(xSNCombatEndTimer); xSNCombatEndTimer = null; }
    xSNRecentCombat = true;
  } else if (xSNRecentCombat) {
    if (!xSNCombatEndTimer) {
      xSNCombatEndTimer = setTimeout(() => {
        xSNRecentCombat = false;
        xSNCombatEndTimer = null;
      }, 1000);
    }
  }
});

async function xSnow() {
  if (connection !== undefined && connection.readyState === 3) xMovingNow = false;
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;

  if (xIfChatHas('Welcome back ')) {
    await xDelay(600);
    xDoClearChat('Welcome back ');
    await xDelay(600);
    target.id = me;
    xMovingNow = false;
    return;
  }

  if (xGoing[150] === true) return;
  xGoing[150] = true;

  if (xSNNeedsRep) {

    if (xGetSlotByID(719) === undefined) {
      xGoing[150] = false;
      await xDelay(150);
      if (xGetItemByID(xSNID3) !== undefined) {
        xChangeStatus('[SN] Buscando item para reparar...');
        await xDoMove(xGetItemByID(xSNID3).x, xGetItemByID(xSNID3).y);
        xDoPickUp(); xDoPickUp(); xDoPickUp();
      } else {
        xChangeStatus('[SN] Sem kit de reparo, desconectando...');
        xDoLogOff();
      }
      return;
    }

    for (let i in mobs.items) {
      const mob = mobs.items[i];
      if (!mob || mob === myself) continue;
      const dist = xGetDistance(myself.x, myself.y, mob.x, mob.y);

      if (dist <= 6 && !xPlyrTest(mob)) {
        if (xGetItemByID(xSNID3) !== undefined) {
          await xDoMove(xGetItemByID(xSNID3).x, xGetItemByID(xSNID3).y);
          xDoPickUp();
        }
        if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(150); }
        if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
        if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(150); await xDelay(2000); }
        xChangeStatus('[SN] Mob próximo durante reparo!');
        await xGetMobByName('Ice Elemental', 'Polar Bear', 'Penguin', 'Wolf');
        if (xTemp[13] !== undefined && xTemp[13] !== myself) {
          if (target.id !== xTemp[13].id) { target.id = xTemp[13].id; send({ type: 't', t: target.id }); }
          const md = Math.abs(xTemp[13].x - myself.x) + Math.abs(myself.y - xTemp[13].y);
          if (md >= 1 && md > 2) target.id = me;
        }
        xGoing[150] = false;
        return;
      } else if (xPlyrTest(mob)) {
        xChangeStatus('[SN] Jogador detectado!');
        await xRecolherGearDoChao([xSNID1, xSNID2, xSNID3], '[SN]');
        if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(150); }
        if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
        if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(150); }
        xGoing[150] = false;
        return;
      }
    }

    if (inv[0]?.sprite !== undefined) {
      if (myself.x === 50 && myself.y === 6) {
        xChangeStatus('[SN] Dropando itens para reparar...');
        if      (inv[2]?.sprite !== undefined) { await xDelay(300); xDoDropSlot(0, 3); }
        else if (inv[1]?.sprite !== undefined) { xDoDropSlot(0, 2); }
        else                                   { xDoDropSlot(0, 1); }
      } else {
        xChangeStatus('[SN] Indo para posição de drop (50,6)...');
        await xDoMove(50, 6);
        await xDelay(300);
      }
    } else {

      if (myself.x === 50 && myself.y === 7 && myself.dir === 0 && inv[xGetSlotByID(719)]?.equip !== 0) {
        if (xIfChatHas('The ' + snRepItem + ' is in perfect condition.')) {
          xDoClearChat('The ' + snRepItem + ' is in perfect condition.');
          xDoKeyUp(6);

          xChangeStatus('[SN] Coletando itens reparados...');
          await xDoMove(50, 6);
          for (let p = 0; p < 6; p++) { await xDelay(300); xDoPickUp(); }
          if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(300); }
          if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(300); }
          if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(1000); }
          xSNNeedsRep  = false;
          SNRepTimer   = 0;
          snStat.repairoTotal++;
          dsk.localMsg(`Snow: reparo ${snStat.repairoTotal} completo ✅`, '#5f5');
        } else {
          xDoKeyDown(6);
        }
      } else {
        xChangeStatus('[SN] Indo para posição de reparo (50,7)...');
        await xDoMove(50, 7);
        await xDoChangeDir(0);
        await xDoUseSlot(xGetSlotByID(719));
        await xDelay(500);
      }
    }

    xGoing[150] = false;
    return;
  }

  const foodId = xGetSlotFood();
  if (foodId !== undefined) {
    if (hunger_status.val <= 65) {
      xChangeStatus('[SN] Comendo...');
      await xDoUseSlotByID(xGetSlotByID(foodId));
      await xDelay(2000);
    }
  } else {
    xDoLogOff();
  }

  if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(150); }
  if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
  if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(150); }

  if (inv[0]?.equip === 2) { xDoLogOff(); await xDelay(150); }
  if (inv[1]?.equip === 2) { xDoLogOff(); await xDelay(150); }
  if (inv[2]?.equip === 2) { xDoLogOff(); await xDelay(150); }

  if (hp_status.val <= 70 && hp_status.val >= 0.1) {
    xChangeStatus('[SN] HP baixo, curando...');
    xHeal();
    if (hp_status.val <= 40) {
      xChangeStatus('[SN] HP crítico! Desconectando...');
      xDoLogOff();
      await xDelay(1000);
    }
  }

  const snTemMob  = xTemp[13] !== undefined && xTemp[13] !== myself;
  const snCombate = xSNRecentCombat;
  if (!snTemMob && !snCombate && hp_status.val >= 72 && hp_status.val <= 92) {
    if (!xGoing[155]) {
      const slotBandagem = xGetSlotByID(767);
      if (slotBandagem !== undefined) {
        xGoing[155] = true;
        xDoUseSlotByID(slotBandagem);
        xDoUseSlotByID(slotBandagem);
        setTimeout(() => { xGoing[155] = false; }, 10000);
      }
    }
  }

  const snPickAll = async () => {
    if (xGetItemByID(xSNID3) !== undefined) { await xDoMove(xGetItemByID(xSNID3).x, xGetItemByID(xSNID3).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
    if (xGetItemByID(xSNID1) !== undefined) { await xDoMove(xGetItemByID(xSNID1).x, xGetItemByID(xSNID1).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
    if (xGetItemByID(xSNID2) !== undefined) { await xDoMove(xGetItemByID(xSNID2).x, xGetItemByID(xSNID2).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
  };

  if (inv[0]?.sprite === undefined) { xChangeStatus('[SN] Slot 1 vazio, coletando...'); await snPickAll(); xDoLogOff(); }
  if (inv[1]?.sprite === undefined) { xChangeStatus('[SN] Slot 2 vazio, coletando...'); await snPickAll(); xDoLogOff(); }
  if (inv[2]?.sprite === undefined) { xChangeStatus('[SN] Slot 3 vazio, coletando...'); await snPickAll(); xDoLogOff(); }

  if (xTemp[160] === undefined) {
    xTemp[160] = 0;
    xTemp[161] = 37;
    const posX = [57,43,39,25,22,15,31,31,43,57,57,59,59,76,90,75,75,82,75,75,82,82,82,91,83,82,89,75,75,81,74,74,53,53,57,43,39,25];
    const posY = [22,20,23,23,16,16,16,23,23,23,10,13,31,31,31,31,20,20,20,36,36,51,59,70,57,31,30,30,19,19,24,30,30,23,22,20,23,23];
    for (let i = 0; i < posX.length; i++) {
      SNPosListX[i] = posX[i];
      SNPosListY[i] = posY[i];
    }
  }

  await xGetMobByName('Ice Elemental', 'Polar Bear', 'Penguin', 'Wolf');

  if (xTemp[13] !== undefined && xTemp[13] !== myself) {
    const dist = xGetDistance(myself.x, myself.y, xTemp[13].x, xTemp[13].y);
    if (target.id !== xTemp[13].id) { target.id = xTemp[13].id; send({ type: 't', t: target.id }); }

    if (dist <= 1) {
      await xDoMove(xTemp[13].x, xTemp[13].y);
      xDelay(200);
      xDoMove(xTemp[13].x, xTemp[13].y - 1);
      xDelay(200);
      xDoMove(xTemp[13].x, xTemp[13].y + 1);
      xDelay(200);
    } else if (dist <= 7) {
      await xDoMove(xTemp[13].x, xTemp[13].y);
      await xDelay(800);
    } else {
      target.id = me;
    }
  }

  if (xTemp[13] === myself || xTemp[13] === undefined) {
    const wpX = SNPosListX[xTemp[160]];
    const wpY = SNPosListY[xTemp[160]];
    const distToWP = Math.abs(myself.x - wpX) + Math.abs(myself.y - wpY);

    if (distToWP <= 2) {
      if (xTemp[160] >= xTemp[161]) { xTemp[160] = 0; SNRepTimer++; }
      else { xTemp[160]++; }

      if (SNRepTimer >= snRepVoltas && xTemp[160] === 10) {
        xChangeStatus('[SN] Hora de reparar!');
        xSNNeedsRep = true;
        await xDoMove(50, 6);
      }
    } else {
      xDoMove(wpX, wpY, 3);
    }
  }

  xGoing[150] = false;
}

dsk.snow = { enabled: false };

(function () {
  let snPanel = null;

  const snm = {
    get visible() { return !!snPanel; },
    set visible(v) { if (!v && snPanel) removePanel(); else if (v && !snPanel) createPanel(); },
  };
  dsk.snowManager = snm;

  dsk.on('postLoop', () => {
    if (!snPanel) return;
    const q   = k => snPanel.querySelector(`[data-snm="${k}"]`);
    const set  = (k, v) => { const el = q(k); if (el && el._skV !== v) { el._skV = v; el.textContent = v; } };
    const wp    = xTemp[160] ?? 0;
    const maxWp = xTemp[161] ?? 37;
    set('status', dsk.snow?.enabled ? '🟢 Ativo' : '🔴 Pausado');
    set('wp',     `WP: ${wp} / ${maxWp}`);
    set('rep',    `Voltas: ${window.SNRepTimer ?? 0} / ${window.snRepVoltas ?? 3}`);
    set('needs',  window.xSNNeedsRep ? '🔧 Reparando...' : '✅ OK');
    set('hp',     `HP: ${hp_status?.val?.toFixed(1) ?? '-'}%`);
    set('hunger', `Fome: ${hunger_status?.val?.toFixed(1) ?? '-'}%`);
    set('mob',    `Mob: ${xTemp[13]?.name ?? 'nenhum'}`);
    set('repairs',`Reparos: ${window.snStat?.repairoTotal ?? 0}`);
    set('myst',   `Myst: +${window.snStat?.totalMyst ?? 0}`);
    const mph = window.snStat?.mystPerHour ?? 0;
    set('mph', mph >= 1000 ? `Myst/h: ${(mph/1000).toFixed(1)}M` : `Myst/h: ${mph}k`);
    if (window.snStat?.timerRunning) {
      const elapsed = Math.floor((window.snStat.totalTime + (Date.now() - window.snStat.timerStart)) / 1000);
      const h = Math.floor(elapsed/3600), m = Math.floor((elapsed%3600)/60), s = elapsed%60;
      set('time', `Tempo: ${h>0?h+'h ':''}${m}m ${s}s`);
    }
  });

  function createPanel() {
    if (snPanel) { removePanel(); return; }

    snPanel = document.createElement('div');
    Object.assign(snPanel.style, {
      position: 'fixed', top: '80px', left: '50%', transform: 'translateX(-50%)',
      width: '270px', background: '#11171d', border: '1px solid #555',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.7)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #2c3a46',
    });
    const title = document.createElement('span');
    title.textContent = '❄️ Snow Config';
    Object.assign(title.style, { color: '#a8d8ff', fontWeight: 'bold', fontSize: '13px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, { background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '15px', padding: '0 2px' });
    closeBtn.onclick = () => removePanel();
    header.appendChild(title); header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault();
      dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - snPanel.getBoundingClientRect().left;
      oy = _xy.y - snPanel.getBoundingClientRect().top;
      snPanel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDragMove);
    window.addEventListener('touchmove',  _onDragMove, { passive: false });
    window.addEventListener('mouseup',  _onDragEnd);
    window.addEventListener('touchend', _onDragEnd);
    function _onDragMove(e) { if (!dragging) return; const _xy = _getXY(e); snPanel.style.left = (_xy.x - ox) + 'px'; snPanel.style.top = (_xy.y - oy) + 'px'; }
    function _onDragEnd() { dragging = false; }

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' });

    const statusKeys = [
      ['status','🔴 Pausado'], ['wp','WP: 0 / 37'], ['rep','Voltas: 0 / 3'],
      ['needs','✅ OK'], ['hp','HP: -'], ['hunger','Fome: -'], ['mob','Mob: -'],
      ['repairs','Reparos: 0'], ['myst','Myst: +0'], ['mph','Myst/h: 0k'], ['time','Tempo: 0m 0s'],
    ];
    const statusBox = document.createElement('div');
    Object.assign(statusBox.style, { background: '#0b1015', borderRadius: '7px', padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: '3px' });
    statusKeys.forEach(([key, initial]) => {
      const el = document.createElement('div');
      el.dataset.snm = key;
      el.textContent = initial;
      Object.assign(el.style, { color: '#ddd', fontSize: '11px' });
      statusBox.appendChild(el);
    });
    body.appendChild(statusBox);

    const voltasRow = document.createElement('div');
    Object.assign(voltasRow.style, { background: '#1b242d', borderRadius: '7px', padding: '7px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
    const voltasLbl = document.createElement('div');
    const voltasTit = document.createElement('div');
    voltasTit.textContent = 'Voltas p/ reparar';
    Object.assign(voltasTit.style, { color: '#aaa', fontSize: '10px', marginBottom: '2px' });
    const voltasVal = document.createElement('div');
    voltasVal.dataset.snm = 'voltas';
    voltasVal.textContent = `Voltas p/ reparar: ${window.snRepVoltas ?? 3}`;
    Object.assign(voltasVal.style, { color: '#a8d8ff', fontSize: '11px' });
    voltasLbl.appendChild(voltasTit); voltasLbl.appendChild(voltasVal);
    dsk.on('postLoop', () => { if (!snPanel) return; const el = snPanel.querySelector('[data-snm="voltas"]'); { const v = `Voltas p/ reparar: ${window.snRepVoltas ?? 3}`; if (el && el._skV !== v) { el._skV = v; el.textContent = v; } } });

    const voltasBtns = document.createElement('div');
    Object.assign(voltasBtns.style, { display: 'flex', gap: '4px' });
    function makeBtn(txt, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, { padding: '3px 10px', borderRadius: '5px', border: '1px solid #555', background: '#0f151b', color: '#fff', cursor: 'pointer', fontSize: '12px' });
      b.onmouseenter = () => b.style.background = '#26323d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = fn;
      return b;
    }
    voltasBtns.appendChild(makeBtn('-', () => { if ((window.snRepVoltas ?? 3) > 1) window.snRepVoltas--; }));
    voltasBtns.appendChild(makeBtn('+', () => { window.snRepVoltas = (window.snRepVoltas ?? 3) + 1; }));
    voltasRow.appendChild(voltasLbl); voltasRow.appendChild(voltasBtns);
    body.appendChild(voltasRow);

    const actRow = document.createElement('div');
    Object.assign(actRow.style, { display: 'flex', gap: '6px' });
    function makeActionBtn(txt, color, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, { flex: '1', padding: '7px 0', borderRadius: '7px', border: `1px solid ${color}`, background: '#0f151b', color, cursor: 'pointer', fontFamily: '"Segoe UI", Verdana, sans-serif', fontSize: '10px' });
      b.onmouseenter = () => b.style.background = '#1b242d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = fn;
      return b;
    }
    actRow.appendChild(makeActionBtn('↺ Reset Stats', '#ff0', () => {
      window.snStat = { startMyst: jv.upgrade_number??0, totalMyst:0, mystPerHour:0, timerStart: Date.now(), totalTime:0, timerRunning: !!dsk.snow?.enabled, repairoTotal:0 };
      window.SNRepTimer = 0; window.xSNNeedsRep = false;
      dsk.localMsg('Snow: stats resetados!', '#ff0');
    }));
    actRow.appendChild(makeActionBtn('🗺️ Reset WP', '#888', () => {
      xTemp[160] = undefined;
      window.SNPosListX = new Array(60).fill(0);
      window.SNPosListY = new Array(60).fill(0);
      window.SNRepTimer = 0; window.xSNNeedsRep = false;
      dsk.localMsg('Snow: waypoints resetados!', '#fa5');
    }));
    actRow.appendChild(makeActionBtn('🔧 Forçar Reparo', '#0cf', () => {
      window.xSNNeedsRep = true;
      dsk.localMsg('Snow: reparo forçado!', '#ff0');
    }));
    body.appendChild(actRow);

    snPanel.appendChild(header);
    snPanel.appendChild(body);
    document.body.appendChild(snPanel);
  }

  function removePanel() { if (snPanel) { snPanel.remove(); snPanel = null; } }

  dsk.setCmd('/snowconfig', () => {
    if (snPanel) { removePanel(); dsk.localMsg('Snow Config: Fechado', '#f55'); }
    else         { createPanel(); dsk.localMsg('Snow Config: Aberto', '#5f5'); }
  });
})();

dsk.setCmd('/snow', () => {
  dsk.snow.enabled = !dsk.snow.enabled;

  if (dsk.snow.enabled) {
    xSNID1   = inv[0]?.sprite;
    xSNID2   = inv[1]?.sprite;
    xSNID3   = inv[2]?.sprite;
    snRepItem = xGetItemNameBySlot(0) ?? '';

    if (!xSNID1 || !xSNID2 || !xSNID3) {
      dsk.localMsg('Snow: coloque itens nos slots 1, 2 e 3 primeiro!', '#f55');
      dsk.snow.enabled = false;
      return;
    }

    snStat.timerStart   = Date.now();
    snStat.timerRunning = true;
    if (snStat.totalMyst === 0 && snStat.totalTime === 0) {
      snStat.startMyst = jv.upgrade_number ?? 0;
    }

    if (!window.SNPosListX || SNPosListX.every(v => v === 0)) {
      window.SNPosListX = new Array(60).fill(0);
      window.SNPosListY = new Array(60).fill(0);
      xTemp[160] = undefined;
    }

    dsk.localMsg(`Snow: Ativado | ID1=${xSNID1} ID2=${xSNID2} ID3=${xSNID3}`, '#5f5');

    (async function loop() {
      while (dsk.snow.enabled) {
        const curMyst = (jv.upgrade_number ?? 0) - snStat.startMyst;
        snStat.totalMyst = curMyst;
        const elapsed = snStat.totalTime + (Date.now() - snStat.timerStart);
        if (elapsed > 5000) snStat.mystPerHour = Math.round(curMyst / elapsed * 3600);
        await xSnow();
        await xDelay(500);
      }
    })();
  } else {
    if (snStat.timerRunning) {
      snStat.totalTime  += Date.now() - snStat.timerStart;
      snStat.timerRunning = false;
    }
    xGoing[150]   = false;
    target.id     = me;
    xSNNeedsRep   = false;
    dsk.localMsg('Snow: Desativado', '#f55');
  }
});

window.xCMID1            = 0;
window.xCMID2            = 0;
window.xCMID3            = 0;
window.xCMNeedsRep       = false;
window.CMRepTimer         = 0;
window.cmRepItem          = '';
window.CMPosListX         = new Array(20).fill(0);
window.CMPosListY         = new Array(20).fill(0);
window.cmRepVoltas        = 3;
window.xCMCombatEndTimer  = null;
window.xCMRecentCombat    = false;

window.cmStat = window.cmStat ?? {
  startMyst:    0,
  totalMyst:    0,
  mystPerHour:  0,
  timerStart:   0,
  totalTime:    0,
  timerRunning: false,
  repairoTotal: 0,
};

dsk.on('postLoop', () => {
  if (!myself) return;
  if (myself.hpbar?.visible === true) {
    if (xCMCombatEndTimer) { clearTimeout(xCMCombatEndTimer); xCMCombatEndTimer = null; }
    xCMRecentCombat = true;
  } else if (xCMRecentCombat) {
    if (!xCMCombatEndTimer) {
      xCMCombatEndTimer = setTimeout(() => {
        xCMRecentCombat = false;
        xCMCombatEndTimer = null;
      }, 1000);
    }
  }
});

async function xCemetery() {
  if (connection !== undefined && connection.readyState === 3) xMovingNow = false;
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;

  if (xIfChatHas('Welcome back ')) {
    await xDelay(600);
    xDoClearChat('Welcome back ');
    await xDelay(600);
    target.id = me;
    xMovingNow = false;
    return;
  }

  if (xGoing[120] === true) return;
  xGoing[120] = true;

  if (xCMNeedsRep) {

    if (xGetSlotByID(719) === undefined) {
      xGoing[120] = false;
      await xDelay(150);
      if (xGetItemByID(xCMID3) !== undefined) {
        xChangeStatus('[CM] Buscando item para reparar...');
        await xDoMove(xGetItemByID(xCMID3).x, xGetItemByID(xCMID3).y);
        xDoPickUp(); xDoPickUp(); xDoPickUp();
      } else {
        xChangeStatus('[CM] Sem kit de reparo, desconectando...');
        xDoLogOff();
      }
      return;
    }

    for (let i in mobs.items) {
      const mob = mobs.items[i];
      if (!mob || mob === myself) continue;
      const dist = xGetDistance(myself.x, myself.y, mob.x, mob.y);

      if (dist <= 6 && !xPlyrTest(mob)) {
        if (xGetItemByID(xCMID3) !== undefined) {
          await xDoMove(xGetItemByID(xCMID3).x, xGetItemByID(xCMID3).y);
          xDoPickUp();
        }
        if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(150); }
        if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
        if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(150); await xDelay(2000); }
        xChangeStatus('[CM] Mob próximo durante reparo! Reagindo...');
        await xGetMobByName('Ghost', 'Skeleton', 'Skeleton Lord');
        if (xTemp[13] !== undefined && xTemp[13] !== myself) {
          if (target.id !== xTemp[13].id) { target.id = xTemp[13].id; send({ type: 't', t: target.id }); }
          const md = Math.abs(xTemp[13].x - myself.x) + Math.abs(myself.y - xTemp[13].y);
          if (md >= 1 && md > 2) target.id = me;
        }
        xGoing[120] = false;
        return;

      } else if (xPlyrTest(mob)) {
        xChangeStatus('[CM] Jogador detectado! Protegendo...');
        await xRecolherGearDoChao([xCMID1, xCMID2, xCMID3], '[CM]');
        if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(150); }
        if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
        if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(150); }
        xGoing[120] = false;
        return;
      }
    }

    if (inv[0]?.sprite !== undefined) {
      if (myself.x === 29 && myself.y === 48) {
        xChangeStatus('[CM] Dropando itens para reparar...');
        if      (inv[2]?.sprite !== undefined) { await xDelay(300); xDoDropSlot(0, 3); }
        else if (inv[1]?.sprite !== undefined) { xDoDropSlot(0, 2); }
        else                                   { xDoDropSlot(0, 1); }
      } else {
        xChangeStatus('[CM] Indo para posição de drop (29,48)...');
        await xDoMove(29, 48);
        await xDelay(300);
      }
    } else {

      if (myself.x === 29 && myself.y === 47 && myself.dir === 2 && inv[xGetSlotByID(719)]?.equip !== 0) {
        if (xIfChatHas('The ' + cmRepItem + ' is in perfect condition.')) {
          xDoClearChat('The ' + cmRepItem + ' is in perfect condition.');
          xDoKeyUp(6);

          if (xGetItemByID(xCMID3) !== undefined) {
            xChangeStatus('[CM] Coletando itens reparados...');
            await xDoMove(xGetItemByID(xCMID3).x, xGetItemByID(xCMID3).y);
            for (let p = 0; p < 6; p++) { await xDelay(300); xDoPickUp(); }
          } else {

            await xDoMove(29, 48);
            for (let p = 0; p < 6; p++) { await xDelay(300); xDoPickUp(); }
          }
          if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(300); }
          if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(300); }
          if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(1000); }
          xCMNeedsRep  = false;
          CMRepTimer   = 0;
          cmStat.repairoTotal++;
          dsk.localMsg(`Cemetery: reparo ${cmStat.repairoTotal} completo ✅`, '#5f5');
        } else {
          xDoKeyDown(6);
        }
      } else {
        xChangeStatus('[CM] Indo para posição de reparo (29,47)...');
        await xDoMove(29, 47);
        await xDoChangeDir(2);
        await xDoUseSlot(xGetSlotByID(719));
        await xDelay(500);
      }
    }

    xGoing[120] = false;
    return;
  }

  const foodId = xGetSlotFood();
  if (foodId !== undefined) {
    if (hunger_status.val <= 65) {
      xChangeStatus('[CM] Comendo...');
      await xDoUseSlotByID(xGetSlotByID(foodId));
      await xDelay(2000);
    }
  } else {
    xDoLogOff();
  }

  if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(150); }
  if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(150); }
  if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(150); }

  if (inv[0]?.equip === 2) { xDoLogOff(); await xDelay(150); }
  if (inv[1]?.equip === 2) { xDoLogOff(); await xDelay(150); }
  if (inv[2]?.equip === 2) { xDoLogOff(); await xDelay(150); }

  if (hp_status.val <= 70 && hp_status.val >= 0.1) {
    xChangeStatus('[CM] HP baixo, curando...');
    xHeal();
    if (hp_status.val <= 40) {
      xChangeStatus('[CM] HP crítico! Desconectando...');
      xDoLogOff();
      await xDelay(1000);
    }
  }

  const cmTemMob  = xTemp[13] !== undefined && xTemp[13] !== myself;
  const cmCombate = xCMRecentCombat;
  if (!cmTemMob && !cmCombate && hp_status.val >= 72 && hp_status.val <= 92) {
    if (!xGoing[125]) {
      const slotBandagem = xGetSlotByID(767);
      if (slotBandagem !== undefined) {
        xGoing[125] = true;
        xDoUseSlotByID(slotBandagem);
        xDoUseSlotByID(slotBandagem);
        setTimeout(() => { xGoing[125] = false; }, 10000);
      }
    }
  }

  const cmPickAll = async () => {
    if (xGetItemByID(xCMID3) !== undefined) { await xDoMove(xGetItemByID(xCMID3).x, xGetItemByID(xCMID3).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
    if (xGetItemByID(xCMID1) !== undefined) { await xDoMove(xGetItemByID(xCMID1).x, xGetItemByID(xCMID1).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
    if (xGetItemByID(xCMID2) !== undefined) { await xDoMove(xGetItemByID(xCMID2).x, xGetItemByID(xCMID2).y); for (let p = 0; p < 5; p++) await xDoPickUp(); }
  };

  if (inv[0]?.sprite === undefined) { xChangeStatus('[CM] Slot 1 vazio, coletando...'); await cmPickAll(); xDoLogOff(); }
  if (inv[1]?.sprite === undefined) { xChangeStatus('[CM] Slot 2 vazio, coletando...'); await cmPickAll(); xDoLogOff(); }
  if (inv[2]?.sprite === undefined) { xChangeStatus('[CM] Slot 3 vazio, coletando...'); await cmPickAll(); xDoLogOff(); }
  if (inv[5]?.sprite === undefined) { xChangeStatus('[CM] Slot 6 vazio, desconectando...'); xDoLogOff(); }

  if (xTemp[80] === undefined) {
    xTemp[80] = 0;
    xTemp[81] = 19;
    const posX = [29, 41, 42, 27, 25, 11, 15,  4, 5, 14, 11, 11, 6, 4,  9, 15, 16, 26, 27];
    const posY = [28, 16, 43, 30, 43, 42, 31, 37, 11, 11, 4, 10, 11, 31, 41, 32, 43, 40, 30];
    for (let i = 0; i < 19; i++) {
      CMPosListX[i] = posX[i];
      CMPosListY[i] = posY[i];
    }
  }

  await xGetMobByName('Ghost', 'Skeleton', 'Skeleton Lord');

  if (xTemp[13] !== undefined && xTemp[13] !== myself) {
    const dist = xGetDistance(myself.x, myself.y, xTemp[13].x, xTemp[13].y);

    if (target.id !== xTemp[13].id) {
      target.id = xTemp[13].id;
      send({ type: 't', t: target.id });
    }

    if (dist <= 1) {
      await xDoMove(xTemp[13].x, xTemp[13].y);
      xDelay(200);
      xDoMove(xTemp[13].x, xTemp[13].y - 1);
      xDelay(200);
      xDoMove(xTemp[13].x, xTemp[13].y + 1);
      xDelay(200);
    } else if (dist <= 7) {
      await xDoMove(xTemp[13].x, xTemp[13].y);
      await xDelay(800);
    } else {
      target.id = me;
    }
  }

  if (xTemp[13] === myself || xTemp[13] === undefined) {
    const wpX = CMPosListX[xTemp[80]];
    const wpY = CMPosListY[xTemp[80]];
    const distToWP = Math.abs(myself.x - wpX) + Math.abs(myself.y - wpY);

    if (distToWP <= 2) {
      if (xTemp[80] >= xTemp[81]) {
        xTemp[80] = 0;
        CMRepTimer++;
      } else {
        xTemp[80]++;
      }

      if (CMRepTimer >= cmRepVoltas && xTemp[80] === 4) {
        xChangeStatus('[CM] Hora de reparar!');
        xCMNeedsRep = true;
      }
    } else {
      xDoMove(wpX, wpY, 3);
    }
  }

  xGoing[120] = false;
}

dsk.cemetery = { enabled: false };

(function () {
  let cmPanel = null;

  const cmm = {
    get visible() { return !!cmPanel; },
    set visible(v) { if (!v && cmPanel) removePanel(); else if (v && !cmPanel) createPanel(); },
  };
  dsk.cemeteryManager = cmm;

  dsk.on('postLoop', () => {
    if (!cmPanel) return;
    const q  = k => cmPanel.querySelector(`[data-cmm="${k}"]`);
    const set = (k, v) => { const el = q(k); if (el && el._skV !== v) { el._skV = v; el.textContent = v; } };

    const wp    = xTemp[80] ?? 0;
    const maxWp = xTemp[81] ?? 15;
    set('status', dsk.cemetery?.enabled ? '🟢 Ativo' : '🔴 Pausado');
    set('wp',     `WP: ${wp} / ${maxWp}`);
    set('rep',    `Voltas: ${window.CMRepTimer ?? 0} / ${window.cmRepVoltas ?? 3}`);
    set('needs',  window.xCMNeedsRep ? '🔧 Reparando...' : '✅ OK');
    set('hp',     `HP: ${hp_status?.val?.toFixed(1) ?? '-'}%`);
    set('hunger', `Fome: ${hunger_status?.val?.toFixed(1) ?? '-'}%`);
    set('mob',    `Mob: ${xTemp[13]?.name ?? 'nenhum'}`);
    set('repairs',`Reparos: ${window.cmStat?.repairoTotal ?? 0}`);
    set('myst',   `Myst: +${window.cmStat?.totalMyst ?? 0}`);

    const mph = window.cmStat?.mystPerHour ?? 0;
    set('mph', mph >= 1000 ? `Myst/h: ${(mph/1000).toFixed(1)}M` : `Myst/h: ${mph}k`);

    if (window.cmStat?.timerRunning) {
      const elapsed = Math.floor((window.cmStat.totalTime + (Date.now() - window.cmStat.timerStart)) / 1000);
      const h = Math.floor(elapsed / 3600), m = Math.floor((elapsed % 3600) / 60), s = elapsed % 60;
      set('time', `Tempo: ${h > 0 ? h + 'h ' : ''}${m}m ${s}s`);
    }
  });

  function createPanel() {
    if (cmPanel) { removePanel(); return; }

    cmPanel = document.createElement('div');
    Object.assign(cmPanel.style, {
      position: 'fixed', top: '80px', left: '50%',
      transform: 'translateX(-50%)',
      width: '270px',
      background: '#11171d', border: '1px solid #555',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.7)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #2c3a46',
    });
    const title = document.createElement('span');
    title.textContent = '⚰️ Cemetery Config';
    Object.assign(title.style, { color: '#c084fc', fontWeight: 'bold', fontSize: '13px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      background: 'none', border: 'none', color: '#aaa',
      cursor: 'pointer', fontSize: '15px', padding: '0 2px',
    });
    closeBtn.onclick = () => removePanel();
    header.appendChild(title); header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault();
      dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - cmPanel.getBoundingClientRect().left;
      oy = _xy.y - cmPanel.getBoundingClientRect().top;
      cmPanel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDragMove);
    window.addEventListener('touchmove',  _onDragMove, { passive: false });
    window.addEventListener('mouseup',  _onDragEnd);
    window.addEventListener('touchend', _onDragEnd);
    function _onDragMove(e) { if (!dragging) return; const _xy = _getXY(e); cmPanel.style.left = (_xy.x - ox) + 'px'; cmPanel.style.top = (_xy.y - oy) + 'px'; }
    function _onDragEnd() { dragging = false; }

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' });

    const statusKeys = [
      ['status', '🔴 Pausado'],
      ['wp',     'WP: 0 / 15'],
      ['rep',    'Voltas: 0 / 3'],
      ['needs',  '✅ OK'],
      ['hp',     'HP: -'],
      ['hunger', 'Fome: -'],
      ['mob',    'Mob: -'],
      ['repairs','Reparos: 0'],
      ['myst',   'Myst: +0'],
      ['mph',    'Myst/h: 0k'],
      ['time',   'Tempo: 0m 0s'],
    ];
    const statusBox = document.createElement('div');
    Object.assign(statusBox.style, {
      background: '#0b1015', borderRadius: '7px', padding: '8px 10px',
      display: 'flex', flexDirection: 'column', gap: '3px',
    });
    statusKeys.forEach(([key, initial]) => {
      const el = document.createElement('div');
      el.dataset.cmm = key;
      el.textContent = initial;
      Object.assign(el.style, { color: '#ddd', fontSize: '11px' });
      statusBox.appendChild(el);
    });
    body.appendChild(statusBox);

    const voltasRow = document.createElement('div');
    Object.assign(voltasRow.style, {
      background: '#1b242d', borderRadius: '7px', padding: '7px 10px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    });
    const voltasLbl = document.createElement('div');
    const voltasTitle = document.createElement('div');
    voltasTitle.textContent = 'Voltas p/ reparar';
    Object.assign(voltasTitle.style, { color: '#aaa', fontSize: '10px', marginBottom: '2px' });
    const voltasVal = document.createElement('div');
    voltasVal.dataset.cmm = 'voltas';
    voltasVal.textContent = `Voltas p/ reparar: ${window.cmRepVoltas ?? 3}`;
    Object.assign(voltasVal.style, { color: '#c084fc', fontSize: '11px' });
    voltasLbl.appendChild(voltasTitle); voltasLbl.appendChild(voltasVal);

    dsk.on('postLoop', () => {
      if (!cmPanel) return;
      const el = cmPanel.querySelector('[data-cmm="voltas"]');
      { const v = `Voltas p/ reparar: ${window.cmRepVoltas ?? 3}`; if (el && el._skV !== v) { el._skV = v; el.textContent = v; } }
    });

    const voltasBtns = document.createElement('div');
    Object.assign(voltasBtns.style, { display: 'flex', gap: '4px' });
    function makeBtn(txt, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, {
        padding: '3px 10px', borderRadius: '5px', border: '1px solid #555',
        background: '#0f151b', color: '#fff', cursor: 'pointer', fontSize: '12px',
      });
      b.onmouseenter = () => b.style.background = '#26323d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = fn;
      return b;
    }
    voltasBtns.appendChild(makeBtn('-', () => { if ((window.cmRepVoltas ?? 3) > 1) window.cmRepVoltas--; }));
    voltasBtns.appendChild(makeBtn('+', () => { window.cmRepVoltas = (window.cmRepVoltas ?? 3) + 1; }));
    voltasRow.appendChild(voltasLbl); voltasRow.appendChild(voltasBtns);
    body.appendChild(voltasRow);

    const actRow = document.createElement('div');
    Object.assign(actRow.style, { display: 'flex', gap: '6px' });

    function makeActionBtn(txt, color, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, {
        flex: '1', padding: '7px 0', borderRadius: '7px',
        border: `1px solid ${color}`, background: '#0f151b',
        color: color, cursor: 'pointer', fontFamily: '"Segoe UI", Verdana, sans-serif', fontSize: '10px',
      });
      b.onmouseenter = () => b.style.background = '#1b242d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = fn;
      return b;
    }

    actRow.appendChild(makeActionBtn('↺ Reset Stats', '#ff0', () => {
      window.cmStat = {
        startMyst: jv.upgrade_number ?? 0, totalMyst: 0, mystPerHour: 0,
        timerStart: Date.now(), totalTime: 0,
        timerRunning: !!dsk.cemetery?.enabled, repairoTotal: 0,
      };
      window.CMRepTimer  = 0;
      window.xCMNeedsRep = false;
      dsk.localMsg('Cemetery: stats resetados!', '#ff0');
    }));

    actRow.appendChild(makeActionBtn('🗺️ Reset WP', '#888', () => {
      xTemp[80] = undefined;
      window.CMPosListX = new Array(20).fill(0);
      window.CMPosListY = new Array(20).fill(0);
      window.CMRepTimer  = 0;
      window.xCMNeedsRep = false;
      dsk.localMsg('Cemetery: waypoints resetados!', '#fa5');
    }));

    actRow.appendChild(makeActionBtn('🔧 Forçar Reparo', '#0cf', () => {
      window.xCMNeedsRep = true;
      dsk.localMsg('Cemetery: reparo forçado!', '#ff0');
    }));

    body.appendChild(actRow);

    cmPanel.appendChild(header);
    cmPanel.appendChild(body);
    document.body.appendChild(cmPanel);
  }

  function removePanel() {
    if (cmPanel) { cmPanel.remove(); cmPanel = null; }
  }

  dsk.setCmd('/cemeteryconfig', () => {
    if (cmPanel) { removePanel(); dsk.localMsg('Cemetery Config: Fechado', '#f55'); }
    else         { createPanel(); dsk.localMsg('Cemetery Config: Aberto', '#5f5'); }
  });
})();

dsk.setCmd('/cemetery', () => {
  dsk.cemetery.enabled = !dsk.cemetery.enabled;

  if (dsk.cemetery.enabled) {
    xCMID1   = inv[0]?.sprite;
    xCMID2   = inv[1]?.sprite;
    xCMID3   = inv[2]?.sprite;
    cmRepItem = xGetItemNameBySlot(0) ?? '';

    if (!xCMID1 || !xCMID2 || !xCMID3) {
      dsk.localMsg('Cemetery: coloque itens nos slots 1, 2 e 3 primeiro!', '#f55');
      dsk.cemetery.enabled = false;
      return;
    }

    cmStat.timerStart   = Date.now();
    cmStat.timerRunning = true;
    if (cmStat.totalMyst === 0 && cmStat.totalTime === 0) {
      cmStat.startMyst = jv.upgrade_number ?? 0;
    }

    if (!window.CMPosListX || CMPosListX.every(v => v === 0)) {
      window.CMPosListX = new Array(20).fill(0);
      window.CMPosListY = new Array(20).fill(0);
      xTemp[80] = undefined;
    }

    dsk.localMsg(`Cemetery: Ativado | ID1=${xCMID1} ID2=${xCMID2} ID3=${xCMID3}`, '#5f5');

    (async function loop() {
      while (dsk.cemetery.enabled) {
        const curMyst = (jv.upgrade_number ?? 0) - cmStat.startMyst;
        cmStat.totalMyst = curMyst;
        const elapsed = cmStat.totalTime + (Date.now() - cmStat.timerStart);
        if (elapsed > 5000) cmStat.mystPerHour = Math.round(curMyst / elapsed * 3600);
        await xCemetery();
        await xDelay(500);
      }
    })();
  } else {
    if (cmStat.timerRunning) {
      cmStat.totalTime  += Date.now() - cmStat.timerStart;
      cmStat.timerRunning = false;
    }
    xGoing[120]   = false;
    target.id     = me;
    xCMNeedsRep   = false;
    dsk.localMsg('Cemetery: Desativado', '#f55');
  }
});

dsk.setCmd('/wcave', () => {
  dsk.wcave.enabled = !dsk.wcave.enabled;

  if (dsk.wcave.enabled) {

    xWCID1 = inv[0]?.sprite;
    xWCID2 = inv[1]?.sprite;
    xWCID3 = inv[2]?.sprite;
    repItem = xGetItemNameBySlot(0) ?? '';

    if (!xWCID1 || !xWCID2 || !xWCID3) {
      dsk.localMsg('WCave: coloque itens nos slots 0, 1 e 2 primeiro!', '#f55');
      dsk.wcave.enabled = false;
      return;
    }

    wcStat.timerStart   = Date.now();
    wcStat.timerRunning = true;

    if (wcStat.totalMyst === 0 && wcStat.totalTime === 0) {
      wcStat.startMyst = jv.upgrade_number ?? 0;
    }

    if (!window.WCPosListX || WCPosListX.every(v => v === 0)) {
      window.WCPosListX = new Array(20).fill(0);
      window.WCPosListY = new Array(20).fill(0);
      xTemp[70] = undefined;
    }
    dsk.localMsg(`WCave: Ativado | ID1=${xWCID1} ID2=${xWCID2} ID3=${xWCID3}`, '#5f5');

    (async function loop() {
      while (dsk.wcave.enabled) {

        const curMyst = (jv.upgrade_number ?? 0) - wcStat.startMyst;
        wcStat.totalMyst = curMyst;
        const elapsed = wcStat.totalTime + (Date.now() - wcStat.timerStart);

        if (elapsed > 5000) wcStat.mystPerHour = Math.round(curMyst / elapsed * 3600);
        await xWCave();
        await xDelay(500);
      }
    })();
  } else {

    if (wcStat.timerRunning) {
      wcStat.totalTime  += Date.now() - wcStat.timerStart;
      wcStat.timerRunning = false;
    }
    xGoing[110]  = false;
    xMovingNow   = false;
    target.id    = me;
    dsk.localMsg('WCave Bot: Pausado (waypoint mantido)', '#fa5');
  }
});

function xGetPlayerByPos(x, y) {
  if (target.id !== me) xTemp[11] = target.id;
  for (let i in mobs.items) {
    const mob = mobs.items[i];
    if (!mob) continue;
    if (mob.id === xTemp[11]) {
      if (mob.x === x && mob.y === y) return mob;
    }
  }
  return undefined;
}

function xGetSpellByID(id) {
  for (let i in jv.abl) {
    const spell = jv.abl[i];
    if (!spell) continue;
    if (spell.spr === id) {

      if (spell.c <= Date.now()) return spell;
    }
  }
  return undefined;
}

function xDoSpell(id) {
  const spell = xGetSpellByID(id);
  if (spell !== undefined) {
    send({
      type: 'c',
      r: 'ab',
      a: jv.abl.indexOf(spell)
    });
  }
}

async function xDiso() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[106] === true) return;
  xGoing[106] = true;

  const spell = xGetSpellByID(909);
  if (spell !== undefined) {
    if (xGetPlayerByPos(myself.x + 1, myself.y) !== undefined) {
      if (myself.dir !== 1) await xDoChangeDir(1);
      await xDelay(50);
      xDoSpell(909);
    }
    if (xGetPlayerByPos(myself.x - 1, myself.y) !== undefined) {
      if (myself.dir !== 3) await xDoChangeDir(3);
      await xDelay(50);
      xDoSpell(909);
    }
    if (xGetPlayerByPos(myself.x, myself.y - 1) !== undefined) {
      if (myself.dir !== 0) await xDoChangeDir(0);
      await xDelay(50);
      xDoSpell(909);
    }
    if (xGetPlayerByPos(myself.x, myself.y + 1) !== undefined) {
      if (myself.dir !== 2) await xDoChangeDir(2);
      await xDelay(50);
      xDoSpell(909);
    }
  }

  xGoing[106] = false;
}

async function xWw() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[230] === true) return;
  xGoing[230] = true;

  if (xGetSpellByID(911) !== undefined) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        if (Math.abs(dx) + Math.abs(dy) > 2) continue;
        if (dx === 0 && dy === 0) continue;
        if (xGetPlayerByPos(myself.x + dx, myself.y + dy) !== undefined) {
          await xDelay(25);
          xDoSpell(911);
          xGoing[230] = false;
          return;
        }
      }
    }
  }

  xGoing[230] = false;
}

dsk.diso = { enabled: false };

dsk.setCmd('/diso', () => {
  dsk.diso.enabled = !dsk.diso.enabled;

  if (dsk.diso.enabled) {
    dsk.localMsg('Diso: Ativado', '#5f5');
    (async function loop() {
      while (dsk.diso.enabled) {
        if (game_state === 2) await xDiso();
        await xDelay(200);
      }
    })();
  } else {
    xGoing[106] = false;
    dsk.localMsg('Diso: Desativado', '#f55');
  }
});

dsk.ww = { enabled: false };

dsk.setCmd('/ww', () => {
  dsk.ww.enabled = !dsk.ww.enabled;

  if (dsk.ww.enabled) {
    dsk.localMsg('WW: Ativado', '#5f5');
    (async function loop() {
      while (dsk.ww.enabled) {
        if (game_state === 2) await xWw();
        await xDelay(200);
      }
    })();
  } else {
    xGoing[230] = false;
    dsk.localMsg('WW: Desativado', '#f55');
  }
});

function farmLerCfg(chave, colhido, semente) {
  let c = {};
  try { c = JSON.parse(localStorage.getItem(chave) || '{}') || {}; } catch (_) {}
  const cfg = {
    largura: c.largura >= 1 && c.largura <= 200 ? c.largura : 5,
    passo: c.passo >= 50 && c.passo <= 3000 ? c.passo : 250,
    colhido: typeof c.colhido === 'string' ? c.colhido : colhido,
    sementes: c.sementes >= 0 && c.sementes <= 999 ? c.sementes : 0,
    semente: typeof c.semente === 'string' ? c.semente : semente,
    voltas: c.voltas >= 1 && c.voltas <= 100 ? c.voltas : 1,
    agua: c.agua !== false,
  };
  Object.defineProperty(cfg, 'salvar', { value: () => { try { localStorage.setItem(chave, JSON.stringify(cfg)); } catch (_) {} } });
  return cfg;
}
const farmCfgs = { farm: farmLerCfg('dsk_farm_cfg', '', ''), aloe: farmLerCfg('dsk_aloe_cfg', 'Aloe', 'Aloe') };
function farmSem(cfg) { const c = cfg || farmCfg, n = (c.semente || '').trim().toLowerCase(); return fItem(/Seed/i, el => !n || el.n.toLowerCase().includes(n)); }
dsk.farmCfg = farmCfgs.farm;
dsk.aloeCfg = farmCfgs.aloe;
let farmCfg = farmCfgs.farm;

function fItem(re, filtro) { return item_data.find(el => el && el.n && re.test(el.n) && (!filtro || filtro(el))); }
function farmDir(a, b) {
  if (b.x > a.x) return 1;
  if (b.x < a.x) return 3;
  if (b.y < a.y) return 0;
  return 2;
}
function farmObst(x, y) { return objects.items.find(o => o && o.x === x && o.y === y && /Tree|Bush|Rock/.test(o.name || '')); }

async function farmIr(bot, x, y) {
  while (dskPaused && bot.enabled) await xDelay(300);
  for (let t = 0; t < 4 && bot.enabled; t++) {
    if (myself.x === x && myself.y === y) return true;
    if (Math.abs(myself.x - x) + Math.abs(myself.y - y) === 1) {
      await xDoMove(x, y);
      for (let i = 0; i < 40 && (myself.x !== x || myself.y !== y); i++) await xDelay(50);
      if ((myself.x !== x || myself.y !== y) && Math.abs(myself.x - x) + Math.abs(myself.y - y) === 1
        && objects.items.some(o => o && o.x === x && o.y === y && /Gate|Door/i.test(o.name || ''))) {
        await xDoChangeDir(farmDir(myself, { x, y }));
        await xDoKeyPress(6, 180);
        await xDelay(500);
        continue;
      }
    } else await xMoveTo(x, y, { timeout: 10000 });
    if (myself.x === x && myself.y === y) { await xDelay(farmCfg.passo); return true; }
  }
  return myself.x === x && myself.y === y;
}

async function farmLimpar(bot, alvo) {
  const d = farmDir(myself, alvo);
  for (let i = 0; i < 20 && bot.enabled && farmObst(alvo.x, alvo.y); i++) {
    if (myself.dir !== d) await xDoChangeDir(d);
    await xDoKeyPress(6, 200);
    await xDelay(320);
  }
}

async function farmConsertarPa(bot, volta) {
  const pa = fItem(/Shovel/i);
  if (!pa || pa.eqp !== 2) return true;
  if (cavarKitBom() === undefined) { bot.desligar('a pá quebrou e não tem Repair Kit no inventário'); return false; }
  const aqui = { x: myself.x, y: myself.y };
  await xDoKeyUp(6);
  await xDoDropSlot(1, pa.slot + 1);
  await xDelay(600);
  if (!(await farmIr(bot, volta.x, volta.y))) { bot.avisar('não consegui dar o passo para consertar a pá', '#f55', 15000); return false; }
  await xDoChangeDir(farmDir(volta, aqui));
  await xDoClearChat('is in perfect condition');
  for (let i = 0; i < 250 && bot.enabled; i++) {
    const k = cavarKitBom();
    if (k === undefined) { bot.avisar('acabaram os Repair Kits no meio do conserto', '#f55', 15000); break; }
    if (inv[k].equip !== 1) { await xDoUseSlot(k); await xDelay(400); continue; }
    if (xIfChatHas('is in perfect condition')) break;
    await xDoKeyPress(6, 189);
    await xDelay(400);
  }
  await xDoClearChat('is in perfect condition');
  await xDoKeyUp(6);
  await farmIr(bot, aqui.x, aqui.y);
  for (let i = 0; i < 4 && !fItem(/Shovel/i); i++) { await xDoPickUp(); await xDelay(500); }
  if (!fItem(/Shovel/i)) { bot.desligar('não consegui pegar a pá de volta do chão'); return false; }
  return true;
}

async function farmAgua(bot, a) {
  if (!farmCfg.agua || occupied(a.x, a.y) !== 0) return;
  const pa = fItem(/Shovel/i);
  if (!pa) { bot.avisar('sem pá no inventário para cavar a água', '#fa5', 30000); return; }
  if (pa.eqp === 2) return;
  if (pa.eqp !== 1) { await xDoUseSlot(pa.slot); await xDelay(350); }
  if (myself.dir !== a.d) await xDoChangeDir(a.d);
  for (let i = 0; i < 10 && bot.enabled && occupied(a.x, a.y) === 0; i++) {
    if (fItem(/Shovel/i)?.eqp === 2) break;
    await xDoKeyPress(6, 211);
    await xDelay(500);
  }
}

async function farmPlantar() {
  const noChao = () => objects.items.some(o => o && o.can_pickup === 1 && o.x === myself.x && o.y === myself.y);
  await xDelay(120);
  for (let t = 0; t < 5; t++) {
    await xDoPickUp();
    for (let i = 0; i < 12 && noChao(); i++) await xDelay(100);
    if (!noChao()) break;
  }
  await xDelay(150);
  const s = farmSem();
  if (s) { await xDoUseSlot(s.slot); await xDelay(150); }
}

async function farmDescarregar(bot, g) {
  const red = { x: g.x - 1, y: g.y + 1 }, rosa = { x: g.x - 1, y: g.y };
  if (!(await farmIr(bot, g.x, g.y + 1)) || !(await farmIr(bot, red.x, red.y))) return false;
  const nome = farmCfg.colhido.trim().toLowerCase();
  const inicial = bot.estado.inicial || {};
  for (const it of item_data.filter(el => el && el.n && el.eqp !== 1 && !/Seed|Shovel|Repair Kit/i.test(el.n))) {
    const qt = it.qty || 1;
    const amt = nome && it.n.toLowerCase().includes(nome) ? 'all' : qt - (inicial[it.slot + ':' + it.n] || 0);
    if (amt !== 'all' && amt <= 0) continue;
    await xDoDropSlot(amt === qt ? 'all' : amt, it.slot + 1);
    await xDelay(350);
  }
  if (!(await farmIr(bot, rosa.x, rosa.y))) return false;
  for (const sd of item_data.filter(el => el && el.n && /Seed/i.test(el.n) && el.eqp !== 1)) {
    await xDoDropSlot('all', sd.slot + 1);
    await xDelay(400);
  }
  for (let i = 0; i < 8 && !farmSem(); i++) { await xDoPickUp(); await xDelay(500); }
  const s2 = farmSem();
  if (!s2) { bot.desligar(`acabaram as sementes${farmCfg.semente ? ' de ' + farmCfg.semente : ''} (nem no tile rosa tem)`); return false; }
  if (farmCfg.sementes > 0 && s2.qty > farmCfg.sementes) {
    await xDoDropSlot(s2.qty - farmCfg.sementes, s2.slot + 1);
    await xDelay(300);
  }
  return farmIr(bot, g.x, g.y);
}

function farmMontar(chave, nome, cmd, skills, icone) {
  const cfgB = farmCfgs[chave];
  criarBot({ chave, nome, cmd, skills, reparo: false, intervalo: 200,
  aoLigar: (bot, e) => {
    farmCfg = cfgB;
    e.inicial = {};
    item_data.forEach(el => { if (el && el.n) e.inicial[el.slot + ':' + el.n] = el.qty || 1; });
    if (!fItem(/Shovel/i) && farmCfg.agua) { dsk.localMsg(nome + ': precisa de uma pá (Shovel) no inventário', '#f55'); return false; }
    e.g = { x: myself.x, y: myself.y };
  },
  aoDesligar: () => { xDoKeyUp(6); },
  detalhe: () => `(${cfgB.largura} tiles por fileira, passo ${cfgB.passo} ms)`,
  passo: async (bot, e) => {
    farmCfg = cfgB;
    const g = e.g;
    if (myself.x !== g.x || myself.y !== g.y) {
      if (!(await farmIr(bot, g.x, g.y))) { bot.avisar(`não consigo voltar para o portão ${g.x},${g.y}`, '#f55', 15000); return; }
    }
    if (!farmSem() && !(await farmDescarregar(bot, g))) return;
    const rota = [];
    for (let i = 1; i <= farmCfg.largura; i++) rota.push({ x: g.x + i, y: g.y, agua: { x: g.x + i, y: g.y - 1, d: 0 } });
    for (let i = farmCfg.largura; i >= 1; i--) rota.push({ x: g.x + i, y: g.y + 1, agua: { x: g.x + i, y: g.y + 2, d: 2 } });
    let ant = { x: g.x, y: g.y };
    for (const t of rota) {
      if (!bot.enabled) return;
      await farmLimpar(bot, t);
      if (!(await farmIr(bot, t.x, t.y))) { bot.avisar(`não consegui andar até ${t.x},${t.y}, recomeçando a volta`, '#fa5', 15000); return; }
      if (!(await farmConsertarPa(bot, ant))) return;
      await farmPlantar();
      await farmAgua(bot, t.agua);
      ant = { x: t.x, y: t.y };
    }
    if (!bot.enabled) return;
    e.volta = (e.volta || 0) + 1;
    if (e.volta >= farmCfg.voltas) { e.volta = 0; await farmDescarregar(bot, g); }
    else if (await farmIr(bot, g.x, g.y + 1)) await farmIr(bot, g.x, g.y);
  } });
dsk[chave + 'Painel'] = skMiniPainel('skymer-' + chave, nome, icone, (corpo, el) => {
  const farmCfg = cfgB, farmSalvar = cfgB.salvar;
  const ligar = skBotaoLigar(el, cmd, () => !!dsk[chave].enabled);
  const num = (rot, k, min, max, dica) => {
    const lin = el('div', 'p-lin');
    const i = el('input'); i.type = 'number'; i.min = String(min); i.max = String(max); i.value = farmCfg[k];
    i.onchange = () => { const n = parseInt(i.value, 10); if (n >= min && n <= max) { farmCfg[k] = n; farmSalvar(); } i.value = farmCfg[k]; };
    const s = el('span', null, rot); if (dica) s.title = dica;
    lin.append(s, i);
    return lin;
  };
  const linCol = el('div', 'p-lin');
  const inCol = el('input'); inCol.type = 'text'; inCol.value = farmCfg.colhido; inCol.style.width = '110px'; inCol.style.textAlign = 'left';
  inCol.onchange = () => { farmCfg.colhido = inCol.value.trim(); farmSalvar(); };
  inCol.placeholder = 'vazio = tudo que colher';
  const linSem = el('div', 'p-lin');
  const inSem = el('input'); inSem.type = 'text'; inSem.value = farmCfg.semente; inSem.style.width = '110px'; inSem.style.textAlign = 'left';
  inSem.placeholder = 'vazio = qualquer uma';
  inSem.onchange = () => { farmCfg.semente = inSem.value.trim(); farmSalvar(); };
  linSem.append(el('span', null, 'Semente que planta'), inSem);
  linCol.append(el('span', null, 'Item colhido (vai pro vermelho)'), inCol);
  const linAgua = el('div', 'p-lin');
  linAgua.append(el('span', null, 'Cavar a água seca do lado'), SK.toggle(farmCfg.agua, v => { farmCfg.agua = v; farmSalvar(); }));
  const mapa = el('div');
  mapa.innerHTML = `<svg viewBox="0 0 270 120" width="100%" style="display:block;margin:2px 0 6px">
<g font-size="9" font-family="Verdana" text-anchor="middle">
${[0, 1, 4, 5].map(r => [0, 1, 2, 3, 4].map(c => `<rect x="${72 + c * 30}" y="${4 + r * 18}" width="29" height="17" fill="#2b6f9e"/>`).join('')).join('')}
${[2, 3].map(r => [0, 1, 2, 3, 4].map(c => `<rect x="${72 + c * 30}" y="${4 + r * 18}" width="29" height="17" fill="#2f8f4e"/>`).join('')).join('')}
<rect x="12" y="40" width="29" height="17" fill="#b46fb0"/><rect x="12" y="58" width="29" height="17" fill="#b83a3a"/>
<rect x="42" y="40" width="29" height="17" fill="#c9b234"/><rect x="42" y="58" width="29" height="17" fill="#c9b234"/>
<rect x="222" y="40" width="29" height="35" fill="#666"/>
<text x="26" y="52" fill="#fff">sem.</text><text x="26" y="70" fill="#fff">colh.</text><text x="56" y="52" fill="#111">VOCÊ</text>
<text x="146" y="52" fill="#dfe">→ planta →</text><text x="146" y="70" fill="#dfe">← planta ←</text>
<text x="146" y="16" fill="#cde">água</text><text x="146" y="106" fill="#cde">água</text><text x="236" y="61" fill="#ddd">pared.</text>
</g></svg>`;
  const info = el('div', 'p-info');
  const cxVer = el('div', 'p-caixa');
  cxVer.append(el('div', 'p-info', 'O que ele está vendo'), info);
  corpo.append(ligar, mapa,
    el('div', 'p-info', 'Ligue em cima do portão de cima (amarelo). Ele anda a fileira de cima para a direita e a de baixo para a esquerda, colhendo e plantando em cada tile. No fim larga a colheita no vermelho, pega semente no rosa e recomeça. Nunca pisa na água: se a água do lado secou, cava ela parado. Se a pá quebrar e tiver Repair Kit, conserta e continua.'),
    num('Largura da plantação (tiles)', 'largura', 1, 200),
    num('Espera depois de cada passo (ms)', 'passo', 50, 3000, 'Menor = mais rápido. Se ele começar a pular tiles ou travar, aumente.'),
    linSem,
    linCol,
    num('Largar colheita a cada (voltas)', 'voltas', 1, 100, 'Quantas voltas na plantação antes de ir largar a colheita e as sementes. Se acabar a semente antes, ele vai buscar.'),
    num('Sementes para carregar (0 = todas)', 'sementes', 0, 999, 'Se tiver mais que isso, larga o resto no tile rosa.'),
    linAgua, cxVer);
  return () => {
    ligar.atualizar();
    if (!skNoJogo()) { info.textContent = 'Entre no jogo para detectar.'; return; }
    const pa = fItem(/Shovel/i), s = farmSem(cfgB);
    let kits = 0;
    for (const i in inv) if (inv[i]?.sprite === 719 && inv[i].equip !== 2) kits++;
    const falta = !s || (farmCfg.agua && !pa);
    info.classList.toggle('ruim', falta);
    info.textContent = `Pá: ${pa ? (pa.eqp === 2 ? 'quebrada' : 'ok') : 'não tem'} · Sementes: ${s ? s.qty || 1 : 'nenhuma'} · Kits: ${kits}`;
  };
});
dsk.setCmd(cmd + 'config', () => dsk[chave + 'Painel']());
}
farmMontar('farm', 'Farming', '/farm', ['farming', 'foraging'], 'broto');
farmMontar('aloe', 'Aloe Bot', '/aloe', ['farming', 'foraging'], 'folha');
Object.defineProperty(dsk.farm, 'skipWater', { configurable: true, get: () => !farmCfgs.farm.agua, set: v => { farmCfgs.farm.agua = !v; farmCfgs.farm.salvar(); } });

const DYE_ERVAS = ['Madder', 'Weld', 'Woad'];
const dyeCfg = {
  dir: (() => { const v = parseInt(localStorage.getItem('dsk_dye_dir'), 10); return v >= -1 && v <= 3 ? v : -1; })(),
  erva: DYE_ERVAS.includes(localStorage.getItem('dsk_dye_erva')) ? localStorage.getItem('dsk_dye_erva') : '',
  passo: Math.min(3000, Math.max(100, Number(localStorage.getItem('dsk_dye_passo')) || 500)),
};
dsk.dyeCfg = dyeCfg;
const dyeErva = () => fItem(dyeCfg.erva ? new RegExp('^' + dyeCfg.erva + '\\b', 'i') : /^(Madder|Weld|Woad)\b/i, el => el.eqp !== 1);
const dyeBalde = () => fItem(/Bucket/i);

criarBot({ chave: 'dye', nome: 'Farm Dye', cmd: '/dye', reparo: false, intervalo: 200,
  aoLigar: (bot, e) => {
    if (!dyeBalde()) { dsk.localMsg('Farm Dye: precisa de um balde (Bucket) no inventário', '#f55'); return false; }
    if (!dyeErva()) { dsk.localMsg(`Farm Dye: sem ${dyeCfg.erva || 'Madder, Weld ou Woad'} no inventário`, '#f55'); return false; }
    e.x = myself.x; e.y = myself.y;
    e.dir = dyeCfg.dir >= 0 ? dyeCfg.dir : myself.dir;
  },
  aoDesligar: () => { xDoKeyUp(6); },
  detalhe: () => `(${dyeCfg.erva || 'qualquer erva'})`,
  passo: async (bot, e) => {
    if (myself.x !== e.x || myself.y !== e.y) { await xMoveTo(e.x, e.y, { timeout: 8000 }); return; }
    let b = dyeBalde();
    if (!b) {
      for (let i = 0; i < 4 && !dyeBalde(); i++) { await xDoPickUp(); await xDelay(500); }
      if (!dyeBalde()) bot.desligar('o balde sumiu do inventário e do chão');
      return;
    }
    const erva = dyeErva();
    if (!erva) { bot.desligar(`acabou ${dyeCfg.erva || 'Madder, Weld e Woad'}`); return; }
    if (b.eqp !== 1) { await xDoUseSlot(b.slot); await xDelay(dyeCfg.passo); }
    if (myself.dir !== e.dir) await xDoChangeDir(e.dir);
    await xDoKeyPress(6, 200);
    await xDelay(dyeCfg.passo + 200);
    b = dyeBalde();
    if (!b) return;
    await xDoDropSlot(1, b.slot + 1);
    await xDelay(dyeCfg.passo);
    const er = dyeErva();
    if (er) { await xDoDropSlot(1, er.slot + 1); await xDelay(dyeCfg.passo + 300); }
    for (let i = 0; i < 4 && bot.enabled && !dyeBalde(); i++) { await xDoPickUp(); await xDelay(dyeCfg.passo); }
  } });

dsk.dyePainel = skMiniPainel('skymer-dye', 'Farm Dye', 'paleta', (corpo, el) => {
  const ligar = skBotaoLigar(el, '/dye', () => !!dsk.dye.enabled);
  const cxD = el('div', 'p-caixa');
  cxD.append(el('div', 'p-info', 'Lado da água'));
  const bd = el('div', 'p-btns');
  const nomes = [[-1, 'Pra onde olho'], [0, 'Cima'], [1, 'Direita'], [2, 'Baixo'], [3, 'Esquerda']];
  const bts = nomes.map(([v, t]) => {
    const b = el('button', 'p-b', t);
    b.onclick = () => { dyeCfg.dir = v; localStorage.setItem('dsk_dye_dir', String(v)); bts.forEach((x, i) => x.classList.toggle('sel', nomes[i][0] === v)); };
    b.classList.toggle('sel', dyeCfg.dir === v);
    return b;
  });
  bd.append(...bts);
  cxD.append(bd);
  const cxE = el('div', 'p-caixa');
  cxE.append(el('div', 'p-info', 'Erva'));
  const be = el('div', 'p-btns');
  const ops = [['', 'Qualquer'], ...DYE_ERVAS.map(x => [x, x])];
  const bes = ops.map(([v, t]) => {
    const b = el('button', 'p-b', t);
    b.onclick = () => { dyeCfg.erva = v; localStorage.setItem('dsk_dye_erva', v); bes.forEach((x, i) => x.classList.toggle('sel', ops[i][0] === v)); };
    b.classList.toggle('sel', dyeCfg.erva === v);
    return b;
  });
  be.append(...bes);
  cxE.append(be);
  const linP = el('div', 'p-lin');
  const inP = el('input'); inP.type = 'number'; inP.min = '100'; inP.max = '3000'; inP.value = dyeCfg.passo;
  inP.onchange = () => { const n = parseInt(inP.value, 10); if (n >= 100 && n <= 3000) { dyeCfg.passo = n; localStorage.setItem('dsk_dye_passo', String(n)); } inP.value = dyeCfg.passo; };
  linP.append(el('span', null, 'Espera entre ações (ms)'), inP);
  const info = el('div', 'p-info');
  const cxVer = el('div', 'p-caixa');
  cxVer.append(el('div', 'p-info', 'O que ele está vendo'), info);
  corpo.append(ligar, cxD, cxE, linP, cxVer,
    el('div', 'p-info', 'Fique do lado da água com o balde e as ervas no inventário. Ele equipa o balde, enche na água, larga o balde, larga 1 erva em cima, pega o balde de volta e repete até acabar a erva.'));
  return () => {
    ligar.atualizar();
    if (!skNoJogo()) { info.textContent = 'Entre no jogo para detectar.'; return; }
    const b = dyeBalde(), er = dyeErva();
    info.classList.toggle('ruim', !b || !er);
    info.textContent = `Balde: ${b ? b.n : 'não tem'} · Erva: ${er ? `${er.n} (${er.qty || 1})` : 'nenhuma'}`;
  };
});
dsk.setCmd('/dyeconfig', () => dsk.dyePainel());

dsk.heal = { enabled: false };

dsk.setCmd('/heal', () => {
  dsk.heal.enabled = !dsk.heal.enabled;

  if (dsk.heal.enabled) {
    dsk.localMsg('Auto Heal: Ativado', '#5f5');
    (async function loop() {
      while (dsk.heal.enabled) {
        if (game_state === 2) await xHeal();
        await xDelay(551);
      }
    })();
  } else {
    xGoing[104] = false;
    dsk.localMsg('Auto Heal: Desativado', '#f55');
  }
});

dsk.food = { enabled: false };

async function xFood() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[107] === true) return;
  xGoing[107] = true;

  const foodId = xGetSlotFood();
  if (foodId === undefined) {
    xGoing[107] = false;
    return;
  }

  if (hunger_status.val <= 65) {
    const foodSlot = xGetSlotByID(foodId);
    await xDoUseSlotByID(foodSlot);
    await xDelay(2000);
  }

  xGoing[107] = false;
}

dsk.setCmd('/food', () => {
  dsk.food.enabled = !dsk.food.enabled;

  if (dsk.food.enabled) {
    dsk.localMsg('Auto Food: Ativado', '#5f5');
    (async function loop() {
      while (dsk.food.enabled) {
                if (dskPaused) return;
                if (!myself || game_state !== 2) return;
        if (game_state === 2) await xFood();
        await xDelay(591);
      }
    })();
  } else {
    xGoing[107] = false;
    dsk.localMsg('Auto Food: Desativado', '#f55');
  }
});

criarBot({
  chave: 'fish',
  nome: 'Fish Bot',
  cmd: '/fish',
  skills: ['fishing'],
  intervalo: 300,
  aoLigar: (bot, e) => { e.relancar = true; e.puxar = false; },
  passo: async (bot, e) => {
    if (xIfChatHas('A bite!')) {
      dsk.localMsg('Fisgou! Puxando...', '#0ff');
      e.puxar = true;
      await xDoClearChat('A bite!');
      return;
    }
    if (xIfChatHas('It got away..')) {
      e.relancar = true;
      await xDoClearChat('It got away..');
      return;
    }
    if (xIfChatHas('You land')) {
      e.relancar = true;
      await xDoClearChat('You land');
      return;
    }
    if (xIfChatHas('You cast')) {
      const notaF = xIfChatHas('F-]') || xIfChatHas('F]') || xIfChatHas('F+]');
      if (notaF) dsk.localMsg('Nota F: relançando', '#ff0');
      else e.relancar = false;
      await xDoClearChat('You cast');
      return;
    }
    if (e.puxar) {
      await xDoKeyPress(6, 213);
      await xDelay(220);
      e.puxar = false;
      return;
    }
    if (e.relancar) {
      await xDoKeyPress(6, 211);
      await xDelay(221);
    }
  },
});
async function xFish() { await dsk.fish.ciclo(); }

const penaConfig = {
  limite: Number(localStorage.getItem('dsk_pena_limite')) || 50,
  deposito: (() => { try { return JSON.parse(localStorage.getItem('dsk_pena_deposito') || 'null'); } catch (_) { return null; } })(),
};
const xEhPena = o => !!o && o.can_pickup == 1 && /feather/i.test(o.name || '');
const xEhPortaAnimal = o => !!o && /animal gate/i.test(o.name || '');
const xEhPortaDeposito = o => !!o && o.can_pickup == 0 && /gate|door/i.test(o.name || '') && !xEhPortaAnimal(o);
const VIZINHOS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function xLivre(x, y) {
  const s = xGetSolidByID(x, y);
  return !s || s === myself;
}
function xQtdPenas() {
  let n = 0;
  for (const k in item_data) {
    const it = item_data[k];
    if (it && /feather/i.test(it.n || '')) n += Number(it.qty) || 1;
  }
  return n;
}
function xPortaParaPena(f, casa) {
  let melhor = null;
  for (const g of objects.items) {
    if (!xEhPortaAnimal(g)) continue;
    let dx = 0, dy = 0;
    if (g.y === f.y && g.x !== f.x) dx = Math.sign(f.x - g.x);
    else if (g.x === f.x && g.y !== f.y) dy = Math.sign(f.y - g.y);
    else continue;
    const dist = Math.abs(f.x - g.x) + Math.abs(f.y - g.y);
    if (dist > 4) continue;
    const ladoCasa = dx ? Math.sign(casa.x - g.x) : Math.sign(casa.y - g.y);
    if (ladoCasa !== -(dx || dy)) continue;
    const fora = { x: g.x - dx, y: g.y - dy };
    if (!xLivre(fora.x, fora.y)) continue;
    if (!melhor || dist < melhor.dist) melhor = { porta: g, fora, dist };
  }
  return melhor;
}
function xAcharDeposito(casa) {
  if (penaConfig.deposito) return { ...penaConfig.deposito, manual: true };
  const portas = objects.items.filter(o => xEhPortaDeposito(o) && Math.abs(o.x - casa.x) + Math.abs(o.y - casa.y) <= 15);
  portas.sort((a, b) => (Math.abs(a.x - casa.x) + Math.abs(a.y - casa.y)) - (Math.abs(b.x - casa.x) + Math.abs(b.y - casa.y)));
  for (const p of portas) {
    const lados = VIZINHOS.map(([dx, dy], dir) => ({ x: p.x + dx, y: p.y + dy, dir: (dir + 2) % 4 }))
      .filter(v => xLivre(v.x, v.y))
      .sort((a, b) => (Math.abs(a.x - casa.x) + Math.abs(a.y - casa.y)) - (Math.abs(b.x - casa.x) + Math.abs(b.y - casa.y)));
    if (lados.length) return { x: lados[0].x, y: lados[0].y, dir: lados[0].dir, nome: p.name, px: p.x, py: p.y };
  }
  return null;
}
async function xVirarPara(x, y) {
  const dx = x - myself.x, dy = y - myself.y;
  const dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
  if (myself.dir !== dir) await xDoChangeDir(dir);
}
async function xUsarAFrente(x, y) {
  await xVirarPara(x, y);
  await xDelay(150);
  await xDoKeyPress(6, 200);
  await xDelay(400);
}
async function xDepositarPenas(bot, e) {
  const d = xAcharDeposito(e.casa);
  if (!d) {
    bot.avisar(`chegou em ${penaConfig.limite} penas, mas não achei a porta do depósito: marque no painel`, '#fa5', 120000);
    return false;
  }
  if (!(await xMoveTo(d.x, d.y, { timeout: 12000 }))) {
    bot.avisar('não consegui chegar na porta do depósito');
    return false;
  }
  if (myself.dir !== d.dir) await xDoChangeDir(d.dir);
  await xDelay(150);
  await xDoKeyPress(6, 200);
  await xDelay(400);
  const penasNoChao = () => objects.items.filter(o => xEhPena(o) && o.x === myself.x && o.y === myself.y).length;
  const antes = xQtdPenas();
  for (let i = 0; i < 30 && penasNoChao(); i++) {
    const n = penasNoChao();
    await xDoPickUp();
    await xDelay(300);
    if (penasNoChao() >= n) break;
  }
  const recolhidas = Math.max(0, xQtdPenas() - antes);
  let total = 0;
  for (const k in item_data) {
    const it = item_data[k];
    if (it && /feather/i.test(it.n || '')) {
      total += Number(it.qty) || 1;
      await xDoDropByID(Number(it.qty) || 1, it.spr);
      await xDelay(300);
    }
  }
  dsk.localMsg(`${bot.nome}: recolhi ${recolhidas} pena(s) do chão, larguei ${total} pena(s) no depósito`, '#2ee6a6');
  await xMoveTo(e.casa.x, e.casa.y, { timeout: 12000 });
  return true;
}
async function xBuscarPena(bot, e, f) {
  const alvo = xPortaParaPena(f, e.casa);
  if (!alvo) {
    if (Math.abs(f.x - e.casa.x) + Math.abs(f.y - e.casa.y) > 8 || !(await xMoveTo(f.x, f.y, { timeout: 6000 }))) {
      recursosSkipAdd(f, 60000);
      return;
    }
    await xDoPickUp();
    return;
  }
  const { porta, fora } = alvo;
  if (!(await xMoveTo(fora.x, fora.y, { timeout: 10000 }))) { recursosSkipAdd(f, 30000); return; }
  await xUsarAFrente(porta.x, porta.y);
  let chegou = await xMoveTo(f.x, f.y, { timeout: 6000 });
  if (!chegou) {
    await xMoveTo(fora.x, fora.y, { timeout: 6000 });
    await xUsarAFrente(porta.x, porta.y);
    chegou = await xMoveTo(f.x, f.y, { timeout: 6000 });
  }
  if (chegou) {
    for (let i = 0; i < 3 && objects.items.some(o => xEhPena(o) && o.x === f.x && o.y === f.y); i++) {
      await xDoPickUp();
      await xDelay(250);
    }
  } else {
    recursosSkipAdd(f, 30000);
    bot.avisar('não consegui passar pela porteira');
  }
  if (await xMoveTo(fora.x, fora.y, { timeout: 10000 })) await xUsarAFrente(porta.x, porta.y);
}
function xPenasVisiveis() {
  return objects.items.filter(o => xEhPena(o) && !recursosSkipped(o));
}
criarBot({
  chave: 'pena',
  nome: 'Feather Farm',
  cmd: '/pena',
  reparo: false,
  intervalo: 300,
  aoLigar: (bot, e) => {
    if (!myself) return false;
    e.casa = { x: myself.x, y: myself.y };
  },
  detalhe: () => `(limite ${penaConfig.limite} penas)`,
  passo: async (bot, e) => {
    if (xQtdPenas() >= penaConfig.limite && await xDepositarPenas(bot, e)) return;
    const penas = xPenasVisiveis();
    if (!penas.length) return;
    const ref = { x: myself.x, y: myself.y };
    penas.sort((a, b) => (Math.abs(a.x - ref.x) + Math.abs(a.y - ref.y)) - (Math.abs(b.x - ref.x) + Math.abs(b.y - ref.y)));
    await xBuscarPena(bot, e, penas[0]);
  },
});

(function () {
  const CSS = `
#skymer-pena{position:fixed;z-index:99999;width:300px;max-height:calc(100vh - 16px);overflow-y:auto;background:var(--sk-panel);border:1px solid var(--sk-borda);border-radius:var(--sk-r4);box-shadow:var(--sk-sombra),inset 0 1px 0 rgba(255,255,255,.03);font:13px var(--sk-fonte);color:var(--sk-t1);user-select:none;animation:sk-entra 160ms ease-out;scrollbar-width:thin;scrollbar-color:#2c3e52 transparent}
#skymer-pena *{box-sizing:border-box;font-family:var(--sk-fonte)}
#skymer-pena .p-top{display:flex;align-items:center;gap:10px;padding:11px 10px 10px 12px;cursor:move;position:relative;background:linear-gradient(180deg,var(--sk-elev),var(--sk-panel));border-bottom:1px solid var(--sk-borda2);position:sticky;top:0;z-index:1}
#skymer-pena .p-top::before{content:'';position:absolute;left:16px;right:16px;top:0;height:1px;background:linear-gradient(90deg,transparent,var(--sk-ac),transparent);opacity:.55}
#skymer-pena .p-tit{font-weight:650;font-size:14px;flex:1;display:flex;align-items:center;gap:9px;min-width:0}
#skymer-pena .p-tit .sk-ico{width:28px;height:28px;border-radius:var(--sk-r2);color:var(--sk-ac);background:rgba(50,230,196,.12);box-shadow:inset 0 0 0 1px rgba(50,230,196,.28)}
#skymer-pena .p-x{width:28px;height:28px;display:grid;place-items:center;border-radius:var(--sk-r1);background:transparent;border:0;color:var(--sk-t3);cursor:pointer;transition:background var(--sk-t),color var(--sk-t)}
#skymer-pena .p-x:hover{background:rgba(241,107,120,.14);color:var(--sk-err)}
#skymer-pena .p-corpo{padding:12px;display:flex;flex-direction:column;gap:10px}
#skymer-pena .p-lin{display:flex;align-items:center;gap:8px;min-height:30px}
#skymer-pena .p-lin > span:first-child{flex:1;color:var(--sk-t2)}
#skymer-pena .p-val{color:var(--sk-t1);font-weight:600;font-variant-numeric:tabular-nums}
#skymer-pena input{width:74px;height:30px;padding:0 9px;border-radius:var(--sk-r1);border:1px solid var(--sk-borda2);background:var(--sk-bg);color:var(--sk-t1);font:13px var(--sk-fonte);outline:none;text-align:right;transition:border-color var(--sk-t)}
#skymer-pena input:focus{border-color:rgba(50,230,196,.6);box-shadow:0 0 0 3px rgba(50,230,196,.12)}
#skymer-pena .p-caixa{padding:10px 12px;border-radius:var(--sk-r3);background:var(--sk-elev);border:1px solid var(--sk-borda2);display:flex;flex-direction:column;gap:7px}
#skymer-pena .p-info{font-size:12px;color:var(--sk-t2);line-height:1.45}
#skymer-pena .p-info.ruim{color:var(--sk-warn)}
#skymer-pena .p-btns{display:flex;gap:6px;flex-wrap:wrap}
#skymer-pena button.p-b{height:30px;padding:0 12px;border-radius:var(--sk-r2);border:1px solid var(--sk-borda);background:var(--sk-surf);color:var(--sk-t1);font:600 12px var(--sk-fonte);cursor:pointer;transition:background var(--sk-t),border-color var(--sk-t)}
#skymer-pena button.p-b:hover{background:var(--sk-hover);border-color:#34485e}
#skymer-pena button.p-b.sel{background:rgba(50,230,196,.12);border-color:rgba(50,230,196,.6);color:var(--sk-ac)}
#skymer-pena button.p-ligar{width:100%;height:38px;border-radius:var(--sk-r2);border:1px solid var(--sk-ac);background:var(--sk-ac);color:#062019;font:700 13.5px var(--sk-fonte);cursor:pointer;transition:background var(--sk-t),filter var(--sk-t)}
#skymer-pena button.p-ligar:hover{filter:brightness(1.08)}
#skymer-pena button.p-ligar.on{border-color:rgba(241,107,120,.5);background:rgba(241,107,120,.14);color:var(--sk-err)}`;
  dsk.painelCss = id => CSS.split('#skymer-pena').join('#' + id);
  let painel = null, timer = null;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const DIRS = ['cima', 'direita', 'baixo', 'esquerda'];

  function fechar() {
    clearInterval(timer); timer = null;
    if (painel) { painel.remove(); painel = null; }
  }
  function abrir() {
    if (painel) { fechar(); return; }
    if (!document.getElementById('skymer-pena-css')) {
      const st = el('style'); st.id = 'skymer-pena-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    painel = el('div'); painel.id = 'skymer-pena';
    const hub = document.getElementById('skymer-hub');
    const r = hub ? hub.getBoundingClientRect() : { right: 10, top: 60, left: 10 };
    painel.style.left = (r.right + 300 > window.innerWidth ? Math.max(0, r.left - 298) : r.right + 8) + 'px';
    painel.style.top = Math.max(0, r.top) + 'px';
    ['keydown', 'keyup', 'keypress'].forEach(t => painel.addEventListener(t, ev => ev.stopPropagation()));

    const top = el('div', 'p-top');
    const x = el('button', 'p-x'); x.innerHTML = SK.icone('x', 16); x.onclick = () => fechar();
    const tit = el('span', 'p-tit'); tit.append(SK.ic('pena', 16), el('span', null, 'Feather Farm'));
    top.append(tit, x);

    const corpo = el('div', 'p-corpo');
    const ligar = el('button', 'p-ligar');
    ligar.onclick = () => { dsk.commands['/pena'](); setTimeout(atualizar, 100); };

    const linLim = el('div', 'p-lin');
    const inLim = el('input'); inLim.type = 'number'; inLim.min = '1'; inLim.max = '9999'; inLim.value = penaConfig.limite;
    inLim.onchange = () => {
      const n = parseInt(inLim.value, 10);
      if (n >= 1 && n <= 9999) { penaConfig.limite = n; localStorage.setItem('dsk_pena_limite', String(n)); }
      inLim.value = penaConfig.limite;
    };
    linLim.append(el('span', null, 'Depositar ao juntar'), inLim, el('span', null, 'penas'));

    const linInv = el('div', 'p-lin');
    const vInv = el('span', 'p-val');
    linInv.append(el('span', null, 'Penas no inventário'), vInv);

    const cxDep = el('div', 'p-caixa');
    const infoDep = el('div', 'p-info');
    const btnsDep = el('div', 'p-btns');
    const marcar = el('button', 'p-b', '📍 Usar onde estou');
    marcar.title = 'Fique ao lado da porta do depósito, virado para ela, e clique';
    marcar.onclick = () => {
      if (!myself) return;
      penaConfig.deposito = { x: myself.x, y: myself.y, dir: myself.dir };
      localStorage.setItem('dsk_pena_deposito', JSON.stringify(penaConfig.deposito));
      atualizar();
    };
    const auto = el('button', 'p-b', '🔍 Automático');
    auto.onclick = () => { penaConfig.deposito = null; localStorage.removeItem('dsk_pena_deposito'); atualizar(); };
    btnsDep.append(marcar, auto);
    cxDep.append(el('div', 'p-info', 'Porta do depósito'), infoDep, btnsDep);

    const cxVer = el('div', 'p-caixa');
    const infoVer = el('div', 'p-info');
    cxVer.append(el('div', 'p-info', 'O que ele está vendo'), infoVer);

    corpo.append(ligar, linLim, linInv, cxDep, cxVer,
      el('div', 'p-info', 'Fique no corredor, do lado de fora dos currais, e ligue. Ele acha sozinho as porteiras, as penas e a porta do depósito, em qualquer direção.'));
    painel.append(top, corpo);
    document.body.appendChild(painel);

    let arr = null;
    top.addEventListener('mousedown', ev => {
      if (ev.target === x) return;
      const b = painel.getBoundingClientRect();
      arr = { ox: ev.clientX - b.left, oy: ev.clientY - b.top };
      ev.preventDefault();
    });
    const mover = ev => { if (arr && painel) { painel.style.left = (ev.clientX - arr.ox) + 'px'; painel.style.top = (ev.clientY - arr.oy) + 'px'; } };
    const soltar = () => { arr = null; };
    window.addEventListener('mousemove', mover);
    window.addEventListener('mouseup', soltar);
    const fecharOrig = fechar;
    fechar = () => { window.removeEventListener('mousemove', mover); window.removeEventListener('mouseup', soltar); fechar = fecharOrig; fecharOrig(); };

    function atualizar() {
      if (!painel) return;
      const on = !!dsk.pena.enabled;
      ligar.textContent = on ? '■ Desligar' : '▶ Ligar aqui';
      ligar.classList.toggle('on', on);
      vInv.textContent = `${typeof item_data !== 'undefined' ? xQtdPenas() : 0} / ${penaConfig.limite}`;
      const ok = typeof myself !== 'undefined' && myself && game_state === 2;
      if (!ok) { infoDep.textContent = 'Entre no jogo para detectar.'; infoVer.textContent = '—'; return; }
      const casa = dsk.pena.enabled && dsk.pena.estado.casa ? dsk.pena.estado.casa : { x: myself.x, y: myself.y };
      const d = xAcharDeposito(casa);
      infoDep.classList.toggle('ruim', !d);
      infoDep.textContent = !d ? 'Não achei nenhuma porta perto. Fique ao lado dela, virado para ela, e clique em "Usar onde estou".'
        : d.manual ? `Marcada por você: (${d.x}, ${d.y}), virado para ${DIRS[d.dir]}.`
        : `Automático: ${d.nome} em (${d.px}, ${d.py}). Ele para em (${d.x}, ${d.y}).`;
      const portas = objects.items.filter(xEhPortaAnimal).length;
      const penas = xPenasVisiveis();
      const dentro = penas.filter(f => xPortaParaPena(f, casa)).length;
      infoVer.textContent = `${portas} porteira(s) (Animal Gate) · ${penas.length} pena(s) no chão, ${dentro} dentro de curral`;
    }
    atualizar();
    timer = setInterval(atualizar, 1000);
  }
  dsk.penaPainel = abrir;
  dsk.setCmd('/penaconfig', abrir);
})();

(function () {
  const TIPOS = {
    cooking: { titulo: 'Cooking', icone: 'panela', cmd: '/cook', chaveLs: 'dsk_cook_colunas', insumo: 'comida crua', base: () => ({ x: cookPositionX, y: cookPositionY }) },
    smelting: { titulo: 'Smelting', icone: 'chama', cmd: '/smelt', chaveLs: 'dsk_smelt_colunas', insumo: 'minério', base: () => ({ x: smeltPositionX, y: smeltPositionY }) },
  };
  let painel = null, timer = null, soltarEventos = null;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };

  function fechar() {
    clearInterval(timer); timer = null;
    if (soltarEventos) { soltarEventos(); soltarEventos = null; }
    if (painel) { painel.remove(); painel = null; }
  }
  function abrir(tipo) {
    const t = TIPOS[tipo];
    const mesmo = painel && painel.dataset.tipo === tipo;
    fechar();
    if (mesmo || !t) return;
    if (!document.getElementById('skymer-fogo-css') && dsk.painelCss) {
      const st = el('style'); st.id = 'skymer-fogo-css'; st.textContent = dsk.painelCss('skymer-fogo'); document.head.appendChild(st);
    }
    painel = el('div'); painel.id = 'skymer-fogo'; painel.dataset.tipo = tipo;
    const hub = document.getElementById('skymer-hub');
    const r = hub ? hub.getBoundingClientRect() : { right: 10, top: 60, left: 10 };
    painel.style.left = (r.right + 300 > window.innerWidth ? Math.max(0, r.left - 298) : r.right + 8) + 'px';
    painel.style.top = Math.max(0, r.top) + 'px';
    ['keydown', 'keyup', 'keypress'].forEach(ev => painel.addEventListener(ev, e => e.stopPropagation()));

    const top = el('div', 'p-top');
    const x = el('button', 'p-x'); x.innerHTML = SK.icone('x', 16); x.onclick = () => fechar();
    const tit = el('span', 'p-tit'); tit.append(SK.ic(t.icone, 16), el('span', null, t.titulo));
    top.append(tit, x);

    const corpo = el('div', 'p-corpo');
    const ligar = el('button', 'p-ligar');
    ligar.onclick = () => { dsk.commands[t.cmd](); setTimeout(atualizar, 100); };

    const linCol = el('div', 'p-lin');
    const inCol = el('input'); inCol.type = 'number'; inCol.min = '1'; inCol.max = '60'; inCol.value = fogoConfig[tipo].colunas;
    inCol.onchange = () => {
      const n = parseInt(inCol.value, 10);
      if (n >= 1 && n <= 60) { fogoConfig[tipo].colunas = n; localStorage.setItem(t.chaveLs, String(n)); }
      inCol.value = fogoConfig[tipo].colunas;
      atualizar();
    };
    linCol.append(el('span', null, 'Fogueiras por fileira'), inCol);
    const total = el('div', 'p-info');

    const cxVer = el('div', 'p-caixa');
    const infoVer = el('div', 'p-info');
    cxVer.append(el('div', 'p-info', 'O que ele está vendo'), infoVer);

    corpo.append(ligar, linCol, total, cxVer,
      el('div', 'p-info', `Fique no tile da madeira (no fim do corredor, com a ${t.insumo} no tile acima) e ligue. Ele anda pelo corredor usando a fogueira de cima e a de baixo de cada coluna. No fim da fileira volta, pega mais madeira e ${t.insumo} e começa de novo.`));
    painel.append(top, corpo);
    document.body.appendChild(painel);

    let arr = null;
    top.addEventListener('mousedown', ev => {
      if (ev.target === x) return;
      const b = painel.getBoundingClientRect();
      arr = { ox: ev.clientX - b.left, oy: ev.clientY - b.top };
      ev.preventDefault();
    });
    const mover = ev => { if (arr && painel) { painel.style.left = (ev.clientX - arr.ox) + 'px'; painel.style.top = (ev.clientY - arr.oy) + 'px'; } };
    const soltar = () => { arr = null; };
    window.addEventListener('mousemove', mover);
    window.addEventListener('mouseup', soltar);
    soltarEventos = () => { window.removeEventListener('mousemove', mover); window.removeEventListener('mouseup', soltar); };

    function atualizar() {
      if (!painel) return;
      const bot = dsk[tipo];
      const on = !!bot?.enabled;
      ligar.textContent = on ? '■ Desligar' : '▶ Ligar aqui';
      ligar.classList.toggle('on', on);
      total.textContent = `Até ${fogoConfig[tipo].colunas * 2} fogueiras por volta (${fogoConfig[tipo].colunas} em cima e ${fogoConfig[tipo].colunas} embaixo).`;
      const ok = typeof myself !== 'undefined' && myself && game_state === 2;
      if (!ok) { infoVer.textContent = 'Entre no jogo para detectar.'; return; }
      const b = on ? t.base() : { x: myself.x, y: myself.y };
      const d = xLadoFogueiras(b.x, b.y);
      infoVer.classList.toggle('ruim', !d.lado);
      let txt = !d.lado ? 'Nenhuma fogueira encostada no corredor ao lado deste tile.'
        : `${d.total} fogueira(s) seguidas à ${d.lado < 0 ? 'esquerda' : 'direita'}.`;
      if (on && bot.estado?.col) txt += ` Agora na coluna ${bot.estado.col}.`;
      else if (on) txt += ' Buscando madeira e ' + t.insumo + '.';
      infoVer.textContent = txt;
    }
    atualizar();
    timer = setInterval(atualizar, 1000);
  }
  dsk.fogoPainel = abrir;
  dsk.setCmd('/cookconfig', () => abrir('cooking'));
  dsk.setCmd('/smeltconfig', () => abrir('smelting'));
})();

window.xMob = 'ratraccoon';

dsk.myst = { enabled: false };

dsk.setCmd('/newbi', () => {
  dsk.myst.enabled = !dsk.myst.enabled;

  if (dsk.myst.enabled) {
    dsk.localMsg('Newbi Bot: Ativado', '#5f5');
    (async function loop() {
      while (dsk.myst.enabled) {
        if (game_state === 2) await xMyst();
        await xDelay(521);
      }
    })();
  } else {
    xGoing[101] = false;
    target.id = me;
    dsk.localMsg('Newbi Bot: Desativado', '#f55');
  }
});

dsk.setCmd('/xmob', (context) => {
  if (!context) {
    dsk.localMsg(`Mob atual: ${xMob}`, '#ff0');
    return;
  }
  xMob = context.trim();
  dsk.localMsg(`Mob alvo: ${xMob}`, '#0ff');
});

async function xEnsureSword() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (!inv[0] || inv[0].sprite === undefined) {
    send({ type: 'bld', tpl: 'wood_sword' });
    await xDelay(331);
    xDoUseSlot(0);
    await xDelay(234);
  }
}

async function xMyst() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[101] === true) return;
  xGoing[101] = true;

  await xEnsureSword();

  if (hp_status.val <= 25) {
    await xMystHandleLowHp();
  } else {
    await xMystHandleCombat();
  }

  target.id = me;
  xGoing[101] = false;
}

async function xMystHandleLowHp() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (myself.y <= 24) {
    if (myself.y <= 21) await xDoMove(25, 16);
    await xDoMove(25, 24);
  }
  if (myself.x <= 23 && myself.y >= 39) await xDoMove(28, 38);

  if (myself.x === 21 && myself.y === 27) {
    await xDoChangeDir(0);
    await xDoKeyPress(6, 2000);
  } else {
    await xDoMove(21, 27);
  }
}

async function xMystHandleCombat() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  await xGetMobByName(xMob);

  if (xTemp[13] !== undefined && xTemp[13] !== myself) {
    await xMystAtacar();
    return;
  }

  if (myself.x !== 22 || myself.y !== 31) {
    await xDoMove(22, 31);
  } else {
    await xDoMove(30, 36);
  }
}

async function xMystAtacar() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (target.id !== xTemp[13].id) {
    target.id = xTemp[13].id;
    send({ type: 't', t: target.id });
  }

  const dist = Math.abs(xTemp[13].x - myself.x) + Math.abs(myself.y - xTemp[13].y);
  if (dist > 1) {
    await xDoMove(xTemp[13].x, xTemp[13].y);
    await xDelay(300);
    const distDepois = Math.abs(xTemp[13].x - myself.x) + Math.abs(myself.y - xTemp[13].y);
    if (distDepois > 2) target.id = me;
  }
}

(function () {
  let mmPanel = null;

  const mm = {
    get visible() { return !!mmPanel; },
    set visible(v) { if (!v && mmPanel) removePanel(); else if (v && !mmPanel) createPanel(); },
  };
  dsk.mystManager = mm;

  dsk.on('postLoop', () => {
    if (!mmPanel) return;
    const q = k => mmPanel.querySelector(`[data-mm="${k}"]`);
    const set = (k, v) => { const el = q(k); if (el && el._skV !== v) { el._skV = v; el.textContent = v; } };
    set('mob',    `Mob: ${window.xMob ?? '-'}`);
    set('hp',     `HP: ${hp_status?.val?.toFixed(1) ?? '-'}%`);
    set('target', `Target: ${xTemp[13]?.name ?? 'nenhum'}`);
    set('status', dsk.myst?.enabled ? '● ON' : '○ OFF');
    const statusEl = q('status');
    const corSt = dsk.myst?.enabled ? '#5f5' : '#f55';
    if (statusEl && statusEl._skCor !== corSt) { statusEl._skCor = corSt; statusEl.style.color = corSt; }
  });

  const mobPresets = ['ratraccoon', 'wolf', 'snake', 'Polar Bear'];
  let mobIdx = 0;

  function createPanel() {
    if (mmPanel) { removePanel(); return; }

    mmPanel = document.createElement('div');
    Object.assign(mmPanel.style, {
      position: 'fixed', top: '80px', left: '50%',
      transform: 'translateX(-50%)',
      width: '240px',
      background: '#11171d', border: '1px solid #555',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.7)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #2c3a46',
    });
    const titleEl = document.createElement('span');
    titleEl.textContent = '🐭 Newbi Config';
    Object.assign(titleEl.style, { color: '#01ffe6', fontWeight: 'bold', fontSize: '13px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      background: 'none', border: 'none', color: '#aaa',
      cursor: 'pointer', fontSize: '15px', padding: '0 2px',
    });
    closeBtn.onclick = () => removePanel();
    header.appendChild(titleEl); header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault();
      dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - mmPanel.getBoundingClientRect().left;
      oy = _xy.y - mmPanel.getBoundingClientRect().top;
      mmPanel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDragMove);
    window.addEventListener('touchmove',  _onDragMove, { passive: false });
    window.addEventListener('mouseup',  _onDragEnd);
    window.addEventListener('touchend', _onDragEnd);
    function _onDragMove(e) { if (!dragging) return; const _xy = _getXY(e); mmPanel.style.left = (_xy.x - ox) + 'px'; mmPanel.style.top = (_xy.y - oy) + 'px'; }
    function _onDragEnd() { dragging = false; }

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px' });

    const statusBox = document.createElement('div');
    Object.assign(statusBox.style, {
      background: '#0b1015', borderRadius: '7px', padding: '8px 10px',
      display: 'flex', flexDirection: 'column', gap: '3px',
    });
    [['mob','Mob: -'],['hp','HP: -'],['target','Target: -']].forEach(([key, init]) => {
      const el = document.createElement('div');
      el.dataset.mm = key;
      el.textContent = init;
      Object.assign(el.style, { color: '#ddd', fontSize: '11px' });
      statusBox.appendChild(el);
    });

    const statusOnOff = document.createElement('div');
    statusOnOff.dataset.mm = 'status';
    statusOnOff.textContent = '○ OFF';
    Object.assign(statusOnOff.style, { color: '#f55', fontSize: '12px', fontWeight: 'bold', marginTop: '4px' });
    statusBox.appendChild(statusOnOff);
    body.appendChild(statusBox);

    const mobRow = document.createElement('div');
    Object.assign(mobRow.style, {
      background: '#1b242d', borderRadius: '7px', padding: '7px 10px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    });
    const mobLblWrap = document.createElement('div');
    const mobTitle = document.createElement('div');
    mobTitle.textContent = 'Mob alvo';
    Object.assign(mobTitle.style, { color: '#aaa', fontSize: '10px', marginBottom: '2px' });
    const mobCur = document.createElement('div');
    mobCur.textContent = mobPresets[0];
    Object.assign(mobCur.style, { color: '#fff', fontSize: '11px' });
    mobLblWrap.appendChild(mobTitle); mobLblWrap.appendChild(mobCur);

    const btnMob = document.createElement('button');
    btnMob.textContent = '↺ Trocar';
    Object.assign(btnMob.style, {
      padding: '4px 10px', borderRadius: '6px', border: '1px solid #01ffe6',
      background: '#0f151b', color: '#01ffe6', cursor: 'pointer', fontSize: '10px',
    });
    btnMob.onmouseenter = () => { btnMob.style.background = '#01ffe6'; btnMob.style.color = '#0f151b'; };
    btnMob.onmouseleave = () => { btnMob.style.background = '#0f151b'; btnMob.style.color = '#01ffe6'; };
    btnMob.onclick = () => {
      mobIdx = (mobIdx + 1) % mobPresets.length;
      window.xMob = mobPresets[mobIdx];
      mobCur.textContent = window.xMob;
    };
    mobRow.appendChild(mobLblWrap); mobRow.appendChild(btnMob);
    body.appendChild(mobRow);

    mmPanel.appendChild(header);
    mmPanel.appendChild(body);
    document.body.appendChild(mmPanel);
  }

  function removePanel() {
    if (mmPanel) { mmPanel.remove(); mmPanel = null; }
  }

  dsk.setCmd('/newbiconfig', () => {
    if (mmPanel) {
      removePanel();
      dsk.localMsg('Newbi Config: Fechado', '#f55');
    } else {
      createPanel();
      dsk.localMsg('Newbi Config: Aberto', '#5f5');
    }
  });
})();

window.xWCID4         = 0;
window.xRepairDropX   = 0;
window.xRepairDropY   = 0;
window.xRepairHoldTicks = 0;
window.WCMiningListX  = new Array(250).fill(0);
window.WCMiningListY  = new Array(250).fill(0);
window.mobNearMe      = false;
window.player_dict    = window.player_dict ?? {};

const xItensPermitidos = [
  353, 758, 494, 342, 344, 337, 338,
  356, 346, 343, 1, 465, 837,
  731, 665, 761, 242, 757, 758, 759, 760, 761, 762, 763, 764, 765, 766,
  806, 837, 698, 94, 74, 77, 324, 323, 602, 603, 919, 649, 650, 658, 639, 517,
  637, 638, 622, 623, 679
];

function xGetWallByID(id) {
  let best;
  for (let i in objects.items) {
    const obj = objects.items[i];
    if (!obj || obj.can_pickup !== 0 || obj.sprite !== id) continue;
    if (!best || xGetDistance(obj.x, obj.y, myself.x, myself.y) <
                 xGetDistance(best.x, best.y, myself.x, myself.y)) {
      best = obj;
    }
  }
  return best;
}

function isRockNextToMe() {
  const rockSprites = [-261, -618, -518];
  const sides = [
    { dx: 1, dy: 0 }, { dx: -1, dy: 0 },
    { dx: 0, dy: 1 }, { dx: 0, dy: -1 }
  ];
  return sides.some(c => {
    const w = xGetWallByPos(myself.x + c.dx, myself.y + c.dy);
    return w && rockSprites.includes(w.sprite);
  });
}

async function xDoMoveToID(id) {
  const item = xGetItemByID(id);
  if (item) { await xDoMove(item.x, item.y); return; }
  const wall = xGetWallByID(id);
  if (wall) await xDoMove(wall.x, wall.y);
}

async function WCFindRocks() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (mobNearMe) return;
  xTemp[19] = undefined;
  const rockSprites = [-261, -618, -518];
  for (const spr of rockSprites) {
    const w = xGetWallByID(spr);
    if (!w) continue;
    if (!xTemp[19] ||
        xGetDistance(w.x, w.y, myself.x, myself.y) <
        xGetDistance(xGetWallByID(xTemp[19]).x, xGetWallByID(xTemp[19]).y, myself.x, myself.y)) {
      xTemp[19] = spr;
    }
  }
  if (xTemp[19] !== undefined) await xDoMoveToID(xTemp[19]);
}

function xGetPlayerByPosList(exList, wyList) {
  for (let j in mobs.items) {
    const mob = mobs.items[j];
    if (!mob || mob.id === me) continue;
    if (player_dict[mob.id] === undefined) continue;
    for (let ex in exList) {
      for (let wy in wyList) {
        if (mob.x === exList[ex] && mob.y === wyList[wy]) return mob;
      }
    }
  }
  return undefined;
}

async function xGetShiny() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  xTemp[170] = undefined;
  for (let i in objects.items) {
    const obj = objects.items[i];
    if (!obj || obj.can_pickup !== 0 || obj.name !== 'Shiny Rock') continue;
        if (xTemp[99] && xTemp[99].x === obj.x && xTemp[99].y === obj.y && Date.now() < xTemp[99].until) continue;
    const exList = [obj.x + 1, obj.x - 1, obj.x,     obj.x    ];
    const wyList = [obj.y,     obj.y,     obj.y + 1, obj.y - 1];
    if (xGetPlayerByPosList(exList, wyList) !== undefined) continue;
    let canReach = false;
        for (let s = 0; s < exList.length; s++) {
          await xGetCanMove(exList[s], wyList[s]);
          if (xCanMov) { canReach = true; break; }
        }
        if (!canReach) continue;
    if (!xTemp[170] ||
        xGetDistance(obj.x, obj.y, myself.x, myself.y) <
        xGetDistance(xTemp[170].x, xTemp[170].y, myself.x, myself.y)) {
      xTemp[170] = obj;
    }
  }
  return xTemp[170];
}

async function xGetSSDStone() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  xTemp[172] = undefined;
  const rockSprites = [-261, -618];
  for (let i in objects.items) {
    const obj = objects.items[i];
    if (!obj || obj.can_pickup !== 0) continue;

    if (obj.name !== 'Rock' && !rockSprites.includes(obj.sprite)) continue;
        if (xTemp[99] && xTemp[99].x === obj.x && xTemp[99].y === obj.y && Date.now() < xTemp[99].until) continue;
    const exList = [obj.x + 1, obj.x - 1, obj.x,     obj.x    ];
    const wyList = [obj.y,     obj.y,     obj.y + 1, obj.y - 1];
    if (xGetPlayerByPosList(exList, wyList) !== undefined) continue;
    let canReach = false;
        for (let s = 0; s < exList.length; s++) {
          await xGetCanMove(exList[s], wyList[s]);
          if (xCanMov) { canReach = true; break; }
        }
        if (!canReach) continue;
    if (!xTemp[172] ||
        xGetDistance(obj.x, obj.y, myself.x, myself.y) <
        xGetDistance(xTemp[172].x, xTemp[172].y, myself.x, myself.y)) {
      xTemp[172] = obj;
    }
  }
  return xTemp[172];
}

async function xGetChest() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  xTemp[171] = undefined;
  const chestNames = ['Odd Chest', 'Treasure Chest'];
  for (let i in objects.items) {
    const obj = objects.items[i];
    if (!obj || obj.can_pickup !== 0 || !chestNames.includes(obj.name)) continue;
    const exList = [obj.x + 1, obj.x - 1, obj.x,     obj.x    ];
    const wyList = [obj.y,     obj.y,     obj.y + 1, obj.y - 1];
    if (xGetPlayerByPosList(exList, wyList) !== undefined) continue;
    let canReach = false;
        for (let s = 0; s < exList.length; s++) {
                await xGetCanMove(exList[s], wyList[s]);
                if (xCanMov) { canReach = true; break; }
        }
        if (!canReach) continue;
    if (!xTemp[171] ||
        xGetDistance(obj.x, obj.y, myself.x, myself.y) <
        xGetDistance(xTemp[171].x, xTemp[171].y, myself.x, myself.y)) {
      xTemp[171] = obj;
    }
  }
  return xTemp[171];
}

async function xPickSpecificDrop() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  let best;
  for (let i in objects.items) {
    const item = objects.items[i];
    if (!item || item.can_pickup !== 1) continue;
    if (!xItensPermitidos.includes(item.sprite)) continue;
    if (!best || xGetDistance(item.x, item.y, myself.x, myself.y) <
                 xGetDistance(best.x, best.y, myself.x, myself.y)) {
      best = item;
    }
  }
  if (!best) return false;
  await xDoMove(best.x, best.y);
  await xDelay(500);
  for (let i = 0; i < 3; i++) { await xDoPickUp(); await xDelay(150); }
  return true;
}

async function xGetMobByNameMining(nameList) {
  xTemp[13] = myself;
  xTemp[15] = myself;
  for (let i in mobs.items) {
    const mob = mobs.items[i];
    if (!mob || mob === myself) continue;
    if (xPlyrTest(mob)) continue;
    const nameMatch = nameList.some(n =>
      mob.name.toLowerCase().replace(/ /g, '').includes(n.toLowerCase().replace(/ /g, ''))
    );
    if (!nameMatch) continue;
    const dist = xGetDistance(mob.x, mob.y, myself.x, myself.y);
    if (dist > 2) continue;
    if (xTemp[15] === myself ||
        dist < xGetDistance(xTemp[15].x, xTemp[15].y, myself.x, myself.y)) {
      xTemp[15] = mob;
    }
  }
  xTemp[13] = xTemp[15];
  return xTemp[13];
}

async function xPickupAllGear(...ids) {
  for (const id of ids) {
    const item = xGetItemByID(id);
    if (!item) continue;
    await xDoMove(item.x, item.y);
    for (let p = 0; p < 5; p++) { await xDoPickUp(); await xDelay(100); }
  }
}

async function xEquipSlots() {
  if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(100); }
  if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(200); }
  if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(100); }
}

dsk.ssd = { enabled: false };

dsk.setCmd('/ssd', () => {
  dsk.ssd.enabled = !dsk.ssd.enabled;

  if (dsk.ssd.enabled) {
    xWCID1 = inv[0]?.sprite;
    xWCID2 = inv[1]?.sprite;
    xWCID3 = inv[2]?.sprite;
        xWCID4 = inv[3]?.sprite;
    repItem = xGetItemNameBySlot(0) ?? '';
        dsk.ssd.targetMode    = dsk.ssd.targetMode    ?? 'shiny';
        dsk.ssd.repairInPlace = dsk.ssd.repairInPlace ?? false;

    if (!xWCID1 || !xWCID2 || !xWCID3 || !xWCID4) {
      dsk.localMsg('SSD: coloque itens nos slots 0, 1, 2 e 3 primeiro!', '#f55');
      dsk.ssd.enabled = false;
      return;
    }

    xGoing[110] = false;
    xMovingNow = false;
    xNeedsRep = false;
    RepTimer = 0;
        xTemp[13] = myself;
        xTemp[170] = undefined;
        xTemp[171] = undefined;
        xTemp[172] = undefined;
    xTemp[70] = undefined;
    xTemp[90] = undefined;
    xTemp[91] = undefined;
    xTemp[92] = undefined;
    xTemp[93] = undefined;
    target.id = me;

    dsk.localMsg(`SSD Bot: Ativado | ID1=${xWCID1} ID2=${xWCID2} ID3=${xWCID3}`, '#5f5');

    (async function loop() {
      while (dsk.ssd.enabled) {
        try {
          await xSSD();
        } catch(e) {
          console.log('[SSD] erro:', e);
          xGoing[110] = false;
          xMovingNow = false;
        }
        await xDelay(500);
      }
    })();

  } else {
    xGoing[110] = false;
    xMovingNow = false;
    xNeedsRep = false;
        xTemp[13] = myself;
        xTemp[170] = undefined;
        xTemp[171] = undefined;
        xTemp[172] = undefined;
    xTemp[90] = undefined;
    xTemp[91] = undefined;
    xTemp[92] = undefined;
    xTemp[93] = undefined;
    target.id = me;
    dsk.localMsg('SSD Bot: Desativado', '#f55');
  }
});

async function xSSD() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;

  if (connection?.readyState === 3) { xMovingNow = false; return; }
  if (!connection) { xMovingNow = false; return; }

  if (xGoing[110] === true) {
    if (!xGoing._ssdTime) xGoing._ssdTime = Date.now();
    if (Date.now() - xGoing._ssdTime > 10000) {
      xGoing[110]     = false;
      xGoing._ssdTime = undefined;
      xMovingNow      = false;
    }
    return;
  }
  xGoing[110]     = true;
  xGoing._ssdTime = undefined;

  if (xTemp[70] === undefined) {
    xTemp[70] = 0;
    xTemp[71] = 25;
    const px = [9,25,30,25,39,26,27,25,27,25,56,56,56,79,79,75,85,69,52,52,52,69,85,75,79,79];
    const py = [8,15,32,54,56,65,75,39,23,13,12,42,12,14,44,56,76,78,74,57,74,78,76,56,44,12];
    for (let i = 0; i < px.length; i++) {
      WCPosListX[i] = px[i];
      WCPosListY[i] = py[i];
    }
    xTemp[92] = undefined;
    xTemp[93] = undefined;
    dsk.localMsg('SSD: waypoints iniciados', '#0ff');
  }

  if (xNeedsRep) {
    if (dsk.ssd.repairInPlace) {
      await xSSDRepairInPlace();
    } else {
      await xSSDRepair();
    }
    xGoing[110] = false;
    return;
  }

  const foodId = xGetSlotFood();
  if (foodId !== undefined) {
    if (hunger_status.val <= 70) {
      await xDoUseSlotByID(xGetSlotByID(foodId));
      await xDelay(2000);
    }
  } else {
    xDoLogOff();
    xGoing[110] = false;
    return;
  }

  if (inv[0]?.equip === 2 || inv[1]?.equip === 2 || inv[2]?.equip === 2 || inv[3]?.equip === 2) {
    if (dsk.ssd.repairInPlace) {
      xNeedsRep   = true;
      xMovingNow  = false;
      xDoKeyUp(6);
      await xDelay(900);
      xTemp[92]   = undefined;
      xTemp[93]   = undefined;
      xTemp[97]   = undefined;
      xTemp[98]   = 0;
      xGoing[110] = false;
      return;
    } else {
      xDoLogOff();
      xGoing[110] = false;
      return;
    }
  }

  if (hp_status.val <= 70 && hp_status.val >= 0.1) {
    await xHeal();
    if (hp_status.val <= 40) {
      xDoLogOff();
      xGoing[110] = false;
      return;
    }
  }

  if (!inv[0]?.sprite || !inv[1]?.sprite || !inv[2]?.sprite || !inv[3]?.sprite) {
    await xPickupAllGear(xWCID4, xWCID3, xWCID1, xWCID2);
    xDoLogOff();
    xGoing[110] = false;
    return;
  }

  let xunhit = false;
  const _ssdMode = dsk.ssd.targetMode ?? 'shiny';
  const _stoneSprites = [-261, -618];

  if (_ssdMode === 'shiny' || _ssdMode === 'both') await xGetShiny();
  if (_ssdMode === 'rock'  || _ssdMode === 'both') await xGetSSDStone();

  const _ssdTarget  = xTemp[170] ?? xTemp[172];
  const _ssdIsShiny = xTemp[170] !== undefined;

  if (_ssdTarget && xTemp[13] === myself) {
    const sides = [
      { dx: 0, dy: -1, dir: 0 }, { dx: 1, dy:  0, dir: 1 },
      { dx: 0, dy:  1, dir: 2 }, { dx: -1, dy: 0, dir: 3 }
    ];
    for (const c of sides) {
      const wall = xGetWallByPos(myself.x + c.dx, myself.y + c.dy);
      if (!wall) continue;

      const isTarget = _ssdIsShiny
        ? wall.name === 'Shiny Rock'
        : (wall.name === 'Rock' || _stoneSprites.includes(wall.sprite));

      if (isTarget) {
        xunhit = true;

        if (myself.dir !== c.dir) xDoChangeDir(c.dir);
        xDoKeyDown(6);
        if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(1000); }

        xTemp[97] = undefined;
        xTemp[98] = 0;
        break;
      }
    }
    if (!xunhit) xDoKeyUp(6);
  } else {
    await xEquipSlots();
  }

  if (!xTemp[100]) xTemp[100] = {};

  const now100 = Date.now();
  Object.keys(xTemp[100]).forEach(id => {
    if (xTemp[100][id] < now100) delete xTemp[100][id];
  });
  await xGetMobByName('Dust Devil', 'Tentacle', 'Flame Demon', 'Snake');

  if (xTemp[13] && xTemp[13] !== myself) {
    const mob  = xTemp[13];
    const dist = xGetDistance(mob.x, mob.y, myself.x, myself.y);

    if (dist > 7) {
      xTemp[13] = myself;
      target.id = me;
      xGoing[110] = false;
      return;
    }

    if (target.id !== mob.id) {
      target.id = mob.id;
      send({ type: 't', t: target.id });
    }

    if (!xTemp[96] || xTemp[96].id !== mob.id) {
      xTemp[96] = { id: mob.id, attempts: 0, lastMove: 0 };
    }

    if (dist <= 1) {

      xTemp[96] = { id: mob.id, attempts: 0, lastMove: 0 };
    } else {

      if (xTemp[96].attempts >= 10) {
        dsk.localMsg('SSD: mob inacessível, ignorando...', '#ff0');

        if (!xTemp[100]) xTemp[100] = {};
        xTemp[100][mob.id] = Date.now() + 60000;
        xTemp[13]  = myself;
        xTemp[96]  = undefined;
        xTemp[90]  = undefined;
        xTemp[91]  = undefined;
        target.id  = me;
        xMovingNow = false;
        xGoing[110] = false;
        return;
      }

      const now = Date.now();
      if (!xMovingNow && now - xTemp[96].lastMove > 2000) {
        xTemp[96].attempts++;
        xTemp[96].lastMove = now;
        xMovingNow = false;
        xDoMove(mob.x, mob.y);
      }
    }

    xGoing[110] = false;
    return;
  }

  target.id  = me;
  xTemp[13]  = myself;
  xTemp[90]  = undefined;
  xTemp[91]  = undefined;

  await xGetChest();
  if (xTemp[171]) {
    const dist = xGetDistance(xTemp[171].x, xTemp[171].y, myself.x, myself.y);
    if (dist > 1) {
      xMovingNow = false;
      await xDoMove(xTemp[171].x, xTemp[171].y);
    } else {
      const dx  = xTemp[171].x - myself.x;
      const dy  = xTemp[171].y - myself.y;
      const dir = dx === 1 ? 1 : dx === -1 ? 3 : dy === 1 ? 2 : 0;
      await xDoChangeDir(dir);
      await xDelay(100);
      xDoKeyPress(6, 100);
    }
    xGoing[110] = false;
    return;
  }

  if (await xPickSpecificDrop()) {
    xGoing[110] = false;
    return;
  }

  if (_ssdTarget) {
    if (inv[3]?.equip === 0) { xDoUseSlot(3); await xDelay(400); }

    if (xTemp[97]?.x === _ssdTarget.x && xTemp[97]?.y === _ssdTarget.y) {

      if (!xMovingNow) {

        if (!xTemp[98]) xTemp[98] = Date.now();

        if (Date.now() - xTemp[98] > 15000) {
          dsk.localMsg('SSD: pedra inacessível, ignorando...', '#ff0');
          xTemp[99]  = { x: _ssdTarget.x, y: _ssdTarget.y, until: Date.now() + 60000 };
          xTemp[97]  = undefined;
          xTemp[98]  = 0;
          xTemp[170] = undefined;
          xTemp[172] = undefined;
          xMovingNow = false;
          xGoing[110] = false;
          return;
        }

        xDoMove(_ssdTarget.x, _ssdTarget.y);
      } else {

        xTemp[98] = 0;
      }

    } else {

      xTemp[97] = { x: _ssdTarget.x, y: _ssdTarget.y };
      xTemp[98] = 0;
      xMovingNow = false;
      xDoMove(_ssdTarget.x, _ssdTarget.y);
    }

    xGoing[110] = false;
    return;
  }

  const wpX    = WCPosListX[xTemp[70]];
  const wpY    = WCPosListY[xTemp[70]];
  const distWP = xGetDistance(myself.x, myself.y, wpX, wpY);

  if (distWP <= 2) {
    if (xTemp[70] >= xTemp[71]) {
      xTemp[70] = 0;
      RepTimer++;
      dsk.localMsg(`SSD: volta ${RepTimer}/${wcaveRepVoltas}`, '#0ff');
    } else {
      xTemp[70]++;
    }

    const _ssdRepairTrigger = dsk.ssd.repairInPlace ? true : (xTemp[70] === 16);
    if (RepTimer >= wcaveRepVoltas && _ssdRepairTrigger) {
      dsk.localMsg('SSD: indo reparar...', '#ff0');
      xNeedsRep  = true;
      RepTimer   = 0;
      xTemp[92]  = undefined;
      xTemp[93]  = undefined;
      xMovingNow = false;
      if (!dsk.ssd.repairInPlace) await xDoMove(94, 93);
    }

    xGoing[110] = false;
    return;
  }

  if (xTemp[92] !== wpX || xTemp[93] !== wpY) {
    xTemp[92]  = wpX;
    xTemp[93]  = wpY;
    xMovingNow = false;
    await xDoMove(wpX, wpY);
  } else if (!xMovingNow) {

    xDoMove(wpX, wpY);
  }

  xGoing[110] = false;
}

async function xSSDRepairInPlace() {

  for (let i in mobs.items) {
    const mob = mobs.items[i];
    if (!mob || mob === myself) continue;
    if (xPlyrTest(mob)) continue;
    if (xGetDistance(myself.x, myself.y, mob.x, mob.y) > 6) continue;
    await xEquipSlots();
    await xGetMobByName('Dust Devil', 'Tentacle', 'Flame Demon', 'Snake');
    if (xTemp[13] && xTemp[13] !== myself) {
      if (target.id !== xTemp[13].id) { target.id = xTemp[13].id; send({ type: 't', t: target.id }); }
      if (xGetDistance(xTemp[13].x, xTemp[13].y, myself.x, myself.y) > 2) target.id = me;
    }
    xNeedsRep = false; RepTimer = 0;
    return;
  }

  const hasGear = inv[0]?.sprite || inv[1]?.sprite || inv[2]?.sprite || inv[3]?.sprite;
  if (hasGear) {
        xMovingNow = false;
        xDoKeyUp(6);
    await xDelay(900);
    xTemp[94]  = myself.x;
    xTemp[95]  = myself.y;
    xTemp[104] = undefined;
    xTemp[105] = undefined;
    if (inv[3]?.sprite) { xDoDropSlot(0, 4); await xDelay(300); }
    if (inv[2]?.sprite) { xDoDropSlot(0, 3); await xDelay(300); }
    if (inv[1]?.sprite) { xDoDropSlot(0, 2); await xDelay(300); }
    if (inv[0]?.sprite) { xDoDropSlot(0, 1); await xDelay(300); }
    return;
  }

  const kitSlot = xGetSlotByID(719);
  if (kitSlot === undefined) {
    dsk.localMsg('SSD in-place: sem Repair Kit no inventário!', '#f55');
    xNeedsRep = false; RepTimer = 0;
    return;
  }

  const dropX = xTemp[94] ?? myself.x;
  const dropY = xTemp[95] ?? myself.y;

  if (xTemp[104] === undefined || xTemp[105] === undefined) {
    const adjFree = [
      { x: dropX + 1, y: dropY },
      { x: dropX - 1, y: dropY },
      { x: dropX,     y: dropY + 1 },
      { x: dropX,     y: dropY - 1 },
    ].find(t => !xGetSolidByID(t.x, t.y));

    if (!adjFree) {
      dsk.localMsg('SSD in-place: sem tile livre adjacente!', '#f55');
      xNeedsRep = false; RepTimer = 0;
      return;
    }
    xTemp[104] = adjFree.x;
    xTemp[105] = adjFree.y;
  }

  if (myself.x !== xTemp[104] || myself.y !== xTemp[105]) {
    if (!xMovingNow) {
      await xDoMove(xTemp[104], xTemp[105]);
    }
    return;
  }

  if (inv[kitSlot]?.equip === 0) {
    await xDoUseSlot(kitSlot);
    await xDelay(400);
    return;
  }

  const dx = dropX - myself.x;
  const dy = dropY - myself.y;
  const facingDir = dx === 1 ? 1 : dx === -1 ? 3 : dy === 1 ? 2 : 0;

  if (myself.dir !== facingDir) {
    await xDoChangeDir(facingDir);
    await xDelay(300);
    return;
  }

  if (xIfChatHas('The ' + repItem + ' is in perfect condition.')) {
      xDoClearChat('The ' + repItem + ' is in perfect condition.');
    xDoKeyUp(6);
    await xDelay(400);
    xMovingNow = false;
    await xDoMove(dropX, dropY);
    await xDelay(500);
    for (let p = 0; p < 8; p++) { xDoPickUp(); await xDelay(180); }
    await xEquipSlots();
    xNeedsRep  = false;
    RepTimer   = 0;
    xTemp[92]  = undefined; xTemp[93]  = undefined;
    xTemp[94]  = undefined; xTemp[95]  = undefined;
    xTemp[104] = undefined; xTemp[105] = undefined;
    dsk.localMsg('SSD: reparo in-place concluído!', '#5f5');
  } else {
    xDoKeyDown(6);
  }
}

async function xSSDRepair() {
  if (dsk.ssd.repairInPlace) { await xSSDRepairInPlace(); return; }
  if (xGetSlotByID(719) === undefined) {
    const wc3 = xGetItemByID(xWCID3);
    if (wc3) {
      xMovingNow = false;
      await xDoMove(wc3.x, wc3.y);
      await xDelay(300);
      for (let p = 0; p < 4; p++) { xDoPickUp(); await xDelay(150); }
    } else {
      dsk.localMsg('SSD: sem repair kit, saindo...', '#f55');
      xDoLogOff();
    }
    return;
  }

  for (let i in mobs.items) {
    const mob = mobs.items[i];
    if (!mob || mob === myself) continue;
    if (xPlyrTest(mob)) continue;
    const dist = xGetDistance(myself.x, myself.y, mob.x, mob.y);
    if (dist > 6) continue;

    const wc3 = xGetItemByID(xWCID3);
    if (wc3) {
      xMovingNow = false;
      await xDoMove(wc3.x, wc3.y);
      await xDelay(200);
      for (let p = 0; p < 3; p++) { xDoPickUp(); await xDelay(100); }
    }
    await xEquipSlots();

    await xGetMobByName('Dust Devil', 'Tentacle', 'Flame Demon');
    if (xTemp[13] && xTemp[13] !== myself) {
      if (target.id !== xTemp[13].id) {
        target.id = xTemp[13].id;
        send({ type: 't', t: target.id });
      }
      if (dist > 2) target.id = me;
    }
    return;
  }

  if (inv[0]?.sprite || inv[1]?.sprite || inv[2]?.sprite) {
    if (myself.x === 94 && myself.y === 93) {
      if      (inv[2]?.sprite) { await xDelay(200); xDoDropSlot(0, 3); await xDelay(300); }
      else if (inv[1]?.sprite) { xDoDropSlot(0, 2); await xDelay(300); }
      else if (inv[0]?.sprite) { xDoDropSlot(0, 1); await xDelay(300); }
    } else {
      xMovingNow = false;
      xDoKeyUp(6);
      await xDoMove(94, 93);
    }
    return;
  }

  if (myself.x === 94 && myself.y === 92 && myself.dir === 2) {
    if (inv[xGetSlotByID(719)]?.equip === 0) {
      await xDoUseSlot(xGetSlotByID(719));
      await xDelay(300);
      return;
    }
    if (xIfChatHas('The ' + repItem + ' is in perfect condition.')) {
      xDoClearChat('The ' + repItem + ' is in perfect condition.');
      xDoKeyUp(6);
      await xDelay(300);

      const wc3 = xGetItemByID(xWCID3);
      if (wc3) {
        xMovingNow = false;
        await xDoMove(wc3.x, wc3.y);
        await xDelay(300);
        for (let p = 0; p < 6; p++) { xDoPickUp(); await xDelay(150); }
      }
      await xEquipSlots();

      xNeedsRep = false;
      RepTimer  = 0;
      xTemp[92] = undefined;
      xTemp[93] = undefined;
      dsk.localMsg('SSD: reparo concluído!', '#5f5');
    } else {
      xDoKeyDown(6);
    }
  } else {
    xMovingNow = false;
    await xDoMove(94, 92);
    await xDelay(400);
    await xDoChangeDir(2);
    await xDelay(200);
  }
}

const mineConfig = {
  modo: localStorage.getItem('dsk_mine_modo') === 'fixo' ? 'fixo' : 'normal',
  local: (() => { try { return JSON.parse(localStorage.getItem('dsk_mine_local') || 'null'); } catch (_) { return null; } })(),
  semGente: localStorage.getItem('dsk_mine_semgente') === '1',
  espera: Number(localStorage.getItem('dsk_mine_espera')) || 30,
};
const MINE_PERTO = 12;
const mineRep = { esperaAte: 0, aviso: 0, voltaPedido: null, noLugar: false };

function xMiningJogadorNaTela() {
  for (const i in mobs.items) {
    const m = mobs.items[i];
    if (m && m !== myself && (m.id?.toString() in player_dict || xPlyrTest(m))) return m;
  }
  return null;
}
function xMiningMobPerto() {
  for (const i in mobs.items) {
    const m = mobs.items[i];
    if (!m || m === myself || m.id?.toString() in player_dict || xPlyrTest(m)) continue;
    if (xGetDistance(myself.x, myself.y, m.x, m.y) <= 6) return m;
  }
  return null;
}
function xMiningPerigo(comMob) {
  if (mineConfig.semGente) {
    const j = xMiningJogadorNaTela();
    if (j) {
      mineRep.esperaAte = Date.now() + mineConfig.espera * 1000;
      return j.name ? `jogador ${j.name} na tela` : 'jogador na tela';
    }
    if (Date.now() < mineRep.esperaAte) return `esperando ${Math.ceil((mineRep.esperaAte - Date.now()) / 1000)}s desde que o jogador saiu`;
  }
  if (comMob && xMiningMobPerto()) return 'mob perto';
  return null;
}
function xMiningAvisar(texto, cor = '#fa5') {
  if (Date.now() - mineRep.aviso < 15000) return;
  mineRep.aviso = Date.now();
  dsk.localMsg(`Mining: ${texto}`, cor);
}
function xMiningGearNoChao() {
  return [xWCID1, xWCID2, xWCID3, xWCID4].map(id => id && xGetItemByID(id))
    .filter(o => o && xGetDistance(myself.x, myself.y, o.x, o.y) <= 5);
}
async function xMiningRecolherGear() {
  for (const o of xMiningGearNoChao()) {
    if (await xMoveTo(o.x, o.y, { timeout: 4000 })) {
      for (let p = 0; p < 5 && objects.items.includes(o); p++) { await xDoPickUp(); await xDelay(150); }
    }
  }
}
async function xMiningAdiar() {
  const p = xMiningPerigo(false);
  if (!p) return 'livre';
  if (xMiningGearNoChao().length) {
    await xDoKeyUp(6);
    await xMiningRecolherGear();
    dsk.localMsg(`Mining: ${p}, recolhi o equipamento do chão`, '#fa5');
  }
  await xEquipSlots();
  xMiningAvisar(`reparo adiado (${p})`);
  return inv[3]?.equip === 2 ? 'parar' : 'esperar';
}
function xMiningItemDoSlot(slot) {
  for (const k in item_data) { const it = item_data[k]; if (it && it.n && it.slot == slot) return it; }
  return null;
}
async function xMiningReparar() {
  const kit = xFindRepairKit();
  if (!kit) {
    dsk.localMsg('Mining: sem kit de reparo, saindo...', '#f55');
    xDoLogOff();
    return true;
  }
  const picaretaQuebrada = inv[3]?.equip === 2;
  if (mineRep.voltaPedido === null) mineRep.voltaPedido = RepTimer;

  const perigo = xMiningPerigo(true);
  if (perigo) {
    await xEquipSlots();
    xMiningAvisar(`reparo adiado (${perigo})`);
    return picaretaQuebrada;
  }

  const L = mineConfig.local;
  if (L && !mineRep.noLugar && (myself.x !== L.x || myself.y !== L.y)) {
    if (xGetDistance(myself.x, myself.y, L.x, L.y) > MINE_PERTO) {
      if (picaretaQuebrada || RepTimer > mineRep.voltaPedido + 1) {
        mineRep.noLugar = true;
        dsk.localMsg(`Mining: o local de reparo (${L.x}, ${L.y}) está longe da rota, reparando aqui`, '#fa5');
      } else {
        xMiningAvisar(`reparo pendente: vou reparar quando a rota passar perto de (${L.x}, ${L.y})`, '#ff0');
        return false;
      }
    } else {
      xMovingNow = false;
      await xDoKeyUp(6);
      dsk.localMsg(`Mining: indo reparar em (${L.x}, ${L.y})`, '#ff0');
      if (!(await xMoveTo(L.x, L.y, { timeout: 20000 }))) {
        mineRep.noLugar = true;
        dsk.localMsg('Mining: não consegui chegar no local de reparo, reparando aqui', '#fa5');
      }
      return true;
    }
  }

  const ativo = () => dsk.mining.enabled && !xMiningPerigo(true);
  dsk.localMsg('Mining: reparando...', '#ff0');
  for (const slot of [0, 1, 2, 3]) {
    const it = xMiningItemDoSlot(slot);
    if (!it) continue;
    const ok = await xRepararNoChao(it, xFindRepairKit() || kit, { ativo });
    if (!ok) {
      if (!dsk.mining.enabled) return true;
      const p = xMiningPerigo(true);
      await xEquipSlots();
      dsk.localMsg(`Mining: reparo interrompido${p ? ` (${p})` : ''}, recolhi e equipei, tento de novo depois`, '#fa5');
      return true;
    }
  }
  xNeedsRep = false;
  RepTimer = 0;
  mineRep.voltaPedido = null;
  mineRep.noLugar = false;
  await xEquipSlots();
  dsk.localMsg('Mining: reparo concluído ✅', '#5f5');
  return true;
}

let mineHpPocao = 0;
async function xMiningVidaBaixa() {
  const hp = hp_status.val, agora = Date.now();
  const pocao = xGetSlotByID(242);
  const ultima = window.xUltimaPocao || 0;
  if (hp > 30 && pocao !== undefined && agora - ultima > 20000) {
    dsk.localMsg(`Mining: vida em ${Math.round(hp)}%, tomando poção`, '#fa5');
    window.xUltimaPocao = agora;
    mineHpPocao = hp;
    xGoing[104] = true;
    setTimeout(() => { xGoing[104] = false; }, 20000);
    await xDoUseSlotByID(pocao);
    return false;
  }
  if (hp > 30 && agora - ultima < 8000 && hp >= mineHpPocao - 5) return false;
  xDoLogOff(`vida em ${Math.round(hp)}%${pocao === undefined ? ' e sem poção' : ''}`);
  await xDelay(100);
  return true;
}

dsk.mining = { enabled: false };

dsk.setCmd('/mining', () => {
  dsk.mining.enabled = !dsk.mining.enabled;

  if (dsk.mining.enabled) {
    xWCID1 = inv[0]?.sprite;
    xWCID2 = inv[1]?.sprite;
    xWCID3 = inv[2]?.sprite;
    xWCID4 = inv[3]?.sprite;
    repItem = xGetItemNameBySlot(0) ?? '';

    if (!xWCID1 || !xWCID2 || !xWCID3 || !xWCID4) {
      dsk.localMsg('Mining: coloque os itens nos slots 1 a 4 primeiro! (1=arma, 2=escudo, 3=armadura, 4=picareta)', '#f55');
      dsk.mining.enabled = false;
      return;
    }

    xTemp[70] = undefined;
    dsk.localMsg(`Mining Bot: Ativado | Picareta ID=${xWCID4}`, '#5f5');

    (async function loop() {
      while (dsk.mining.enabled) {
        await uMining();
        await xDelay(500);
      }
    })();
  } else {
    xGoing[110] = false;
    xMovingNow  = false;
    target.id   = me;
    xDoKeyUp(6);
    dsk.localMsg('Mining Bot: Desativado', '#f55');
  }
});

async function uMining() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (connection?.readyState === 3) xMovingNow = false;
  else if (!connection) xMovingNow = false;
  if (xGoing[110] === true) return;
  xGoing[110] = true;

  let mineRepPular = false;
  if (xNeedsRep && mineConfig.modo === 'fixo') {
    if (await xMiningReparar()) { xGoing[110] = false; return; }
    mineRepPular = true;
  } else if (xNeedsRep && mineConfig.semGente) {
    const r = await xMiningAdiar();
    if (r === 'parar') { xGoing[110] = false; return; }
    if (r === 'esperar') mineRepPular = true;
  }

  if (xNeedsRep && !mineRepPular) {
    if (xGetSlotByID(719) === undefined) {
      xGoing[110] = false;
      await xDelay(100);
      const wc4 = xGetItemByID(xWCID4);
      if (wc4) { dsk.localMsg('Pegando gear...', '#0ff'); await xDoMove(wc4.x, wc4.y); xDoPickUp(); }
      else      { dsk.localMsg('Sem kit de reparo, saindo...', '#f55'); xDoLogOff(); }
      return;
    }

    for (let i in mobs.items) {
      const mob = mobs.items[i];
      if (!mob || mob === myself) continue;
      const mobDist = xGetDistance(myself.x, myself.y, mob.x, mob.y);

      if (mobDist <= 6) {
        await xDoKeyUp(6);
        const wc4 = xGetItemByID(xWCID4);
        if (wc4) { await xDoMove(wc4.x, wc4.y); xDoPickUp(); }
        await xEquipSlots();
        dsk.localMsg('Mob próximo!', '#f55');
        await xGetMobByNameMining(['Dire Wolf', 'Ice Elemental', 'Polar Bear', 'Wolf']);
        if (xTemp[13] && xTemp[13] !== myself) {
          if (target.id !== xTemp[13].id) { target.id = xTemp[13].id; send({ type: 't', t: target.id }); xDoMove(xTemp[13].x, xTemp[13].y); }
          if (xGetDistance(xTemp[13].x, xTemp[13].y, myself.x, myself.y) > 2) target.id = me;
        }
        xGoing[110] = false;
        return;
      }

      if (mob.id?.toString() in player_dict) {
        dsk.localMsg('Jogador detectado!', '#f55');
        xDoKeyUp(6);
        const wc4 = xGetItemByID(xWCID4);
        if (wc4) { await xDoMove(wc4.x, wc4.y); xDoPickUp(); }
        await xEquipSlots();
        await xGetMobByNameMining(['Dire Wolf', 'Ice Elemental', 'Polar Bear', 'Wolf']);
        if (xTemp[13] && xTemp[13] !== myself) {
          if (target.id !== xTemp[13].id) { target.id = xTemp[13].id; send({ type: 't', t: target.id }); xDoMove(xTemp[13].x, xTemp[13].y); }
          if (xGetDistance(xTemp[13].x, xTemp[13].y, myself.x, myself.y) > 2) target.id = me;
        }
        xGoing[110] = false;
        return;
      }
    }

    if (inv[0]?.sprite) {
      if (myself.x === xRepairDropX && myself.y === xRepairDropY) {
        if      (inv[3]?.sprite) { await xDelay(300); xDoDropSlot(0, 4); }
        else if (inv[2]?.sprite) { await xDelay(300); xDoDropSlot(0, 3); }
        else if (inv[1]?.sprite) { xDoDropSlot(0, 2); }
        else                     { xDoDropSlot(0, 1); }
      } else {
        xDoKeyUp(6);
        xDoMove(xRepairDropX, xRepairDropY);
        await xDelay(300);
      }
    } else {

      const dropped = xGetItemByID(xWCID4);
      if (dropped) {
        const adjTiles = [
          { x: dropped.x + 1, y: dropped.y, dir: 3 },
          { x: dropped.x - 1, y: dropped.y, dir: 1 },
          { x: dropped.x, y: dropped.y + 1, dir: 0 },
          { x: dropped.x, y: dropped.y - 1, dir: 2 },
        ];
        const inAdj = adjTiles.find(t => t.x === myself.x && t.y === myself.y);
        if (!inAdj) {
          xDoKeyUp(6); await xDelay(100); xDoKeyUp(6);
          await xDoMove(adjTiles[0].x, adjTiles[0].y);
          await xDelay(300);
        } else if (myself.dir !== inAdj.dir) {
          await xDoChangeDir(inAdj.dir);
          await xDoUseSlot(xGetSlotByID(719));
          await xDelay(100);
        } else if (inv[xGetSlotByID(719)]?.equip !== 0) {
          if (!xRepairHoldTicks) xRepairHoldTicks = 0;
          if (xRepairHoldTicks >= 6 && xIfChatHas('The ' + repItem + ' is in perfect condition.')) {
            xRepairHoldTicks = 0;
            xDoClearChat('The ' + repItem + ' is in perfect condition.');
            xDoKeyUp(6);
            await xDoMove(dropped.x, dropped.y); await xDelay(100);
            for (let p = 0; p < 6; p++) { xDoPickUp(); await xDelay(100); }
            if (inv[0]?.equip === 0) { xDoUseSlot(0); await xDelay(50); }
            if (inv[1]?.equip === 0) { xDoUseSlot(1); await xDelay(80); }
            if (inv[2]?.equip === 0) { xDoUseSlot(2); await xDelay(80); }
            xNeedsRep = false;
            RepTimer  = 0;
          } else {
            xRepairHoldTicks++;
            xDoKeyDown(6);
          }
        } else {
          await xDoUseSlot(xGetSlotByID(719));
          await xDelay(100);
        }
      }
    }
    xGoing[110] = false;
    return;
  }

  const foodSlot = xGetSlotFood();
  if (foodSlot !== undefined) {
    if (hunger_status.val <= 65) { dsk.localMsg('Comendo...', '#0ff'); xDoUseSlotByID(foodSlot); await xDelay(2000); }
  } else { xDoLogOff(); }

  if (inv[0]?.equip === 2 || inv[1]?.equip === 2 || inv[2]?.equip === 2) { xDoLogOff(); await xDelay(100); }

  if (hp_status.val <= 72 && hp_status.val >= 0.1) {
    if (hp_status.val <= 40) {
      if (await xMiningVidaBaixa()) { xGoing[110] = false; return; }
    } else xHeal();
  }

  const pickAll = async () => {
    await xPickupAllGear(xWCID4, xWCID3, xWCID1, xWCID2);
  };
  if (!inv[0]?.sprite) { await pickAll(); xDoLogOff(); }
  if (!inv[1]?.sprite) { await pickAll(); xDoLogOff(); }
  if (!inv[2]?.sprite) { await pickAll(); xDoLogOff(); }
  if (!inv[3]?.sprite) { await pickAll(); xDoLogOff(); }
  if (!inv[5]?.sprite) { xDoLogOff(); }

  if (xTemp[70] === undefined) {
    xTemp[70] = 0;
    xTemp[71] = 23;
    const mx = [15,11,16,31,37,35,50,58,58,56,39,40,60,67,90,78,76,72,72,68,46,31,15,15];
    const my = [16,21,36,43,51,65,70,60,50,38,33,20,16,25,34,48,46,45,34,59,59,47,40,27];
    for (let i = 0; i < mx.length; i++) { WCMiningListX[i] = mx[i]; WCMiningListY[i] = my[i]; }
  }

        await xGetMobByNameMining(['Dire Wolf', 'Ice Elemental', 'Polar Bear', 'Wolf']);

        if (xTemp[13] && xTemp[13] !== myself) {
          const mob = xTemp[13];
          const distMob = xGetDistance(mob.x, mob.y, myself.x, myself.y);

          if (target.id !== mob.id) {
                target.id = mob.id;
                send({ type: 't', t: mob.id });
          }

          if (distMob === 0) {

                const escapes = [
                  { x: myself.x + 1, y: myself.y, dir: 1 },
                  { x: myself.x - 1, y: myself.y, dir: 3 },
                  { x: myself.x,     y: myself.y - 1, dir: 0 },
                  { x: myself.x,     y: myself.y + 1, dir: 2 },
                ];
                const free = escapes.find(t => !xGetSolidByID(t.x, t.y));
                if (free) { await xDoMove(free.x, free.y); await xDelay(300); }

          } else if (distMob === 1) {

                const dx = mob.x - myself.x;
                const dy = mob.y - myself.y;
                const dir = dx === 1 ? 1 : dx === -1 ? 3 : dy === -1 ? 0 : 2;
                if (myself.dir !== dir) { await xDoChangeDir(dir); await xDelay(150); }
                await xDelay(200);

          } else if (distMob <= 3) {

                await xDoMove(mob.x, mob.y);
                await xDelay(400);

                if (xGetDistance(mob.x, mob.y, myself.x, myself.y) > 3) {
                  target.id = me;
                }
          } else {

                target.id = me;
          }
        }

  if (xTemp[13] && xTemp[13] !== myself && keySpace.isDown) {
    await xDoKeyUp(6); xDoKeyUp(6); await xDelay(50);
  }

  if ((xTemp[13] && xTemp[13] !== myself) || xTemp[19] === undefined) {
    await xEquipSlots();
  }

  if ((!xTemp[13] || xTemp[13] === myself) && xTemp[19] !== undefined) {
    if (xTemp[80] !== xTemp[19]) { xTemp[80] = xTemp[19]; await xDoKeyUp(6); }
    xDoMoveToID(xTemp[19]);

    if (isRockNextToMe()) {
      const rockSprites = [-261, -618, -518];
      const sides = [
        { dx: 1, dy: 0, dir: 1 }, { dx: -1, dy: 0, dir: 3 },
        { dx: 0, dy: 1, dir: 2 }, { dx:  0, dy: -1, dir: 0 }
      ];
      for (const c of sides) {
        const wall = xGetWallByPos(myself.x + c.dx, myself.y + c.dy);
        if (wall && rockSprites.includes(wall.sprite)) {
          if (myself.dir !== c.dir) { await xDoKeyUp(6); await xDoChangeDir(c.dir); await xDelay(50); }
          break;
        }
      }
      if (inv[3]?.equip === 0) { dsk.localMsg('Equipando picareta...', '#0ff'); xDoUseSlot(3); await xDelay(100); }
      if (inv[3]?.equip === 2) {
        await xEquipSlots();
        xNeedsRep = true;
        xRepairDropX = myself.x; xRepairDropY = myself.y; xRepairHoldTicks = 0;
        xGoing[110] = false;
        return;
      }
      if (!keySpace.isDown && inv[3]?.equip === 1) { await xDoKeyDown(6); await xDelay(100); }
    }
  }

  if (xTemp[19] === undefined && keySpace.isDown) {
    xDoKeyUp(6); xTemp[80] = undefined; await xDelay(50); await xDoKeyUp(6);
  }

  if (xTemp[19] !== undefined) {
    const rockSprites = [-261, -618, -518];
    const sides = [{ dx:1,dy:0},{dx:-1,dy:0},{dx:0,dy:1},{dx:0,dy:-1}];
    const stillExists = sides.some(c => {
      const w = xGetWallByPos(myself.x + c.dx, myself.y + c.dy);
      return w && rockSprites.includes(w.sprite);
    });
    if (!stillExists && !isRockNextToMe()) {
      xTemp[19] = undefined; xTemp[80] = undefined;
      xDoKeyUp(6); await xDelay(50); await xDoKeyUp(6);
    }
  }

  if ((!xTemp[13] || xTemp[13] === myself) && !keySpace.isDown) {
    WCFindRocks();
  }

  if (!xTemp[13] || xTemp[13] === myself) {
    const distToWP = xGetDistance(myself.x, myself.y, WCMiningListX[xTemp[70]], WCMiningListY[xTemp[70]]);
    if (distToWP <= 2) {
      if (xTemp[70] >= xTemp[71]) { xTemp[70] = 0; RepTimer++; }
      else {
        xTemp[70]++;
        if (RepTimer >= 11 && xTemp[70] === 1) {
          dsk.localMsg('Indo reparar...', '#ff0');
          xNeedsRep = true;
          xRepairDropX = myself.x; xRepairDropY = myself.y; xRepairHoldTicks = 0;
        }
      }
    } else if (xTemp[19] === undefined) {
      xDoMove(WCMiningListX[xTemp[70]], WCMiningListY[xTemp[70]]);
    }
  }

  xGoing[110] = false;
}

window.mineHubLoot = window.mineHubLoot ?? {
  enabled: false,
  items:   {},
  _dirty:  false,
  _prev:   null,

  _snap() {
    const t = {};
    if (typeof item_data === 'undefined') return t;
    for (let i = 0; i < 75; i++) {
      const it = item_data[i];
      if (!it || !it.spr || it.spr === 791) continue;
      if (!t[it.spr]) t[it.spr] = { name: it.n || `#${it.spr}`, qty: 0 };
      t[it.spr].qty += it.qty ?? 1;
    }
    return t;
  },

  _diff(prev, curr) {
    for (const spr in curr) {
      const gained = curr[spr].qty - (prev[spr]?.qty ?? 0);
      if (gained <= 0) continue;
      if (!this.items[spr]) this.items[spr] = { name: curr[spr].name, count: 0 };
      this.items[spr].count += gained;
      this._dirty = true;
    }
  },

  start()  { this.enabled = true;  this._prev = this._snap(); },
  reset()  { this.items = {}; this._dirty = true; this._prev = this._snap(); },
  stop()   { this.enabled = false; },
  get total() { return Object.values(this.items).reduce((s, v) => s + v.count, 0); },
};

dsk.on('postPacket:inv', () => {
  if (!mineHubLoot.enabled) return;
  if (!mineHubLoot._prev) { mineHubLoot.start(); return; }
  const curr = mineHubLoot._snap();
  mineHubLoot._diff(mineHubLoot._prev, curr);
  mineHubLoot._prev = curr;
});

(function () {
  let panel      = null;
  let ticker     = null;
  let lootListEl = null;

  window.minm       = { get visible() { return !!panel; } };
  dsk.miningManager = window.minm;

  function mkEl(tag, css, text) {
    const e = document.createElement(tag);
    if (css)  Object.assign(e.style, css);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function mkBtn(text, color, onClick, extra) {
    const b = mkEl('button', {
      padding: '4px 10px', borderRadius: '6px',
      border: `1px solid ${color}`, background: '#0d1318',
      color, cursor: 'pointer', fontSize: '10px', fontFamily: '"Segoe UI", Verdana, sans-serif',
      transition: 'background .15s', ...extra,
    }, text);
    b.onmouseenter = () => b.style.background = '#1d2832';
    b.onmouseleave = () => b.style.background = '#0d1318';
    b.onclick = onClick;
    return b;
  }

  function mkSmBtn(text, onClick) {
    const b = mkEl('button', {
      width: '22px', height: '22px', padding: '0',
      borderRadius: '4px', border: '1px solid #2c3a46',
      background: '#0d1318', color: '#ccc',
      cursor: 'pointer', fontSize: '13px', lineHeight: '1',
    }, text);
    b.onmouseenter = () => b.style.background = '#1d2832';
    b.onmouseleave = () => b.style.background = '#0d1318';
    b.onclick = onClick;
    return b;
  }

  function mkPlayBtn(stateGetter, onToggle) {
    const b = mkEl('button', {
      width: '100%', padding: '6px 0', borderRadius: '6px',
      border: '1px solid #2ee6a6', background: '#123a33',
      color: '#fff', cursor: 'pointer', fontSize: '11px',
      fontWeight: 'bold', fontFamily: '"Segoe UI", Verdana, sans-serif', transition: 'background .15s',
    });
    const upd = () => {
      const on = stateGetter();
      b.textContent       = on ? '⏹ Stop' : '▶ Play';
      b.style.background  = on ? '#3a1622' : '#123a33';
      b.style.borderColor = on ? '#ff5c7a' : '#2ee6a6';
    };
    b.onclick = () => { onToggle(); setTimeout(upd, 150); };
    upd();
    return { el: b, upd };
  }

  function redrawLoot() {
    if (!lootListEl) return;
    mineHubLoot._dirty = false;
    lootListEl.innerHTML = '';

    const entries = Object.values(mineHubLoot.items)
      .sort((a, b) => b.count - a.count);

    if (!entries.length) {
      const e = mkEl('div', {
        color: '#2c3a46', fontSize: '10px', padding: '6px',
        textAlign: 'center', fontStyle: 'italic',
      }, 'Nenhum item coletado ainda...');
      lootListEl.appendChild(e);
      return;
    }

    entries.forEach(({ name, count }) => {
      const row = mkEl('div', {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', padding: '3px 6px',
        borderRadius: '4px', cursor: 'default', transition: 'background .1s',
      });
      row.onmouseenter = () => row.style.background = '#1a232b';
      row.onmouseleave = () => row.style.background = 'transparent';
      row.appendChild(mkEl('span', { color: '#c8c8e0', fontSize: '10px' }, name));
      row.appendChild(mkEl('span', {
        color: '#01ffe6', fontSize: '10px', fontWeight: 'bold',
        background: '#2a2010', padding: '1px 6px', borderRadius: '10px',
        border: '1px solid #4a3a10',
      }, `×${count}`));
      lootListEl.appendChild(row);
    });
  }

  function createPanel() {
    if (panel) { removePanel(); return; }

    panel = mkEl('div', {
      position: 'fixed', top: '60px', left: '50%',
      transform: 'translateX(-50%)',
      width: '318px',
      background: 'linear-gradient(160deg, #0f151b 0%, #0d1318 100%)',
      border: '1px solid #3a3a5a',
      borderRadius: '12px', boxShadow: '0 12px 40px rgba(0,0,0,.8)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif',
      userSelect: 'none', display: 'flex', flexDirection: 'column',
    });

    const hdr = mkEl('div', {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '9px 12px',
      background: 'linear-gradient(90deg, #1e1e3a, #252545)',
      borderRadius: '12px 12px 0 0',
      cursor: 'move', borderBottom: '1px solid #3a3a5a',
    });

    const hdrLeft = mkEl('div', { display: 'flex', alignItems: 'center', gap: '8px' });
    hdrLeft.appendChild(mkEl('span', { fontSize: '15px' }, '⛏️'));
    hdrLeft.appendChild(mkEl('span', {
      color: '#01ffe6', fontWeight: 'bold', fontSize: '13px',
      letterSpacing: '.5px',
    }, 'Mine Hub'));

    const xBtn = mkEl('button', {
      background: 'none', border: '1px solid #2c3a46', color: '#888',
      cursor: 'pointer', fontSize: '12px', padding: '2px 7px',
      borderRadius: '4px', transition: 'all .15s',
    }, '✕');
    xBtn.onmouseenter = () => { xBtn.style.borderColor = '#f55'; xBtn.style.color = '#f55'; };
    xBtn.onmouseleave = () => { xBtn.style.borderColor = '#2c3a46'; xBtn.style.color = '#888'; };
    xBtn.onclick = removePanel;

    hdr.appendChild(hdrLeft);
    hdr.appendChild(xBtn);

    let dg = false, ox = 0, oy = 0;
    hdr.addEventListener('mousedown',  _startDg);
    hdr.addEventListener('touchstart', _startDg, { passive: false });
    function _startDg(e) {
      if (e.target === xBtn) return;
      e.preventDefault();
      dg = true;
      const _xy = _getXY(e);
      const r = panel.getBoundingClientRect();
      ox = _xy.x - r.left; oy = _xy.y - r.top;
      panel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDgMove);
    window.addEventListener('touchmove',  _onDgMove, { passive: false });
    window.addEventListener('mouseup',  _onDgEnd);
    window.addEventListener('touchend', _onDgEnd);
    function _onDgMove(e) { if (!dg) return; const _xy = _getXY(e); panel.style.left = (_xy.x - ox) + 'px'; panel.style.top = (_xy.y - oy) + 'px'; }
    function _onDgEnd() { dg = false; }

    const body = mkEl('div', {
      padding: '10px 12px',
      display: 'flex', flexDirection: 'column', gap: '8px',
    });

    const botGrid = mkEl('div', {
      display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '7px',
    });

    const pBtns = {};

    function addBotCol(id, emoji, label, stateGetter, onToggle, extra) {
      const col = mkEl('div', {
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px',
        background: '#1e1e38', borderRadius: '8px', padding: '8px 6px',
        border: '1px solid #1d2832',
      });

      const lbl = mkEl('div', {
        color: '#e0d8ff', fontSize: '11px', fontWeight: 'bold',
        textAlign: 'center', lineHeight: '1.3',
      });
      lbl.innerHTML = `${emoji}<br>${label}`;
      col.appendChild(lbl);

      if (extra) col.appendChild(extra);

      const pb = mkPlayBtn(stateGetter, onToggle);
      col.appendChild(pb.el);
      botGrid.appendChild(col);
      pBtns[id] = pb;
    }

    addBotCol('ssd', '⛏', 'SSD',
      () => !!dsk.ssd?.enabled,
      () => dsk.commands['/ssd']()
    );

    addBotCol('mining', '🪨', 'Mining',
      () => !!dsk.mining?.enabled,
      () => dsk.commands['/mining']()
    );

    const mineInput = mkEl('input', {
      width: '100%', padding: '3px 5px', borderRadius: '5px',
      border: '1px solid #3a3a5a', background: '#0b1015',
      color: '#ddd', fontSize: '9px', boxSizing: 'border-box',
      outline: 'none',
    });
    mineInput.placeholder = 'Nome do alvo...';
    mineInput.value = dsk.mine?.targetName ?? '';
    mineInput.oninput = () => { if (dsk.mine) dsk.mine.targetName = mineInput.value.trim(); };
    mineInput.onfocus = () => mineInput.style.borderColor = '#7289DA';
    mineInput.onblur  = () => mineInput.style.borderColor = '#3a3a5a';

    addBotCol('mine', '🎯', 'Mine Bot',
      () => !!dsk.mine?.enabled,
      () => dsk.commands['/mine'](mineInput.value.trim() || (dsk.mine?.targetName ?? '')),
      mineInput
    );

    body.appendChild(botGrid);

    const statusBox = mkEl('div', {
      background: '#0a0e12', borderRadius: '8px', padding: '7px 10px',
      display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 12px',
      border: '1px solid #2a2a3a',
    });

    const STATUS_ROWS = [
      ['mh-wp',    'WP: -'],
      ['mh-rep',   'Rep: -'],
      ['mh-needs', 'Repair: não'],
      ['mh-hp',    'HP: -'],
      ['mh-hunger','Fome: -'],
      ['mh-mob',   'Mob: -'],
      ['mh-rock',  'Rock: -'],
      ['mh-pick',  'Pick: -'],
    ];

    STATUS_ROWS.forEach(([id, txt]) => {
      const e = mkEl('div', {
        color: '#8fa3b3', fontSize: '10px',
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
      }, txt);
      e.id = id;
      statusBox.appendChild(e);
    });
    body.appendChild(statusBox);

    const sep = (text) => {
      const d = mkEl('div', {
        display: 'flex', alignItems: 'center', gap: '6px',
        color: '#2c3a46', fontSize: '9px', letterSpacing: '1px',
      }, '');
      const l = mkEl('div', { flex: '1', height: '1px', background: '#1d2832' });
      const r = mkEl('div', { flex: '1', height: '1px', background: '#1d2832' });
      d.appendChild(l);
      d.appendChild(mkEl('span', { color: '#555', fontSize: '9px', whiteSpace: 'nowrap' }, text));
      d.appendChild(r);
      return d;
    };

    body.appendChild(sep('⚙ SSD / MINING CONFIG'));

    const cfgRow = mkEl('div', {
      display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap',
    });

    cfgRow.appendChild(mkEl('span', { color: '#7890a0', fontSize: '10px' }, 'Alvo:'));
    const _modes = ['shiny', 'stone', 'both'];
    const ssdModeBtn = mkBtn(dsk.ssd?.targetMode ?? 'shiny', '#00bfff', () => {
      const i = _modes.indexOf(dsk.ssd?.targetMode ?? 'shiny');
      if (dsk.ssd) dsk.ssd.targetMode = _modes[(i + 1) % _modes.length];
      ssdModeBtn.textContent = dsk.ssd?.targetMode ?? 'shiny';
      dsk.localMsg(`SSD alvo: ${dsk.ssd?.targetMode}`, '#0ff');
    });
    cfgRow.appendChild(ssdModeBtn);

    cfgRow.appendChild(mkEl('span', { color: '#7890a0', fontSize: '10px' }, 'Reparo:'));
    const repBtn = mkBtn(dsk.ssd?.repairInPlace ? 'in-place' : 'fixo', '#8fa3b3', () => {
      if (dsk.ssd) dsk.ssd.repairInPlace = !dsk.ssd.repairInPlace;
      repBtn.textContent = dsk.ssd?.repairInPlace ? 'in-place' : 'fixo';
      dsk.localMsg(`SSD reparo: ${repBtn.textContent}`, '#0ff');
    });
    cfgRow.appendChild(repBtn);
    body.appendChild(cfgRow);

    const voltasRow = mkEl('div', {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    });
    voltasRow.appendChild(mkEl('span', { color: '#7890a0', fontSize: '10px' }, 'Voltas p/ reparar:'));

    const vWrap = mkEl('div', { display: 'flex', alignItems: 'center', gap: '5px' });
    const voltasVal = mkEl('span', {
      color: '#01ffe6', fontSize: '12px', fontWeight: 'bold',
      minWidth: '24px', textAlign: 'center',
    }, String(window.wcaveRepVoltas ?? 3));

    vWrap.appendChild(mkSmBtn('−', () => {
      window.wcaveRepVoltas = Math.max(1, (window.wcaveRepVoltas ?? 3) - 1);
      voltasVal.textContent = String(window.wcaveRepVoltas);
    }));
    vWrap.appendChild(voltasVal);
    vWrap.appendChild(mkSmBtn('+', () => {
      window.wcaveRepVoltas = (window.wcaveRepVoltas ?? 3) + 1;
      voltasVal.textContent = String(window.wcaveRepVoltas);
    }));
    voltasRow.appendChild(vWrap);
    body.appendChild(voltasRow);

    const actRow = mkEl('div', { display: 'flex', gap: '6px' });
    actRow.appendChild(mkBtn('↺ Reset WP', '#01ffe6', () => {
      xTemp[70] = undefined;
      window.WCPosListX = new Array(250).fill(0);
      window.WCPosListY = new Array(250).fill(0);
      window.RepTimer = 0; window.xNeedsRep = false;
      dsk.localMsg('Mine Hub: WP resetado!', '#ff0');
    }, { flex: '1' }));
    actRow.appendChild(mkBtn('🔧 Forçar Rep', '#00bfff', () => {
      window.xNeedsRep = true;
      dsk.localMsg('Mine Hub: reparo forçado!', '#0cf');
    }, { flex: '1' }));
    body.appendChild(actRow);

    const modoRow = mkEl('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
    modoRow.appendChild(mkEl('span', { color: '#7890a0', fontSize: '10px' }, 'Reparo do Mining:'));
    const modoBtn = mkBtn('', '#01ffe6', () => {
      mineConfig.modo = mineConfig.modo === 'fixo' ? 'normal' : 'fixo';
      localStorage.setItem('dsk_mine_modo', mineConfig.modo);
      updMineRep();
      dsk.localMsg(`Mining: reparo ${mineConfig.modo === 'fixo' ? 'no local fixo' : 'normal (onde estiver)'}`, '#0ff');
    });
    modoRow.appendChild(modoBtn);
    body.appendChild(modoRow);

    const locRow = mkEl('div', { display: 'flex', alignItems: 'center', gap: '6px' });
    const locVal = mkEl('span', { color: '#8fa3b3', fontSize: '10px', flex: '1' });
    locRow.appendChild(locVal);
    locRow.appendChild(mkBtn('📍 Marcar aqui', '#2ee6a6', () => {
      if (!myself) return;
      mineConfig.local = { x: myself.x, y: myself.y };
      localStorage.setItem('dsk_mine_local', JSON.stringify(mineConfig.local));
      updMineRep();
      dsk.localMsg(`Mining: local de reparo salvo em (${myself.x}, ${myself.y})`, '#5f5');
    }));
    locRow.appendChild(mkBtn('✕', '#8fa3b3', () => {
      mineConfig.local = null;
      localStorage.removeItem('dsk_mine_local');
      updMineRep();
    }));
    body.appendChild(locRow);

    const genteBtn = mkBtn('', '#ffb36b', () => {
      mineConfig.semGente = !mineConfig.semGente;
      localStorage.setItem('dsk_mine_semgente', mineConfig.semGente ? '1' : '0');
      updMineRep();
    }, { width: '100%', textAlign: 'left' });
    body.appendChild(genteBtn);

    const espRow = mkEl('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
    espRow.appendChild(mkEl('span', { color: '#7890a0', fontSize: '10px' }, 'Esperar depois que o jogador sai:'));
    const espWrap = mkEl('div', { display: 'flex', alignItems: 'center', gap: '5px' });
    const espVal = mkEl('span', { color: '#01ffe6', fontSize: '12px', fontWeight: 'bold', minWidth: '34px', textAlign: 'center' });
    const mudaEsp = d => {
      mineConfig.espera = Math.max(5, Math.min(600, mineConfig.espera + d));
      localStorage.setItem('dsk_mine_espera', String(mineConfig.espera));
      updMineRep();
    };
    espWrap.appendChild(mkSmBtn('−', () => mudaEsp(-5)));
    espWrap.appendChild(espVal);
    espWrap.appendChild(mkSmBtn('+', () => mudaEsp(5)));
    espRow.appendChild(espWrap);
    body.appendChild(espRow);

    function updMineRep() {
      const fixo = mineConfig.modo === 'fixo';
      modoBtn.textContent = fixo ? '📍 Local fixo' : '🔧 Normal';
      locRow.style.display = fixo ? 'flex' : 'none';
      locVal.textContent = mineConfig.local ? `Local: (${mineConfig.local.x}, ${mineConfig.local.y})` : 'Sem local: vai reparar onde estiver';
      locVal.style.color = mineConfig.local ? '#01ffe6' : '#ffb36b';
      genteBtn.textContent = `${mineConfig.semGente ? '✅' : '⬜'} Só reparar sem gente na tela`;
      espRow.style.display = mineConfig.semGente ? 'flex' : 'none';
      espVal.textContent = `${mineConfig.espera}s`;
    }
    updMineRep();

    body.appendChild(sep('🎒 LOOT TRACKER'));

    const lootHdr = mkEl('div', {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    });

    const lootTitleEl = mkEl('span', {
      color: '#8fa3b3', fontSize: '10px',
    }, `🎒 ${mineHubLoot.total} itens coletados`);
    lootTitleEl.id = 'mh-loot-title';

    const lootBtnRow = mkEl('div', { display: 'flex', gap: '5px' });

    let lootToggleBtn;
    const updLootToggle = () => {
      const on = mineHubLoot.enabled;
      lootToggleBtn.textContent       = on ? '⏹ Stop' : '▶ Track';
      lootToggleBtn.style.borderColor = on ? '#ff5c7a' : '#2ee6a6';
      lootToggleBtn.style.color       = on ? '#ff5c7a' : '#2ee6a6';
    };
    lootToggleBtn = mkBtn('▶ Track', '#2ee6a6', () => {
      mineHubLoot.enabled ? mineHubLoot.stop() : mineHubLoot.start();
      updLootToggle();
    }, { padding: '3px 8px' });

    const lootClear = mkBtn('🗑 Reset', '#ff5c7a', () => {
      mineHubLoot.reset(); redrawLoot();
    }, { padding: '3px 8px' });

    lootBtnRow.appendChild(lootToggleBtn);
    lootBtnRow.appendChild(lootClear);
    lootHdr.appendChild(lootTitleEl);
    lootHdr.appendChild(lootBtnRow);
    body.appendChild(lootHdr);

    lootListEl = mkEl('div', {
      maxHeight: '135px', overflowY: 'auto',
      background: '#0a0e12', borderRadius: '7px', padding: '4px 5px',
      border: '1px solid #2a2a3a',
    });

    lootListEl.style.cssText += `
      scrollbar-width: thin;
      scrollbar-color: #3a3a5a #0a0e12;
    `;

    body.appendChild(lootListEl);
    redrawLoot();

    ticker = setInterval(() => {
      if (!panel) return;

      Object.values(pBtns).forEach(pb => pb.upd());

      if (document.activeElement !== mineInput) {
        mineInput.value = dsk.mine?.targetName ?? '';
      }

      const $ = id => document.getElementById(id);
      const s = (id, v) => { const e = $(id); if (e) e.textContent = v; };
      const needColor = window.xNeedsRep ? '#ff6b6b' : '#6bff9e';

      s('mh-wp',    `WP: ${xTemp[70] ?? 0}/${xTemp[71] ?? '-'}`);
      s('mh-rep',   `Rep: ${window.RepTimer ?? 0}/${window.wcaveRepVoltas ?? 3}`);
      s('mh-needs', window.xNeedsRep ? 'Repair: ⚠ SIM' : 'Repair: não');
      s('mh-hp',    `HP: ${hp_status?.val?.toFixed(0) ?? '-'}%`);
      s('mh-hunger',`Fome: ${hunger_status?.val?.toFixed(0) ?? '-'}%`);
      s('mh-mob',   `Mob: ${xTemp[13]?.name ?? '-'}`);
      s('mh-rock',  `Rock: ${xTemp[19] ?? '-'}`);
      s('mh-pick',  `Pick ID: ${window.xWCID4 ?? '-'}`);

      const needEl = $('mh-needs');
      if (needEl) needEl.style.color = needColor;

      ssdModeBtn.textContent = dsk.ssd?.targetMode ?? 'shiny';
      repBtn.textContent     = dsk.ssd?.repairInPlace ? 'in-place' : 'fixo';
      voltasVal.textContent  = String(window.wcaveRepVoltas ?? 3);
      updLootToggle();

      const lt = $('mh-loot-title');
      if (lt) lt.textContent = `${mineHubLoot.total} itens coletados`;

      if (mineHubLoot._dirty) redrawLoot();

    }, 500);

    panel.appendChild(hdr);
    panel.appendChild(body);
    document.body.appendChild(panel);

  }

  function removePanel() {
    clearInterval(ticker);
    ticker     = null;
    lootListEl = null;
    if (panel) { panel.remove(); panel = null; }
  }

  dsk.setCmd('/minehub', () => {
    if (panel) { removePanel(); dsk.localMsg('Mine Hub: Fechado', '#f55'); }
    else       { createPanel(); dsk.localMsg('Mine Hub: Aberto',  '#5f5'); }
  });

  dsk.setCmd('/miningconfig', () => dsk.commands['/minehub']());

})();

(function () {
  let ltPanel = null;

  const ltm = {
    get visible() { return !!ltPanel; },
    set visible(v) { if (!v && ltPanel) removePanel(); else if (v && !ltPanel) createPanel(); },
  };
  dsk.lootTrackerManager = ltm;

  function mkEl(tag, css, text) {
    const e = document.createElement(tag);
    if (css)  Object.assign(e.style, css);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function renderLootList(listEl, titleEl) {
    listEl.innerHTML = '';
    mineHubLoot._dirty = false;

    if (titleEl) titleEl.textContent = '🎒 ' + mineHubLoot.total + ' itens coletados';

    const entries = Object.values(mineHubLoot.items).sort((a, b) => b.count - a.count);

    if (!entries.length) {
      listEl.appendChild(mkEl('div', {
        color: '#2c3a46', fontSize: '10px', padding: '8px',
        textAlign: 'center', fontStyle: 'italic',
      }, 'Nenhum item coletado ainda...'));
      return;
    }

    entries.forEach(({ name, count }) => {
      const row = mkEl('div', {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', padding: '3px 6px', borderRadius: '4px',
      });
      row.onmouseenter = () => row.style.background = '#1a232b';
      row.onmouseleave = () => row.style.background = 'transparent';
      row.appendChild(mkEl('span', { color: '#c8c8e0', fontSize: '10px' }, name));
      row.appendChild(mkEl('span', {
        color: '#01ffe6', fontSize: '10px', fontWeight: 'bold',
        background: '#2a2010', padding: '1px 6px',
        borderRadius: '10px', border: '1px solid #4a3a10',
      }, '×' + count));
      listEl.appendChild(row);
    });
  }

  function createPanel() {
    if (ltPanel) { removePanel(); return; }

    ltPanel = mkEl('div', {
      position: 'fixed', top: '80px', left: '50%',
      transform: 'translateX(-50%)', width: '280px',
      background: '#0f151b', border: '1px solid #3a3a5a',
      borderRadius: '12px', boxShadow: '0 12px 40px rgba(0,0,0,.8)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
      display: 'flex', flexDirection: 'column',
    });

    const header = mkEl('div', {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '9px 12px',
      background: 'linear-gradient(90deg, #1e1e3a, #252545)',
      borderRadius: '12px 12px 0 0',
      cursor: 'move', borderBottom: '1px solid #3a3a5a',
    });
    const hLeft = mkEl('div', { display: 'flex', alignItems: 'center', gap: '8px' });
    hLeft.appendChild(mkEl('span', { fontSize: '14px' }, '🎒'));
    hLeft.appendChild(mkEl('span', { color: '#01ffe6', fontWeight: 'bold', fontSize: '13px' }, 'Loot Tracker'));
    const closeBtn = mkEl('button', {
      background: 'none', border: '1px solid #2c3a46', color: '#888',
      cursor: 'pointer', fontSize: '12px', padding: '2px 7px', borderRadius: '4px',
    }, '✕');
    closeBtn.onmouseenter = () => { closeBtn.style.borderColor = '#f55'; closeBtn.style.color = '#f55'; };
    closeBtn.onmouseleave = () => { closeBtn.style.borderColor = '#2c3a46'; closeBtn.style.color = '#888'; };
    closeBtn.onclick = removePanel;
    header.appendChild(hLeft); header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault(); dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - ltPanel.getBoundingClientRect().left;
      oy = _xy.y - ltPanel.getBoundingClientRect().top;
      ltPanel.style.transform = 'none';
    }
    const _mvFn = e => { if (!dragging) return; const _xy = _getXY(e); ltPanel.style.left = (_xy.x - ox) + 'px'; ltPanel.style.top = (_xy.y - oy) + 'px'; };
    const _upFn = () => { dragging = false; };
    window.addEventListener('mousemove', _mvFn);
    window.addEventListener('touchmove', _mvFn, { passive: false });
    window.addEventListener('mouseup', _upFn);
    window.addEventListener('touchend', _upFn);

    const body = mkEl('div', { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px' });

    const ctrlRow = mkEl('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
    const titleEl = mkEl('span', { color: '#8fa3b3', fontSize: '10px' }, '🎒 ' + mineHubLoot.total + ' itens coletados');
    const btnRow  = mkEl('div', { display: 'flex', gap: '5px' });

    let trackBtn;
    const updTrack = () => {
      const on = mineHubLoot.enabled;
      trackBtn.textContent       = on ? '⏹ Pausar' : '▶ Iniciar';
      trackBtn.style.borderColor = on ? '#ff5c7a' : '#2ee6a6';
      trackBtn.style.color       = on ? '#ff5c7a' : '#2ee6a6';
    };
    trackBtn = mkEl('button', {
      padding: '3px 10px', borderRadius: '6px',
      border: '1px solid #2ee6a6', background: '#0f151b',
      color: '#2ee6a6', cursor: 'pointer', fontSize: '10px',
    }, '▶ Iniciar');
    trackBtn.onmouseenter = () => trackBtn.style.background = '#1b242d';
    trackBtn.onmouseleave = () => trackBtn.style.background = '#0f151b';
    trackBtn.onclick = () => { mineHubLoot.enabled ? mineHubLoot.stop() : mineHubLoot.start(); updTrack(); };
    updTrack();

    const resetBtn = mkEl('button', {
      padding: '3px 10px', borderRadius: '6px',
      border: '1px solid #ff5c7a', background: '#0f151b',
      color: '#ff5c7a', cursor: 'pointer', fontSize: '10px',
    }, '🗑 Reset');
    resetBtn.onmouseenter = () => resetBtn.style.background = '#1b242d';
    resetBtn.onmouseleave = () => resetBtn.style.background = '#0f151b';
    resetBtn.onclick = () => { mineHubLoot.reset(); renderLootList(listEl, titleEl); updTrack(); };

    btnRow.appendChild(trackBtn); btnRow.appendChild(resetBtn);
    ctrlRow.appendChild(titleEl); ctrlRow.appendChild(btnRow);
    body.appendChild(ctrlRow);

    const listEl = mkEl('div', {
      maxHeight: '300px', overflowY: 'auto',
      background: '#0a0e12', borderRadius: '7px', padding: '4px 5px',
      border: '1px solid #2a2a3a',
    });
    renderLootList(listEl, titleEl);
    body.appendChild(listEl);

    ltPanel.appendChild(header);
    ltPanel.appendChild(body);
    document.body.appendChild(ltPanel);

    const _ticker = setInterval(() => {
      if (!ltPanel) { clearInterval(_ticker); return; }
      if (mineHubLoot._dirty) renderLootList(listEl, titleEl);
      updTrack();
    }, 500);
  }

  function removePanel() {
    if (ltPanel) { ltPanel.remove(); ltPanel = null; }
  }

  dsk.setCmd('/loottracker', () => {
    if (ltPanel) { removePanel(); dsk.localMsg('Loot Tracker: Fechado', '#f55'); }
    else         { createPanel(); dsk.localMsg('Loot Tracker: Aberto', '#5f5'); }
  });
})();

window.rotationConfig = window.rotationConfig ?? {
  cookLevel:   40,
  smeltLevel:  40,
  swordLevel:  40,
  hammerLevel: 40,
  armasLevel:  40,
  destruLevel: 40,
  skipCook:    false,
  skipSmelt:   false,
  skipSword:   false,
  skipHammer:  false,
  skipArmas:   false,
  skipDestru:  false,

  pos: {
    cook:   { x: 112, y: 278 },
    smelt:  { x: 112, y: 275 },
    sword:  { x: 115, y: 279 },
    hammer: { x: 119, y: 280 },
    armas:  { x: 114, y: 280 },
    armasPick: { x: 117, y: 280 },
    destru: { x: 124, y: 281 },
  },
};

dsk.rotation = { enabled: false, step: '-', phase: '-' };

async function rotMoveTo(x, y, timeout) {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  timeout = timeout || 15000;
  xMovingNow = false;
  await xDelay(100);
  xDoMove(x, y);
  const start = Date.now();
  while (myself.x !== x || myself.y !== y) {
    if (!dsk.rotation.enabled) return;
    if (Date.now() - start > timeout) {
      xMovingNow = false;
      await xDelay(300);
      xDoMove(x, y);
      await xDelay(500);
    }
    await xDelay(200);
  }
}

dsk.setCmd('/rotation', () => {
  dsk.rotation.enabled = !dsk.rotation.enabled;

  if (!dsk.rotation.enabled) {
    dsk.cooking.enabled  = false;
    dsk.smelting.enabled = false;
    dsk.armas.enabled    = false;
    dsk.destruction.enabled = false;
    xGoing[0]   = false;
    xGoing[1]   = false;
    xGoing[2]   = false;
    xGoing[110] = false;
    xDoKeyUp(6);
    dsk.localMsg('Skill Rotation: Desativado', '#f55');
    return;
  }

  dsk.localMsg('Skill Rotation: Iniciando', '#5f5');
  rotRun();
});

async function rotRun() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;

  if (!rotationConfig.skipCook) {
    dsk.rotation.step  = 'cook';
    dsk.rotation.phase = 'nav';

    dsk.localMsg('Rotation → indo para Cook...', '#0ff');
    await rotMoveTo(rotationConfig.pos.cook.x, rotationConfig.pos.cook.y);

    dsk.rotation.phase = 'bot';
    currentLevel = rotationConfig.cookLevel;
    skillName    = 'cooking';
    cookPositionX = rotationConfig.pos.cook.x;
    cookPositionY = rotationConfig.pos.cook.y;
        skillLevel = 0;
    dsk.cooking.estado = {};
    dsk.cooking.enabled = true;
    dsk.localMsg(`Rotation → Cook até nível ${currentLevel}`, '#5f5');

    (async () => {
      while (dsk.cooking.enabled && dsk.rotation.enabled) {
        await xCook();
        await xDelay(200);
      }
    })();

    while (dsk.cooking.enabled && dsk.rotation.enabled) await xDelay(2000);
    if (!dsk.rotation.enabled) return;

    dsk.rotation.phase = 'cleanup';
    dsk.cooking.enabled = false;
        skillLevel = 0;
    dsk.localMsg('Rotation → Cook pronto! Dropando...', '#ff0');
    await xDelay(500);
    for (const slot of [1, 2, 3]) {
      if (inv[slot - 1]?.sprite) { xDoDropSlot(0, slot); await xDelay(300); }
    }
    await xDelay(500);
  }

  if (!dsk.rotation.enabled) return;

  if (!rotationConfig.skipSmelt) {
    dsk.rotation.step  = 'smelt';
    dsk.rotation.phase = 'nav';

    dsk.localMsg('Rotation → indo para Smelt...', '#0ff');
    await rotMoveTo(rotationConfig.pos.smelt.x, rotationConfig.pos.smelt.y);

    for (const id of [539, 538]) {
      if (xGetSlotByID(id) !== undefined) {
        dsk.localMsg('Rotation → dropando minério pego por engano', '#ff0');
        await xDoDropByID(99, id);
        await xDelay(300);
      }
    }

    dsk.rotation.phase = 'bot';
    currentLevel  = rotationConfig.smeltLevel;
    skillName     = 'smelting';
    smeltPositionX = rotationConfig.pos.smelt.x;
    smeltPositionY = rotationConfig.pos.smelt.y;
        skillLevel = 0;
    dsk.smelting.estado = {};
    dsk.smelting.enabled = true;
    dsk.localMsg(`Rotation → Smelt até nível ${currentLevel}`, '#5f5');

    (async () => {
      while (dsk.smelting.enabled && dsk.rotation.enabled) {
        await xSmelt();
        await xDelay(300);
      }
    })();

    while (dsk.smelting.enabled && dsk.rotation.enabled) await xDelay(2000);
    if (!dsk.rotation.enabled) return;

    dsk.rotation.phase = 'cleanup';
    dsk.smelting.enabled = false;
        skillLevel = 0;
    dsk.localMsg('Rotation → Smelt pronto! Dropando...', '#ff0');
    await xDelay(500);
    for (const slot of [1, 2, 3, 4, 5, 6]) {
      if (inv[slot - 1]?.sprite) { xDoDropSlot(0, slot); await xDelay(300); }
    }
    await xDelay(500);
  }

  if (!dsk.rotation.enabled) return;

  if (!rotationConfig.skipSword) {
    dsk.rotation.step  = 'sword';
    dsk.rotation.phase = 'nav';

    dsk.localMsg('Rotation → indo buscar espada...', '#0ff');
    await rotMoveTo(rotationConfig.pos.sword.x, rotationConfig.pos.sword.y);
    await xDelay(400);
    await xDoPickUp();
    await xDelay(400);
    if (inv[0]?.sprite && inv[0].equip === 0) { await xDoUseSlot(0); await xDelay(500); }
    await xDoChangeDir(0);
    await xDelay(500);

    dsk.rotation.phase = 'bot';
    currentLevel = rotationConfig.swordLevel;
    skillName    = 'sword';
        skillLevel = 0;
    dsk.sword.enabled = true;
    dsk.localMsg(`Rotation → Sword até nível ${currentLevel}`, '#5f5');

    (async () => {
      while (dsk.sword.enabled && dsk.rotation.enabled) {
        await Sword();
        await xDelay(500);
      }
    })();

    while (dsk.sword.enabled && dsk.rotation.enabled) await xDelay(2000);
    if (!dsk.rotation.enabled) return;

    dsk.rotation.phase = 'cleanup';
    dsk.sword.enabled = false;
        skillLevel = 0;
    xDoKeyUp(6);
    await xDelay(400);
    await xDoDropSlot(1, 1);
    await xDelay(500);
  }

  if (!dsk.rotation.enabled) return;

  if (!rotationConfig.skipHammer) {
    dsk.rotation.step  = 'hammer';
    dsk.rotation.phase = 'nav';

    dsk.localMsg('Rotation → indo buscar martelo...', '#0ff');
    await rotMoveTo(rotationConfig.pos.hammer.x, rotationConfig.pos.hammer.y);
    await xDelay(400);
    await xDoPickUp();
    await xDelay(400);
    if (inv[0]?.sprite && inv[0].equip === 0) { await xDoUseSlot(0); await xDelay(500); }
    await xDoChangeDir(0);
    await xDelay(500);

    dsk.rotation.phase = 'bot';
    currentLevel = rotationConfig.hammerLevel;
    skillName    = 'hammer';
        skillLevel = 0;
    dsk.hammer.enabled = true;
    dsk.localMsg(`Rotation → Hammer até nível ${currentLevel}`, '#5f5');

    (async () => {
      while (dsk.hammer.enabled && dsk.rotation.enabled) {
        await Hammer();
        await xDelay(500);
      }
    })();

    while (dsk.hammer.enabled && dsk.rotation.enabled) await xDelay(2000);
    if (!dsk.rotation.enabled) return;

    dsk.rotation.phase = 'cleanup';
    dsk.hammer.enabled = false;
        skillLevel = 0;
    xDoKeyUp(6);
        await xDelay(500);
        await xDoDropSlot(1, 1);
		await xDelay(500);
		await xDoUseSlotByID(xGetSlotByID(649));
    await xDelay(500);
  }

  if (!dsk.rotation.enabled) return;

  if (!rotationConfig.skipArmas) {
    dsk.rotation.step  = 'armas';
    dsk.rotation.phase = 'nav';

    dsk.localMsg('Rotation → indo buscar armas...', '#0ff');
    await rotMoveTo(rotationConfig.pos.armasPick.x, rotationConfig.pos.armasPick.y);
    for (let p = 0; p < 6; p++) { await xDoPickUp(); await xDelay(200); }
    if (inv[0]?.sprite && inv[0].equip === 0) { await xDoUseSlot(0); await xDelay(500); }
    await rotMoveTo(rotationConfig.pos.armas.x, rotationConfig.pos.armas.y);
    await xDelay(500);
    await xDoChangeDir(0);
    await xDelay(500);

    dsk.rotation.phase = 'bot';
    currentLevel = rotationConfig.armasLevel;
        skillLevel = 0;
    dsk.armas.enabled = true;
    dsk.localMsg(`Rotation → Armas até nível ${currentLevel}`, '#5f5');

    (async () => {
      while (dsk.armas.enabled && dsk.rotation.enabled) {
        await Armas();
        await xDelay(1500);
      }
    })();

    while (dsk.armas.enabled && dsk.rotation.enabled) {
          if (inv[0]?.sprite === 687) {
                dsk.armas.enabled = false;
          }
          await xDelay(2000);
        }
    if (!dsk.rotation.enabled) return;

    dsk.rotation.phase = 'cleanup';
    dsk.armas.enabled = false;
        skillLevel = 0;
    xDoKeyUp(6);
    await xDelay(500);
    dsk.localMsg('Rotation → Armas pronto! Dropando slots...', '#ff0');
    for (const slot of [1, 2, 3, 4, 5, 6]) {
      if (inv[slot - 1]?.sprite) { xDoDropSlot(0, slot); await xDelay(300); }
    }
    await xDelay(500);
  }

  if (!dsk.rotation.enabled) return;

  if (!rotationConfig.skipDestru) {
    dsk.rotation.step  = 'destru';
    dsk.rotation.phase = 'nav';

    await rotMoveTo(rotationConfig.pos.destru.x, rotationConfig.pos.destru.y);
    await xDelay(400);
    await xDoPickUp();
    await xDelay(400);

    if (inv[0]?.sprite && inv[0].equip === 0) {
      await xDoUseSlot(0);
      await xDelay(500);
    }

    _originalSend({ type: 'chat', data: '/pvp' });
        await xDelay(800);

        if (xIfChatHas("PVP Off")) {
          await xDoClearChat("PVP Off");
          await xDelay(300);
          _originalSend({ type: 'chat', data: '/pvp' });
          await xDelay(500);
        }
    await xDelay(500);

    destructPosX = rotationConfig.pos.destru.x;
    destructPosY = rotationConfig.pos.destru.y;

    dsk.rotation.phase = 'bot';
    skillName    = 'destruction';
        currentLevel = rotationConfig.destruLevel;
        skillLevel = 0;
        dsk.destruction.enabled = true;
    dsk.localMsg(`Rotation → Destruction até nível ${currentLevel}`, '#5f5');

    (async () => {
      while (dsk.destruction.enabled && dsk.rotation.enabled) {
        await Destruction();
        await xDelay(200);
      }
    })();

    while (dsk.destruction.enabled && dsk.rotation.enabled) await xDelay(2000);
    if (!dsk.rotation.enabled) return;

    dsk.rotation.phase = 'cleanup';
    dsk.destruction.enabled = false;
    xDoKeyUp(6);
    await xDelay(500);
  }

  if (!dsk.rotation.enabled) return;
  dsk.localMsg('✅ Rotation: ciclo completo!', '#5f5');
  dsk.rotation.step  = '-';
  dsk.rotation.phase = '-';
  await xDelay(3000);
}

(function () {
  let rmPanel = null;

  const rm = {
    get visible() { return !!rmPanel; },
    set visible(v) { if (!v && rmPanel) removePanel(); else if (v && !rmPanel) createPanel(); },
    posLabels: {},
  };
  dsk.rotManager = rm;

  const ROT_STEPS = [
    { key: 'cook',   label: 'Cook',   cfgKey: 'cookLevel',   skipKey: 'skipCook'   },
    { key: 'smelt',  label: 'Smelt',  cfgKey: 'smeltLevel',  skipKey: 'skipSmelt'  },
    { key: 'sword',  label: 'Sword',  cfgKey: 'swordLevel',  skipKey: 'skipSword'  },
    { key: 'hammer', label: 'Hammer', cfgKey: 'hammerLevel', skipKey: 'skipHammer' },
    { key: 'armas',  label: 'Armas',  cfgKey: 'armasLevel',  skipKey: 'skipArmas'  },
    { key: 'destru', label: 'Destru', cfgKey: 'destruLevel', skipKey: 'skipDestru' },
  ];

  const POS_STEPS = [
    { key: 'cook',      label: 'Cook'       },
    { key: 'smelt',     label: 'Smelt'      },
    { key: 'sword',     label: 'Sword'      },
    { key: 'hammer',    label: 'Hammer'     },
    { key: 'armasPick', label: 'Armas Pick' },
    { key: 'armas',     label: 'Armas Luta' },
    { key: 'destru',    label: 'Destru'     },
  ];

  let rmJ = null;
  const ROT_VISUAL = {
    cook: ['Cooking', 'panela'], smelt: ['Smelting', 'chama'], sword: ['Sword', 'espada'],
    hammer: ['Hammer', 'martelo'], armas: ['Armas', 'espadas'], destru: ['Destruction', 'raio'],
  };
  const CSS_ROT = `
#skymer-rot .rt-row{display:grid;grid-template-columns:24px 28px 1fr auto auto;align-items:center;gap:8px;padding:6px 8px;border-radius:var(--sk-r2);background:var(--sk-elev);border:1px solid var(--sk-borda2);transition:opacity var(--sk-t),border-color var(--sk-t),background var(--sk-t)}
#skymer-rot .rt-row.pula{opacity:.48}
#skymer-rot .rt-row.atual{border-color:rgba(50,230,196,.45);background:linear-gradient(90deg,rgba(50,230,196,.1),var(--sk-elev) 70%)}
#skymer-rot .rt-n{font-size:11px;font-weight:700;color:var(--sk-t3);font-variant-numeric:tabular-nums;text-align:center}
#skymer-rot .rt-row.atual .rt-n{color:var(--sk-ac)}
#skymer-rot .rt-ic{width:28px;height:28px;border-radius:var(--sk-r2);display:grid;place-items:center;color:var(--sk-t2);background:var(--sk-surf)}
#skymer-rot .rt-row.atual .rt-ic{color:var(--sk-ac);background:rgba(50,230,196,.12)}
#skymer-rot .rt-nome{font-size:13px;font-weight:600;color:var(--sk-t1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#skymer-rot .rt-nome small{display:block;font-size:10.5px;font-weight:500;color:var(--sk-t3)}
#skymer-rot .rt-cab{display:grid;grid-template-columns:24px 28px 1fr 88px 34px;gap:8px;padding:0 8px;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--sk-t3)}
#skymer-rot .rt-cab span:nth-child(4),#skymer-rot .rt-cab span:nth-child(5){text-align:center}
#skymer-rot .rt-st-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
#skymer-rot .rt-st-top b{font-size:12.5px;color:var(--sk-t1)}
#skymer-rot .rt-barra{height:6px;border-radius:6px;background:var(--sk-bg);overflow:hidden;margin-top:10px}
#skymer-rot .rt-barra i{display:block;height:100%;width:0;border-radius:6px;background:linear-gradient(90deg,var(--sk-ac2),var(--sk-ac));transition:width 300ms}
#skymer-rot .rt-pos{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#skymer-rot .rt-pb{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:var(--sk-r2);border:1px solid var(--sk-borda2);background:var(--sk-elev);color:var(--sk-t1);cursor:pointer;text-align:left;font:12px var(--sk-fonte);transition:background var(--sk-t),border-color var(--sk-t)}
#skymer-rot .rt-pb:hover{background:var(--sk-surf);border-color:var(--sk-borda)}
#skymer-rot .rt-pb .sk-ico{color:var(--sk-ac2)}
#skymer-rot .rt-pb .t{display:flex;flex-direction:column;min-width:0;line-height:1.25}
#skymer-rot .rt-pb .t b{font-weight:600;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#skymer-rot .rt-pb .t span{font-size:11px;color:var(--sk-t3);font-variant-numeric:tabular-nums}
#skymer-rot .rt-pb.salvo{border-color:rgba(67,217,139,.55)}
#skymer-rot .rt-dica{font-size:11px;color:var(--sk-t3);padding:0 2px}`;

  const ultimoTxt = {};
  dsk.on('postLoop', () => {
    if (!rmPanel) return;
    const set = (k, v) => {
      if (ultimoTxt[k] === v) return;
      const el = rmPanel.querySelector(`[data-rm="${k}"]`);
      if (el) { el.textContent = v; ultimoTxt[k] = v; }
    };
    const r = dsk.rotation;
    const alvoMap = {
      cook:'cookLevel', smelt:'smeltLevel', sword:'swordLevel',
      hammer:'hammerLevel', armas:'armasLevel', destru:'destruLevel',
    };
    const alvo = rotationConfig[alvoMap[r.step]];
    set('step',  ROT_VISUAL[r.step]?.[0] ?? String(r.step ?? '-'));
    set('phase', String(r.phase ?? '-'));
    set('skill', String(window.skillName ?? '-'));
    set('nivel', String(window.skillLevel ?? '-'));
    set('alvo',  String(alvo ?? '-'));
    const on = !!r.enabled;
    if (ultimoTxt.on !== on) {
      ultimoTxt.on = on;
      const onEl = rmPanel.querySelector('[data-rm="on"]');
      if (onEl) { onEl.textContent = on ? 'Rodando' : 'Parada'; onEl.classList.toggle('on', on); }
      rm.atualizarPlay?.();
    }
    const barra = rmPanel.querySelector('[data-rm="barra"]');
    if (barra) {
      const nv = parseFloat(window.skillLevel), al = parseFloat(alvo);
      const w = on && nv > 0 && al > 0 ? Math.min(100, Math.round(nv / al * 100)) + '%' : '0%';
      if (barra.style.width !== w) barra.style.width = w;
    }
    if (ultimoTxt.atual !== (on ? r.step : '')) {
      ultimoTxt.atual = on ? r.step : '';
      rmPanel.querySelectorAll('.rt-row').forEach(row => row.classList.toggle('atual', on && row.dataset.passo === r.step));
    }
    POS_STEPS.forEach(({ key }) => {
      const el = rmPanel.querySelector(`[data-rmpos="${key}"] .t span`);
      const v = `${rotationConfig.pos[key]?.x ?? '-'}, ${rotationConfig.pos[key]?.y ?? '-'}`;
      if (el && el.textContent !== v) el.textContent = v;
    });
  });

  function createPanel() {
    if (rmPanel) { removePanel(); return; }
    if (!document.getElementById('skymer-rot-css')) {
      const st = document.createElement('style'); st.id = 'skymer-rot-css'; st.textContent = CSS_ROT; document.head.appendChild(st);
    }
    try {
      const saved = JSON.parse(localStorage.getItem('dsk_rotation_pos') || '{}');
      Object.keys(saved).forEach(k => {
        if (rotationConfig.pos[k]) rotationConfig.pos[k] = saved[k];
      });
    } catch(e) {}
    Object.keys(ultimoTxt).forEach(k => delete ultimoTxt[k]);

    const j = SK.janela({ titulo: 'Skill Rotation', sub: 'Sobe as skills uma depois da outra', icone: 'girar', largura: 'min(350px, calc(100vw - 16px))', aoFechar: () => { rmPanel = null; rmJ = null; rm.atualizarPlay = null; } });
    rmJ = j;
    rmPanel = j.root;
    rmPanel.id = 'skymer-rot';
    rmPanel.style.top = '60px';

    const cab = SK.el('div', 'rt-cab');
    ['#', '', 'Etapa', 'Nível alvo', 'Usar'].forEach(t => cab.append(SK.el('span', null, t)));
    const etapas = SK.el('div'); etapas.style.cssText = 'display:flex;flex-direction:column;gap:6px';
    etapas.append(cab);
    ROT_STEPS.forEach(({ key, cfgKey, skipKey }, i) => {
      const [nome, icone] = ROT_VISUAL[key] || [key, 'dot'];
      const row = SK.el('div', 'rt-row');
      row.dataset.passo = key;
      const ic = SK.el('span', 'rt-ic'); ic.innerHTML = SK.icone(icone, 16);
      const nm = SK.el('div', 'rt-nome', nome);
      const st = SK.stepper(rotationConfig[cfgKey], { min: 1, max: 200 }, v => { rotationConfig[cfgKey] = v; });
      const tg = SK.toggle(!rotationConfig[skipKey], v => { rotationConfig[skipKey] = !v; row.classList.toggle('pula', !v); });
      tg.title = 'Ligado = faz esta etapa. Desligado = pula.';
      row.classList.toggle('pula', !!rotationConfig[skipKey]);
      row.append(SK.el('span', 'rt-n', String(i + 1).padStart(2, '0')), ic, nm, st, tg);
      etapas.append(row);
    });
    j.corpo.append(SK.secao('Etapas', etapas));

    const card = SK.el('div', 'sk-card');
    const topo = SK.el('div', 'rt-st-top');
    const chip = SK.el('span', 'sk-chip', 'Parada');
    chip.dataset.rm = 'on';
    topo.append(SK.el('b', null, 'Status da rotação'), chip);
    const grade = SK.el('div', 'sk-status');
    [['step', 'Etapa'], ['phase', 'Fase'], ['skill', 'Skill'], ['nivel', 'Nível atual'], ['alvo', 'Alvo']].forEach(([key, rot]) => {
      const c = SK.el('div');
      const v = SK.el('div', 'v', '-'); v.dataset.rm = key;
      c.append(SK.el('div', 'k', rot), v);
      grade.append(c);
    });
    const barra = SK.el('div', 'rt-barra');
    const barraI = SK.el('i'); barraI.dataset.rm = 'barra';
    barra.append(barraI);
    card.append(topo, grade, barra);
    j.corpo.append(SK.secao('Status', card));

    const playBtn = SK.botao('Iniciar rotação', { tipo: 'pri grande', icone: 'play' });
    playBtn.style.width = '100%';
    function updatePlayBtn() {
      const on = !!dsk.rotation?.enabled;
      playBtn.className = 'sk-btn grande ' + (on ? 'perigo' : 'pri');
      playBtn.setTexto(on ? 'Parar rotação' : 'Iniciar rotação', on ? 'stop' : 'play');
    }
    rm.atualizarPlay = updatePlayBtn;
    playBtn.onclick = () => {
      dsk.commands['/rotation']();
      setTimeout(updatePlayBtn, 150);
    };
    updatePlayBtn();
    j.corpo.append(playBtn);

    const posGrid = SK.el('div', 'rt-pos');
    POS_STEPS.forEach(({ key, label }) => {
      const btn = SK.el('button', 'rt-pb');
      btn.dataset.rmpos = key;
      btn.title = `Fique no lugar de ${label} e clique para salvar`;
      const t = SK.el('span', 't');
      t.append(SK.el('b', null, label), SK.el('span', null, `${rotationConfig.pos[key]?.x ?? '-'}, ${rotationConfig.pos[key]?.y ?? '-'}`));
      btn.append(SK.ic('pino', 15), t);
      btn.onclick = () => {
        if (!myself) return;
        rotationConfig.pos[key] = { x: myself.x, y: myself.y };
        t.lastChild.textContent = `${myself.x}, ${myself.y}`;
        btn.classList.add('salvo'); setTimeout(() => btn.classList.remove('salvo'), 900);
        try { localStorage.setItem('dsk_rotation_pos', JSON.stringify(rotationConfig.pos)); } catch(e) {}
        dsk.localMsg(`Rotation: ${label} → (${myself.x},${myself.y})`, '#0ff');
      };
      posGrid.append(btn);
    });
    j.corpo.append(SK.secao('Posições', SK.el('div', 'rt-dica', 'Fique em cima do lugar e clique para salvar a posição.'), posGrid));

    const btnResetPos = SK.botao('Resetar posições', { tipo: 'warn cheio', icone: 'voltar' });
    btnResetPos.onclick = () => {
      rotationConfig.pos = {
        cook:     { x: 112, y: 278 }, smelt:    { x: 112, y: 275 },
        sword:    { x: 115, y: 279 }, hammer:   { x: 119, y: 280 },
        armas:    { x: 114, y: 280 }, armasPick:{ x: 117, y: 280 },
        destru:   { x: 124, y: 281 },
      };
      try { localStorage.removeItem('dsk_rotation_pos'); } catch(e) {}
      POS_STEPS.forEach(({ key }) => {
        const el = rmPanel.querySelector(`[data-rmpos="${key}"] .t span`);
        if (el) el.textContent = `${rotationConfig.pos[key].x}, ${rotationConfig.pos[key].y}`;
      });
      dsk.localMsg('Rotation: posições resetadas', '#ff0');
    };
    j.pe.append(btnResetPos);
    j.mostrar();
  }

  function removePanel() {
    if (rmJ) rmJ.fechar();
    else if (rmPanel) { rmPanel.remove(); rmPanel = null; }
  }

  dsk.setCmd('/rotationconfig', () => {
    if (rmPanel) {
      removePanel();
      dsk.localMsg('Rotation Config: Fechado', '#f55');
    } else {
      createPanel();
      dsk.localMsg('Rotation Config: Aberto', '#5f5');
    }
  });
})();

dsk.setCmd('/reset', () => {
  jv.key_array[6].isDown = false;
  jv.key_array[6].isUP = true;
  xMovingNow = false;
  Object.keys(xGoing).forEach(k => xGoing[k] = false);
  dsk.localMsg('Reset completo', '#ff0');
});

dsk.hammer = { enabled: false, repairing: false };

async function Hammer() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;

  if (currentLevel > 0 && skillLevel >= currentLevel && skillName == 'hammer') {
    await xDoKeyUp(6);
    dsk.hammer.enabled = false;
    dsk.localMsg('Hammer Bot: Desativado', '#f55');
    return;
  }

  if (xGoing[113] === true) return;
  xGoing[113] = true;

  if (inv[0].sprite === 719) {

    if (inv[0].equip === 2) {

      if (dsk.hammer.repairingTarget === 'dummy') {
                await xDoKeyUp(6);
                await xDelay(520);
        await xDoMove(myself.x, myself.y + 3);
        await xDelay(700);
        await xDoDropSlot(1, 1);
        await xDelay(500);
        await xDoMove(myself.x, myself.y - 1);
        await xDelay(700);
        await xDoPickUp();
        await xDelay(300);
        await xDoUseSlot(0);
        await xDelay(500);
        await xDoMove(myself.x, myself.y - 2);
        await xDelay(500);

      } else {
                await xDoKeyUp(6);
                await xDelay(520);
        await xDoMove(myself.x, myself.y + 2);
        await xDelay(800);
        await xDoDropSlot(1, 1);
        await xDelay(500);
        await xDoMove(myself.x, myself.y - 1);
        await xDelay(800);
        await xDoPickUp();
        await xDelay(300);
        await xDoUseSlot(0);
        await xDelay(500);
        await xDoChangeDir(0);
        await xDelay(300);
      }

      dsk.hammer.repairingTarget = null;
      xGoing[113] = false;
      return;
    }
        await xDoKeyPress(6, 214);
        await xDelay(523);

    if (xIfChatHas("is in perfect condition")) {
      xDoClearChat("is in perfect condition");
      dsk.hammer.repairing = false;
          await xDoKeyUp(6);
          await xDelay(512);
      await xDoMove(myself.x, myself.y - 2);
      await xDelay(620);

      await xDoChangeDir(0);
          await xDelay(418);
      await xDoKeyPress(6, 181); await xDelay(510);
      while (xGetWallHp(myself.x, myself.y - 1) < 90 && xGetWallHp(myself.x, myself.y - 1) !== -1) {
        await xDoKeyPress(6, 180);
        await xDelay(530);
      }

      await xDoChangeDir(1);
          await xDelay(422);
      await xDoKeyPress(6, 182); await xDelay(510);
      while (xGetWallHp(myself.x + 1, myself.y) < 90 && xGetWallHp(myself.x + 1, myself.y) !== -1) {
        await xDoKeyPress(6, 183);
        await xDelay(531);
      }

      await xDoChangeDir(3);
          await xDelay(412);
      await xDoKeyPress(6, 181); await xDelay(523);
      while (xGetWallHp(myself.x - 1, myself.y) < 90 && xGetWallHp(myself.x - 1, myself.y) !== -1) {
        await xDoKeyPress(6, 182);
        await xDelay(521);
      }
          await xDelay(614);
      await xDoMove(myself.x, myself.y + 2);
      await xDelay(610);
      await xDoDropSlot(1, 1);
      await xDelay(634);

      await xDoMove(myself.x, myself.y - 1);
      await xDelay(614);
      await xDoPickUp();
      await xDelay(511);
      await xDoUseSlot(0);
      await xDelay(512);
      await xDoChangeDir(0);
          await xDelay(520);

    } else if (dsk.hammer.repairing) {
      xGoing[113] = false;
      return;
    }

  } else {

    if (inv[0].equip === 0) {
      await xDoUseSlot(0);
      await xDelay(500);
    }

    const wN = xGetWallByPos(myself.x,     myself.y - 2);
    const wW = xGetWallByPos(myself.x - 1, myself.y - 1);
    const wE = xGetWallByPos(myself.x + 1, myself.y - 1);

    if (wN?.hpbar?.val <= 250 || wW?.hpbar?.val <= 250 || wE?.hpbar?.val <= 250) {
      dsk.hammer.repairing = true;
      dsk.hammer.repairingTarget = 'dummy';

      await xDoDropSlot(1, 1);
      await xDelay(645);

      await xDoMove(myself.x, myself.y + 1);
      await xDelay(515);
      await xDoPickUp();
      await xDelay(545);

      await xDoChangeDir(0);
          await xDelay(519);
      await xDoUseSlot(0);
      await xDelay(531);

      xGoing[113] = false;
      return;
    }

    if (inv[0].equip === 2) {
      dsk.hammer.repairing = true;
      dsk.hammer.repairingTarget = 'arma';

          await xDelay(456);
          await xDoKeyUp(6);
          await xDelay(325);
      await xDoDropSlot(1, 1);
      await xDelay(624);

      await xDoMove(myself.x, myself.y + 1);
      await xDelay(510);
      await xDoPickUp();
      await xDelay(515);

      await xDoChangeDir(0);
          await xDelay(515);
      await xDoUseSlot(0);
      await xDelay(516);

      xGoing[113] = false;
      return;
    }

    if (!keySpace.isDown && inv[0].sprite !== undefined && inv[0].equip === 1) {
      await xDoKeyDown(6);
      await xDelay(800);
    }
  }

  xGoing[113] = false;
}

criarBot({ chave: 'hammer', nome: 'Hammer Bot', cmd: '/hammer', skills: ['hammer'], reparo: false, intervalo: 500,
  aoLigar: (bot) => { bot.repairing = false; },
  aoDesligar: (bot) => { xGoing[113] = false; xDoKeyUp(6); bot.repairing = false; },
  passo: () => Hammer() });

dsk.sword = {
  enabled: false,
  repairing: false,
  repairingTarget: null,
};

async function Sword() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[112] !== true && xTravaAtaque('Sword Bot')) return;

  if (currentLevel > 0 && skillLevel >= currentLevel && skillName == 'sword') {
    await xDoKeyUp(6);
    dsk.sword.enabled = false;
    dsk.localMsg('Sword Bot: Desativado', '#f55');
    return;
  }

  if (xGoing[112] === true) return;
  xGoing[112] = true;

  if (inv[0].sprite === 719) {

    if (inv[0].equip === 2) {

      if (dsk.sword.repairingTarget === 'dummy') {
                await xDoKeyUp(6);
                await xDelay(510);
        await xDoMove(myself.x, myself.y + 2);
        await xDelay(520);
        await xDoDropSlot(1, 1);
        await xDelay(612);
        await xDoMove(myself.x, myself.y - 1);
        await xDelay(523);
        await xDoPickUp();
        await xDelay(420);
        await xDoUseSlot(0);
        await xDelay(610);
        await xDoMove(myself.x, myself.y - 1);
        await xDelay(550);

      } else {
                await xDoKeyUp(6);
                await xDelay(632);
        await xDoMove(myself.x, myself.y + 2);
        await xDelay(530);
        await xDoDropSlot(1, 1);
        await xDelay(612);
        await xDoMove(myself.x, myself.y - 1);
        await xDelay(530);
        await xDoPickUp();
        await xDelay(410);
        await xDoUseSlot(0);
        await xDelay(513);
        await xDoChangeDir(0);
        await xDelay(410);
      }

      dsk.sword.repairingTarget = null;
      xGoing[112] = false;
      return;
    }
        await xDelay(532);
        await xDoKeyPress(6, 231);

    if (xIfChatHas("is in perfect condition")) {
      xDoClearChat("is in perfect condition");
      dsk.sword.repairing = false;

          await xDelay(425);
      await xDoMove(myself.x, myself.y - 1);
      await xDelay(600);

      await xDoChangeDir(0);
          await xDelay(550);
      await xDoKeyPress(6, 184); await xDelay(550);
      while (xGetWallHp(myself.x, myself.y - 1) < 90 && xGetWallHp(myself.x, myself.y - 1) !== -1) {
        await xDoKeyPress(6, 185);
        await xDelay(515);
      }

      await xDoChangeDir(1);
          await xDelay(560);
      await xDoKeyPress(6, 180); await xDelay(550);
      while (xGetWallHp(myself.x + 1, myself.y) < 90 && xGetWallHp(myself.x + 1, myself.y) !== -1) {
        await xDoKeyPress(6, 186);
        await xDelay(518);
      }

      await xDoChangeDir(3);
          await xDelay(555);
      await xDoKeyPress(6, 183); await xDelay(550);
      while (xGetWallHp(myself.x - 1, myself.y) < 90 && xGetWallHp(myself.x - 1, myself.y) !== -1) {
        await xDoKeyPress(6, 187);
        await xDelay(514);
      }
          await xDelay(623);
      await xDoMove(myself.x, myself.y + 1);
      await xDelay(610);
      await xDoDropSlot(1, 1);
      await xDelay(420);

      await xDoMove(myself.x, myself.y - 1);
      await xDelay(530);
      await xDoPickUp();
      await xDelay(431);
      await xDoUseSlot(0);
      await xDelay(540);
      await xDoChangeDir(0);
          await xDelay(520);

    } else if (dsk.sword.repairing) {
      xGoing[112] = false;
      return;
    }

  } else {

    if (inv[0].equip === 0) {
      await xDoUseSlot(0);
      await xDelay(520);
    }

    if (xGetWallHp(myself.x, myself.y - 1) <= 25 && xGetWallHp(myself.x, myself.y - 1) !== -1) {
      dsk.sword.repairing = true;
      dsk.sword.repairingTarget = 'dummy';
          await xDoKeyUp(6);
          await xDelay(429);
      await xDoDropSlot(1, 1);
      await xDelay(535);

      await xDoMove(myself.x, myself.y + 1);
      await xDelay(510);
      await xDoPickUp();
      await xDelay(420);

      await xDoChangeDir(0);
          await xDelay(310);
      await xDoUseSlot(0);
      await xDelay(530);

      xGoing[112] = false;
      return;
    }

    if (inv[0].equip === 2) {
      dsk.sword.repairing = true;
      dsk.sword.repairingTarget = 'arma';
          await xDoKeyUp(6);
          await xDelay(425);

      await xDoDropSlot(1, 1);
      await xDelay(530);

      await xDoMove(myself.x, myself.y + 1);
      await xDelay(530);
      await xDoPickUp();
      await xDelay(440);

      await xDoChangeDir(0);
          await xDelay(315);
      await xDoUseSlot(0);
      await xDelay(520);

      xGoing[112] = false;
      return;
    }

    if (!keySpace.isDown && xSlot1Pronto()) {
      await xDoKeyDown(6);
      await xDelay(800);
    }
  }

  xGoing[112] = false;
}

criarBot({ chave: 'sword', nome: 'Sword Bot', cmd: '/sword', skills: ['sword'], reparo: false, intervalo: 500,
  aoLigar: (bot) => { bot.repairing = false; },
  aoDesligar: (bot) => { xGoing[112] = false; xDoKeyUp(6); bot.repairing = false; },
  passo: () => Sword() });

dsk.setCmd('/buy', async (context) => {
    const amount = parseInt(context);

    if (isNaN(amount) || amount <= 0) {
        dsk.localMsg('Uso: /buy <quantidade> (ex: /buy 20)', '#ff0');
        return;
    }

    if (jv.dialog_counter == undefined) {
        dsk.localMsg('Buy: nenhum dialogo aberto!', '#f55');
        return;
    }

    dsk.localMsg(`Buy: comprando ${amount}x...`, '#0ff');

    for (let i = 0; i < amount; i++) {
        send({ type: 'c', r: 'bc', t: jv.dialog_counter.txid });
        await xDelay(210);
    }

    dsk.localMsg(`Buy: ${amount}x concluido!`, '#5f5');
});

dsk.setCmd('/dropar', async (context) => {
    const amount = parseInt(context);

    if (isNaN(amount) || amount <= 0) {
        dsk.localMsg('Uso: /dropar <quantidade> (ex: /dropar 40)', '#ff0');
        return;
    }

    dsk.localMsg(`Dropar: dropando ${amount} item(s)...`, '#0ff');

    for (let i = 0; i < amount; i++) {
        await xDelay(150);
        send({
            type: "d",
            slot: i + item_page * item_length,
            amt: 1000000
        });
    }

    dsk.localMsg(`Dropar: ${amount} item(s) concluido!`, '#5f5');
});

dsk.zoom = { enabled: false };

dsk.setCmd('/zoom', () => {
    dsk.zoom.enabled = !dsk.zoom.enabled;

    const xZoom = dsk.zoom.enabled ? 1.5 : 1.0;

    const rootSprite = myself.body_sprite ?? myself.spr;
    const world = rootSprite.parent.parent.parent;

    world.scale.x = (1 / xZoom);
    world.scale.y = (1 / xZoom);
    world.position.x = 380 * (1 - (1 / xZoom));
    world.position.y = 230 * (1 - (1 / xZoom));

    ui_container.scale.x = 1 / (1 / xZoom);
    ui_container.scale.y = 1 / (1 / xZoom);
    ui_container.position.x = (xZoom - 1) * -380;
    ui_container.position.y = (xZoom - 1) * -230;

    const skillBar = jv.stage.children.find(c =>
        c !== ui_container &&
        c.children?.length >= 5 &&
        c.children?.some(child => child.y >= 350 && child.y <= 400)
    );
    if (skillBar) {
        skillBar.scale.x = xZoom;
        skillBar.scale.y = xZoom;
        skillBar.x = -380 * (xZoom - 1);
        skillBar.y = -230 * (xZoom - 1);
    }

    dsk.localMsg(`Zoom: ${dsk.zoom.enabled ? '1.5x (ativado)' : '1.0x (desativado)'}`, dsk.zoom.enabled ? '#5f5' : '#f55');
});

dsk.healbot = { enabled: false };

criarBot({ chave: 'healbot', nome: 'HealBot', cmd: '/healbot', reparo: false, intervalo: 500,
  aoDesligar: (bot) => { xGoing[115] = false; xDoKeyUp(6); },
  passo: () => HealBot() });

async function HealBot() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[115] === true) return;
  xGoing[115] = true;

  if (inv[0].equip === 2) {

    await xDoKeyUp(6);
    await xDelay(400);
    await xDoMove(myself.x, myself.y + 1);
    await xDelay(500);
    await xDoDropSlot(1, 1);
    await xDelay(400);
    await xDoMove(myself.x, myself.y - 1);
    await xDelay(500);
    await xDoPickUp();
    await xDelay(400);
    await xDoUseSlot(0);
    await xDelay(400);
  } else {

    if (!keySpace.isDown && inv[0].sprite !== undefined && inv[0].equip === 1) {
      await xDoKeyDown(6);
      await xDelay(800);
    }
  }

  xGoing[115] = false;
}

dsk.clay = { enabled: false, repairing: false };

async function repairItemClay() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  dsk.clay.repairing = true;
  await xDoKeyUp(6);
  await xDelay(345);
  await xDoDropSlot(1, 1);
  await xDelay(635);
  await xDoMove(myself.x + 1, myself.y);
  await xDelay(635);
  await xDoChangeDir(3);
  await xDelay(459);
  await xDoUseSlot(xGetSlotByID(719));
  await xDelay(369);

  const firstEquippable = item_data.filter(el => el && el.eqp !== 0 && el.spr === 719)[0];
        if (firstEquippable) {

    while (!xIfChatHas("is in perfect condition")) {
        await xDoKeyPress(6, 189);
        await xDelay(400);

        if (!dsk.clay.enabled) {
            dsk.clay.repairing = false;
            return;
        }
    }
        }

  if (xIfChatHas("is in perfect condition")) {
    xDoClearChat("is in perfect condition");
    await xDelay(349);
    await xDoMove(myself.x - 1, myself.y);
    await xDelay(649);
    await xDoPickUp();
    await xDelay(354);
    await xDoUseSlot(0);
    await xDelay(389);
    await xDoChangeDir(0);
    await xDelay(346);
    dsk.clay.repairing = false;
  } else {

    setTimeout(() => { dsk.clay.repairing = false; }, 6000);
  }
}

async function ClayBot() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (dsk.clay.repairing) return;

  if (currentLevel > 0 && skillLevel >= currentLevel && skillName === 'digging') {
    await xDoKeyUp(6);
    xGoing[114] = false;
    dsk.clay.enabled = false;
    dsk.localMsg('Clay Bot: Desativado', '#f55');
    return;
  }

  if (xGoing[114] === true) return;
  xGoing[114] = true;

  if (xIfChatHas("Disconnected (Packet Spamming)")) {
    await xDelay(300);
    await xDoClearChat("Disconnected (Packet Spamming)");
    await xDelay(300);
    await xDoKeyUp(6);
    xGoing[114] = false;
    return;
  }

  if (xIfChatHas("Welcome back ")) {
    await xDelay(1000);
    await xDoClearChat("Welcome back ");
    await xDelay(1000);
    await xDoKeyUp(6);
  }

  if (inv[0].equip === 2) {
    await repairItemClay();
    xGoing[114] = false;
    return;
  }

  const allowedNames = ['Animal Gate', 'Stone Wall', 'Tribe Gate', 'Signpost', 'Wood Wall', 'Personal Gate'];

  if (occupied(myself.x, myself.y - 2) === 0) {
    await xDoMove(myself.x, myself.y - 1);
  } else if (occupied(myself.x, myself.y - 1) === 0 && occupied(myself.x, myself.y + 1) === 0) {
    if (myself.dir !== 0) {
      await xDelay(356);
      await xDoChangeDir(0);
    }
    await xDelay(345);
    await xDoKeyDown(6);
  } else if (occupied(myself.x, myself.y - 1) === 1 && occupied(myself.x, myself.y + 1) === 0) {
    await xDoMove(myself.x, myself.y + 1);
    if (myself.dir !== 0) {
      await xDelay(357);
      await xDoChangeDir(0);
    }
    xGoing[114] = false;
    return;
  }

        const wallBelow = objects.items.find(el =>
                el && allowedNames.includes(el.name) &&
                el.x === myself.x && el.y === (myself.y + 1)

        );

        if (wallBelow) {
                if (myself.dir !== 0) {
                  await xDelay(357);
                  await xDoChangeDir(0);
                  await xDelay(546);
                }
                await xDoKeyDown(6);
                xGoing[114] = false;
                return;
        }

  xGoing[114] = false;
}

criarBot({ chave: 'clay', nome: 'Clay Bot', cmd: '/clay', skills: ['digging'], reparo: false, intervalo: 300,
  aoLigar: (bot) => { bot.repairing = false; },
  aoDesligar: (bot) => { xGoing[114] = false; xDoKeyUp(6); bot.repairing = false; },
  passo: () => ClayBot() });

dsk.baseRepair = {
  enabled: false,
  kitSlot: 2,
  wpIndex: 0,
  waypointsGalebrook: [

    { x: 102, y: 254, dirs: [0, 3] },
    { x: 104, y: 254, dirs: [0, 2] },
        { x: 107, y: 254, dirs: [0, 2] },
        { x: 110, y: 254, dirs: [0, 2] },
        { x: 113, y: 254, dirs: [0, 2] },
        { x: 116, y: 254, dirs: [0, 2] },
        { x: 119, y: 254, dirs: [0, 2] },
        { x: 122, y: 254, dirs: [0, 2] },
        { x: 125, y: 254, dirs: [0, 2] },
        { x: 128, y: 254, dirs: [0, 2] },
        { x: 131, y: 254, dirs: [0, 2] },
        { x: 134, y: 254, dirs: [0, 2] },
        { x: 137, y: 254, dirs: [0, 2] },
        { x: 140, y: 254, dirs: [0, 2] },
        { x: 143, y: 254, dirs: [0, 2] },
        { x: 146, y: 254, dirs: [0, 2] },
        { x: 149, y: 254, dirs: [0, 2] },
        { x: 152, y: 254, dirs: [0, 2] },
        { x: 155, y: 254, dirs: [0, 2] },
        { x: 157, y: 254, dirs: [0, 1] },

    { x: 157, y: 257, dirs: [1, 3] },
        { x: 157, y: 260, dirs: [1, 3] },
        { x: 157, y: 263, dirs: [1, 3] },
        { x: 157, y: 266, dirs: [1, 3] },
        { x: 157, y: 269, dirs: [1, 3] },
        { x: 157, y: 272, dirs: [1, 3] },
        { x: 157, y: 275, dirs: [1, 3] },
        { x: 157, y: 278, dirs: [1, 3] },
        { x: 157, y: 281, dirs: [1, 3] },
        { x: 157, y: 284, dirs: [1, 3] },
        { x: 157, y: 287, dirs: [1, 3] },
        { x: 157, y: 290, dirs: [1, 3] },
        { x: 157, y: 292, dirs: [1, 2] },

    { x: 154, y: 292, dirs: [0, 2] },
    { x: 151, y: 292, dirs: [0, 2] },
        { x: 148, y: 292, dirs: [0, 2] },
        { x: 145, y: 292, dirs: [0, 2] },
        { x: 142, y: 292, dirs: [0, 2] },
        { x: 139, y: 292, dirs: [0, 2] },
        { x: 136, y: 292, dirs: [0, 2] },
        { x: 133, y: 292, dirs: [0, 2] },
        { x: 130, y: 292, dirs: [0, 2] },
        { x: 127, y: 292, dirs: [0, 2] },
        { x: 124, y: 292, dirs: [0, 2] },
        { x: 121, y: 292, dirs: [0, 2] },
        { x: 118, y: 292, dirs: [0, 2] },
        { x: 115, y: 292, dirs: [0, 2] },
        { x: 112, y: 292, dirs: [0, 2] },
        { x: 109, y: 292, dirs: [0, 2] },
        { x: 106, y: 292, dirs: [0, 2] },
        { x: 103, y: 292, dirs: [0, 2] },
        { x: 102, y: 292, dirs: [2, 3] },

    { x: 102,  y: 290, dirs: [1, 3] },
        { x: 102,  y: 287, dirs: [1, 3] },
        { x: 102,  y: 284, dirs: [1, 3] },
        { x: 102,  y: 281, dirs: [1, 3] },
    { x: 102,  y: 279, dirs: [1, 3] },
        { x: 102,  y: 276, dirs: [1, 3] },
        { x: 102,  y: 273, dirs: [1, 3] },
        { x: 102,  y: 270, dirs: [1, 3] },
        { x: 102,  y: 267, dirs: [1, 3] },
        { x: 102,  y: 264, dirs: [1, 3] },
        { x: 102,  y: 261, dirs: [1, 3] },
        { x: 102,  y: 258, dirs: [1, 3] },
        { x: 102,  y: 255, dirs: [1, 3] },
  ],

    waypointsUnderground: [

    { x: 129, y: 252, dirs: [0, 2] },
    { x: 126, y: 252, dirs: [0, 2] },
        { x: 123, y: 252, dirs: [0, 2] },
        { x: 120, y: 252, dirs: [0, 2] },
        { x: 117, y: 252, dirs: [0, 2] },
        { x: 114, y: 252, dirs: [0, 2] },
        { x: 111, y: 252, dirs: [0, 2] },
        { x: 108, y: 252, dirs: [0, 2] },
        { x: 105, y: 252, dirs: [0, 2] },
        { x: 102, y: 252, dirs: [0, 3] },

    { x: 102, y: 254, dirs: [1, 3] },
    { x: 102, y: 257, dirs: [1, 3] },
        { x: 102, y: 260, dirs: [1, 3] },
        { x: 102, y: 263, dirs: [1, 3] },
        { x: 102, y: 266, dirs: [1, 3] },
        { x: 102, y: 269, dirs: [1, 3] },
        { x: 102, y: 272, dirs: [1, 3] },
        { x: 102, y: 275, dirs: [1, 3] },
        { x: 102, y: 278, dirs: [1, 3] },
        { x: 102, y: 281, dirs: [1, 3] },
        { x: 102, y: 284, dirs: [1, 3] },
        { x: 102, y: 285, dirs: [2, 3] },

    { x: 105, y: 285, dirs: [0, 2] },
    { x: 108, y: 285, dirs: [0, 2] },
        { x: 111, y: 285, dirs: [0, 2] },
        { x: 114, y: 285, dirs: [0, 2] },
        { x: 117, y: 285, dirs: [0, 2] },
        { x: 120, y: 285, dirs: [0, 2] },
        { x: 123, y: 285, dirs: [0, 2] },
        { x: 126, y: 285, dirs: [0, 2] },
        { x: 129, y: 285, dirs: [0, 2] },
        { x: 132, y: 285, dirs: [0, 2] },
        { x: 135, y: 285, dirs: [0, 2] },
        { x: 138, y: 285, dirs: [0, 2] },
        { x: 141, y: 285, dirs: [0, 2] },
        { x: 144, y: 285, dirs: [0, 2] },
        { x: 147, y: 285, dirs: [0, 2] },
        { x: 150, y: 285, dirs: [0, 2] },
        { x: 153, y: 285, dirs: [0, 2] },
        { x: 156, y: 285, dirs: [0, 2] },
        { x: 158, y: 285, dirs: [1, 2] },

    { x: 158,  y: 282, dirs: [1, 3] },
    { x: 158,  y: 279, dirs: [1, 3] },
        { x: 158,  y: 276, dirs: [1, 3] },
        { x: 158,  y: 273, dirs: [1, 3] },
        { x: 158,  y: 270, dirs: [1, 3] },
        { x: 158,  y: 267, dirs: [1, 3] },
        { x: 158,  y: 264, dirs: [1, 3] },
        { x: 158,  y: 261, dirs: [1, 3] },
        { x: 158,  y: 258, dirs: [1, 3] },
        { x: 158,  y: 255, dirs: [1, 3] },
        { x: 158,  y: 252, dirs: [0, 1] },

        { x: 156, y: 252, dirs: [0, 2] },
        { x: 153, y: 252, dirs: [0, 2] },
        { x: 150, y: 252, dirs: [0, 2] },
        { x: 147, y: 252, dirs: [0, 2] },
        { x: 144, y: 252, dirs: [0, 2] },
        { x: 141, y: 252, dirs: [0, 2] },
        { x: 138, y: 252, dirs: [0, 2] },
        { x: 135, y: 252, dirs: [0, 2] },
        { x: 132, y: 252, dirs: [0, 2] },
  ],

  get waypoints() {
    const map = jv.map_title?.text ?? '';
    if (map.includes('Underground')) return this.waypointsUnderground;
    if (map.includes('Galebrook'))   return this.waypointsGalebrook;
    return this.waypointsGalebrook;
  },
};

function xGetWallHpByDir(dir) {
  if (dir === 0) return xGetWallHp(myself.x,     myself.y - 1);
  if (dir === 1) return xGetWallHp(myself.x + 1, myself.y    );
  if (dir === 2) return xGetWallHp(myself.x,     myself.y + 1);
  if (dir === 3) return xGetWallHp(myself.x - 1, myself.y    );
  return -1;
}

async function BaseRepairBot() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[117] === true) return;
  xGoing[117] = true;

  if (inv[0]?.equip === 2) {
  await xDoKeyUp(6);
  await xDelay(400);

  if (inv[dsk.baseRepair.kitSlot - 1]?.sprite === 719) {
    await xDoSwapSlot(1, dsk.baseRepair.kitSlot);
    await xDelay(400);
    await xDoUseSlot(0);
    await xDelay(600);
    dsk.baseRepair.kitSlot++;
  } else {
    dsk.localMsg('Base Repair: sem kits restantes!', '#f55');
    dsk.baseRepair.enabled = false;
    xGoing[117] = false;
    return;
  }
}

  const wp = dsk.baseRepair.waypoints[dsk.baseRepair.wpIndex];
  if (!wp) {
    dsk.baseRepair.wpIndex = 0;
    xGoing[117] = false;
    return;
  }

  const dist = Math.abs(myself.x - wp.x) + Math.abs(myself.y - wp.y);
  if (dist > 0) {
    await xDoMove(wp.x, wp.y);
    await xDelay(700);
    xGoing[117] = false;
    return;
  }

        for (const dir of wp.dirs) {
          await xDoChangeDir(dir);
          await xDelay(450);

          await xDoKeyPress(6, 200);
          await xDelay(800);
          await xDoKeyPress(6, 200);
          await xDelay(800);

          while (xGetWallHpByDir(dir) < 99 && xGetWallHpByDir(dir) !== -1) {
                if (inv[0]?.equip === 2) {
                  xGoing[117] = false;
                  return;
                }
                await xDoKeyPress(6, 200);
                await xDelay(700);
          }
        }

  dsk.baseRepair.wpIndex++;
  if (dsk.baseRepair.wpIndex >= dsk.baseRepair.waypoints.length) {
    dsk.baseRepair.wpIndex = 0;
    dsk.localMsg('Base Repair: ciclo completo, reiniciando...', '#0ff');
  }

  xGoing[117] = false;
}

const brLer = (k, pad) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? pad : v; } catch (_) { return pad; } };
const brCfg = {
  modo: ['area', 'gravada', 'rota'].includes(localStorage.getItem('dsk_br_modo')) ? localStorage.getItem('dsk_br_modo') : 'gravada',
  a: brLer('dsk_br_a', null),
  b: brLer('dsk_br_b', null),
  rota: brLer('dsk_br_rota', []),
  limite: Math.min(100, Math.max(10, Number(localStorage.getItem('dsk_br_limite')) || 99)),
  espera: Math.min(600, Math.max(0, Number(localStorage.getItem('dsk_br_espera')) || 60)),
};
dsk.brCfg = brCfg;
const brSalvarRota = () => { try { localStorage.setItem('dsk_br_rota', JSON.stringify(brCfg.rota)); } catch (_) {} };
const BR_LADOS = [{ dx: 0, dy: -1, d: 0 }, { dx: 1, dy: 0, d: 1 }, { dx: 0, dy: 1, d: 2 }, { dx: -1, dy: 0, d: 3 }];

function brEhParede(o) { return !!o && o.can_pickup == 0 && !/tree|rock|bush|plant|crop|flower|grass|ore\b|vein|water/i.test(o.name || ''); }
function brNaArea(o) {
  const a = brCfg.a, b = brCfg.b;
  if (!a || !b) return false;
  return o.x >= Math.min(a.x, b.x) && o.x <= Math.max(a.x, b.x) && o.y >= Math.min(a.y, b.y) && o.y <= Math.max(a.y, b.y);
}
function brParedesArea() { return objects.items.filter(o => brEhParede(o) && brNaArea(o)); }
function brVizinhas(x, y) {
  return BR_LADOS.map(l => ({ x: x + l.dx, y: y + l.dy, d: l.d })).filter(p => brEhParede(xGetWallByPos(p.x, p.y)));
}

async function brEquiparKit(bot) {
  if (inv[0]?.sprite === 719 && inv[0].equip !== 2) {
    if (inv[0].equip !== 1) { await xDoUseSlot(0); await xDelay(400); }
    return true;
  }
  await xDoKeyUp(6);
  const s = cavarKitBom();
  if (s === undefined) { bot.desligar('acabaram os Repair Kits do inventário'); return false; }
  if (s !== 0) { await xDoSwapSlot(s + 1, 1); await xDelay(400); }
  await xDoUseSlot(0);
  await xDelay(500);
  return true;
}

async function brConsertar(bot, p, e) {
  const w = xGetWallByPos(p.x, p.y);
  if (!brEhParede(w)) return;
  if (myself.dir !== p.d) await xDoChangeDir(p.d);
  let semBarra = 0;
  for (let t = 0; t < 80 && bot.enabled; t++) {
    while (dskPaused && bot.enabled) await xDelay(300);
    if (!(await brEquiparKit(bot))) return;
    await xDoKeyPress(6, 200);
    await xDelay(650);
    const hp = xGetWallHp(p.x, p.y);
    if (hp === -1) { if (++semBarra >= 2) return; continue; }
    if (hp >= brCfg.limite) return;
    if (t === 0) e.consertadas = (e.consertadas || 0) + 1;
  }
}

async function brIrAte(bot, x, y) {
  while (dskPaused && bot.enabled) await xDelay(300);
  if (myself.x === x && myself.y === y) return true;
  if (Math.abs(myself.x - x) + Math.abs(myself.y - y) === 1) {
    await xDoMove(x, y);
    for (let i = 0; i < 40 && (myself.x !== x || myself.y !== y); i++) await xDelay(50);
  }
  if (myself.x !== x || myself.y !== y) await xMoveTo(x, y, { timeout: 10000 });
  return myself.x === x && myself.y === y;
}

async function brFimVolta(bot, e) {
  await xDoKeyUp(6);
  bot.avisar(`volta completa (${e.consertadas || 0} parede(s) consertada(s)). Próxima em ${brCfg.espera}s`, '#9cf', 5000);
  e.consertadas = 0;
  e.i = 0;
  e.lista = null;
  e.dormir = Date.now() + brCfg.espera * 1000;
}

async function brPassoGravada(bot, e) {
  if (!brCfg.rota.length) { bot.desligar('grave a rota no painel primeiro'); return; }
  e.i = e.i || 0;
  if (e.i >= brCfg.rota.length) { await brFimVolta(bot, e); return; }
  const pt = brCfg.rota[e.i];
  if (!(await brIrAte(bot, pt.x, pt.y))) {
    e.falhou = (e.falhou || 0) + 1;
    if (e.falhou < 3) return;
    bot.avisar(`não cheguei no ponto ${e.i + 1} (${pt.x},${pt.y}), pulando`, '#fa5', 15000);
  } else {
    for (const p of pt.p) { if (!bot.enabled) return; await brConsertar(bot, p, e); }
  }
  e.falhou = 0;
  e.i++;
}

async function brPassoArea(bot, e) {
  if (!brCfg.a || !brCfg.b) { bot.desligar('marque os 2 cantos da base no painel'); return; }
  if (!e.lista) {
    const resto = brParedesArea().map(o => ({ x: o.x, y: o.y }));
    const lista = [];
    let cx = myself.x, cy = myself.y;
    while (resto.length) {
      let mi = 0, md = Infinity;
      resto.forEach((o, i) => { const d = Math.abs(o.x - cx) + Math.abs(o.y - cy); if (d < md) { md = d; mi = i; } });
      const o = resto.splice(mi, 1)[0];
      lista.push(o); cx = o.x; cy = o.y;
    }
    e.lista = lista; e.i = 0; e.feitas = {};
    if (!lista.length) { bot.avisar('nenhuma parede na área (ela precisa estar na tela)', '#fa5', 30000); e.lista = null; e.dormir = Date.now() + 10000; return; }
  }
  if (e.i >= e.lista.length) { await brFimVolta(bot, e); return; }
  const w = e.lista[e.i++];
  if (e.feitas[w.x + ',' + w.y]) return;
  const lados = BR_LADOS.map(l => ({ x: w.x - l.dx, y: w.y - l.dy, d: l.d }))
    .filter(c => !xGetWallByPos(c.x, c.y) && occupied(c.x, c.y) === 0 || (c.x === myself.x && c.y === myself.y))
    .sort((p, q) => (Math.abs(p.x - myself.x) + Math.abs(p.y - myself.y)) - (Math.abs(q.x - myself.x) + Math.abs(q.y - myself.y)));
  for (const c of lados.slice(0, 2)) {
    if (!bot.enabled) return;
    if (await brIrAte(bot, c.x, c.y)) {
      for (const p of brVizinhas(c.x, c.y)) {
        if (e.feitas[p.x + ',' + p.y] || !brNaArea(p)) continue;
        await brConsertar(bot, p, e);
        e.feitas[p.x + ',' + p.y] = 1;
      }
      return;
    }
  }
}

criarBot({ chave: 'baseRepair', nome: 'Base Repair', cmd: '/baserepair', reparo: false, intervalo: 250,
  aoLigar: (bot) => {
    bot.wpIndex = 0;
    bot.kitSlot = 2;
    xGoing[117] = false;
    if (brCfg.modo === 'area' && (!brCfg.a || !brCfg.b)) { dsk.localMsg('Base Repair: marque os 2 cantos da base no painel primeiro', '#f55'); return false; }
    if (brCfg.modo === 'gravada' && !brCfg.rota.length) { dsk.localMsg('Base Repair: grave a rota no painel primeiro', '#f55'); return false; }
    if (dsk.brGravar?.ativo) dsk.brGravar.parar();
  },
  aoDesligar: () => { xGoing[117] = false; xDoKeyUp(6); },
  detalhe: () => brCfg.modo === 'rota' ? '(rota pronta)' : brCfg.modo === 'gravada' ? `(rota gravada, ${brCfg.rota.length} pontos)` : '(área marcada)',
  passo: async (bot, e) => {
    if (e.dormir && Date.now() < e.dormir) return;
    e.dormir = 0;
    if (brCfg.modo === 'rota') await BaseRepairBot();
    else if (brCfg.modo === 'gravada') await brPassoGravada(bot, e);
    else await brPassoArea(bot, e);
  } });

dsk.brGravar = {
  ativo: false, timer: null, cobertas: new Set(),
  iniciar(limpar) {
    if (limpar) { brCfg.rota = []; brSalvarRota(); }
    this.cobertas = new Set(brCfg.rota.flatMap(pt => pt.p.map(p => p.x + ',' + p.y)));
    this.ativo = true;
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 200);
    dsk.localMsg('Base Repair: gravando. Ande encostado em todas as paredes e portas que quer consertar.', '#9cf');
  },
  parar() {
    this.ativo = false;
    clearInterval(this.timer); this.timer = null;
    dsk.localMsg(`Base Repair: rota salva com ${brCfg.rota.length} pontos`, '#5f5');
  },
  tick() {
    if (!skNoJogo()) return;
    const novas = brVizinhas(myself.x, myself.y).filter(p => !this.cobertas.has(p.x + ',' + p.y));
    if (!novas.length) return;
    novas.forEach(p => this.cobertas.add(p.x + ',' + p.y));
    brCfg.rota.push({ x: myself.x, y: myself.y, p: novas });
    brSalvarRota();
  },
};

dsk.baseRepairPainel = skMiniPainel('skymer-br', 'Base Repair', 'casa', (corpo, el) => {
  const ligar = skBotaoLigar(el, '/baserepair', () => !!dsk.baseRepair.enabled);
  const cxModo = el('div', 'p-caixa');
  cxModo.append(el('div', 'p-info', 'Modo'));
  const bm = el('div', 'p-btns');
  const MODOS = [['gravada', 'Rota gravada'], ['area', 'Área (2 cantos)'], ['rota', 'Galebrook pronta']];
  const bms = MODOS.map(([k, t]) => {
    const b = el('button', 'p-b', t);
    b.onclick = () => { brCfg.modo = k; localStorage.setItem('dsk_br_modo', k); marcar(); };
    return b;
  });
  bm.append(...bms);
  cxModo.append(bm);

  const cxGrav = el('div', 'p-caixa');
  const ilG = el('div');
  ilG.innerHTML = `<svg viewBox="0 0 260 96" width="100%" style="display:block;margin:2px 0 4px"><g fill="none" stroke-width="7" stroke="#8a6b47">
<rect x="40" y="14" width="180" height="68"/><rect x="85" y="34" width="90" height="28"/></g>
<rect x="124" y="10" width="14" height="8" fill="#c9b234"/><rect x="124" y="30" width="14" height="8" fill="#c9b234"/>
<path d="M30 6 H230 V90 H30 Z M52 26 H208 V72 H52 Z" fill="none" stroke="#32e6c4" stroke-width="2" stroke-dasharray="5 4"/>
<g font-size="9" font-family="Verdana" fill="#cde" text-anchor="middle"><text x="130" y="52">sua base</text></g></svg>`;
  const linGrav = el('div', 'p-btns');
  const bGrav = el('button', 'p-b');
  const bCont = el('button', 'p-b', 'Continuar gravando');
  const bApagar = el('button', 'p-b', 'Apagar rota');
  bGrav.onclick = () => { if (dsk.brGravar.ativo) dsk.brGravar.parar(); else dsk.brGravar.iniciar(true); };
  bCont.onclick = () => { if (!dsk.brGravar.ativo) dsk.brGravar.iniciar(false); };
  bApagar.onclick = () => { if (dsk.brGravar.ativo) dsk.brGravar.parar(); brCfg.rota = []; brSalvarRota(); };
  linGrav.append(bGrav, bCont, bApagar);
  cxGrav.append(ilG, el('div', 'p-info', 'Clique em Gravar e ande pela linha tracejada: por fora e por dentro de cada camada, passando pelas portas, encostado nas paredes. Clique em Parar. Ele grava onde você passou do lado de uma parede e depois repete o caminho, consertando cada uma. Grava uma vez e usa sempre.'), linGrav);

  const cxArea = el('div', 'p-caixa');
  const ilA = el('div');
  ilA.innerHTML = `<svg viewBox="0 0 260 80" width="100%" style="display:block;margin:2px 0 4px"><rect x="40" y="12" width="180" height="56" fill="none" stroke="#8a6b47" stroke-width="7"/>
<circle cx="30" cy="6" r="6" fill="#32e6c4"/><circle cx="230" cy="74" r="6" fill="#32e6c4"/>
<g font-size="9" font-family="Verdana" fill="#cde"><text x="40" y="9">Canto 1</text><text x="172" y="78">Canto 2</text></g></svg>`;
  const bc = el('div', 'p-btns');
  const bA = el('button', 'p-b'), bB = el('button', 'p-b');
  const nomeCanto = (k, n) => `${n}: ${brCfg[k] ? brCfg[k].x + ', ' + brCfg[k].y : 'não marcado'}`;
  const canto = (k, bt, n) => {
    if (!skNoJogo()) return;
    brCfg[k] = { x: myself.x, y: myself.y };
    localStorage.setItem('dsk_br_' + k, JSON.stringify(brCfg[k]));
    bt.textContent = nomeCanto(k, n);
  };
  bA.textContent = nomeCanto('a', 'Canto 1'); bB.textContent = nomeCanto('b', 'Canto 2');
  bA.onclick = () => canto('a', bA, 'Canto 1');
  bB.onclick = () => canto('b', bB, 'Canto 2');
  bc.append(bA, bB);
  cxArea.append(ilA, el('div', 'p-info', 'Fique fora da base, num canto, e clique Canto 1. Vá ao canto oposto e clique Canto 2. Ele passa em todas as paredes dentro do retângulo, testa cada uma com o kit e conserta as danificadas. Base inteira precisa caber na tela. Com várias camadas, prefira a Rota gravada.'), bc);

  const num = (rot, k, min, max, chave) => {
    const lin = el('div', 'p-lin');
    const i = el('input'); i.type = 'number'; i.min = String(min); i.max = String(max); i.value = brCfg[k];
    i.onchange = () => { const n = parseInt(i.value, 10); if (n >= min && n <= max) { brCfg[k] = n; localStorage.setItem(chave, String(n)); } i.value = brCfg[k]; };
    lin.append(el('span', null, rot), i);
    return lin;
  };
  const info = el('div', 'p-info');
  const cxVer = el('div', 'p-caixa');
  cxVer.append(el('div', 'p-info', 'O que ele está vendo'), info);
  corpo.append(ligar, cxModo, cxGrav, cxArea,
    num('Consertar até (%)', 'limite', 10, 100, 'dsk_br_limite'),
    num('Esperar entre voltas (s)', 'espera', 0, 600, 'dsk_br_espera'),
    cxVer,
    el('div', 'p-info', 'Repair Kit no slot 1 e mais kits em qualquer slot. O jogo só mostra a vida de uma parede quando alguém bate nela, por isso ele passa em cada parede e testa com o kit.'));
  function marcar() {
    bms.forEach((b, i) => b.classList.toggle('sel', MODOS[i][0] === brCfg.modo));
    cxGrav.style.display = brCfg.modo === 'gravada' ? '' : 'none';
    cxArea.style.display = brCfg.modo === 'area' ? '' : 'none';
  }
  marcar();
  return () => {
    ligar.atualizar();
    const g = dsk.brGravar.ativo;
    bGrav.textContent = g ? '■ Parar gravação' : 'Gravar do zero';
    bGrav.classList.toggle('sel', g);
    let kits = 0;
    for (const i in inv) if (inv[i]?.sprite === 719 && inv[i].equip !== 2) kits++;
    if (!skNoJogo()) { info.textContent = 'Entre no jogo para detectar.'; return; }
    let t;
    if (brCfg.modo === 'rota') t = `${dsk.baseRepair.waypoints.length} pontos na rota pronta`;
    else if (brCfg.modo === 'gravada') {
      const nP = brCfg.rota.reduce((s, pt) => s + pt.p.length, 0);
      t = `${g ? 'GRAVANDO · ' : ''}${brCfg.rota.length} pontos, ${nP} paredes na rota`;
    } else t = !brCfg.a || !brCfg.b ? 'Marque os 2 cantos.' : `${brParedesArea().length} parede(s) na área`;
    const e = dsk.baseRepair.estado || {};
    if (dsk.baseRepair.enabled && brCfg.modo === 'gravada') t += ` · indo no ponto ${Math.min((e.i || 0) + 1, brCfg.rota.length)}`;
    info.classList.toggle('ruim', !kits);
    info.textContent = `${t} · ${kits} kit(s) bons`;
  };
});
dsk.setCmd('/baserepairconfig', () => dsk.baseRepairPainel());

dsk.explo = {
  enabled: false,
  wpIndex: 0,
  waypoints: [
    { x: 465, y: 363 }, { x: 465, y: 190 }, { x: 455, y: 190 }, { x: 455, y: 363 },
    { x: 445, y: 363 }, { x: 445, y: 190 }, { x: 435, y: 190 }, { x: 435, y: 363 },
    { x: 425, y: 363 }, { x: 425, y: 190 }, { x: 415, y: 190 }, { x: 415, y: 363 },
    { x: 405, y: 363 }, { x: 405, y: 190 }, { x: 395, y: 190 }, { x: 395, y: 363 },
    { x: 385, y: 363 }, { x: 385, y: 190 }, { x: 375, y: 190 }, { x: 375, y: 363 },
    { x: 365, y: 363 }, { x: 365, y: 190 }, { x: 355, y: 190 }, { x: 355, y: 363 },
    { x: 345, y: 363 }, { x: 345, y: 190 }, { x: 335, y: 190 }, { x: 335, y: 363 },
    { x: 325, y: 363 }, { x: 325, y: 190 }, { x: 315, y: 190 }, { x: 315, y: 363 },
    { x: 305, y: 363 }, { x: 305, y: 190 }, { x: 295, y: 190 }, { x: 295, y: 191 },
    { x: 295, y: 363 }, { x: 465, y: 363 },
  ],
};

async function xExplo() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[121] === true) return;
  xGoing[121] = true;

  const wp = dsk.explo.waypoints[dsk.explo.wpIndex];
  if (!wp) {
    dsk.explo.wpIndex = 0;
    xGoing[121] = false;
    return;
  }

  const dist = Math.abs(myself.x - wp.x) + Math.abs(myself.y - wp.y);

  if (dist > 10 && !dsk.speed.interval) {
    dsk.speed.value = 170;
    dsk.speed.start();
  } else if (dist <= 10 && dsk.speed.interval) {
    dsk.speed.stop();
  }

  if (dist <= 2) {

    dsk.speed.stop();
    dsk.explo.wpIndex++;

    if (dsk.explo.wpIndex >= dsk.explo.waypoints.length) {
      dsk.explo.wpIndex = 0;
      dsk.localMsg('Explo: ciclo completo, reiniciando...', '#0ff');
    }

    xMovingNow = false;
    xGoing[121] = false;
    return;
  }

  if (!xMovingNow) {
    await xDoMove(wp.x, wp.y);
  }

  xGoing[121] = false;
}

criarBot({ chave: 'explo', nome: 'Auto Explo', cmd: '/explo', intervalo: 300,
  aoLigar: (bot) => { bot.wpIndex = 0; },
  aoDesligar: () => { dsk.speed.stop(); xMovingNow = false; xGoing[121] = false; },
  passo: () => xExplo() });

const TSC_A = 1.0315834879;
const TSC_B = 3.324817;

function tscXP(level) {
  return TSC_A * Math.pow(level, TSC_B);
}

function tscRawXP(level, stars) {
  return TSC_A * Math.pow(level, TSC_B) - TSC_A * Math.pow(10 * stars, TSC_B);
}

function tscNomLvl(level, stars) {
  const raw = tscRawXP(level, stars);
  if (raw <= 0) return Math.pow(0, 1 / TSC_B) - 2 * stars;
  return Math.pow(raw / TSC_A, 1 / TSC_B) - 2 * stars;
}

function tscNeeded(level, stars, topNomLvl) {
  const goalXP = TSC_A * Math.pow(topNomLvl + 2 * stars, TSC_B)
               + TSC_A * Math.pow(10 * stars, TSC_B);
  return Math.pow(goalXP / TSC_A, 1 / TSC_B) - level;
}

function tscCharXP(level, stars, skillMastery) {

  const cap = (skillMastery + 1) * 10;
  if (level >= cap) {
    return TSC_A * Math.pow(cap, TSC_B)
         - (stars > 0 ? TSC_A * Math.pow(Math.min(stars, skillMastery + 1) * 10, TSC_B) : 0);
  }
  return tscRawXP(level, stars);
}

function tscGetSkillsFromGame() {
  if (!jv.skills) return [];
  return Object.entries(jv.skills).map(([name, data]) => ({
    name,
    level: Math.floor(data[1] || 0),
    stars: Math.floor(data[0] || 0),
  })).filter(s => s.level > 0);
}

function tscCalculate() {
  const skills = tscGetSkillsFromGame();

  const withNom = skills.map(s => {
    const nom = tscNomLvl(s.level, s.stars);
    return { ...s, nom };
  });

  const topNom = Math.max(...withNom.map(s => s.nom));

  const result = withNom.map(s => {
    const isTop  = Math.abs(s.nom - topNom) < 0.01;
    const needed = isTop ? 0 : tscNeeded(s.level, s.stars, topNom);
    return { ...s, isTop, needed, topNom };
  });

  result.sort((a, b) => {
    if (a.isTop) return -1;
    if (b.isTop) return 1;
    return a.needed - b.needed;
  });

  const charLevel = myself?.level ?? 0;
  return { skills: result, topNom, charLevel };
}

dsk.tsc = {
  enabled: false,
  page: 0,
  perPage: 8,
  editSkill: null,
};

(function () {
  let tscPanel = null;

  const tscD = {
    get visible() { return !!tscPanel; },
    set visible(v) { if (!v && tscPanel) removePanel(); else if (v && !tscPanel) createPanel(); },
  };
  dsk.tscDialog = tscD;

  let tscPediu = 0;
  function renderRows() {
    if (!tscPanel || !myself) return;
    if (!jv.skills || !Object.keys(jv.skills).length) {
      const t = tscPanel.querySelector('[data-tsc="top"]');
      if (t) t.textContent = 'Lendo suas skills… (se não aparecer, abra a janela de skills do jogo uma vez)';
      if (Date.now() - tscPediu > 15000) { tscPediu = Date.now(); send({ type: 'c', r: 'sk' }); }
      return;
    }
    const { skills, charLevel } = tscCalculate();
    const page = dsk.tsc.page, perPage = dsk.tsc.perPage;
    const total = Math.ceil(skills.length / perPage);
    const slice = skills.slice(page * perPage, (page + 1) * perPage);
    const top = skills.find(s => s.isTop);

    const q = k => tscPanel.querySelector(`[data-tsc="${k}"]`);
    const set = (k, v) => { const el = q(k); if (el && el._skV !== v) { el._skV = v; el.textContent = v; } };
    set('char', `Char Level: ${charLevel}`);
    set('top',  top ? `Skill mais alta (nível nominal): ${top.name} ${top.nom.toFixed(1)}. Na tabela, "upar até" = nível e % que cada skill precisa alcançar para empatar com ela.` : 'TOP: -');
    set('page', `${page + 1}/${total || 1}`);

    const tbody = q('tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    slice.forEach(sk => {
      const tr = document.createElement('tr');
      const n = sk.needed;
      [
        { t: sk.name.slice(0, 18), c: sk.isTop ? '#01ffe6' : '#ddd' },
        { t: String(sk.level),     c: '#ddd' },
        { t: `★${sk.stars}`,       c: '#01ffe6' },
        { t: sk.nom.toFixed(1),    c: sk.isTop ? '#01ffe6' : '#aaffaa' },
        { t: sk.isTop ? 'TOP ✓' : `${Math.floor(sk.level + n)} · ${Math.floor(((sk.level + n) % 1) * 100)}%`, c: sk.isTop ? '#44ff44' : (n < 5 ? '#ffff44' : '#ffaaaa') },
      ].forEach(({ t, c }) => {
        const td = document.createElement('td');
        td.textContent = t;
        Object.assign(td.style, { padding: '3px 5px', fontSize: '10px', color: c, borderBottom: '1px solid #222' });
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    const pv = q('prev'), nx = q('next');
    if (pv) pv.style.opacity = page > 0 ? '1' : '0.3';
    if (nx) nx.style.opacity = page < total - 1 ? '1' : '0.3';
  }

  let _tscTimer = 0;
  dsk.on('postLoop', () => { if (!tscPanel) return; _tscTimer++; if (_tscTimer % 60 === 0) renderRows(); });

  function createPanel() {
    if (tscPanel) { removePanel(); return; }
    tscPanel = document.createElement('div');
    Object.assign(tscPanel.style, {
      position: 'fixed', top: '60px', left: '50%', transform: 'translateX(-50%)',
      width: '340px', background: '#11171d', border: '1px solid #555',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.7)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #2c3a46',
    });
    const titleEl = document.createElement('span');
    titleEl.textContent = '🏆 Top Skill Calculator';
    Object.assign(titleEl.style, { color: '#01ffe6', fontWeight: 'bold', fontSize: '12px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, { background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '15px', padding: '0 2px' });
    closeBtn.onclick = () => { removePanel(); dsk.tsc.enabled = false; };
    header.appendChild(titleEl); header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault();
      dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - tscPanel.getBoundingClientRect().left;
      oy = _xy.y - tscPanel.getBoundingClientRect().top;
      tscPanel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDragMove);
    window.addEventListener('touchmove',  _onDragMove, { passive: false });
    window.addEventListener('mouseup',  _onDragEnd);
    window.addEventListener('touchend', _onDragEnd);
    function _onDragMove(e) { if (!dragging) return; const _xy = _getXY(e); tscPanel.style.left = (_xy.x - ox) + 'px'; tscPanel.style.top = (_xy.y - oy) + 'px'; }
    function _onDragEnd() { dragging = false; }

    const info = document.createElement('div');
    Object.assign(info.style, { padding: '6px 10px', borderBottom: '1px solid #333' });
    const charEl = document.createElement('div');
    charEl.dataset.tsc = 'char'; charEl.textContent = 'Char Level: -';
    Object.assign(charEl.style, { color: '#88ffff', fontSize: '11px' });
    const topEl = document.createElement('div');
    topEl.dataset.tsc = 'top'; topEl.textContent = 'TOP: -';
    Object.assign(topEl.style, { color: '#01ffe6', fontSize: '11px', marginTop: '2px' });
    info.appendChild(charEl); info.appendChild(topEl);

    const tableWrap = document.createElement('div');
    Object.assign(tableWrap.style, { padding: '4px 8px' });
    const table = document.createElement('table');
    Object.assign(table.style, { width: '100%', borderCollapse: 'collapse' });
    const thead = document.createElement('thead');
    const hRow = document.createElement('tr');
    ['Skill','Nível','★','Nominal','Upar até'].forEach(t => {
      const th = document.createElement('th');
      th.textContent = t;
      Object.assign(th.style, { textAlign: 'left', fontSize: '9px', color: '#888', padding: '2px 5px', borderBottom: '1px solid #333' });
      hRow.appendChild(th);
    });
    thead.appendChild(hRow);
    const tbody = document.createElement('tbody');
    tbody.dataset.tsc = 'tbody';
    table.appendChild(thead); table.appendChild(tbody);
    tableWrap.appendChild(table);

    const footer = document.createElement('div');
    Object.assign(footer.style, { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', borderTop: '1px solid #333' });
    const pageEl = document.createElement('span');
    pageEl.dataset.tsc = 'page'; pageEl.textContent = '1/1';
    Object.assign(pageEl.style, { color: '#aaa', fontSize: '10px' });

    const btnWrap = document.createElement('div');
    Object.assign(btnWrap.style, { display: 'flex', gap: '4px' });
    function mkBtn(txt, key, onclick) {
      const b = document.createElement('button');
      b.textContent = txt; b.dataset.tsc = key;
      Object.assign(b.style, { padding: '3px 8px', borderRadius: '5px', border: '1px solid #555', background: '#0f151b', color: '#fff', cursor: 'pointer', fontSize: '11px' });
      b.onmouseenter = () => b.style.background = '#26323d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = onclick;
      return b;
    }
    const bPrev = mkBtn('<', 'prev', () => { if (dsk.tsc.page > 0) { dsk.tsc.page--; renderRows(); } });
    const bNext = mkBtn('>', 'next', () => {
      if (!myself || !jv.skills) return;
      const { skills } = tscCalculate();
      const max = Math.ceil(skills.length / dsk.tsc.perPage) - 1;
      if (dsk.tsc.page < max) { dsk.tsc.page++; renderRows(); }
    });
    const bCalc = mkBtn('↺ Recalcular', 'recalc', () => renderRows());
    Object.assign(bCalc.style, { border: '1px solid #01ffe6', color: '#01ffe6' });
    btnWrap.appendChild(bPrev); btnWrap.appendChild(bNext); btnWrap.appendChild(bCalc);
    footer.appendChild(pageEl); footer.appendChild(btnWrap);

    tscPanel.appendChild(header);
    tscPanel.appendChild(info);
    tscPanel.appendChild(tableWrap);
    tscPanel.appendChild(footer);
    document.body.appendChild(tscPanel);
    renderRows();
  }

  function removePanel() { if (tscPanel) { tscPanel.remove(); tscPanel = null; } dsk.tsc.enabled = false; }

  dsk.setCmd('/topskill', () => {
    dsk.tsc.enabled = !dsk.tsc.enabled;
    if (dsk.tsc.enabled) {
      dsk.tsc.page = 0;
      createPanel();
      dsk.localMsg('Top Skill Calc: Aberto', '#5f5');
    } else {
      removePanel();
      dsk.localMsg('Top Skill Calc: Fechado', '#f55');
    }
  });
})();

dsk.recursos = { enabled: false };

const RECURSOS_ALL_TARGETS = [
  { key: 'Fir Tree',    label: '🌲 Fir Tree'    },
  { key: 'Plain Rock',  label: '🪨 Plain Rock'  },
  { key: 'Spice Bush',  label: '🌿 Spice Bush'  },
  { key: 'Berry Bush',  label: '🫐 Berry Bush'  },
  { key: 'Holly Bush',  label: '🍃 Holly Bush'  },
  { key: 'Dye Bush',    label: '🎨 Dye Bush'    },
  { key: 'Rock',        label: '🪨 Rock'        },
  { key: 'Shiny Rock',  label: '✨ Shiny Rock'  },
  { key: 'Black Rock',  label: '⬛ Black Rock'  },
];

window.recursosConfig = window.recursosConfig ?? {
  selected: new Set(['Fir Tree', 'Plain Rock', 'Spice Bush', 'Berry Bush', 'Holly Bush', 'Dye Bush', 'Rock', 'Shiny Rock', 'Black Rock']),
};

const RECURSOS_RADIUS = 15;

function xGetDirTo(ax, ay) {
  const dx = ax - myself.x;
  const dy = ay - myself.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx > 0 ? 1 : 3;
  } else {
    return dy > 0 ? 2 : 0;
  }
}

const RECURSOS_SKIP_MS   = 45000;
const RECURSOS_HIT_MAX_MS = 40000;
const recursosSkip = Object.create(null);
const recursosKey = o => `${o.name}@${o.x},${o.y}`;
function recursosSkipAdd(o, ms = RECURSOS_SKIP_MS) { recursosSkip[recursosKey(o)] = Date.now() + ms; }
function recursosSkipped(o) {
  const k = recursosKey(o), t = recursosSkip[k];
  if (!t) return false;
  if (Date.now() > t) { delete recursosSkip[k]; return false; }
  return true;
}
const recursosDist = o => Math.abs(o.x - myself.x) + Math.abs(o.y - myself.y);

const RB_LADOS = {
  cima:     { dx: 0,  dy: -1, seta: '↑' },
  baixo:    { dx: 0,  dy: 1,  seta: '↓' },
  esquerda: { dx: -1, dy: 0,  seta: '←' },
  direita:  { dx: 1,  dy: 0,  seta: '→' },
};
recursosConfig.repairSide = recursosConfig.repairSide ?? (localStorage.getItem('dsk_rb_lado') || 'auto');

function xSetRepairSide(lado) {
  if (lado !== 'auto' && !RB_LADOS[lado]) return false;
  recursosConfig.repairSide = lado;
  localStorage.setItem('dsk_rb_lado', lado);
  return true;
}

const xIsRepairKit = it => it && (it.spr == 719 || /repair kit/i.test(it.n || ''));
function xFindRepairKit() {
  for (const k in item_data) { const it = item_data[k]; if (it && it.n && xIsRepairKit(it)) return it; }
  return null;
}
function xFindBrokenEquipped() {
  for (const k in item_data) { const it = item_data[k]; if (it && it.n && it.eqp === 2 && !xIsRepairKit(it)) return it; }
  return null;
}
function xFindItemByName(nome) {
  for (const k in item_data) { const it = item_data[k]; if (it && it.n === nome) return it; }
  return null;
}

async function xRepararNoChao(item, kit, { ativo = () => true } = {}) {
  const nome = item.n;
  const msgOk = `The ${nome} is in perfect condition`;
  const ox = myself.x, oy = myself.y;
  const noChao = () => objects.items.find(o => o && o.name === nome && o.x === ox && o.y === oy);

  await xStopMove();
  await xDoKeyUp(6);
  if (xIfChatHas(msgOk)) xDoClearChat(msgOk);

  xChangeStatus(`[RB] Reparando ${nome}...`);
  send({ type: 'd', slot: item.slot, amt: 1 });
  const t0 = Date.now();
  while (!noChao() && Date.now() - t0 < 3000) await xDelay(100);
  if (!noChao()) { xChangeStatus(`[RB] Não consegui dropar ${nome}`); return false; }

  const ordem = recursosConfig.repairSide !== 'auto' && RB_LADOS[recursosConfig.repairSide]
    ? [recursosConfig.repairSide, ...Object.keys(RB_LADOS).filter(l => l !== recursosConfig.repairSide)]
    : Object.keys(RB_LADOS);
  let lado = null;
  for (const l of ordem) {
    const tx = ox + RB_LADOS[l].dx, ty = oy + RB_LADOS[l].dy;
    if (xGetSolidByID(tx, ty)) continue;
    if (await xMoveTo(tx, ty, { timeout: 4000 })) { lado = l; break; }
  }
  if (!lado) {
    xChangeStatus('[RB] Sem lado livre para reparar, pegando o item de volta');
    await xMoveTo(ox, oy, { timeout: 4000 });
    for (let p = 0; p < 5 && !xFindItemByName(nome); p++) { await xDoPickUp(); await xDelay(200); }
    return false;
  }
  if (lado !== recursosConfig.repairSide && recursosConfig.repairSide !== 'auto') {
    xChangeStatus(`[RB] Lado ${recursosConfig.repairSide} bloqueado, usei ${lado}`);
  }

  const kitAgora = xFindRepairKit() || kit;
  if (kitAgora.eqp === 0) { await xDoUseSlot(kitAgora.slot); await xDelay(300); }
  const dirItem = xGetDirTo(ox, oy);
  if (myself.dir !== dirItem) { await xDoChangeDir(dirItem); await xDelay(250); }

  let ok = false;
  const inicio = Date.now();
  await xDoKeyDown(6);
  try {
    while (ativo() && !dskPaused && Date.now() - inicio < 120000) {
      if (xIfChatHas(msgOk)) { xDoClearChat(msgOk); ok = true; break; }
      if (!noChao()) break;
      if (myself.dir !== dirItem) await xDoChangeDir(dirItem);
      if (!xFindRepairKit()) break;
      await xDelay(200);
    }
  } finally {
    await xDoKeyUp(6);
  }
  if (!ok) xChangeStatus(`[RB] Reparo de ${nome} não terminou`);

  await xMoveTo(ox, oy, { timeout: 5000 });
  for (let p = 0; p < 6 && !xFindItemByName(nome); p++) { await xDoPickUp(); await xDelay(200); }
  const devolta = xFindItemByName(nome);
  if (!devolta) { xChangeStatus(`[RB] Não consegui pegar ${nome} de volta!`); return false; }

  const kitFim = xFindRepairKit();
  if (kitFim && kitFim.eqp !== 0) { await xDoUseSlot(kitFim.slot); await xDelay(300); }
  const itFim = xFindItemByName(nome);
  if (itFim && itFim.eqp === 0) { await xDoUseSlot(itFim.slot); await xDelay(300); }
  if (ok) dsk.localMsg(`[RB] ${nome} reparado ✅`, '#5f5');
  return ok;
}

recursosConfig.kitRaio = recursosConfig.kitRaio ?? (Number(localStorage.getItem('dsk_rb_kitraio')) || 6);

async function xPegarKitDoChao() {
  const kits = objects.items.filter(o =>
    o && o.can_pickup == 1 && /repair kit/i.test(o.name || '') &&
    recursosDist(o) <= recursosConfig.kitRaio && !recursosSkipped(o));
  if (!kits.length) return null;
  kits.sort((a, b) => recursosDist(a) - recursosDist(b));
  const kit = kits[0];
  const ox = myself.x, oy = myself.y;
  xChangeStatus(`[RB] Pegando Repair Kit do chão (${recursosDist(kit)} tiles)`);
  if (await xMoveTo(kit.x, kit.y, { timeout: 6000 })) {
    for (let p = 0; p < 4 && !xFindRepairKit(); p++) { await xDoPickUp(); await xDelay(200); }
  } else {
    recursosSkipAdd(kit, 60000);
  }
  if (myself.x !== ox || myself.y !== oy) await xMoveTo(ox, oy, { timeout: 6000 });
  return xFindRepairKit();
}

dsk.autoReparo = { enabled: localStorage.getItem('dsk_autoreparo') !== '0', rodando: false, ultimoAviso: 0 };
function xAutoReparoBotLigado() {
  return Object.values(dsk.bots).some(b => b.enabled && b.reparo);
}
function xKitPertoNoChao() {
  if (!(recursosConfig.kitRaio > 0)) return false;
  return objects.items.some(o => o && o.can_pickup == 1 && /repair kit/i.test(o.name || '') &&
    recursosDist(o) <= recursosConfig.kitRaio && !recursosSkipped(o));
}
setInterval(async () => {
  const ar = dsk.autoReparo;
  if (!ar.enabled || ar.rodando || dskPaused) return;
  if (typeof myself === 'undefined' || !myself || game_state !== 2) return;
  if (!xAutoReparoBotLigado()) return;
  const item = xFindBrokenEquipped();
  if (!item) return;
  if (!xFindRepairKit() && !xKitPertoNoChao()) {
    if (Date.now() - ar.ultimoAviso > 60000) {
      ar.ultimoAviso = Date.now();
      dsk.localMsg(`Reparo automático: ${item.n} quebrou e não há Repair Kit no inventário nem perto no chão`, '#fa5');
    }
    return;
  }
  ar.rodando = true;
  dskPaused = true;
  try {
    await xStopMove();
    await xDelay(800);
    const kit = xFindRepairKit() || await xPegarKitDoChao();
    if (!kit) return;
    dsk.localMsg(`Reparo automático: consertando ${item.n}...`, '#01ffe6');
    const ok = await xRepararNoChao(item, kit, { ativo: () => ar.enabled && game_state === 2 });
    dsk.localMsg(ok ? `Reparo automático: ${item.n} consertado, voltando ao bot` : `Reparo automático: não deu para consertar ${item.n}`, ok ? '#2ee6a6' : '#ff5c7a');
  } catch (e) {
    console.log('SKYMER: reparo automático', e);
  } finally {
    if (game_state === 2) dskPaused = false;
    ar.rodando = false;
  }
}, 700);
dsk.setCmd('/autoreparo', () => {
  dsk.autoReparo.enabled = !dsk.autoReparo.enabled;
  localStorage.setItem('dsk_autoreparo', dsk.autoReparo.enabled ? '1' : '0');
  dsk.localMsg(`Reparo automático: ${dsk.autoReparo.enabled ? 'Ligado' : 'Desligado'}`, dsk.autoReparo.enabled ? '#5f5' : '#f55');
});

dsk.setCmd('/kitraio', (ctx) => {
  const n = parseInt((ctx || '').trim(), 10);
  if (!(n >= 0 && n <= 15)) {
    dsk.localMsg(`Uso: /kitraio 0 a 15 (agora: ${recursosConfig.kitRaio}). 0 = não pega do chão`, '#ff0');
    return;
  }
  recursosConfig.kitRaio = n;
  localStorage.setItem('dsk_rb_kitraio', String(n));
  dsk.localMsg(`Recursos Bot: pega Repair Kit do chão até ${n} tiles`, '#5f5');
});

dsk.setCmd('/repairlado', (ctx) => {
  const lado = (ctx || '').trim().toLowerCase();
  if (!xSetRepairSide(lado)) {
    dsk.localMsg('Uso: /repairlado auto|cima|baixo|esquerda|direita', '#ff0');
    return;
  }
  dsk.localMsg(`Recursos Bot: reparo pelo lado ${lado}`, '#5f5');
});

async function xRecursos() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[140] === true) return;
  xGoing[140] = true;
  try {
    await xRecursosTick();
  } catch (e) {
    console.error('[RB]', e);
  } finally {
    xGoing[140] = false;
  }
}

async function xRecursosTick() {

  const quebrado = xFindBrokenEquipped();
  if (quebrado) {
    const kit = xFindRepairKit() || (recursosConfig.kitRaio > 0 ? await xPegarKitDoChao() : null);
    if (kit) {
      await xRepararNoChao(quebrado, kit, { ativo: () => dsk.recursos.enabled });
      return;
    }

    const ferramentas = Object.values(dsk.autoTool?.ferramentas || {});
    const tipo = ferramentas.find(rx => rx.test(quebrado.n));
    const reserva = tipo && dsk.autoTool.itens().some(it => it.eqp === 0 && tipo.test(it.n));
    if (!reserva) {
      xChangeStatus(`[RB] ${quebrado.n} quebrado e sem Repair Kit!`);
      return;
    }
  }

  const pinhas = () => objects.items.filter(el => el && el.can_pickup == 1 && /pinecone/i.test(el.name || '') && recursosDist(el) <= 10 && !recursosSkipped(el))
    .sort((a, b) => recursosDist(a) - recursosDist(b));
  for (let n = 0; n < 8 && dsk.recursos.enabled && !dskPaused; n++) {
    const pc = pinhas()[0];
    if (!pc) break;
    const naPos = () => objects.items.some(el => el && el.can_pickup == 1 && /pinecone/i.test(el.name || '') && el.x === pc.x && el.y === pc.y);
    if (!(await xMoveTo(pc.x, pc.y, { timeout: 5000 })) || myself.x !== pc.x || myself.y !== pc.y) { recursosSkipAdd(pc, 20000); continue; }
    xChangeStatus('[RB] Pegando Pinecone');
    for (let t = 0; t < 4 && naPos(); t++) {
      await xDoPickUp();
      for (let i = 0; i < 8 && naPos(); i++) await xDelay(100);
    }
    if (naPos()) recursosSkipAdd(pc, 20000);
  }

  if (recursosConfig.selected.size === 0) {
    xChangeStatus('[RB] Nenhum alvo selecionado!');
    return;
  }

  const recursos = objects.items.filter(el => el && recursosConfig.selected.has(el.name) && !recursosSkipped(el));

  if (recursos.length === 0) {

    const lMin = 8, lMax = 15;
    const dx = (Math.random() < 0.5 ? -1 : 1) * (Math.floor(Math.random() * (lMax - lMin + 1)) + lMin);
    const dy = (Math.random() < 0.5 ? -1 : 1) * (Math.floor(Math.random() * (lMax - lMin + 1)) + lMin);
    const nx = Math.min(Math.max(myself.x + dx, 0), 500);
    const ny = Math.min(Math.max(myself.y + dy, 0), 500);
    await xMoveTo(nx, ny, { timeout: 6000 });
    return;
  }

  recursos.sort((a, b) => recursosDist(a) - recursosDist(b));
  const alvo = recursos[0];
  const tx = alvo.x, ty = alvo.y, tn = alvo.name;
  const aindaExiste = () => objects.items.find(el => el && el.name === tn && el.x === tx && el.y === ty);

  const distIni = recursosDist(alvo);
  if (distIni > RECURSOS_RADIUS) {
    await xMoveTo(tx, ty, { timeout: 8000, until: () => recursosDist(alvo) <= RECURSOS_RADIUS });
    if (recursosDist(alvo) >= distIni) recursosSkipAdd(alvo);
    return;
  }

  const sides = [
    { x: tx + 1, y: ty },
    { x: tx - 1, y: ty },
    { x: tx,     y: ty + 1 },
    { x: tx,     y: ty - 1 },
  ].filter(sd => (sd.x === myself.x && sd.y === myself.y) || !xGetSolidByID(sd.x, sd.y))
   .sort((a, b) => recursosDist(a) - recursosDist(b));

  let adjacente = false;
  for (const side of sides.slice(0, 3)) {
    if (!aindaExiste()) return;
    if (myself.x === side.x && myself.y === side.y) { adjacente = true; break; }
    if (await xMoveTo(side.x, side.y, { timeout: 6000 })) { adjacente = true; break; }
  }
  if (!adjacente || recursosDist(alvo) !== 1) {
    recursosSkipAdd(alvo);
    return;
  }

  const dirFinal = xGetDirTo(tx, ty);
  if (myself.dir !== dirFinal) {
    await xDoChangeDir(dirFinal);
    await xDelay(250);
  }

  if (!aindaExiste()) return;
  const inicio = Date.now();
  await xDoKeyDown(6);
  try {
    while (aindaExiste() && dsk.recursos.enabled && !dskPaused) {
      if (recursosDist(alvo) !== 1) break;
      if (myself.dir !== dirFinal) await xDoChangeDir(dirFinal);
      if (Date.now() - inicio > RECURSOS_HIT_MAX_MS) {
        recursosSkipAdd(alvo);
        xChangeStatus(`[RB] ${tn} demorando demais, pulando`);
        break;
      }
      await xDelay(150);
    }
  } finally {
    await xDoKeyUp(6);
  }
  await xDelay(150);
}

(function () {
  let rcPanel = null;

  const rc = {
    get visible() { return !!rcPanel; },
    set visible(v) { if (!v && rcPanel) removePanel(); else if (v && !rcPanel) createPanel(); },
  };
  dsk.recursosManager = rc;

  dsk.on('postLoop', () => {
    if (!rcPanel) return;
    const btn = rcPanel.querySelector('[data-rc="playbtn"]');
    if (!btn) return;
    const on = !!dsk.recursos?.enabled;
    if (btn._skOn === on) return;
    btn._skOn = on;
    btn.textContent       = on ? '⏹ Stop' : '▶ Play';
    btn.style.background  = on ? '#3a1622' : '#123a33';
    btn.style.borderColor = on ? '#ff5c7a' : '#2ee6a6';
    btn.style.color       = on ? '#ff5c7a' : '#2ee6a6';
  });

  function removePanel() {
    if (rcPanel) { rcPanel.remove(); rcPanel = null; }
  }

  function createPanel() {
    if (rcPanel) { removePanel(); return; }

    rcPanel = document.createElement('div');
    Object.assign(rcPanel.style, {
      position: 'fixed', top: '60px', left: '50%',
      transform: 'translateX(-50%)',
      width: '240px',
      background: '#11171d', border: '1px solid #555',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.7)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #2c3a46',
    });
    const titleEl = document.createElement('span');
    titleEl.textContent = '🌲 Recursos Bot';
    Object.assign(titleEl.style, { color: '#2ee6a6', fontWeight: 'bold', fontSize: '12px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      background: 'none', border: 'none', color: '#aaa',
      cursor: 'pointer', fontSize: '15px', padding: '0 2px',
    });
    closeBtn.onclick = () => removePanel();
    header.appendChild(titleEl);
    header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault();
      dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - rcPanel.getBoundingClientRect().left;
      oy = _xy.y - rcPanel.getBoundingClientRect().top;
      rcPanel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDragMove);
    window.addEventListener('touchmove',  _onDragMove, { passive: false });
    window.addEventListener('mouseup',  _onDragEnd);
    window.addEventListener('touchend', _onDragEnd);
    function _onDragMove(e) { if (!dragging) return; const _xy = _getXY(e); rcPanel.style.left = (_xy.x - ox) + 'px'; rcPanel.style.top = (_xy.y - oy) + 'px'; }
    function _onDragEnd() { dragging = false; }

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' });

    const secLabel = document.createElement('div');
    secLabel.textContent = '── Alvos de Coleta ──';
    Object.assign(secLabel.style, { color: '#777', fontSize: '10px', textAlign: 'center', paddingBottom: '2px' });
    body.appendChild(secLabel);

    const targetBtns = {};

    RECURSOS_ALL_TARGETS.forEach(({ key, label }) => {
      const btn = document.createElement('button');
      btn.textContent = label;

      function updateBtn() {
        const sel = recursosConfig.selected.has(key);
        btn.style.background  = sel ? '#123a33' : '#1b242d';
        btn.style.borderColor = sel ? '#2ee6a6' : '#2c3a46';
        btn.style.color       = sel ? '#2ee6a6' : '#ccc';
        btn.style.fontWeight  = sel ? 'bold'    : 'normal';
      }

      Object.assign(btn.style, {
        width: '100%', padding: '7px 8px', borderRadius: '6px',
        border: '1px solid #2c3a46', background: '#1b242d',
        color: '#ccc', cursor: 'pointer', fontSize: '11px',
        textAlign: 'left', transition: 'all .15s',
      });
      btn.onmouseenter = () => { if (!recursosConfig.selected.has(key)) btn.style.background = '#26323d'; };
      btn.onmouseleave = () => updateBtn();
      btn.onclick = () => {
        if (recursosConfig.selected.has(key)) recursosConfig.selected.delete(key);
        else recursosConfig.selected.add(key);
        updateBtn();
      };

      targetBtns[key] = { el: btn, upd: updateBtn };
      updateBtn();
      body.appendChild(btn);
    });

    const selRow = document.createElement('div');
    Object.assign(selRow.style, { display: 'flex', gap: '6px', marginTop: '2px' });

    function makeSmallBtn(txt, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, {
        flex: '1', padding: '5px 0', borderRadius: '5px',
        border: '1px solid #555', background: '#1b242d',
        color: '#aaa', cursor: 'pointer', fontSize: '10px',
      });
      b.onmouseenter = () => b.style.background = '#26323d';
      b.onmouseleave = () => b.style.background = '#1b242d';
      b.onclick = fn;
      return b;
    }

    selRow.appendChild(makeSmallBtn('✅ Todos', () => {
      RECURSOS_ALL_TARGETS.forEach(({ key }) => recursosConfig.selected.add(key));
      Object.values(targetBtns).forEach(b => b.upd());
    }));
    selRow.appendChild(makeSmallBtn('❌ Nenhum', () => {
      recursosConfig.selected.clear();
      Object.values(targetBtns).forEach(b => b.upd());
    }));
    body.appendChild(selRow);

    const repLabel = document.createElement('div');
    repLabel.textContent = '── Lado do reparo ──';
    Object.assign(repLabel.style, { color: '#777', fontSize: '10px', textAlign: 'center', marginTop: '6px' });
    body.appendChild(repLabel);

    const repRow = document.createElement('div');
    Object.assign(repRow.style, { display: 'flex', gap: '4px' });
    const repBtns = [];
    const repOpcoes = [['auto', 'Auto'], ['cima', '↑'], ['baixo', '↓'], ['esquerda', '←'], ['direita', '→']];
    function updateRepBtns() {
      repBtns.forEach(({ b, lado }) => {
        const sel = recursosConfig.repairSide === lado;
        b.style.background  = sel ? '#123a33' : '#1b242d';
        b.style.borderColor = sel ? '#2ee6a6' : '#555';
        b.style.color       = sel ? '#2ee6a6' : '#aaa';
      });
    }
    repOpcoes.forEach(([lado, txt]) => {
      const b = document.createElement('button');
      b.textContent = txt;
      b.title = lado === 'auto' ? 'Primeiro lado livre' : `Sai para ${lado} depois de dropar`;
      Object.assign(b.style, {
        flex: lado === 'auto' ? '1.6' : '1', padding: '5px 0', borderRadius: '5px',
        border: '1px solid #555', background: '#1b242d', color: '#aaa', cursor: 'pointer', fontSize: '11px',
      });
      b.onclick = () => { xSetRepairSide(lado); updateRepBtns(); };
      repBtns.push({ b, lado });
      repRow.appendChild(b);
    });
    updateRepBtns();
    body.appendChild(repRow);

    const divider = document.createElement('div');
    Object.assign(divider.style, { borderTop: '1px solid #333', marginTop: '4px', paddingTop: '6px' });
    body.appendChild(divider);

    const playBtn = document.createElement('button');
    playBtn.dataset.rc = 'playbtn';

    function updatePlayBtn() {
      const on = !!dsk.recursos?.enabled;
      playBtn.textContent       = on ? '⏹ Stop' : '▶ Play';
      playBtn.style.background  = on ? '#3a1622' : '#123a33';
      playBtn.style.borderColor = on ? '#ff5c7a' : '#2ee6a6';
      playBtn.style.color       = on ? '#ff5c7a' : '#2ee6a6';
    }

    Object.assign(playBtn.style, {
      width: '100%', padding: '8px 0', borderRadius: '6px',
      border: '1px solid #2ee6a6', background: '#123a33',
      color: '#2ee6a6', cursor: 'pointer', fontSize: '12px',
      fontWeight: 'bold', fontFamily: '"Segoe UI", Verdana, sans-serif', transition: 'background .15s',
    });
    playBtn.onclick = () => { dsk.commands['/recursos'](); setTimeout(updatePlayBtn, 150); };
    updatePlayBtn();
    body.appendChild(playBtn);

    rcPanel.appendChild(header);
    rcPanel.appendChild(body);
    document.body.appendChild(rcPanel);
  }

  dsk.setCmd('/recursosconfig', () => { rc.visible = !rc.visible; });
  window.rc = rc;
})();

dsk.setCmd('/recursos', () => {
  dsk.recursos.enabled = !dsk.recursos.enabled;

  if (dsk.recursos.enabled) {
    if (recursosConfig.selected.size === 0) {
      dsk.localMsg('Recursos Bot: nenhum alvo selecionado! Abra /recursosconfig', '#fa5');
      dsk.recursos.enabled = false;
      return;
    }
    dsk.localMsg(`Recursos Bot: Ativado 🌲 (${recursosConfig.selected.size} alvo(s))`, '#5f5');
    (async function loop() {
      while (dsk.recursos.enabled) {
        await xRecursos();
        await xDelay(400);
      }
    })();
  } else {
    xStopMove();
    dsk.localMsg('Recursos Bot: Desativado', '#f55');
  }
});

dsk.repair = { enabled: false };

async function RepairBot() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;

  if (currentLevel > 0 && skillLevel >= currentLevel && skillName === 'repairing') {
    await xDoKeyUp(6);
    xGoing[116] = false;
    dsk.repair.enabled = false;
    dsk.localMsg('Repair Bot: Desativado', '#f55');
    return;
  }

  if (xGoing[116] === true) return;
  xGoing[116] = true;

  if (myself.dir !== 1) {
    await xDoChangeDir(1);
    await xDelay(620);
  }

  await xDoKeyPress(6, 183);
  await xDelay(745);

  await xDoChangeDir(0);
  await xDelay(744);
  await xDoKeyPress(6, 181);
  await xDelay(747);

  await xDoChangeDir(2);
  await xDelay(744);
  await xDoKeyPress(6, 184);
  await xDelay(642);

  await xDoPickUp();
  await xDelay(610);
  await xDoUseSlot(0);
  await xDelay(1020);

  await xDoChangeDir(1);
  await xDelay(744);
  await xDoKeyPress(6, 182);
  await xDelay(743);

  await xDoChangeDir(0);
  await xDelay(744);
  await xDoKeyPress(6, 180);
  await xDelay(746);

  await xDoChangeDir(2);
  await xDelay(744);
  await xDoKeyPress(6, 183);
  await xDelay(744);

  await xDoDropSlot(1, 1);
  await xDelay(610);
  await xDoChangeDir(1);
  await xDelay(744);

  xGoing[116] = false;
}

criarBot({ chave: 'repair', nome: 'Repair Bot', cmd: '/repair', skills: ['repairing'], reparo: false, intervalo: 300,
  aoDesligar: (bot) => { xGoing[116] = false; xDoKeyUp(6); },
  passo: () => RepairBot() });

function xGetCarawayAmt() {
    for (i in ui_container.children) {
        if (ui_container.children[0].children[i] != undefined) {
            if (ui_container.children[0].children[i].t != undefined) {
                if (ui_container.children[0].children[i].t.indexOf('Slowed') != -1) {
                    return parseInt(ui_container.children[0].children[i].t.replace(/[^\d.]/g, '')) / 100;
                }
            }
        }
    }
}

function xGetEffctByName(nam) {
    for (i in ui_container.children) {
        if (ui_container.children[0].children[i] != undefined) {
            if (ui_container.children[0].children[i].t != undefined) {
                if (ui_container.children[0].children[i].t.indexOf(nam) != -1) {
                    return i;
                }
            }
        }
    }
}

async function xEffct() {
    if (!myself || game_state !== 2) return;
    if (xGoing[109] === true) return;

    const temMob   = xTemp[13] !== undefined && xTemp[13] !== myself;
    const emCombate = xRecentCombat;
    if (temMob || emCombate) return;

    xGoing[109] = true;

    const amt = xGetCarawayAmt();
    if (amt >= 1) {
        for (let i = 0; i < Math.round(amt); i++) {
            if (xGetCarawayAmt() > 0) {
                if (xGetSlotByID(77) !== undefined) {
                    await xDoUseSlotByID(xGetSlotByID(77));
                    await xDelay(50);
                }
            }
        }
        await xDelay(1000);
    }

    xGoing[109] = false;
}

dsk.effct = { enabled: false };

dsk.setCmd('/effct', () => {
    dsk.effct.enabled = !dsk.effct.enabled;
    dsk.localMsg(`Auto Caraway: ${dsk.effct.enabled ? 'Ativado' : 'Desativado'}`, dsk.effct.enabled ? '#5f5' : '#f55');

    if (dsk.effct.enabled) {
        (async function loop() {
            while (dsk.effct.enabled) {
                if (game_state === 2) await xEffct();
                await xDelay(500);
            }
        })();
    } else {
        xGoing[109] = false;
    }
});

function xGetMobByPos(x, y) {
  for (let i in mobs.items) {
    const mob = mobs.items[i];
    if (mob && mob.x === x && mob.y === y) return mob;
  }
  return undefined;
}

async function KillMobsNearMe() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[120] === true) return;
  xGoing[120] = true;

  const originalDir = myself.dir;

  const adjacentes = [
    { x: myself.x,     y: myself.y - 1, dir: 0 },
    { x: myself.x,     y: myself.y + 1, dir: 2 },
    { x: myself.x + 1, y: myself.y,     dir: 1 },
    { x: myself.x - 1, y: myself.y,     dir: 3 },
  ];

  for (const { x, y, dir } of adjacentes) {
    const mob = xGetMobByPos(x, y);
    if (!mob || mob === myself || xPlyrTest(mob)) continue;

    mobNearMe = true;

    if (target.id !== mob.id) {
      target.id = mob.id;
      send({ type: 't', t: mob.id });
    }

    await xDoChangeDir(dir);
    await xDoKeyPress(6, 200);
    await xDelay(300);

    if (myself.dir !== originalDir) {
      await xDoChangeDir(originalDir);
    }

    target.id = me;

    xGoing[120] = false;
    return;
  }

  mobNearMe = false;
  xGoing[120] = false;
}

dsk.autokill = { enabled: false };

dsk.setCmd('/autokill', () => {
  dsk.autokill.enabled = !dsk.autokill.enabled;

  if (dsk.autokill.enabled) {
    dsk.localMsg('AutoKill: Ativado', '#5f5');
    (async function loop() {
      while (dsk.autokill.enabled) {
        await KillMobsNearMe();
        await xDelay(1500);
      }
    })();
  } else {
    xGoing[120] = false;
    target.id = me;
    mobNearMe = false;
    dsk.localMsg('AutoKill: Desativado', '#f55');
  }
});

(function () {
  let cpPanel = null;

  const cp = {
    get visible() { return !!cpPanel; },
    set visible(v) { if (!v && cpPanel) removePanel(); else if (v && !cpPanel) createPanel(); },
  };
  dsk.colorPicker = cp;

  let _h = 300, _s = 0.7, _v = 0.8, _a = 1.0;
  let _savedColors = [];

  function hsvToHex(h, s, v) {
    let r, g, b;
    const i = Math.floor(h / 60) % 6;
    const f = h / 60 - Math.floor(h / 60);
    const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
    switch (i) {
      case 0: r=v; g=t; b=p; break; case 1: r=q; g=v; b=p; break;
      case 2: r=p; g=v; b=t; break; case 3: r=p; g=q; b=v; break;
      case 4: r=t; g=p; b=v; break; case 5: r=v; g=p; b=q; break;
    }
    return [r,g,b].map(x => Math.round(x*255).toString(16).padStart(2,'0')).join('');
  }

  function hexToHsv(hex) {
    hex = hex.replace('#','');
    if (hex.length !== 6) return null;
    const r = parseInt(hex.slice(0,2),16)/255;
    const g = parseInt(hex.slice(2,4),16)/255;
    const b = parseInt(hex.slice(4,6),16)/255;
    const max = Math.max(r,g,b), min = Math.min(r,g,b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = ((g - b)/d + 6) % 6 * 60;
      else if (max === g) h = ((b - r)/d + 2) * 60;
      else h = ((r - g)/d + 4) * 60;
    }
    return { h, s: max === 0 ? 0 : d/max, v: max };
  }

  function hueColor(h) {
    return '#' + hsvToHex(h, 1, 1);
  }

  function createPanel() {
    if (cpPanel) { removePanel(); return; }

    cpPanel = document.createElement('div');
    Object.assign(cpPanel.style, {
      position: 'fixed', top: '60px', left: '50%', transform: 'translateX(-50%)',
      width: '260px', background: '#11171d', border: '1px solid #555',
      borderRadius: '12px', boxShadow: '0 12px 32px rgba(0,0,0,0.8)',
      zIndex: '99998', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '12px 12px 0 0', cursor: 'move', borderBottom: '1px solid #2c3a46',
    });
    const titleEl = document.createElement('span');
    titleEl.textContent = '🎨 Color Picker';
    Object.assign(titleEl.style, { color: '#01ffe6', fontWeight: 'bold', fontSize: '13px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, { background:'none', border:'none', color:'#aaa', cursor:'pointer', fontSize:'15px', padding:'0 2px' });
    closeBtn.onclick = () => removePanel();
    header.appendChild(titleEl); header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown',  _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault();
      dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - cpPanel.getBoundingClientRect().left;
      oy = _xy.y - cpPanel.getBoundingClientRect().top;
      cpPanel.style.transform = 'none';
    }
    window.addEventListener('mousemove',  _onDragMove);
    window.addEventListener('touchmove',  _onDragMove, { passive: false });
    window.addEventListener('mouseup',  _onDragEnd);
    window.addEventListener('touchend', _onDragEnd);
    function _onDragMove(e) { if (!dragging) return; const _xy = _getXY(e); cpPanel.style.left = (_xy.x - ox) + 'px'; cpPanel.style.top = (_xy.y - oy) + 'px'; }
    function _onDragEnd() { dragging = false; }

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '10px' });

    const svCanvas = document.createElement('canvas');
    svCanvas.width = 236; svCanvas.height = 150;
    Object.assign(svCanvas.style, { width:'100%', height:'150px', borderRadius:'8px', cursor:'crosshair', display:'block' });

    let svDragging = false;
    const svCircle = document.createElement('div');
    Object.assign(svCircle.style, {
      position:'absolute', width:'14px', height:'14px', borderRadius:'50%',
      border:'2px solid #fff', boxShadow:'0 0 3px rgba(0,0,0,0.8)',
      transform:'translate(-50%,-50%)', pointerEvents:'none',
      boxSizing:'border-box',
    });

    const svWrap = document.createElement('div');
    Object.assign(svWrap.style, { position:'relative' });
    svWrap.appendChild(svCanvas);
    svWrap.appendChild(svCircle);

    function drawSV() {
      const ctx = svCanvas.getContext('2d');
      const W = svCanvas.width, H = svCanvas.height;

      const gradH = ctx.createLinearGradient(0,0,W,0);
      gradH.addColorStop(0,'#fff');
      gradH.addColorStop(1, '#'+hsvToHex(_h,1,1));
      ctx.fillStyle = gradH;
      ctx.fillRect(0,0,W,H);

      const gradV = ctx.createLinearGradient(0,0,0,H);
      gradV.addColorStop(0,'rgba(0,0,0,0)');
      gradV.addColorStop(1,'rgba(0,0,0,1)');
      ctx.fillStyle = gradV;
      ctx.fillRect(0,0,W,H);

      const px = _s * W, py = (1-_v) * H;
      svCircle.style.left = px + 'px';
      svCircle.style.top  = py + 'px';
    }

    function svFromEvent(e) {
      const rect = svCanvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      _s = Math.max(0, Math.min(1, (cx - rect.left) / rect.width));
      _v = Math.max(0, Math.min(1, 1 - (cy - rect.top) / rect.height));
      updateAll();
    }

    svCanvas.addEventListener('mousedown',  e => { svDragging = true; svFromEvent(e); });
    svCanvas.addEventListener('touchstart', e => { e.preventDefault(); svDragging = true; svFromEvent(e); }, { passive: false });
    svCanvas.addEventListener('touchstart', e => { svDragging = true; svFromEvent(e); e.preventDefault(); }, {passive:false});
    window.addEventListener('mousemove', e => { if (svDragging) svFromEvent(e); });
    window.addEventListener('touchmove', e => { if (svDragging) { e.preventDefault(); svFromEvent(e); } }, { passive: false });
    window.addEventListener('touchmove', e => { if (svDragging) svFromEvent(e); }, {passive:false});
    window.addEventListener('mouseup', () => { svDragging = false; });
    window.addEventListener('touchend', () => { svDragging = false; });

    const hueCanvas = document.createElement('canvas');
    hueCanvas.width = 236; hueCanvas.height = 16;
    Object.assign(hueCanvas.style, { width:'100%', height:'16px', borderRadius:'8px', cursor:'pointer', display:'block' });

    const hueThumb = document.createElement('div');
    Object.assign(hueThumb.style, {
      position:'absolute', width:'18px', height:'18px', borderRadius:'50%',
      border:'2px solid #fff', boxShadow:'0 0 4px rgba(0,0,0,0.8)',
      transform:'translate(-50%,-50%)', top:'50%', pointerEvents:'none',
      boxSizing:'border-box',
    });

    const hueWrap = document.createElement('div');
    Object.assign(hueWrap.style, { position:'relative', margin:'2px 0' });
    hueWrap.appendChild(hueCanvas);
    hueWrap.appendChild(hueThumb);

    let hueDragging = false;

    function drawHue() {
      const ctx = hueCanvas.getContext('2d');
      const grad = ctx.createLinearGradient(0,0,hueCanvas.width,0);
      for (let i=0;i<=6;i++) grad.addColorStop(i/6, `hsl(${i*60},100%,50%)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0,0,hueCanvas.width,hueCanvas.height);
      hueThumb.style.left = (_h / 360) * 100 + '%';
      hueThumb.style.background = hueColor(_h);
    }

    function hueFromEvent(e) {
      const rect = hueCanvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      _h = Math.max(0, Math.min(360, ((cx - rect.left) / rect.width) * 360));
      updateAll();
    }

    hueCanvas.addEventListener('mousedown',  e => { hueDragging = true; hueFromEvent(e); });
    hueCanvas.addEventListener('touchstart', e => { e.preventDefault(); hueDragging = true; hueFromEvent(e); }, { passive: false });
    hueCanvas.addEventListener('touchstart', e => { hueDragging = true; hueFromEvent(e); e.preventDefault(); }, {passive:false});
    window.addEventListener('mousemove', e => { if (hueDragging) hueFromEvent(e); });
    window.addEventListener('touchmove', e => { if (hueDragging) { e.preventDefault(); hueFromEvent(e); } }, { passive: false });
    window.addEventListener('touchmove', e => { if (hueDragging) hueFromEvent(e); }, {passive:false});
    window.addEventListener('mouseup', () => { hueDragging = false; });
    window.addEventListener('touchend', () => { hueDragging = false; });

    const alphaCanvas = document.createElement('canvas');
    alphaCanvas.width = 236; alphaCanvas.height = 16;
    Object.assign(alphaCanvas.style, { width:'100%', height:'16px', borderRadius:'8px', cursor:'pointer', display:'block' });

    const alphaThumb = document.createElement('div');
    Object.assign(alphaThumb.style, {
      position:'absolute', width:'18px', height:'18px', borderRadius:'50%',
      border:'2px solid #fff', boxShadow:'0 0 4px rgba(0,0,0,0.8)',
      transform:'translate(-50%,-50%)', top:'50%', pointerEvents:'none',
      boxSizing:'border-box',
    });

    const alphaWrap = document.createElement('div');
    Object.assign(alphaWrap.style, { position:'relative', margin:'2px 0' });
    alphaWrap.appendChild(alphaCanvas);
    alphaWrap.appendChild(alphaThumb);

    let alphaDragging = false;

    function drawAlpha() {
      const ctx = alphaCanvas.getContext('2d');
      const W = alphaCanvas.width, H = alphaCanvas.height;

      ctx.clearRect(0,0,W,H);
      const sq = 8;
      for (let x=0;x<W;x+=sq) for (let y=0;y<H;y+=sq) {
        ctx.fillStyle = ((x/sq+y/sq)%2===0) ? '#ccc' : '#fff';
        ctx.fillRect(x,y,sq,sq);
      }
      const hex = hsvToHex(_h,_s,_v);
      const grad = ctx.createLinearGradient(0,0,W,0);
      grad.addColorStop(0, `rgba(${parseInt(hex.slice(0,2),16)},${parseInt(hex.slice(2,4),16)},${parseInt(hex.slice(4,6),16)},0)`);
      grad.addColorStop(1, `#${hex}`);
      ctx.fillStyle = grad;
      ctx.fillRect(0,0,W,H);
      alphaThumb.style.left = _a * 100 + '%';
      alphaThumb.style.background = `rgba(${parseInt(hex.slice(0,2),16)},${parseInt(hex.slice(2,4),16)},${parseInt(hex.slice(4,6),16)},${_a})`;
    }

    function alphaFromEvent(e) {
      const rect = alphaCanvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      _a = Math.max(0, Math.min(1, (cx - rect.left) / rect.width));
      updateAll();
    }

    alphaCanvas.addEventListener('mousedown',  e => { alphaDragging = true; alphaFromEvent(e); });
    alphaCanvas.addEventListener('touchstart', e => { e.preventDefault(); alphaDragging = true; alphaFromEvent(e); }, { passive: false });
    alphaCanvas.addEventListener('touchstart', e => { alphaDragging = true; alphaFromEvent(e); e.preventDefault(); }, {passive:false});
    window.addEventListener('mousemove', e => { if (alphaDragging) alphaFromEvent(e); });
    window.addEventListener('touchmove', e => { if (alphaDragging) { e.preventDefault(); alphaFromEvent(e); } }, { passive: false });
    window.addEventListener('touchmove', e => { if (alphaDragging) alphaFromEvent(e); }, {passive:false});
    window.addEventListener('mouseup', () => { alphaDragging = false; });
    window.addEventListener('touchend', () => { alphaDragging = false; });

    const previewRow = document.createElement('div');
    Object.assign(previewRow.style, { display:'flex', gap:'8px', alignItems:'center' });

    const preview = document.createElement('div');
    Object.assign(preview.style, {
      width:'44px', height:'44px', borderRadius:'50%',
      border:'2px solid #555', flexShrink:'0',
      backgroundImage: 'linear-gradient(45deg,#ccc 25%,transparent 25%,transparent 75%,#ccc 75%),linear-gradient(45deg,#ccc 25%,transparent 25%,transparent 75%,#ccc 75%)',
      backgroundSize: '12px 12px', backgroundPosition: '0 0, 6px 6px',
    });

    const previewInner = document.createElement('div');
    Object.assign(previewInner.style, { width:'100%', height:'100%', borderRadius:'50%' });
    preview.appendChild(previewInner);

    const hexInput = document.createElement('input');
    hexInput.type = 'text'; hexInput.maxLength = 7;
    Object.assign(hexInput.style, {
      flex:'1', padding:'8px 10px', borderRadius:'20px',
      border:'1px solid #555', background:'#0b1015',
      color:'#fff', fontSize:'13px', fontFamily:'monospace',
      outline:'none', textAlign:'center',
    });
    hexInput.addEventListener('change', () => {
      const hex = hexInput.value.replace('#','');
      const hsv = hexToHsv(hex);
      if (hsv) { _h=hsv.h; _s=hsv.s; _v=hsv.v; updateAll(); }
    });

    previewRow.appendChild(preview); previewRow.appendChild(hexInput);

    const applyBtn = document.createElement('button');
    applyBtn.textContent = '✅ Aplicar Cor no Jogo';
    Object.assign(applyBtn.style, {
      width:'100%', padding:'8px 0', borderRadius:'8px',
      border:'1px solid #5f5', background:'#1a2e1a',
      color:'#5f5', cursor:'pointer', fontFamily:'"Segoe UI", Verdana, sans-serif',
      fontSize:'12px', fontWeight:'bold',
    });
    applyBtn.onmouseenter = () => applyBtn.style.background = '#2a4e2a';
    applyBtn.onmouseleave = () => applyBtn.style.background = '#1a2e1a';
    applyBtn.onclick = () => {
      const hex = hsvToHex(_h,_s,_v);
      _originalSend({ type: 'chat', data: `/color ${hex}` });
      dsk.localMsg(`Color: #${hex}`, `#${hex}`);
    };

    const paletteLabel = document.createElement('div');
    paletteLabel.textContent = 'Paleta salva:';
    Object.assign(paletteLabel.style, { color:'#888', fontSize:'10px' });

    const paletteRow = document.createElement('div');
    Object.assign(paletteRow.style, { display:'flex', flexWrap:'wrap', gap:'5px' });

    function renderPalette() {
      paletteRow.innerHTML = '';

      const addBtn = document.createElement('button');
      addBtn.textContent = '+';
      Object.assign(addBtn.style, {
        width:'28px', height:'28px', borderRadius:'50%', border:'2px dashed #555',
        background:'transparent', color:'#888', cursor:'pointer', fontSize:'16px',
        display:'flex', alignItems:'center', justifyContent:'center', flexShrink:'0',
      });
      addBtn.onclick = () => {
        const hex = hsvToHex(_h,_s,_v);
        if (!_savedColors.includes('#'+hex)) {
          _savedColors.push('#'+hex);
          if (_savedColors.length > 16) _savedColors.shift();
          renderPalette();
        }
      };
      paletteRow.appendChild(addBtn);

      _savedColors.forEach((col, idx) => {
        const dot = document.createElement('div');
        Object.assign(dot.style, {
          width:'28px', height:'28px', borderRadius:'50%',
          background: col, border:'2px solid #333',
          cursor:'pointer', flexShrink:'0', position:'relative',
        });
        dot.title = col;
        dot.onclick = () => {
          const hsv = hexToHsv(col.replace('#',''));
          if (hsv) { _h=hsv.h; _s=hsv.s; _v=hsv.v; updateAll(); }
        };
        dot.addEventListener('contextmenu', e => {
          e.preventDefault();
          _savedColors.splice(idx, 1);
          renderPalette();
        });
        paletteRow.appendChild(dot);
      });
    }

    function updateAll() {
      drawSV(); drawHue(); drawAlpha();
      const hex = hsvToHex(_h,_s,_v);
      const r = parseInt(hex.slice(0,2),16);
      const g = parseInt(hex.slice(2,4),16);
      const b = parseInt(hex.slice(4,6),16);
      previewInner.style.background = `rgba(${r},${g},${b},${_a})`;
      hexInput.value = '#' + hex;
    }

    body.appendChild(svWrap);
    body.appendChild(hueWrap);
    body.appendChild(alphaWrap);
    body.appendChild(previewRow);
    body.appendChild(applyBtn);
    body.appendChild(paletteLabel);
    body.appendChild(paletteRow);

    cpPanel.appendChild(header);
    cpPanel.appendChild(body);
    document.body.appendChild(cpPanel);

    renderPalette();

    requestAnimationFrame(() => {
      svCanvas.width = svCanvas.offsetWidth || 236;
      updateAll();
    });
  }

  function removePanel() { if (cpPanel) { cpPanel.remove(); cpPanel = null; } }

  dsk.setCmd('/colorpicker', () => {
    if (cpPanel) {
      removePanel();
      dsk.localMsg('Color Picker: Fechado', '#f55');
    } else {
      createPanel();
      dsk.localMsg('Color Picker: Aberto', '#5f5');
    }
  });
})();

dsk.sheep = { enabled: false };

async function SheepRun() {
  if (dskPaused || !myself || game_state !== 2) return;

  const totalGates = 22;
  const firstGateX = myself.x + 1;
  const gateY      = myself.y;

  let sheepToolSlot = 0;

  async function checkAndSwapTool() {
    if (inv[0]?.equip !== 2) return;

    sheepToolSlot++;
    if (!inv[sheepToolSlot]?.sprite) {
      dsk.localMsg('Sheep: sem mais ferramentas!', '#f55');
      dsk.sheep.enabled = false;
      return;
    }

    dsk.localMsg(`Sheep: trocando para slot ${sheepToolSlot + 1}...`, '#ff0');
    await xDoSwapSlot(1, sheepToolSlot + 1);
    await xDelay(400);
    await xDoUseSlot(0);
    await xDelay(500);
  }

  if (inv[0]?.equip === 0) {
    await xDoUseSlot(0);
    await xDelay(500);
  }

  dsk.localMsg(`Sheep: iniciando 22 gates a partir de X=${firstGateX}`, '#0ff');

  for (let i = 0; i < totalGates; i++) {
    if (!dsk.sheep.enabled) return;

    const gateX   = firstGateX + i;
    const isFirst = i === 0;
    const isLast  = i === totalGates - 1;

    await xDoMove(gateX, gateY);
    await xDelay(600);

    await xDoChangeDir(1);
    await xDelay(300);
    await xDoKeyPress(6, 190);
    await xDelay(500);

    if (!isFirst && !isLast) {
      await xDoChangeDir(2);
      await xDelay(400);
      for (let j = 0; j < 5; j++) {
        if (!dsk.sheep.enabled) return;
                await checkAndSwapTool();
        await xDoKeyPress(6, 190);
        await xDelay(800);
      }
      await xDoChangeDir(0);
      await xDelay(400);
      for (let j = 0; j < 5; j++) {
        if (!dsk.sheep.enabled) return;
                await checkAndSwapTool();
        await xDoKeyPress(6, 190);
        await xDelay(800);
      }
      await xDoChangeDir(1);
      await xDelay(500);
    }
  }

  await xDoMove(myself.x + 1, myself.y);
  await xDelay(500);
  await xDoMove(151, 289);
  await xDelay(3000);
  for (let j = 0; j < 19; j++) {
    if (!dsk.sheep.enabled) return;
        await xDoChangeDir(0);
        await xDelay(500);
    await xDoKeyPress(6, 180);
    await xDelay(800);
        await xDoMove(myself.x - 1, myself.y);
        await xDelay(800);
  }
  await xDoChangeDir(0);
  await xDelay(500);
  await xDoKeyPress(6, 180);
  await xDelay(800);
  await xDoMove(132, 283);
  await xDelay(5000);
  for (let j = 0; j < 19; j++) {
    if (!dsk.sheep.enabled) return;
        await xDoChangeDir(2);
        await xDelay(500);
    await xDoKeyPress(6, 180);
    await xDelay(800);
        await xDoMove(myself.x + 1, myself.y);
        await xDelay(800);
  }
  await xDoChangeDir(2);
  await xDelay(500);
  await xDoKeyPress(6, 180);
  await xDelay(800);
  await xDoMove(141, 283);
  await xDelay(5000);
  await xDoMove(130, 286);
  await xDelay(5000);
  await xDoDropByID(0, 984);
  await xDelay(400);
  await xDoDropByID(0, 984);
  await xDelay(400);
  await xDoUseSlotByID(xGetSlotByID(719));
  await xDelay(400);
  await xDoMove(myself.x, myself.y + 1);
  await xDelay(400);
  await xDoChangeDir(0);
  await xDelay(400);
  for (let j = 0; j < 9; j++) {
    if (!dsk.sheep.enabled) return;
    await xDoKeyPress(6, 180);
    await xDelay(800);
  }
  await xDoMove(myself.x, myself.y - 1);
  await xDelay(400);
  await xDoPickUp();
  await xDelay(400);
  await xDoPickUp();
  await xDelay(400);
  await xDoUseSlotByID(xGetSlotByID(984));
  await xDelay(400);
  await xDoChangeDir(1);
  await xDelay(400);
  await xDoPickUp();
  await xDelay(400);
  await xDoDropByID(0, 919);
  await xDelay(400);

  dsk.localMsg('Sheep: ciclo completo! Aguardando 20min...', '#5f5');
}

criarBot({ chave: 'sheep', nome: 'Sheep Bot', cmd: '/sheep', reparo: false, intervalo: 200,
  passo: async (bot) => {
    await SheepRun();
    for (let min = 20; min > 0 && bot.enabled; min--) {
      dsk.localMsg(`Sheep: próximo ciclo em ${min} min...`, '#ff0');
      for (let s = 0; s < 60 && bot.enabled; s++) await xDelay(1000);
    }
  } });

dsk.wood = { enabled: false };

async function xRepairItemWood() {
  if (!myself || game_state !== 2) return;
  if (inv[0]?.equip !== 2) return;

  const kitSlot = xGetSlotByID(719);
  if (kitSlot === undefined) {
    dsk.localMsg('Wood: Sem Repair Kit!', '#f55');
    return;
  }

  const savedDir = myself.dir;
  const savedY   = myself.y;

  await xDoDropSlot(1, 1);
  await xDelay(350);
  await xDoUseSlotByID(kitSlot);
  await xDelay(350);

  if (savedDir === 1 || savedDir === 2) {

    await xDoMove(myself.x, savedY - 1);
    await xDelay(500);
    await xDoChangeDir(2);
    await xDelay(300);
    for (let i = 0; i < 6; i++) {
      await xDoKeyPress(6, 200);
      await xDelay(800);
    }
    await xDoMove(myself.x, savedY);
    await xDelay(500);
    await xDoPickUp();
    if (savedDir === 1) await xDoChangeDir(1);

  } else {

    await xDoMove(myself.x, savedY + 1);
    await xDelay(500);
    await xDoChangeDir(0);
    await xDelay(300);
    for (let i = 0; i < 6; i++) {
      await xDoKeyPress(6, 200);
      await xDelay(800);
    }
    await xDoMove(myself.x, savedY);
    await xDelay(400);
    await xDoPickUp();
    if (savedDir === 3) await xDoChangeDir(3);
  }

  await xDelay(300);
  await xDoUseSlot(0);
  await xDelay(300);
}

async function xRepairItemX2Wood() {
  if (!myself || game_state !== 2) return;
  if (inv[0]?.equip !== 2) return;

  const kitSlot = xGetSlotByID(719);
  if (kitSlot === undefined) {
    dsk.localMsg('Wood: Sem Repair Kit (X2)!', '#f55');
    return;
  }

  const savedDir = myself.dir;
  const savedY   = myself.y;

  await xDoDropSlot(1, 1);
  await xDelay(350);
  await xDoUseSlotByID(kitSlot);
  await xDelay(350);

  if (savedDir === 2) {

    await xDoMove(myself.x, savedY - 1);
    await xDelay(500);
    await xDoChangeDir(2);
    await xDelay(300);
    for (let i = 0; i < 6; i++) {
      await xDoKeyPress(6, 200);
      await xDelay(500);
    }
    await xDoMove(myself.x, savedY);
    await xDelay(500);
    await xDoPickUp();

  } else {

    await xDoMove(myself.x, savedY + 1);
    await xDelay(500);
    await xDoChangeDir(0);
    await xDelay(300);
    for (let i = 0; i < 6; i++) {
      await xDoKeyPress(6, 200);
      await xDelay(800);
    }
    await xDoMove(myself.x, savedY);
    await xDelay(500);
    await xDoPickUp();
    if (savedDir === 1) await xDoChangeDir(1);
    if (savedDir === 3) await xDoChangeDir(3);

  }

  await xDelay(300);
  await xDoUseSlot(0);
  await xDelay(300);
}

function xQtdMadeira() {
  let n = 0;
  for (const k in item_data) {
    const it = item_data[k];
    if (it && WOOD_IDS.includes(it.spr)) n += Number(it.qty) || 1;
  }
  return n;
}
async function xWoodPasso(x, y) {
  if (myself.x === x && myself.y === y) return true;
  await xDoMove(x, y);
  for (let i = 0; i < 12 && (myself.x !== x || myself.y !== y); i++) await xDelay(150);
  return myself.x === x && myself.y === y;
}
async function xWoodRecolher() {
  for (let i = 0; i < 20; i++) {
    const n = xQtdMadeira();
    await xDoPickUp();
    await xDelay(400);
    if (xQtdMadeira() <= n) break;
  }
}
async function xWoodDepositar() {
  const casa = { x: myself.x, y: myself.y };
  const antes = xQtdMadeira();
  let saiu = false;
  if (await xWoodPasso(casa.x - 1, casa.y)) {
    saiu = true;
    await xWoodRecolher();
    if (await xWoodPasso(casa.x - 2, casa.y)) await xWoodRecolher();
  } else {
    await xWoodRecolher();
  }
  await xDoChangeDir(saiu ? 1 : 3);
  await xDelay(400);
  const recolhidas = Math.max(0, xQtdMadeira() - antes);
  const total = xQtdMadeira();
  for (const id of WOOD_IDS) {
    for (let i = 0; i < 10 && xGetSlotByID(id) !== undefined; i++) {
      const slot = xGetSlotByID(id);
      await xDoDropByID(0, id);
      await xDelay(400);
      if (xGetSlotByID(id) === slot) break;
    }
  }
  if (total) dsk.localMsg(`Wood: recolhi ${recolhidas} madeira(s) do chão, larguei ${total - xQtdMadeira()}`, '#2ee6a6');
  if (saiu && myself.x === casa.x - 2 && await xWoodPasso(casa.x - 2, casa.y - 1)) {
    await xDoChangeDir(1);
    await xDelay(300);
    return 'cima';
  }
  if (saiu) {
    if (myself.x <= casa.x - 2) await xWoodPasso(casa.x - 1, casa.y);
    if (!(await xWoodPasso(casa.x, casa.y))) await xMoveTo(casa.x, casa.y, { timeout: 6000 });
  }
  await xDoChangeDir(3);
  await xDelay(300);
  return 'volta';
}

async function FarmWood() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (xGoing[118] === true) return;
  xGoing[118] = true;

  const seedR = objects.items.find(el => el?.name?.includes('Seed') && el.x === myself.x + 1 && el.y === myself.y);
  const seedL = objects.items.find(el => el?.name?.includes('Seed') && el.x === myself.x - 1 && el.y === myself.y);
  if (seedR && myself.dir === 1) { xGoing[118] = false; return; }
  if (seedL && myself.dir === 3) { xGoing[118] = false; return; }

   if (inv[0]?.equip === 2) {
    const onGate = objects.items.find(el =>
      el?.name === 'Tribe Gate' && el.x === myself.x && el.y === myself.y
    );
    if (onGate) {
      await xDoMove(myself.x - 1, myself.y);
      await xDelay(500);
          await xDoChangeDir(1);
          await xDelay(400);
      await xRepairItemX2Wood();
    } else {
      await xRepairItemWood();
    }
    xGoing[118] = false;
    return;
   }

  const gateRight = objects.items.find(el => el?.name === 'Tribe Gate' && el.x === myself.x + 1 && el.y === myself.y);
  if (gateRight) {
    await xDelay(400);
    await xDoChangeDir(1);
        await xDelay(400);
    await xDoKeyPress(6, 200);
    await xDelay(200);
  }

  const pinecone = item_data.find(el => el?.n?.includes('Pinecone'));

  if (myself.dir === 1) {
    const treeR = objects.items.find(el => el &&
      (el.name.includes('Tree') || el.name.includes('Bush') || el.name.includes('Rock')) &&
      el.x === myself.x + 1 && el.y === myself.y
    );
    if (treeR) {
      await xDoKeyPress(6, 200);
    } else {
      await xDelay(200);
      await xDoMove(myself.x + 1, myself.y);
          await xDelay(400);
      await xDoPickUp();
          await xDelay(300);
      if (pinecone) await xDoUseSlot(pinecone.slot);
    }
  }

  else if (myself.dir === 3) {
    const gateToRight = objects.items.find(el => el?.name === 'Tribe Gate' && el.x === myself.x + 1 && el.y === myself.y);
    if (gateToRight) {
      await xDelay(200);
      await xDoChangeDir(1);
    } else {
      const treeL = objects.items.find(el => el &&
        (el.name.includes('Tree') || el.name.includes('Bush') || el.name.includes('Rock')) &&
        el.x === myself.x - 1 && el.y === myself.y
      );
      if (treeL) {
        await xDoKeyPress(6, 200);
      } else {
        await xDelay(200);
        await xDoMove(myself.x - 1, myself.y);
                await xDelay(400);
        await xDoPickUp();
                await xDelay(300);
        if (pinecone) await xDoUseSlot(pinecone.slot);
      }
    }
  }

  const animalGateR = objects.items.find(el => el?.name === 'Animal Gate' && el.x === myself.x + 1 && el.y === myself.y);
  if (animalGateR && myself.dir === 1) {
    await xDelay(200);
    await xDoChangeDir(2);
        await xDelay(200);
  }

  if (myself.dir === 2) {
    const treeD = objects.items.find(el => el &&
      (el.name.includes('Tree') || el.name.includes('Bush') || el.name.includes('Rock')) &&
      el.x === myself.x && el.y === myself.y + 1
    );
    if (treeD) {
      await xDoKeyPress(6, 200);
      await xDelay(200);
    } else {
          await xDoMove(myself.x, myself.y + 1);
      await xDelay(400);
      await xDoPickUp();
          await xDelay(300);
      if (pinecone) await xDoUseSlot(pinecone.slot);
      await xDoChangeDir(3);
    }
  }

  const gateLeft = objects.items.find(el => el?.name === 'Tribe Gate' && el.x === myself.x - 1 && el.y === myself.y);
  if (gateLeft && myself.dir === 3) {
    await xDelay(500);
    await xDoKeyPress(6, 200);
    await xDelay(500);
    if (await xWoodDepositar() === 'cima') { xGoing[118] = false; return; }
    await xDelay(500);
    await xDoChangeDir(0);
    await xDelay(500);
    await xDoKeyPress(6, 200);
    await xDelay(500);
    await xDoChangeDir(1);
  }

  xGoing[118] = false;
}

criarBot({ chave: 'wood', nome: 'Wood Farm', cmd: '/wood', reparo: false, intervalo: 400,
  aoDesligar: () => { xGoing[118] = false; },
  passo: () => FarmWood() });

function retnum(str) {
  const match = str.match(/\((\d)\)/);
  return match ? parseInt(match[1]) : 0;
}

function whatChatHas(text) {
  for (let i in jv.chat_box.lines) {
    if (jv.chat_box.lines[i].text.indexOf(text) !== -1) {
      return jv.chat_box.lines[i].text;
    }
  }
  return '';
}

function xGetItemByPos(x, y) {
  for (let i in objects.items) {
    const obj = objects.items[i];
    if (obj && obj.can_pickup === 1 && obj.x === x && obj.y === y) {
      return obj;
    }
  }
  return undefined;
}

function checkPosition(n) {
  return xMovingNow;
}

function sortTransformLetter(str) {
  let result = '';
  const matches = str.match(/\b(\w+)\((\d)\)/g) || [];
  for (const m of matches) {
    const parts = m.match(/\b(\w+)\((\d)\)/);
    result += parts[1].charAt(0).toUpperCase();
  }
  return result;
}

function sortTransformNumber(str) {
  const matches = str.match(/\b(\w+)\((\d)\)/g) || [];
  const count = matches.length;
  let sum = 0;
  for (const m of matches) {
    const parts = m.match(/\b(\w+)\((\d)\)/);
    sum += parseInt(parts[2]);
  }
  return count * 3 - sum;
}

function sortGeneratePermutationsLetters(str) {
  const results = [];
  function permute(s, start) {
    if (start === s.length) { results.push(s); return; }
    for (let i = start; i < s.length; i++) {
      const arr = s.split('');
      [arr[start], arr[i]] = [arr[i], arr[start]];
      permute(arr.join(''), start + 1);
    }
  }
  permute(str, 0);
  return results;
}

const SORT_RUNAS = ['Ancient', 'Stained', 'Glowing', 'Radiant', 'Humming'];
const sortCfg = {
  item: localStorage.getItem('dsk_sort_item') ?? 'Noble Jacket',
  raio: Math.min(15, Math.max(2, Number(localStorage.getItem('dsk_sort_raio')) || 8)),
  pilhas: (() => { try { return JSON.parse(localStorage.getItem('dsk_sort_pilhas') || '{}') || {}; } catch (_) { return {}; } })(),
};
delete sortCfg.pilhas.sem;
dsk.sortCfg = sortCfg;
const sortSalvar = () => { try { localStorage.setItem('dsk_sort_pilhas', JSON.stringify(sortCfg.pilhas)); } catch (_) {} };

function sortPilhaDe(linha) {
  let melhor = null;
  for (const m of String(linha || '').matchAll(/(Ancient|Stained|Glowing|Radiant|Humming)\s*\((\d+)\)/gi)) {
    const r = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase();
    const n = Math.min(5, parseInt(m[2], 10));
    if (!melhor || n > melhor.n || (n === melhor.n && SORT_RUNAS.indexOf(r) < SORT_RUNAS.indexOf(melhor.r))) melhor = { r, n };
  }
  return melhor ? melhor.r + melhor.n : 'sem';
}
function sortNomePilha(k) { return k === 'sem' ? 'Sem runa' : k.replace(/(\d)$/, ' ($1)'); }
function sortEhPilha(x, y) { return Object.values(sortCfg.pilhas).some(p => p && p.x === x && p.y === y); }
function sortProximo(e) {
  const filtro = sortCfg.item.trim().toLowerCase();
  const agora = Date.now();
  let melhor = null, md = Infinity;
  for (const o of objects.items) {
    if (!o || o.can_pickup !== 1) continue;
    if (filtro && !(o.name || '').toLowerCase().includes(filtro)) continue;
    if (xGetDistance(e.inicio.x, e.inicio.y, o.x, o.y) > sortCfg.raio) continue;
    if (sortEhPilha(o.x, o.y)) continue;
    if (e.descarte && e.descarte[o.x + ',' + o.y]) continue;
    if (e.pular[o.x + ',' + o.y] > agora) continue;
    const d = xGetDistance(myself.x, myself.y, o.x, o.y);
    if (d < md) { md = d; melhor = o; }
  }
  return melhor;
}
function sortLadoLivre(o) {
  const op = [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 1], [-2, 1], [2, -1], [-2, -1]];
  const temItem = (x, y) => objects.items.some(i => i && i.can_pickup === 1 && i.x === x && i.y === y);
  let reserva = null;
  for (const [dx, dy] of op) {
    const x = o.x + dx, y = o.y + dy;
    if (occupied(x, y) !== 0 || sortEhPilha(x, y)) continue;
    if (!temItem(x, y)) return { x, y };
    if (!reserva) reserva = { x, y };
  }
  return reserva;
}
async function sortVestirELer() {
  await xDoClearChat('You wear the');
  await xDoUseSlot(0);
  for (let i = 0; i < 15; i++) {
    const linha = whatChatHas('You wear the');
    if (linha) { await xDoClearChat('You wear the'); return linha; }
    await xDelay(200);
  }
  return '';
}

criarBot({ chave: 'sort', nome: 'Sort Fooders', cmd: '/sort', reparo: false, intervalo: 300,
  aoLigar: (bot, e) => {
    if (!SORT_RUNAS.some(r => [1, 2, 3, 4, 5].some(n => sortCfg.pilhas[r + n]))) {
      dsk.localMsg('Sort Fooders: marque as pilhas no painel primeiro', '#f55');
      return false;
    }
    e.pular = {};
    e.descarte = {};
  },
  detalhe: () => `(pegando ${sortCfg.item || 'qualquer item'} até ${sortCfg.raio} tiles daqui)`,
  passo: async (bot, e) => {
    if (!e.inicio) e.inicio = { x: myself.x, y: myself.y };
    if (inv[0]?.sprite === undefined) {
      const alvo = sortProximo(e);
      if (!alvo) {
        if (myself.x !== e.inicio.x || myself.y !== e.inicio.y) await xMoveTo(e.inicio.x, e.inicio.y, { timeout: 10000 });
        bot.avisar('nada mais para separar perto do início, esperando', '#9cf', 60000);
        return;
      }
      if (!(await xMoveTo(alvo.x, alvo.y, { timeout: 8000 }))) { e.pular[alvo.x + ',' + alvo.y] = Date.now() + 60000; return; }
      await xDoPickUp();
      await xDelay(600);
      if (inv[0]?.sprite === undefined) { e.pular[alvo.x + ',' + alvo.y] = Date.now() + 60000; return; }
      e.pegou = { x: alvo.x, y: alvo.y };
      e.linha = await sortVestirELer();
    } else if (e.linha === undefined) {
      if (inv[0].equip === 1) { await xDoUseSlot(0); await xDelay(500); }
      e.linha = await sortVestirELer();
    }
    const chave = sortPilhaDe(e.linha);
    let dest = chave === 'sem' ? null : sortCfg.pilhas[chave];
    if (!dest) {
      if (chave !== 'sem') bot.avisar(`${sortNomePilha(chave)} sem lugar marcado, larguei do lado`, '#fa5', 30000);
      if (!e.lixo) {
        e.lixo = sortLadoLivre(e.pegou || myself);
        if (!e.lixo) { bot.avisar('sem espaço livre do lado para largar', '#f55', 15000); return; }
        e.descarte[e.lixo.x + ',' + e.lixo.y] = 1;
      }
      dest = e.lixo;
    }
    if (!(await xMoveTo(dest.x, dest.y, { timeout: 15000 }))) {
      if (dest === e.lixo) e.lixo = null;
      bot.avisar(`não consegui chegar em ${dest.x}, ${dest.y}`, '#f55', 15000);
      return;
    }
    await xDelay(300);
    await xDoDropSlot(1, 1);
    await xDelay(700);
    if (inv[0]?.sprite !== undefined) { bot.avisar('não consegui largar o item', '#f55', 15000); return; }
    dsk.localMsg(`Sort: ${sortNomePilha(chave)}`, '#9cf');
    e.linha = undefined;
    await xMoveTo(e.inicio.x, e.inicio.y, { timeout: 10000 });
  } });

dsk.sortPainel = skMiniPainel('skymer-sort', 'Sort Fooders', 'filtro', (corpo, el) => {
  const ligar = skBotaoLigar(el, '/sort', () => !!dsk.sort.enabled);
  const linItem = el('div', 'p-lin');
  const inItem = el('input'); inItem.type = 'text'; inItem.value = sortCfg.item; inItem.style.width = '130px'; inItem.style.textAlign = 'left';
  inItem.placeholder = 'digite ou escolha';
  const lista = el('datalist'); lista.id = 'skymer-sort-itens';
  inItem.setAttribute('list', lista.id);
  const encherLista = () => {
    const nomes = new Set(['Noble Jacket', 'Friar Robe', 'Spindle']);
    if (skNoJogo()) for (const o of objects.items) if (o && o.can_pickup === 1 && o.name && xGetDistance(myself.x, myself.y, o.x, o.y) <= 15) nomes.add(o.name);
    lista.replaceChildren(...[...nomes].sort().map(n => { const op = el('option'); op.value = n; return op; }));
  };
  encherLista();
  inItem.addEventListener('focus', encherLista);
  inItem.onchange = () => { sortCfg.item = inItem.value.trim(); localStorage.setItem('dsk_sort_item', sortCfg.item); };
  linItem.append(el('span', null, 'Item que ele pega'), inItem, lista);
  const linRaio = el('div', 'p-lin');
  const inRaio = el('input'); inRaio.type = 'number'; inRaio.min = '2'; inRaio.max = '15'; inRaio.value = sortCfg.raio;
  inRaio.onchange = () => {
    const n = parseInt(inRaio.value, 10);
    if (n >= 2 && n <= 15) { sortCfg.raio = n; localStorage.setItem('dsk_sort_raio', String(n)); }
    inRaio.value = sortCfg.raio;
  };
  linRaio.append(el('span', null, 'Busca até (tiles do início)'), inRaio);

  const cx = el('div', 'p-caixa');
  cx.append(el('div', 'p-info', 'Pilhas: fique no tile e clique para marcar. Verde = marcada.'));
  const grade = el('div');
  grade.style.cssText = 'display:grid;grid-template-columns:auto repeat(5,1fr);gap:4px;align-items:center';
  const botoes = {};
  grade.append(el('span'));
  SORT_RUNAS.forEach(r => { const h = el('span', 'p-info', r); h.style.cssText = 'text-align:center;font-size:10px;overflow:hidden;text-overflow:ellipsis'; grade.append(h); });
  const marcarPilha = k => {
    if (!skNoJogo()) return;
    sortCfg.pilhas[k] = { x: myself.x, y: myself.y };
    sortSalvar();
    pintar();
  };
  [1, 2, 3, 4, 5].forEach(n => {
    const nm = el('span', 'p-info', 'Nv ' + n); nm.style.paddingRight = '4px';
    grade.append(nm);
    SORT_RUNAS.forEach(r => {
      const k = r + n;
      const b = el('button', 'p-b', String(n));
      b.style.padding = '0'; b.style.height = '28px';
      b.onclick = () => marcarPilha(k);
      botoes[k] = b;
      grade.append(b);
    });
  });
  const linSem = el('div', 'p-btns');
  const bGrade = el('button', 'p-b', 'Montar grade daqui');
  bGrade.title = 'Você fica no canto de cima à esquerda, igual ao painel: cada runa vira uma coluna para a direita e os níveis 1 a 5 para baixo.';
  bGrade.onclick = () => {
    if (!skNoJogo()) return;
    const x0 = myself.x, y0 = myself.y;
    SORT_RUNAS.forEach((r, i) => [1, 2, 3, 4, 5].forEach(n => { sortCfg.pilhas[r + n] = { x: x0 + i, y: y0 + n - 1 }; }));
    delete sortCfg.pilhas.sem;
    sortSalvar();
    pintar();
    dsk.localMsg('Sort: grade de pilhas montada a partir daqui', '#9cf');
  };
  const bLimpar = el('button', 'p-b', 'Limpar');
  bLimpar.onclick = () => { sortCfg.pilhas = {}; sortSalvar(); pintar(); };
  linSem.append(bGrade, bLimpar);
  cx.append(grade, linSem);
  function pintar() {
    Object.entries(botoes).forEach(([k, b]) => {
      const p = sortCfg.pilhas[k];
      b.classList.toggle('sel', !!p);
      b.title = `${sortNomePilha(k)}: ${p ? p.x + ', ' + p.y : 'não marcada'}`;
    });
  }
  pintar();
  const info = el('div', 'p-info');
  const cxVer = el('div', 'p-caixa');
  cxVer.append(el('div', 'p-info', 'O que ele está vendo'), info);
  corpo.append(ligar, linItem, linRaio, cx, cxVer,
    el('div', 'p-info', 'Slot 1 vazio. Ligue em cima do monte: ele pega o item mais perto (menos os que já estão nas pilhas), veste, lê as runas e leva para a pilha da runa de maior nível. Empate de nível vai na ordem Ancient, Stained, Glowing, Radiant, Humming. Sem runa: escolhe um lugar livre dois passos ao lado do primeiro que pegou e larga todos os sem runa sempre ali, sem pegar de novo. Depois volta ao início.'));
  return () => {
    ligar.atualizar();
    if (!skNoJogo()) { info.textContent = 'Entre no jogo para detectar.'; return; }
    const e = dsk.sort.estado || {};
    const ini = e.inicio || { x: myself.x, y: myself.y };
    const filtro = sortCfg.item.trim().toLowerCase();
    const n = objects.items.filter(o => o && o.can_pickup === 1 && (!filtro || (o.name || '').toLowerCase().includes(filtro))
      && xGetDistance(ini.x, ini.y, o.x, o.y) <= sortCfg.raio && !sortEhPilha(o.x, o.y) && !(e.descarte && e.descarte[o.x + ',' + o.y])).length;
    const marcadas = Object.keys(sortCfg.pilhas).length;
    info.classList.toggle('ruim', !marcadas);
    info.textContent = `${n} item(ns) para separar perto · ${marcadas} de 26 pilhas marcadas${inv[0]?.sprite !== undefined ? ' · slot 1 ocupado' : ''}`;
  };
});
dsk.setCmd('/sortconfig', () => dsk.sortPainel());

dsk.mine = { enabled: false, targetName: undefined };
window.xMiningActive = false;

async function xMineNearby() {
  if (xMiningActive) return;
  if (dskPaused || !myself || game_state !== 2) return;

  const targetNames = ['Rock', 'Shiny Rock'];
  let mineTarget = undefined;

  for (let i in objects.items) {
    const obj = objects.items[i];
    if (!obj || obj.can_pickup !== 0) continue;
    if (!targetNames.includes(obj.name)) continue;

    const dist = xGetDistance(obj.x, obj.y, myself.x, myself.y);
    if (dist >= 6) continue;

    if (!mineTarget ||
        dist < xGetDistance(mineTarget.x, mineTarget.y, myself.x, myself.y)) {
      mineTarget = obj;
    }
  }

  if (!mineTarget) return;

  xMiningActive = true;

  dsk.follow.enabled = false;
  _originalSend({ type: 'chat', data: `/follow ${dsk.mine.targetName}` });
  await xDelay(500);

  const sides = [
    { x: mineTarget.x + 1, y: mineTarget.y,     dir: 3 },
    { x: mineTarget.x - 1, y: mineTarget.y,     dir: 1 },
    { x: mineTarget.x,     y: mineTarget.y + 1, dir: 0 },
    { x: mineTarget.x,     y: mineTarget.y - 1, dir: 2 },
  ];

  let bestSide = undefined;
  for (const side of sides) {
    await xGetCanMove(side.x, side.y);
    if (xCanMov) {
      if (!bestSide ||
          xGetDistance(side.x, side.y, myself.x, myself.y) <
          xGetDistance(bestSide.x, bestSide.y, myself.x, myself.y)) {
        bestSide = side;
      }
    }
  }

  if (!bestSide) {
    dsk.localMsg('Mine: sem lado acessível', '#f55');
    xMiningActive = false;
    dsk.follow.enabled = true;
    _originalSend({ type: 'chat', data: `/follow ${dsk.mine.targetName}` });
    return;
  }

  await xDelay(800);
  await xDoMove(bestSide.x, bestSide.y);
  await xDelay(5000);

  await xDoChangeDir(bestSide.dir);
  await xDelay(500);

  dsk.localMsg(`Mine: minerando ${mineTarget.name}`, '#0ff');
  xDoKeyDown(6);

  const tx = mineTarget.x;
  const ty = mineTarget.y;
  const tn = mineTarget.name;

  while (true) {
    await xDelay(500);
    if (dskPaused || !dsk.mine.enabled) break;
    var stillExists = false;
    for (var j in objects.items) {
      var o = objects.items[j];
      if (o && o.name === tn && o.x === tx && o.y === ty) {
        stillExists = true;
        break;
      }
    }
    if (!stillExists) break;
  }

  xDoKeyUp(6);
  await xDelay(500);

  if (dsk.mine.enabled) {
    dsk.follow.enabled = true;
    dsk.follow.targetName = dsk.mine.targetName;
    _originalSend({ type: 'chat', data: `/follow ${dsk.mine.targetName}` });
    dsk.localMsg(`Mine: concluído, seguindo ${dsk.mine.targetName}`, '#5f5');
  }

  xMiningActive = false;
}

dsk.setCmd('/mine', (args) => {

  if (args && args.trim() !== '') {
    dsk.mine.targetName = args.trim();
  }

  if (!dsk.mine.targetName) {
    dsk.localMsg('Mine: defina um alvo! Ex: /mine Mandoka', '#f55');
    return;
  }

  dsk.mine.enabled = !dsk.mine.enabled;

  if (dsk.mine.enabled) {
    xMiningActive = false;
    dsk.follow.enabled = true;
    dsk.follow.targetName = dsk.mine.targetName;
    _originalSend({ type: 'chat', data: `/follow ${dsk.mine.targetName}` });
    dsk.localMsg(`Mine Bot: Ativado | Alvo: ${dsk.mine.targetName}`, '#5f5');

    (async function loop() {
      while (dsk.mine.enabled) {
        if (!xMiningActive) await xMineNearby();
        await xDelay(1000);
      }
    })();

  } else {
    xMiningActive = false;
    dsk.follow.enabled = false;
    xDoKeyUp(6);
    _originalSend({ type: 'chat', data: `/follow ${dsk.mine.targetName}` });
    dsk.localMsg('Mine Bot: Desativado', '#f55');
  }
});

(function () {
  const EMOJIS = [
    '😀','😁','😂','🤣','😃','😄','😅','😆','😉','😊',
    '😋','😎','😍','🥰','😘','😗','😙','😚','🙂','🤗',
    '🤔','🤨','😐','😑','😶','🙄','😏','😣','😥','😮',
    '🤐','😯','😪','😫','🥱','😴','😌','😛','😜','😝',
    '🤤','😒','😓','😔','😕','🙃','🤑','😲','☹️','🙁',
    '😖','😞','😟','😤','😢','😭','😦','😧','😨','😩',
    '🤯','😬','😰','😱','🥵','🥶','😳','🤪','😵','😡',
    '😠','🤬','😷','🤒','🤕','🤢','🤮','🤧','😇','🥳',
    '🥸','🤠','🤡','🤥','🤫','🤭','🧐','😈','👿','👹',
    '👺','💀','☠️','👻','👽','👾','🤖','💩','😺','😸',
    '👍','👎','👌','🤌','✌️','🤞','🤟','🤘','🤙','👈',
    '👉','👆','👇','☝️','👋','🤚','🖐️','✋','🖖','🤏',
    '💪','🦾','🖕','✍️','🙏','🤝','👏','🙌','🤲','🫶',
    '❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔',
    '❤️‍🔥','💕','💞','💓','💗','💖','💘','💝','💟','☮️',
    '🔥','💥','✨','⭐','🌟','💫','🎉','🎊','🎈','🏆',
    '🥇','🎯','🎮','🕹️','🎲','🧩','♟️','🃏','🎴','🀄',
    '⚽','🏀','🏈','⚾','🥎','🏐','🏉','🎾','🏸','🏓',
    '💰','💵','💸','💎','👑','🔑','🗝️','🔓','🔒','🛡️',
    '⚔️','🗡️','🔫','🪃','🏹','🛠️','⛏️','🪚','🔧','🔨',
    '💊','🩹','🩺','🧬','🔬','🔭','💉','🧪','🧫','🧲',
    '🌈','☀️','🌤️','⛅','🌦️','🌧️','⛈️','🌩️','❄️','☃️',
    '🌊','💧','🫧','🌀','🌪️','🌫️','🌸','🌺','🌻','🌹',
    '🍎','🍊','🍋','🍇','🍓','🫐','🍉','🍑','🥭','🍍',
    '🍕','🍔','🌮','🌯','🍜','🍣','🍦','🎂','🍫','☕',
    '😻','😼','😽','🙀','😿','😾','🐶','🐱','🐭','🐹',
    '🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸',
  ];

  let panel = null;
  let toast = null;
  let searchTerm = '';

  function showToast(emoji) {
    if (toast) toast.remove();
    toast = document.createElement('div');
    toast.textContent = `${emoji} copiado! Cole com Ctrl+V no chat`;
    Object.assign(toast.style, {
      position:      'fixed',
      bottom:        '130px',
      left:          '50%',
      transform:     'translateX(-50%)',
      background:    '#2ee6a6',
      color:         '#fff',
      padding:       '7px 16px',
      borderRadius:  '20px',
      fontSize:      '13px',
      fontFamily:    'sans-serif',
      fontWeight:    'bold',
      zIndex:        '100000',
      pointerEvents: 'none',
      boxShadow:     '0 4px 12px rgba(0,0,0,0.4)',
      opacity:       '1',
      transition:    'opacity 0.4s',
    });
    document.body.appendChild(toast);
    setTimeout(() => { if (toast) toast.style.opacity = '0'; }, 1200);
    setTimeout(() => { if (toast) { toast.remove(); toast = null; } }, 1700);
  }

  function sendEmoji(emoji) {
    navigator.clipboard.writeText(emoji)
      .then(() => showToast(emoji))
      .catch(() => {

        const ta = document.createElement('textarea');
        ta.value = emoji;
        Object.assign(ta.style, { position: 'fixed', opacity: '0' });
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast(emoji);
      });
  }

  function createPanel() {
    if (panel) { removePanel(); return; }

    panel = document.createElement('div');
    panel.id = 'dsk-emoji-panel';
    Object.assign(panel.style, {
      position:      'fixed',
      bottom:        '70px',
      left:          '50%',
      transform:     'translateX(-50%)',
      width:         '340px',
      maxHeight:     '420px',
      background:    '#11171d',
      border:        '1px solid #2c3a46',
      borderRadius:  '12px',
      boxShadow:     '0 8px 32px rgba(0,0,0,0.6)',
      zIndex:        '99999',
      display:       'flex',
      flexDirection: 'column',
      overflow:      'hidden',
      fontFamily:    'sans-serif',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'space-between',
      padding:        '10px 12px 6px',
      borderBottom:   '1px solid #333',
    });
    const title = document.createElement('span');
    title.textContent = '😀 Clique no emoji para copiar → Cole com Ctrl+V';
    Object.assign(title.style, { color: '#aaa', fontSize: '11px' });

    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      background: 'none', border: 'none', color: '#aaa',
      cursor: 'pointer', fontSize: '16px', padding: '0 4px',
    });
    closeBtn.onclick = () => removePanel();
    header.appendChild(title);
    header.appendChild(closeBtn);

    const searchWrap = document.createElement('div');
    Object.assign(searchWrap.style, { padding: '8px 12px' });
    const searchInput = document.createElement('input');
    searchInput.placeholder = '🔍 Buscar...';
    Object.assign(searchInput.style, {
      width:        '100%',
      boxSizing:    'border-box',
      padding:      '6px 10px',
      borderRadius: '8px',
      border:       '1px solid #2c3a46',
      background:   '#1b242d',
      color:        '#fff',
      fontSize:     '13px',
      outline:      'none',
    });
    searchInput.oninput = () => {
      searchTerm = searchInput.value.toLowerCase();
      renderEmojis();
    };
    searchWrap.appendChild(searchInput);

    const grid = document.createElement('div');
    grid.id = 'dsk-emoji-grid';
    Object.assign(grid.style, {
      display:   'flex',
      flexWrap:  'wrap',
      gap:       '4px',
      padding:   '6px 12px 12px',
      overflowY: 'auto',
      maxHeight: '300px',
    });

    panel.appendChild(header);
    panel.appendChild(searchWrap);
    panel.appendChild(grid);
    document.body.appendChild(panel);

    renderEmojis();

    setTimeout(() => {
      document.addEventListener('mousedown', outsideClick);
    }, 100);
  }

  function renderEmojis() {
    const grid = document.getElementById('dsk-emoji-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const filtered = searchTerm
      ? EMOJIS.filter(e => e.includes(searchTerm))
      : EMOJIS;

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.textContent = 'Nenhum emoji encontrado';
      Object.assign(empty.style, { color: '#888', fontSize: '13px', padding: '8px' });
      grid.appendChild(empty);
      return;
    }

    filtered.forEach(emoji => {
      const btn = document.createElement('button');
      btn.textContent = emoji;
      btn.title = 'Clique para copiar';
      Object.assign(btn.style, {
        background:   'none',
        border:       '1px solid transparent',
        borderRadius: '6px',
        fontSize:     '22px',
        cursor:       'pointer',
        padding:      '4px',
        lineHeight:   '1',
        transition:   'background 0.1s, border-color 0.1s',
      });
      btn.onmouseenter = () => {
        btn.style.background  = '#1b242d';
        btn.style.borderColor = '#555';
      };
      btn.onmouseleave = () => {
        btn.style.background  = 'none';
        btn.style.borderColor = 'transparent';
      };
      btn.onclick = (e) => {
        e.stopPropagation();
        sendEmoji(emoji);
      };
      grid.appendChild(btn);
    });
  }

  function removePanel() {
    document.removeEventListener('mousedown', outsideClick);
    if (panel) { panel.remove(); panel = null; }
    searchTerm = '';
  }

  function outsideClick(e) {
    if (panel && !panel.contains(e.target)) removePanel();
  }

  dsk.setCmd('/emoji', () => {
    if (panel) removePanel(); else createPanel();
  });

})();

var autoSpeedHack = false;
var speedHackInterval2 = null;
var botaoSpeedVisible = false;

jv.botaoMenu2 = jv.Button.create(713, 360, 20, 'SP', ui_container, 20);
jv.botaoMenu2.visible = false;

jv.botaoMenu2.on_click = function () {
    if (!autoSpeedHack) {
        autoSpeedHack = true;
        speedHackInterval2 = setInterval(() => {
            myself.cur_speed = 130;
            last_dest = 9e10;
        }, 5);
    } else {
        autoSpeedHack = false;
        clearInterval(speedHackInterval2);
        speedHackInterval2 = null;
    }
};

dsk.setCmd('/sp', () => {
    botaoSpeedVisible = !botaoSpeedVisible;
    jv.botaoMenu2.visible = botaoSpeedVisible;
    dsk.localMsg(`Speed Button: ${botaoSpeedVisible ? 'Visível' : 'Escondido'}`, botaoSpeedVisible ? '#5f5' : '#f55');
});

var hubBtnVisible = localStorage.getItem('dsk_hubbtn') !== '0';

(function () {
  const st = document.createElement('style');
  st.textContent = `#skymer-btn{position:fixed;z-index:99998;display:flex;align-items:center;gap:8px;height:34px;padding:0 12px 0 4px;border-radius:var(--sk-r3);background:var(--sk-panel);border:1px solid var(--sk-borda);box-shadow:0 8px 20px -8px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.04);color:var(--sk-t1);font:650 12px var(--sk-fonte);cursor:pointer;user-select:none;touch-action:none;opacity:var(--sk-op);transition:border-color var(--sk-t),opacity var(--sk-t),box-shadow var(--sk-t)}
#skymer-btn:hover{opacity:1;border-color:rgba(50,230,196,.5);box-shadow:0 8px 22px -8px rgba(50,230,196,.45)}
#skymer-btn .l{width:26px;height:26px;display:grid;place-items:center}
#skymer-btn b{color:var(--sk-ac);font-weight:650}`;
  document.head.appendChild(st);
  const btn = document.createElement('div');
  btn.id = 'skymer-btn';
  btn.title = 'Abrir o Skymer Mod (arraste para mudar de lugar)';
  const logo = document.createElement('span'); logo.className = 'l';
  logo.innerHTML = SK.emblema(26);
  const txt = document.createElement('span'); txt.innerHTML = 'Skymer <b>Mod</b>';
  btn.append(logo, txt);
  let pos = null;
  try { pos = JSON.parse(localStorage.getItem('dsk_hubbtn_pos') || 'null'); } catch (_) {}
  const colocar = (x, y) => {
    btn.style.left = Math.min(Math.max(0, x), window.innerWidth - 110) + 'px';
    btn.style.top = Math.min(Math.max(0, y), window.innerHeight - 30) + 'px';
  };
  colocar(pos?.x ?? 8, pos?.y ?? Math.round(window.innerHeight * 0.55));
  let ini = null, moveu = false;
  btn.addEventListener('pointerdown', e => {
    const r = btn.getBoundingClientRect();
    ini = { x: e.clientX, y: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top };
    moveu = false;
    btn.setPointerCapture(e.pointerId);
  });
  btn.addEventListener('pointermove', e => {
    if (!ini) return;
    if (!moveu && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < 5) return;
    moveu = true;
    colocar(e.clientX - ini.ox, e.clientY - ini.oy);
  });
  btn.addEventListener('pointerup', () => {
    if (!ini) return;
    ini = null;
    if (moveu) {
      const r = btn.getBoundingClientRect();
      try { localStorage.setItem('dsk_hubbtn_pos', JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch (_) {}
    } else {
      dsk.commands['/hub']();
    }
  });
  window.addEventListener('resize', () => {
    const r = btn.getBoundingClientRect();
    colocar(r.left, r.top);
  });
  btn.style.display = hubBtnVisible ? 'flex' : 'none';
  document.body.appendChild(btn);
  jv.botaoHub = {
    get visible() { return btn.style.display !== 'none'; },
    set visible(v) { btn.style.display = v ? 'flex' : 'none'; },
  };
})();

dsk.setCmd('/menu', () => {
  hubBtnVisible = !hubBtnVisible;
  jv.botaoHub.visible = hubBtnVisible;
  try { localStorage.setItem('dsk_hubbtn', hubBtnVisible ? '1' : '0'); } catch (_) {}
  dsk.localMsg(`Botão Skymer Mod: ${hubBtnVisible ? 'Visível' : 'Escondido'}`, hubBtnVisible ? '#5f5' : '#f55');
});

(function () {
  let painelJ = null;
  let intervalo = null;

  const CENAS = {
    newbi: `<defs><linearGradient id="skc-n1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d4a3a"/><stop offset="1" stop-color="#2f7a4d"/></linearGradient></defs>
<rect width="200" height="96" fill="url(#skc-n1)"/>
<circle cx="122" cy="20" r="9" fill="#f6e7a6" opacity=".8"/>
<path d="M0 62 Q40 44 80 58 T160 52 T200 56 V96 H0z" fill="#245c3c"/>
<path d="M0 74 Q50 62 100 72 T200 70 V96 H0z" fill="#3f9a57"/>
<rect y="84" width="200" height="12" fill="#2f7d45"/>
<g fill="#174a2e"><path d="M24 76 l12-30 12 30z"/><path d="M30 60 l6-22 6 22z"/><rect x="34" y="76" width="4" height="8" fill="#5a3a22"/></g>
<g fill="#1c5a36"><path d="M140 78 l14-34 14 34z"/><path d="M147 60 l7-24 7 24z"/><rect x="152" y="78" width="4" height="8" fill="#5a3a22"/></g>
<g fill="#226a3f"><path d="M70 80 l9-22 9 22z"/><rect x="77" y="80" width="3" height="6" fill="#5a3a22"/><path d="M176 82 l8-18 8 18z"/></g>
<g fill="#9be37a"><rect x="96" y="86" width="2" height="4"/><rect x="100" y="84" width="2" height="6"/><rect x="58" y="88" width="2" height="3"/><rect x="120" y="87" width="2" height="4"/></g>
<g fill="#f6d16b"><rect x="110" y="82" width="3" height="3"/><rect x="48" y="85" width="3" height="3" fill="#f39ab4"/></g>`,
    wcave: `<defs><linearGradient id="skc-w1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1426"/><stop offset="1" stop-color="#16294a"/></linearGradient><radialGradient id="skc-w2" cx=".5" cy=".7" r=".5"><stop offset="0" stop-color="#6aa9ff" stop-opacity=".45"/><stop offset="1" stop-color="#6aa9ff" stop-opacity="0"/></radialGradient></defs>
<rect width="200" height="96" fill="url(#skc-w1)"/>
<ellipse cx="100" cy="74" rx="90" ry="36" fill="url(#skc-w2)"/>
<path d="M0 0 H200 V10 L188 26 L180 10 L168 30 L156 12 L140 22 L128 8 L112 28 L100 10 L86 24 L72 8 L58 30 L44 12 L30 24 L18 8 L8 20 L0 10z" fill="#0a111f"/>
<path d="M0 80 Q30 70 60 78 T120 76 T200 80 V96 H0z" fill="#101d33"/>
<g fill="#6aa9ff"><path d="M78 82 l8-34 8 34z"/><path d="M92 82 l6-22 6 22z" fill="#9cc7ff"/><path d="M66 82 l5-16 5 16z" fill="#4c8fe8"/></g>
<g fill="#7fb8ff" opacity=".9"><path d="M140 84 l6-24 6 24z"/><path d="M151 84 l4-14 4 14z" fill="#b8d8ff"/></g>
<g fill="#a78bfa" opacity=".85"><path d="M28 86 l5-18 5 18z"/><path d="M36 86 l3-10 3 10z"/></g>
<g fill="#d5e9ff"><rect x="86" y="54" width="2" height="2"/><rect x="146" y="64" width="2" height="2"/><rect x="118" y="40" width="1.5" height="1.5"/><rect x="50" y="46" width="1.5" height="1.5"/></g>`,
    cemetery: `<defs><linearGradient id="skc-c1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1433"/><stop offset="1" stop-color="#3a2a63"/></linearGradient></defs>
<rect width="200" height="96" fill="url(#skc-c1)"/>
<circle cx="122" cy="26" r="12" fill="#e9e3ff"/><circle cx="128" cy="22" r="10" fill="#2a1f4a"/>
<g fill="#e9e3ff" opacity=".7"><rect x="30" y="14" width="2" height="2"/><rect x="70" y="26" width="1.5" height="1.5"/><rect x="110" y="10" width="2" height="2"/><rect x="182" y="40" width="1.5" height="1.5"/></g>
<path d="M0 70 Q50 60 100 68 T200 66 V96 H0z" fill="#241a40"/>
<rect y="80" width="200" height="16" fill="#1b1430"/>
<g fill="#5b4f86"><path d="M30 82 v-18 a8 8 0 0 1 16 0 v18z"/><path d="M118 84 v-14 a7 7 0 0 1 14 0 v14z"/><path d="M160 84 v-20 a9 9 0 0 1 18 0 v20z"/></g>
<g fill="#7d6fb0"><rect x="76" y="54" width="5" height="30"/><rect x="68" y="62" width="21" height="5"/></g>
<g fill="#3a305c"><rect x="35" y="70" width="6" height="2"/><rect x="166" y="70" width="6" height="2"/></g>
<path d="M0 86 Q40 80 80 86 T160 84 T200 86 V96 H0z" fill="#a78bfa" opacity=".14"/>`,
    snake: `<defs><linearGradient id="skc-s1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2b14"/><stop offset="1" stop-color="#34481f"/></linearGradient></defs>
<rect width="200" height="96" fill="url(#skc-s1)"/>
<g fill="#5a5a3a"><rect x="40" y="40" width="120" height="8"/><rect x="48" y="32" width="104" height="8" fill="#6b6b45"/><rect x="60" y="22" width="80" height="10" fill="#7a7a50"/></g>
<g fill="#6b6b45"><rect x="50" y="48" width="10" height="34"/><rect x="140" y="48" width="10" height="34"/><rect x="95" y="48" width="10" height="34" fill="#5a5a3a"/></g>
<rect x="88" y="24" width="24" height="6" fill="#a3d65c" opacity=".55"/>
<ellipse cx="100" cy="86" rx="70" ry="9" fill="#7fbf3a" opacity=".75"/>
<ellipse cx="100" cy="86" rx="52" ry="5" fill="#b9ec6c" opacity=".55"/>
<g fill="#c8f07a" opacity=".8"><circle cx="72" cy="82" r="1.5"/><circle cx="124" cy="84" r="2"/><circle cx="104" cy="80" r="1"/></g>
<path d="M14 88 q10 -10 20 0 t20 0 q6 -6 10 -2" stroke="#a3d65c" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="64" cy="86" r="2.4" fill="#a3d65c"/>
<path d="M150 90 q8 -8 16 0 t16 0" stroke="#86b84a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    snow: `<defs><linearGradient id="skc-sn1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3c5a"/><stop offset="1" stop-color="#4f86a8"/></linearGradient></defs>
<rect width="200" height="96" fill="url(#skc-sn1)"/>
<path d="M0 66 L36 30 L58 50 L92 18 L130 56 L156 36 L200 70 V96 H0z" fill="#2c5a7a"/>
<path d="M36 30 L46 40 L40 40 L30 36z M92 18 L104 30 L96 28 L86 32 L80 30z M156 36 L166 44 L158 44 L150 42z" fill="#e6f6ff"/>
<path d="M0 78 Q50 68 100 76 T200 74 V96 H0z" fill="#d7eef8"/>
<rect y="88" width="200" height="8" fill="#eef9ff"/>
<g fill="#25526e"><path d="M30 86 l10-24 10 24z"/><path d="M150 88 l9-22 9 22z"/><path d="M168 88 l6-14 6 14z"/></g>
<g fill="#f2fbff"><path d="M36 70 l4-8 4 8z"/><path d="M155 72 l4-7 4 7z"/></g>
<g fill="#ffffff"><rect x="20" y="14" width="2" height="2"/><rect x="64" y="26" width="2" height="2"/><rect x="118" y="10" width="2" height="2"/><rect x="178" y="22" width="2" height="2"/><rect x="140" y="62" width="1.5" height="1.5"/><rect x="84" y="56" width="1.5" height="1.5"/></g>`,
    ssd: `<defs><linearGradient id="skc-d1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e98a4a"/><stop offset=".6" stop-color="#f3c27a"/><stop offset="1" stop-color="#f6d79a"/></linearGradient></defs>
<rect width="200" height="96" fill="url(#skc-d1)"/>
<circle cx="128" cy="36" r="15" fill="#fff1c4" opacity=".9"/>
<path d="M0 64 Q40 50 90 62 T200 56 V96 H0z" fill="#d99a4e"/>
<g fill="#b8743a"><rect x="30" y="38" width="9" height="30"/><rect x="27" y="34" width="15" height="5"/><rect x="58" y="46" width="9" height="22"/><rect x="55" y="42" width="15" height="5"/><rect x="34" y="28" width="30" height="6" opacity=".0"/></g>
<path d="M78 70 v-22 a12 12 0 0 1 24 0 v22 h-6 v-20 a6 6 0 0 0 -12 0 v20z" fill="#c4823f"/>
<rect x="104" y="60" width="10" height="8" fill="#b8743a"/>
<path d="M0 76 Q60 62 120 74 T200 70 V96 H0z" fill="#e8b766"/>
<path d="M0 86 Q50 78 110 86 T200 84 V96 H0z" fill="#f2cc84"/>
<g stroke="#c98a45" stroke-width="1" opacity=".55" fill="none"><path d="M20 82 q20 -4 40 0"/><path d="M120 90 q24 -4 48 0"/></g>
<g fill="#7a8f3a"><rect x="168" y="62" width="5" height="18"/><rect x="163" y="66" width="3" height="8"/><rect x="163" y="66" width="5" height="3"/><rect x="174" y="70" width="3" height="6"/><rect x="171" y="70" width="5" height="3"/></g>`,
  };

  const AREAS = [
    { id: 'newbi', nome: 'Newbi', sub: 'Floresta inicial', cor: '#68C879', icone: 'broto', cfg: '/newbiconfig', play: '/newbi', on: () => !!dsk.myst?.enabled },
    { id: 'wcave', nome: 'WCave', sub: 'Caverna de cristais', cor: '#6AA9FF', icone: 'gema', cfg: '/wcaveconfig', play: '/wcave', on: () => !!dsk.wcave?.enabled },
    { id: 'cemetery', nome: 'Cemetery', sub: 'Cemitério noturno', cor: '#A78BFA', icone: 'caveira', cfg: '/cemeteryconfig', play: '/cemetery', on: () => !!dsk.cemetery?.enabled },
    { id: 'snake', nome: 'Snake Pit', sub: 'Templo venenoso', cor: '#A3D65C', icone: 'cobra', cfg: '/snakepitconfig', play: '/snakepit', on: () => !!dsk.snakepit?.enabled },
    { id: 'snow', nome: 'Snow', sub: 'Montanhas geladas', cor: '#8BDCF5', icone: 'floco', cfg: '/snowconfig', play: '/snow', on: () => !!dsk.snow?.enabled },
    { id: 'ssd', nome: 'SSD Hunt', sub: 'Ruínas do deserto', cor: '#E5B65B', icone: 'sol', cfg: '/ssdhuntconfig', play: '/ssdhunt', on: () => !!dsk.ssdhunt?.enabled },
  ];

  const CSS_HUNT = `
#skymer-hunt-hub .hh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:10px}
#skymer-hunt-hub .hh-card{--c:#32E6C4;position:relative;border-radius:var(--sk-r3);background:var(--sk-elev);border:1px solid var(--sk-borda2);overflow:hidden;display:flex;flex-direction:column;transition:border-color var(--sk-t),transform var(--sk-t),box-shadow var(--sk-t)}
#skymer-hunt-hub .hh-card:hover{border-color:color-mix(in srgb,var(--c) 45%,transparent);transform:translateY(-2px);box-shadow:0 10px 24px -12px color-mix(in srgb,var(--c) 60%,transparent)}
#skymer-hunt-hub .hh-card.on{border-color:color-mix(in srgb,var(--c) 70%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--c) 35%,transparent),0 10px 26px -12px color-mix(in srgb,var(--c) 70%,transparent)}
#skymer-hunt-hub .hh-arte{position:relative;height:92px;overflow:hidden}
#skymer-hunt-hub .hh-arte svg{display:block;width:100%;height:100%}
#skymer-hunt-hub .hh-arte::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,var(--sk-elev) 100%)}
#skymer-hunt-hub .hh-tag{position:absolute;top:8px;left:8px;z-index:1;display:flex;align-items:center;gap:5px;font-size:10.5px;font-weight:700;letter-spacing:.4px;padding:3px 8px;border-radius:20px;background:rgba(8,12,18,.72);color:var(--sk-t2)}
#skymer-hunt-hub .hh-tag::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--sk-t3)}
#skymer-hunt-hub .hh-card.on .hh-tag{color:var(--c)}
#skymer-hunt-hub .hh-card.on .hh-tag::before{background:var(--c);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 30%,transparent)}
#skymer-hunt-hub .hh-ic{position:absolute;top:8px;right:8px;z-index:1;width:26px;height:26px;border-radius:var(--sk-r2);display:grid;place-items:center;color:var(--c);background:rgba(8,12,18,.72)}
#skymer-hunt-hub .hh-info{padding:4px 12px 0;display:flex;flex-direction:column;gap:1px;margin-top:-14px;position:relative;z-index:1}
#skymer-hunt-hub .hh-nome{font-size:14.5px;font-weight:700;color:var(--sk-t1);letter-spacing:.2px}
#skymer-hunt-hub .hh-sub{font-size:11.5px;color:var(--sk-t3)}
#skymer-hunt-hub .hh-acoes{display:flex;gap:6px;padding:10px 12px 12px}
#skymer-hunt-hub .hh-acoes .sk-btn{height:30px;font-size:12px;padding:0 10px}
#skymer-hunt-hub .hh-play{flex:1;background:color-mix(in srgb,var(--c) 16%,transparent);border-color:color-mix(in srgb,var(--c) 45%,transparent);color:var(--c)}
#skymer-hunt-hub .hh-play:hover{background:color-mix(in srgb,var(--c) 26%,transparent);border-color:var(--c)}
#skymer-hunt-hub .hh-card.on .hh-play{background:rgba(241,107,120,.14);border-color:rgba(241,107,120,.5);color:var(--sk-err)}
#skymer-hunt-hub .hh-dica{font-size:11.5px;color:var(--sk-t3);display:flex;align-items:center;gap:6px}`;

  function createPanel() {
    if (painelJ) { removePanel(); return; }
    if (!document.getElementById('skymer-hunt-css')) {
      const st = document.createElement('style'); st.id = 'skymer-hunt-css'; st.textContent = CSS_HUNT; document.head.appendChild(st);
    }
    painelJ = SK.janela({ titulo: 'Hunt Hub', sub: 'Escolha a área de caça', icone: 'mapa', largura: 'min(620px, calc(100vw - 16px))', aoFechar: () => { clearInterval(intervalo); intervalo = null; painelJ = null; } });
    painelJ.root.id = 'skymer-hunt-hub';
    const grid = SK.el('div', 'hh-grid');
    const cards = AREAS.map(a => {
      const card = SK.el('div', 'hh-card');
      card.style.setProperty('--c', a.cor);
      const arte = SK.el('div', 'hh-arte');
      arte.innerHTML = `<svg viewBox="0 0 200 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${CENAS[a.id]}</svg>`;
      const tag = SK.el('span', 'hh-tag', 'Parado');
      const ic = SK.el('span', 'hh-ic'); ic.innerHTML = SK.icone(a.icone, 15);
      arte.append(tag, ic);
      const info = SK.el('div', 'hh-info');
      info.append(SK.el('div', 'hh-nome', a.nome), SK.el('div', 'hh-sub', a.sub));
      const acoes = SK.el('div', 'hh-acoes');
      const cfg = SK.botao('Config', { icone: 'ajustes', titulo: 'Configurar ' + a.nome }, () => { removePanel(); dsk.commands[a.cfg](); });
      const play = SK.botao('Iniciar', { icone: 'play' }, () => { dsk.commands[a.play](); atualizar(); });
      play.classList.add('hh-play');
      acoes.append(cfg, play);
      card.append(arte, info, acoes);
      grid.append(card);
      return { a, card, tag, play, ultimo: null };
    });
    function atualizar() {
      cards.forEach(c => {
        let on = false;
        try { on = c.a.on(); } catch (_) {}
        if (c.ultimo === on) return;
        c.ultimo = on;
        c.card.classList.toggle('on', on);
        c.tag.textContent = on ? 'Caçando' : 'Parado';
        c.play.setTexto(on ? 'Parar' : 'Iniciar', on ? 'stop' : 'play');
      });
    }
    const dica = SK.el('div', 'hh-dica');
    dica.append(SK.ic('ajuda', 14), SK.el('span', null, 'Ajuste cada área em Config antes de iniciar.'));
    painelJ.corpo.append(grid, dica);
    atualizar();
    intervalo = setInterval(() => { if (!painelJ) { clearInterval(intervalo); return; } atualizar(); }, 500);
    painelJ.mostrar();
  }

  function removePanel() {
    if (painelJ) painelJ.fechar();
  }

  dsk.setCmd('/hunt', () => {
    if (painelJ) {
      removePanel();
      dsk.localMsg('Hunt Hub: Fechado', '#f55');
    } else {
      createPanel();
      dsk.localMsg('Hunt Hub: Aberto', '#5f5');
    }
  });
})();

dsk.tilling = {
  enabled: false,
  repairing: false,
};

function xGetTileSprInFront() {
  const dir = myself.dir;
  let tx = myself.x;
  let ty = myself.y;
  if (dir === 0) ty -= 1;
  else if (dir === 1) tx += 1;
  else if (dir === 2) ty += 1;
  else if (dir === 3) tx -= 1;
  const tile = map[loc2tile(tx, ty)];
  return tile ? tile.spr : -1;
}

function xGetTilePosInFront() {
  const dir = myself.dir;
  let tx = myself.x;
  let ty = myself.y;
  if (dir === 0) ty -= 1;
  else if (dir === 1) tx += 1;
  else if (dir === 2) ty += 1;
  else if (dir === 3) tx -= 1;
  return { x: tx, y: ty };
}

async function xMoveForward() {
  const pos = xGetTilePosInFront();
  await xDoMove(pos.x, pos.y);
  await xDelay(600);
}

function xOppDir(dir) {
  if (dir === 0) return 2;
  if (dir === 1) return 3;
  if (dir === 2) return 0;
  if (dir === 3) return 1;
}

function xSideStep(dir) {

  if (dir === 0 || dir === 2) return { dx: 1, dy: 0 };
  return { dx: 0, dy: 1 };
}

async function xRepairTool() {
  dsk.tilling.repairing = true;
  dsk.localMsg('Tilling: reparando ferramenta...', '#fa0');

  const dir = myself.dir;
  const side = xSideStep(dir);

  await xDoKeyUp(6);
  await xDelay(400);

  await xDoDropSlot(1, 1);
  const droppedX = myself.x;
  const droppedY = myself.y;
  await xDelay(500);

  const kitSlot = xGetSlotByID(719);
  if (kitSlot === undefined) {
    dsk.localMsg('Tilling: Sem repair kit! Pausando.', '#f55');
    dsk.tilling.enabled = false;
    dsk.tilling.repairing = false;
    return;
  }
  await xDoUseSlotByID(kitSlot);
  await xDelay(500);

  await xDoMove(myself.x + side.dx, myself.y + side.dy);
  await xDelay(700);

  let faceDrop;
  if (droppedX > myself.x) faceDrop = 1;
  else if (droppedX < myself.x) faceDrop = 3;
  else if (droppedY < myself.y) faceDrop = 0;
  else faceDrop = 2;

  await xDoChangeDir(faceDrop);
  await xDelay(400);

  let repaired = false;
  let attempts = 0;
  while (!repaired && attempts < 60) {
    await xDoKeyPress(6, 185);
    await xDelay(500);
    if (xIfChatHas('is in perfect condition')) {
      xDoClearChat('is in perfect condition');
      repaired = true;
    }
    attempts++;
  }

  await xDelay(400);

  await xDoMove(droppedX, droppedY);
  await xDelay(700);

  await xDoPickUp();
  await xDelay(500);

  await xDoUseSlot(0);
  await xDelay(500);

  await xDoChangeDir(dir);
  await xDelay(400);

  dsk.tilling.repairing = false;
  dsk.localMsg('Tilling: ferramenta reparada! Continuando.', '#5f5');
}

async function Tilling() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (dsk.tilling.repairing) return;

  if (xGoing[50] === true) return;
  xGoing[50] = true;

  try {

    if (inv[0] && inv[0].equip === 2) {
      await xRepairTool();
      xGoing[50] = false;
      return;
    }

    if (inv[0] && inv[0].equip === 0) {
      await xDoUseSlot(0);
      await xDelay(400);
    }

    const spr = xGetTileSprInFront();

    if (spr === 22) {

      await xMoveForward();
    } else {

      await xDoKeyPress(6, 180);
      await xDelay(300);
    }
  } catch (e) {
    console.error('[Tilling] Erro:', e);
  }

  xGoing[50] = false;
}

dsk.setCmd('/tilling', () => {
  dsk.tilling.enabled = !dsk.tilling.enabled;

  if (dsk.tilling.enabled) {
    dsk.tilling.repairing = false;
    dsk.localMsg('Tilling Bot: Ativado', '#5f5');
    dsk.botActive = true;

    (async function loop() {
      while (dsk.tilling.enabled) {
        await Tilling();
        await xDelay(350);
      }
      dsk.botActive = false;
    })();
  } else {
    xGoing[50] = false;
    xDoKeyUp(6);
    dsk.tilling.repairing = false;
    dsk.botActive = false;
    dsk.localMsg('Tilling Bot: Desativado', '#f55');
  }
});

dsk.checkBotActive = () => {
  return dsk.craft?.enabled       ||
         dsk.repair?.enabled      ||
         dsk.armas?.enabled       ||
         dsk.sword?.enabled       ||
         dsk.hammer?.enabled      ||
         dsk.destruction?.enabled ||
         dsk.cooking?.enabled     ||
         dsk.smelting?.enabled    ||
         dsk.fish?.enabled        ||
         dsk.farm?.enabled        ||
         dsk.knit?.enabled        ||
         dsk.clay?.enabled        ||
         dsk.healbot?.enabled     ||
         dsk.rotation?.enabled    ||
         false;
};

dsk.on('postLoop', () => {
  dsk.botActive = dsk.checkBotActive();
});

window.ssdhStat = window.ssdhStat ?? {
  kills:        0,
  startMyst:    0,
  totalMyst:    0,
  mystPerHour:  0,
  timerStart:   0,
  totalTime:    0,
  timerRunning: false,
  repairoTotal: 0,
};

dsk.ssdhunt = { enabled: false };

dsk.setCmd('/ssdhunt', () => {
  dsk.ssdhunt.enabled = !dsk.ssdhunt.enabled;

  if (dsk.ssdhunt.enabled) {
    xWCID1 = inv[0]?.sprite;
    xWCID2 = inv[1]?.sprite;
    xWCID3 = inv[2]?.sprite;
    repItem = xGetItemNameBySlot(0) ?? '';
    dsk.ssdhunt.repairInPlace = dsk.ssdhunt.repairInPlace ?? false;

    if (!xWCID1 || !xWCID2 || !xWCID3) {
      dsk.localMsg('SSD Hunt: coloque itens nos slots 0, 1 e 2 primeiro!', '#f55');
      dsk.ssdhunt.enabled = false;
      return;
    }

    xGoing[120]  = false;
    xMovingNow   = false;
    xNeedsRep    = false;
    RepTimer     = 0;
    xTemp[13]    = myself;
    xTemp[171]   = undefined;
    xTemp[180]   = undefined;
    xTemp[181]   = undefined;
    xTemp[182]   = undefined;
    xTemp[183]   = undefined;
    target.id    = me;

    ssdhStat.timerStart   = Date.now();
    ssdhStat.timerRunning = true;
    if (ssdhStat.totalMyst === 0 && ssdhStat.totalTime === 0) {
      ssdhStat.startMyst = jv.upgrade_number ?? 0;
    }

    dsk.localMsg(`SSD Hunt: Ativado | ID1=${xWCID1} ID2=${xWCID2} ID3=${xWCID3}`, '#5f5');

    (async function loop() {
      while (dsk.ssdhunt.enabled) {
        try {
          const curMyst = (jv.upgrade_number ?? 0) - ssdhStat.startMyst;
          ssdhStat.totalMyst = curMyst;
          const elapsed = ssdhStat.totalTime + (Date.now() - ssdhStat.timerStart);
          if (elapsed > 5000) ssdhStat.mystPerHour = Math.round(curMyst / elapsed * 3600);
          await xSSDHunt();
        } catch(e) {
          console.log('[SSDHunt] erro:', e);
          xGoing[120]  = false;
          xMovingNow   = false;
        }
        await xDelay(500);
      }
    })();

  } else {
    xGoing[120]  = false;
    xMovingNow   = false;
    xNeedsRep    = false;
    xTemp[13]    = myself;
    xTemp[171]   = undefined;
    xTemp[180]   = undefined;
    xTemp[181]   = undefined;
    xTemp[182]   = undefined;
    xTemp[183]   = undefined;
    target.id    = me;
    ssdhStat.totalTime   += Date.now() - ssdhStat.timerStart;
    ssdhStat.timerRunning = false;
    dsk.localMsg('SSD Hunt: Desativado', '#f55');
  }
});

async function xSSDHunt() {
  if (dskPaused) return;
  if (!myself || game_state !== 2) return;
  if (connection?.readyState === 3) { xMovingNow = false; return; }
  if (!connection) { xMovingNow = false; return; }

  if (xGoing[120] === true) {
    if (!xGoing._ssdhTime) xGoing._ssdhTime = Date.now();
    if (Date.now() - xGoing._ssdhTime > 10000) {
      xGoing[120]      = false;
      xGoing._ssdhTime = undefined;
      xMovingNow       = false;
    }
    return;
  }
  xGoing[120]      = true;
  xGoing._ssdhTime = undefined;

  if (xTemp[182] === undefined) {
    xTemp[182] = 0;
    xTemp[183] = 25;
    const px = [9,25,30,25,39,26,27,25,27,25,56,56,56,79,79,75,85,69,52,52,52,69,85,75,79,79];
    const py = [8,15,32,54,56,65,75,39,23,13,12,42,12,14,44,56,76,78,74,57,74,78,76,56,44,12];
    for (let i = 0; i < px.length; i++) {
      WCPosListX[i] = px[i];
      WCPosListY[i] = py[i];
    }
    xTemp[180] = undefined;
    xTemp[181] = undefined;
    dsk.localMsg('SSD Hunt: waypoints iniciados', '#0ff');
  }

  if (xNeedsRep) {
    if (dsk.ssdhunt.repairInPlace) {
      await xSSDHuntRepairInPlace();
    } else {
      await xSSDHuntRepair();
    }
    xGoing[120] = false;
    return;
  }

  const foodId = xGetSlotFood();
  if (foodId !== undefined) {
    if (hunger_status.val <= 70) {
      await xDoUseSlotByID(xGetSlotByID(foodId));
      await xDelay(2000);
    }
  } else {
    xDoLogOff();
    xGoing[120] = false;
    return;
  }

  if (inv[0]?.equip === 2 || inv[1]?.equip === 2 || inv[2]?.equip === 2) {
    if (dsk.ssdhunt.repairInPlace) {
      xNeedsRep   = true;
      xMovingNow  = false;
      xDoKeyUp(6);
      await xDelay(900);
      xTemp[180]  = undefined;
      xTemp[181]  = undefined;
      xGoing[120] = false;
      return;
    } else {
      xDoLogOff();
      xGoing[120] = false;
      return;
    }
  }

  if (hp_status.val <= 70 && hp_status.val >= 0.1) {
    await xHeal();
    if (hp_status.val <= 40) {
      xDoLogOff();
      xGoing[120] = false;
      return;
    }
  }

  const ssdhTemMob  = xTemp[13] !== undefined && xTemp[13] !== myself;
  const ssdhCombate = xRecentCombat;
  if (!ssdhTemMob && !ssdhCombate && hp_status.val >= 72 && hp_status.val <= 92) {
    if (!xGoing[128]) {
      const slotBandagem = xGetSlotByID(767);
      if (slotBandagem !== undefined) {
        xGoing[128] = true;
        xDoUseSlotByID(slotBandagem);
        xDoUseSlotByID(slotBandagem);
        setTimeout(() => { xGoing[128] = false; }, 10000);
      }
    }
  }

  if (!inv[0]?.sprite || !inv[1]?.sprite || !inv[2]?.sprite) {
    await xPickupAllGear(xWCID3, xWCID1, xWCID2);
    xDoLogOff();
    xGoing[120] = false;
    return;
  }

  if (!xTemp[100]) xTemp[100] = {};
  const now100 = Date.now();
  Object.keys(xTemp[100]).forEach(id => { if (xTemp[100][id] < now100) delete xTemp[100][id]; });

  await xGetMobByName('Dust Devil', 'Tentacle', 'Flame Demon', 'Snake');

  if (xTemp[13] && xTemp[13] !== myself) {
    const mob  = xTemp[13];
    const dist = xGetDistance(mob.x, mob.y, myself.x, myself.y);

    if (dist > 7) {
      xTemp[13] = myself; target.id = me;
      xGoing[120] = false; return;
    }

    if (target.id !== mob.id) { target.id = mob.id; send({ type: 't', t: target.id }); }

    if (!xTemp[96] || xTemp[96].id !== mob.id) {
      xTemp[96] = { id: mob.id, attempts: 0, lastMove: 0 };
    }

    if (dist <= 1) {
      xTemp[96] = { id: mob.id, attempts: 0, lastMove: 0 };
    } else {
      if (xTemp[96].attempts >= 10) {
        dsk.localMsg('SSD Hunt: mob inacessível, ignorando...', '#ff0');
        if (!xTemp[100]) xTemp[100] = {};
        xTemp[100][mob.id] = Date.now() + 60000;
        xTemp[13] = myself; xTemp[96] = undefined;
        xTemp[90] = undefined; xTemp[91] = undefined;
        target.id = me; xMovingNow = false;
        xGoing[120] = false; return;
      }
      const now = Date.now();
      if (!xMovingNow && now - xTemp[96].lastMove > 2000) {
        xTemp[96].attempts++;
        xTemp[96].lastMove = now;
        xMovingNow = false;
        xDoMove(mob.x, mob.y);
      }
    }

    xGoing[120] = false;
    return;
  }

  target.id = me; xTemp[13] = myself;
  xTemp[90] = undefined; xTemp[91] = undefined;

  await xGetChest();
  if (xTemp[171]) {
    const dist = xGetDistance(xTemp[171].x, xTemp[171].y, myself.x, myself.y);
    if (dist > 1) {
      xMovingNow = false;
      await xDoMove(xTemp[171].x, xTemp[171].y);
    } else {
      const dx  = xTemp[171].x - myself.x;
      const dy  = xTemp[171].y - myself.y;
      const dir = dx === 1 ? 1 : dx === -1 ? 3 : dy === 1 ? 2 : 0;
      await xDoChangeDir(dir);
      await xDelay(100);
      xDoKeyPress(6, 100);
    }
    xGoing[120] = false;
    return;
  }

  if (await xPickSpecificDrop()) { xGoing[120] = false; return; }

  const wpX    = WCPosListX[xTemp[182]];
  const wpY    = WCPosListY[xTemp[182]];
  const distWP = xGetDistance(myself.x, myself.y, wpX, wpY);

  if (distWP <= 2) {
    if (xTemp[182] >= xTemp[183]) {
      xTemp[182] = 0;
      RepTimer++;
      dsk.localMsg(`SSD Hunt: volta ${RepTimer}/${wcaveRepVoltas}`, '#0ff');
    } else {
      xTemp[182]++;
    }

    const _ssdhRepairTrigger = dsk.ssdhunt.repairInPlace ? true : (xTemp[182] === 16);
    if (RepTimer >= wcaveRepVoltas && _ssdhRepairTrigger) {
      dsk.localMsg('SSD Hunt: indo reparar...', '#ff0');
      xNeedsRep  = true; RepTimer = 0;
      xTemp[180] = undefined; xTemp[181] = undefined;
      xMovingNow = false;
      if (!dsk.ssdhunt.repairInPlace) await xDoMove(94, 93);
    }

    xGoing[120] = false;
    return;
  }

  if (xTemp[180] !== wpX || xTemp[181] !== wpY) {
    xTemp[180] = wpX; xTemp[181] = wpY;
    xMovingNow = false;
    await xDoMove(wpX, wpY);
  } else if (!xMovingNow) {
    xDoMove(wpX, wpY);
  }

  xGoing[120] = false;
}

async function xSSDHuntRepairInPlace() {
  for (let i in mobs.items) {
    const mob = mobs.items[i];
    if (!mob || mob === myself) continue;
    if (xPlyrTest(mob)) continue;
    if (xGetDistance(myself.x, myself.y, mob.x, mob.y) > 6) continue;
    await xEquipSlots();
    await xGetMobByName('Dust Devil', 'Tentacle', 'Flame Demon', 'Snake');
    if (xTemp[13] && xTemp[13] !== myself) {
      if (target.id !== xTemp[13].id) { target.id = xTemp[13].id; send({ type: 't', t: target.id }); }
      if (xGetDistance(xTemp[13].x, xTemp[13].y, myself.x, myself.y) > 2) target.id = me;
    }
    xNeedsRep = false; RepTimer = 0; return;
  }

  const hasGear = inv[0]?.sprite || inv[1]?.sprite || inv[2]?.sprite;
  if (hasGear) {
    xMovingNow = false; xDoKeyUp(6); await xDelay(900);
    xTemp[184] = myself.x; xTemp[185] = myself.y;
    xTemp[186] = undefined; xTemp[187] = undefined;
    if (inv[2]?.sprite) { xDoDropSlot(0, 3); await xDelay(300); }
    if (inv[1]?.sprite) { xDoDropSlot(0, 2); await xDelay(300); }
    if (inv[0]?.sprite) { xDoDropSlot(0, 1); await xDelay(300); }
    return;
  }

  const kitSlot = xGetSlotByID(719);
  if (kitSlot === undefined) {
    dsk.localMsg('SSD Hunt in-place: sem Repair Kit!', '#f55');
    xNeedsRep = false; RepTimer = 0; return;
  }

  const dropX = xTemp[184] ?? myself.x;
  const dropY = xTemp[185] ?? myself.y;

  if (xTemp[186] === undefined || xTemp[187] === undefined) {
    const adjFree = [
      { x: dropX + 1, y: dropY }, { x: dropX - 1, y: dropY },
      { x: dropX, y: dropY + 1 }, { x: dropX, y: dropY - 1 },
    ].find(t => !xGetSolidByID(t.x, t.y));
    if (!adjFree) { dsk.localMsg('SSD Hunt in-place: sem tile livre!', '#f55'); xNeedsRep = false; RepTimer = 0; return; }
    xTemp[186] = adjFree.x; xTemp[187] = adjFree.y;
  }

  if (myself.x !== xTemp[186] || myself.y !== xTemp[187]) {
    if (!xMovingNow) await xDoMove(xTemp[186], xTemp[187]);
    return;
  }

  if (inv[kitSlot]?.equip === 0) { await xDoUseSlot(kitSlot); await xDelay(400); return; }

  const dx2 = dropX - myself.x; const dy2 = dropY - myself.y;
  const facingDir = dx2 === 1 ? 1 : dx2 === -1 ? 3 : dy2 === 1 ? 2 : 0;
  if (myself.dir !== facingDir) { await xDoChangeDir(facingDir); await xDelay(300); return; }

  if (xIfChatHas('The ' + repItem + ' is in perfect condition.')) {
    xDoClearChat('The ' + repItem + ' is in perfect condition.');
    xDoKeyUp(6); await xDelay(400);
    xMovingNow = false;
    await xDoMove(dropX, dropY); await xDelay(500);
    for (let p = 0; p < 8; p++) { xDoPickUp(); await xDelay(180); }
    await xEquipSlots();
    xNeedsRep = false; RepTimer = 0;
    xTemp[180] = undefined; xTemp[181] = undefined;
    xTemp[184] = undefined; xTemp[185] = undefined;
    xTemp[186] = undefined; xTemp[187] = undefined;
    ssdhStat.repairoTotal++;
    dsk.localMsg('SSD Hunt: reparo in-place concluído!', '#5f5');
  } else {
    xDoKeyDown(6);
  }
}

async function xSSDHuntRepair() {
  if (dsk.ssdhunt.repairInPlace) { await xSSDHuntRepairInPlace(); return; }
  if (xGetSlotByID(719) === undefined) {
    const wc3 = xGetItemByID(xWCID3);
    if (wc3) {
      xMovingNow = false; await xDoMove(wc3.x, wc3.y); await xDelay(300);
      for (let p = 0; p < 4; p++) { xDoPickUp(); await xDelay(150); }
    } else {
      dsk.localMsg('SSD Hunt: sem repair kit, saindo...', '#f55');
      xDoLogOff();
    }
    return;
  }

  for (let i in mobs.items) {
    const mob = mobs.items[i];
    if (!mob || mob === myself) continue;
    if (xPlyrTest(mob)) continue;
    const dist = xGetDistance(myself.x, myself.y, mob.x, mob.y);
    if (dist > 6) continue;
    const wc3 = xGetItemByID(xWCID3);
    if (wc3) { xMovingNow = false; await xDoMove(wc3.x, wc3.y); await xDelay(200); for (let p = 0; p < 3; p++) { xDoPickUp(); await xDelay(100); } }
    await xEquipSlots();
    await xGetMobByName('Dust Devil', 'Tentacle', 'Flame Demon', 'Snake');
    if (xTemp[13] && xTemp[13] !== myself) {
      if (target.id !== xTemp[13].id) { target.id = xTemp[13].id; send({ type: 't', t: target.id }); }
      if (dist > 2) target.id = me;
    }
    return;
  }

  if (inv[0]?.sprite || inv[1]?.sprite || inv[2]?.sprite) {
    if (myself.x === 94 && myself.y === 93) {
      if      (inv[2]?.sprite) { await xDelay(200); xDoDropSlot(0, 3); await xDelay(300); }
      else if (inv[1]?.sprite) { xDoDropSlot(0, 2); await xDelay(300); }
      else if (inv[0]?.sprite) { xDoDropSlot(0, 1); await xDelay(300); }
    } else {
      xMovingNow = false; xDoKeyUp(6); await xDoMove(94, 93);
    }
    return;
  }

  if (myself.x === 94 && myself.y === 92 && myself.dir === 2) {
    if (inv[xGetSlotByID(719)]?.equip === 0) { await xDoUseSlot(xGetSlotByID(719)); await xDelay(300); return; }
    if (xIfChatHas('The ' + repItem + ' is in perfect condition.')) {
      xDoClearChat('The ' + repItem + ' is in perfect condition.');
      xDoKeyUp(6); await xDelay(300);
      const wc3 = xGetItemByID(xWCID3);
      if (wc3) { xMovingNow = false; await xDoMove(wc3.x, wc3.y); await xDelay(300); for (let p = 0; p < 6; p++) { xDoPickUp(); await xDelay(150); } }
      await xEquipSlots();
      xNeedsRep = false; RepTimer = 0;
      xTemp[180] = undefined; xTemp[181] = undefined;
      ssdhStat.repairoTotal++;
      dsk.localMsg('SSD Hunt: reparo concluído!', '#5f5');
    } else {
      xDoKeyDown(6);
    }
  } else {
    xMovingNow = false; await xDoMove(94, 92); await xDelay(400); await xDoChangeDir(2); await xDelay(200);
  }
}

(function () {
  let ssdhPanel = null;
  let _drag_move_fn = null, _drag_end_fn = null;

  const ssdhm = {
    get visible() { return !!ssdhPanel; },
    set visible(v) { if (!v && ssdhPanel) removePanel(); else if (v && !ssdhPanel) createPanel(); },
  };
  dsk.ssdhuntManager = ssdhm;

  dsk.on('postLoop', () => {
    if (!ssdhPanel) return;
    const q   = k => ssdhPanel.querySelector(`[data-ssdhm="${k}"]`);
    const set = (k, v) => { const el = q(k); if (el && el._skV !== v) { el._skV = v; el.textContent = v; } };
    const wp    = xTemp[182] ?? 0;
    const maxWp = xTemp[183] ?? 25;
    set('status', dsk.ssdhunt?.enabled ? '🟢 Ativo' : '🔴 Pausado');
    set('wp',     `WP: ${wp} / ${maxWp}`);
    set('rep',    `Voltas: ${window.RepTimer ?? 0} / ${window.wcaveRepVoltas ?? 1}`);
    set('needs',  window.xNeedsRep ? '🔧 Reparando...' : '✅ OK');
    set('hp',     `HP: ${hp_status?.val?.toFixed(1) ?? '-'}%`);
    set('hunger', `Fome: ${hunger_status?.val?.toFixed(1) ?? '-'}%`);
    set('mob',    `Mob: ${xTemp[13]?.name ?? 'nenhum'}`);
    set('kills',  `Kills: ${window.ssdhStat?.kills ?? 0}`);
    set('repairs',`Reparos: ${window.ssdhStat?.repairoTotal ?? 0}`);
    set('myst',   `Myst: +${window.ssdhStat?.totalMyst ?? 0}`);
    const ssdhMph = window.ssdhStat?.mystPerHour ?? 0;
    set('mph', ssdhMph >= 1000 ? `Myst/h: ${(ssdhMph/1000).toFixed(1)}M` : `Myst/h: ${ssdhMph}k`);
    if (window.ssdhStat?.timerRunning) {
      const elapsed = Math.floor((window.ssdhStat.totalTime + (Date.now() - window.ssdhStat.timerStart)) / 1000);
      const h = Math.floor(elapsed/3600), m = Math.floor((elapsed%3600)/60), s = elapsed%60;
      set('time', `Tempo: ${h>0?h+'h ':''}${m}m ${s}s`);
    }
  });

  function createPanel() {
    if (ssdhPanel) { removePanel(); return; }

    ssdhPanel = document.createElement('div');
    Object.assign(ssdhPanel.style, {
      position: 'fixed', top: '80px', left: '50%',
      transform: 'translateX(-50%)', width: '280px',
      background: '#11171d', border: '1px solid #555',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.7)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#1b242d',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #2c3a46',
    });
    const title = document.createElement('span');
    title.textContent = '🗡️ SSD Hunt Config';
    Object.assign(title.style, { color: '#ff6b6b', fontWeight: 'bold', fontSize: '13px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, { background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '15px', padding: '0 2px' });
    closeBtn.onclick = () => removePanel();
    header.appendChild(title); header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault(); dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - ssdhPanel.getBoundingClientRect().left;
      oy = _xy.y - ssdhPanel.getBoundingClientRect().top;
      ssdhPanel.style.transform = 'none';
    }
    _drag_move_fn = (e) => { if (!dragging) return; const _xy = _getXY(e); ssdhPanel.style.left = (_xy.x - ox) + 'px'; ssdhPanel.style.top = (_xy.y - oy) + 'px'; };
    _drag_end_fn  = () => { dragging = false; };
    window.addEventListener('mousemove',  _drag_move_fn);
    window.addEventListener('touchmove',  _drag_move_fn, { passive: false });
    window.addEventListener('mouseup',  _drag_end_fn);
    window.addEventListener('touchend', _drag_end_fn);

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' });

    const statusKeys = [
      ['status', '🔴 Pausado'],
      ['wp',     'WP: 0 / 25'],
      ['rep',    'Voltas: 0 / 1'],
      ['needs',  '✅ OK'],
      ['hp',     'HP: -'],
      ['hunger', 'Fome: -'],
      ['mob',    'Mob: -'],
      ['kills',  'Kills: 0'],
      ['repairs','Reparos: 0'],
      ['myst',   'Myst: +0'],
      ['mph',    'Myst/h: 0k'],
      ['time',   'Tempo: 0m 0s'],
    ];
    const statusBox = document.createElement('div');
    Object.assign(statusBox.style, { background: '#0b1015', borderRadius: '7px', padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: '3px' });
    statusKeys.forEach(([key, initial]) => {
      const el = document.createElement('div');
      el.dataset.ssdhm = key; el.textContent = initial;
      Object.assign(el.style, { color: '#ddd', fontSize: '11px' });
      statusBox.appendChild(el);
    });
    body.appendChild(statusBox);

    const voltasRow = document.createElement('div');
    Object.assign(voltasRow.style, { background: '#1b242d', borderRadius: '7px', padding: '7px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
    const voltasLbl = document.createElement('div');
    const voltasTitle2 = document.createElement('div');
    voltasTitle2.textContent = 'Voltas p/ reparar';
    Object.assign(voltasTitle2.style, { color: '#aaa', fontSize: '10px', marginBottom: '2px' });
    const voltasVal = document.createElement('div');
    voltasVal.dataset.ssdhm = 'voltasVal';
    voltasVal.textContent   = `Voltas: ${window.wcaveRepVoltas ?? 1}`;
    Object.assign(voltasVal.style, { color: '#ff6b6b', fontSize: '11px' });
    voltasLbl.appendChild(voltasTitle2); voltasLbl.appendChild(voltasVal);
    const voltasBtns = document.createElement('div');
    Object.assign(voltasBtns.style, { display: 'flex', gap: '4px' });
    function makeBtn(txt, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, { padding: '3px 10px', borderRadius: '5px', border: '1px solid #555', background: '#0f151b', color: '#fff', cursor: 'pointer', fontSize: '12px' });
      b.onmouseenter = () => b.style.background = '#26323d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = fn; return b;
    }
    voltasBtns.appendChild(makeBtn('-', () => { if ((window.wcaveRepVoltas ?? 1) > 1) window.wcaveRepVoltas--; voltasVal.textContent = `Voltas: ${window.wcaveRepVoltas}`; }));
    voltasBtns.appendChild(makeBtn('+', () => { window.wcaveRepVoltas = (window.wcaveRepVoltas ?? 1) + 1; voltasVal.textContent = `Voltas: ${window.wcaveRepVoltas}`; }));
    voltasRow.appendChild(voltasLbl); voltasRow.appendChild(voltasBtns);
    body.appendChild(voltasRow);

    const repRow = document.createElement('div');
    Object.assign(repRow.style, { background: '#1b242d', borderRadius: '7px', padding: '7px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
    const repLbl = document.createElement('div');
    repLbl.textContent = 'Modo de reparo';
    Object.assign(repLbl.style, { color: '#aaa', fontSize: '11px' });
    const repBtn = document.createElement('button');
    repBtn.textContent = dsk.ssdhunt?.repairInPlace ? 'in-place' : 'fixo';
    Object.assign(repBtn.style, { padding: '4px 12px', borderRadius: '5px', border: '1px solid #8fa3b3', background: '#0f151b', color: '#8fa3b3', cursor: 'pointer', fontSize: '11px' });
    repBtn.onmouseenter = () => repBtn.style.background = '#26323d';
    repBtn.onmouseleave = () => repBtn.style.background = '#0f151b';
    repBtn.onclick = () => {
      if (dsk.ssdhunt) dsk.ssdhunt.repairInPlace = !dsk.ssdhunt.repairInPlace;
      repBtn.textContent = dsk.ssdhunt?.repairInPlace ? 'in-place' : 'fixo';
      dsk.localMsg(`SSD Hunt reparo: ${repBtn.textContent}`, '#0ff');
    };
    repRow.appendChild(repLbl); repRow.appendChild(repBtn);
    body.appendChild(repRow);

    const actRow = document.createElement('div');
    Object.assign(actRow.style, { display: 'flex', gap: '6px' });
    function makeActionBtn(txt, color, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, { flex: '1', padding: '7px 0', borderRadius: '7px', border: `1px solid ${color}`, background: '#0f151b', color: color, cursor: 'pointer', fontFamily: '"Segoe UI", Verdana, sans-serif', fontSize: '10px' });
      b.onmouseenter = () => b.style.background = '#1b242d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = fn; return b;
    }
    actRow.appendChild(makeActionBtn('↺ Reset Stats', '#ff0', () => {
      window.ssdhStat = { kills:0, startMyst: jv.upgrade_number??0, totalMyst:0, mystPerHour:0, timerStart: Date.now(), totalTime:0, timerRunning: !!dsk.ssdhunt?.enabled, repairoTotal:0 };
      window.RepTimer = 0; window.xNeedsRep = false;
      dsk.localMsg('SSD Hunt: stats resetados!', '#ff0');
    }));
    actRow.appendChild(makeActionBtn('🗺️ Reset WP', '#888', () => {
      xTemp[182] = undefined;
      window.WCPosListX = new Array(26).fill(0);
      window.WCPosListY = new Array(26).fill(0);
      window.RepTimer = 0; window.xNeedsRep = false;
      dsk.localMsg('SSD Hunt: waypoints resetados!', '#fa5');
    }));
    actRow.appendChild(makeActionBtn('🔧 Forçar Rep', '#0cf', () => {
      window.xNeedsRep = true;
      dsk.localMsg('SSD Hunt: reparo forçado!', '#ff0');
    }));
    body.appendChild(actRow);

    ssdhPanel.appendChild(header);
    ssdhPanel.appendChild(body);
    document.body.appendChild(ssdhPanel);
  }

  function removePanel() {
    if (_drag_move_fn) { window.removeEventListener('mousemove', _drag_move_fn); window.removeEventListener('touchmove', _drag_move_fn); }
    if (_drag_end_fn)  { window.removeEventListener('mouseup', _drag_end_fn);   window.removeEventListener('touchend', _drag_end_fn); }
    if (ssdhPanel) { ssdhPanel.remove(); ssdhPanel = null; }
  }

  dsk.setCmd('/ssdhuntconfig', () => {
    if (ssdhPanel) { removePanel(); dsk.localMsg('SSD Hunt Config: Fechado', '#f55'); }
    else           { createPanel(); dsk.localMsg('SSD Hunt Config: Aberto',  '#5f5'); }
  });
})();

window.deathLog = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem('dsk_death_log') || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
})();

function deathLogSave() {
  try { localStorage.setItem('dsk_death_log', JSON.stringify(window.deathLog)); } catch {}
}

window._deathCooldown ??= 0;

dsk.on('postPacket:pkg', packet => {
  if (!packet?.data) return;
  try {
    const arr = JSON.parse(packet.data);
    arr.forEach(raw => {
      const item = JSON.parse(raw);
      if (item.type !== 'death') return;

      const now = Date.now();
      if (now - window._deathCooldown < 10000) return;
      window._deathCooldown = now;

      const allItems = arr.map(r => { try { return JSON.parse(r); } catch { return null; } });

      const deathFx  = allItems.find(i => i?.type === 'fx_tpl' && i?.tpl === 'death');

      const deathFx2 = allItems.find(i => i?.type === 'fx' && i?.tpl === 'death');

      const x    = deathFx?.x  ?? deathFx2?.x  ?? myself?.x ?? 0;
      const y    = deathFx?.y  ?? deathFx2?.y  ?? myself?.y ?? 0;
      const map  = jv?.map_title?.text ?? '?';

      const deathMsg = dsk.stripHTMLTags(item.death ?? '').trim();
      const nameMatch = deathMsg.match(/^(\S+)\s+has fallen/);
      const char = myself?.name ?? nameMatch?.[1] ?? '?';

      const entry = {
        char,
        map,
        x,
        y,
        time: new Date().toLocaleString('pt-BR'),
        msg:  dsk.stripHTMLTags(item.death ?? '').trim(),
      };

      console.log('[DeathTracker] death packet:', JSON.stringify(entry));
      window.deathLog.unshift(entry);
      if (window.deathLog.length > 10) window.deathLog.pop();
      deathLogSave();

      dsk.localMsg('💀 Morte registrada! ' + map + ' — ' + x + ',' + y, '#f55');
      if (dsk.deathManager && !dsk.deathManager.visible) dsk.deathManager.visible = true;
    });
  } catch(e) { console.log('[DeathTracker] erro:', e); }
});

function _deathRegister() {}

dsk.setCmd('/deathtest', () => {
  const now = Date.now();
  window._deathCooldown = 0;

  const entry = {
    char: myself?.name          ?? 'Teste',
    map:  jv?.map_title?.text   ?? 'Mapa Teste',
    x:    myself?.x             ?? 0,
    y:    myself?.y             ?? 0,
    time: new Date().toLocaleString('pt-BR'),
    msg:  'Teste manual',
  };

  window.deathLog.unshift(entry);
  if (window.deathLog.length > 10) window.deathLog.pop();
  deathLogSave();

  dsk.localMsg('💀 Morte registrada! ' + entry.map + ' — ' + entry.x + ',' + entry.y, '#f55');
  if (dsk.deathManager && !dsk.deathManager.visible) dsk.deathManager.visible = true;
  dsk.localMsg('Death Tracker: teste executado!', '#ff0');
});

(function () {
  let dtPanel = null;

  const dtm = {
    get visible() { return !!dtPanel; },
    set visible(v) { if (!v && dtPanel) removePanel(); else if (v && !dtPanel) createPanel(); },
  };
  dsk.deathManager = dtm;

  function createPanel() {
    if (dtPanel) { removePanel(); return; }

    dtPanel = document.createElement('div');
    Object.assign(dtPanel.style, {
      position: 'fixed', top: '80px', left: '50%',
      transform: 'translateX(-50%)',
      width: '320px',
      background: '#11171d', border: '1px solid #c0392b',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.8)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#2a1a1a',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #c0392b',
    });
    const title = document.createElement('span');
    title.textContent = '💀 Death Tracker';
    Object.assign(title.style, { color: '#ff6b6b', fontWeight: 'bold', fontSize: '13px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, { background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '15px', padding: '0 2px' });
    closeBtn.onclick = () => removePanel();
    header.appendChild(title); header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault(); dragging = true;
      const _xy = _getXY(e);
      ox = _xy.x - dtPanel.getBoundingClientRect().left;
      oy = _xy.y - dtPanel.getBoundingClientRect().top;
      dtPanel.style.transform = 'none';
    }
    const _mvFn = (e) => { if (!dragging) return; const _xy = _getXY(e); dtPanel.style.left = (_xy.x - ox) + 'px'; dtPanel.style.top = (_xy.y - oy) + 'px'; };
    const _upFn = () => { dragging = false; };
    window.addEventListener('mousemove',  _mvFn);
    window.addEventListener('touchmove',  _mvFn, { passive: false });
    window.addEventListener('mouseup',  _upFn);
    window.addEventListener('touchend', _upFn);

    const body = document.createElement('div');
    Object.assign(body.style, { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' });

    const listBox = document.createElement('div');
    Object.assign(listBox.style, {
      background: '#0b1015', borderRadius: '7px', padding: '8px 10px',
      display: 'flex', flexDirection: 'column', gap: '8px',
      maxHeight: '340px', overflowY: 'auto',
    });
    listBox.id = 'dsk-death-list';

    function renderList() {
      listBox.innerHTML = '';
      if (window.deathLog.length === 0) {
        const empty = document.createElement('div');
        empty.textContent = 'Nenhuma morte registrada.';
        Object.assign(empty.style, { color: '#555', fontSize: '11px', textAlign: 'center', padding: '8px' });
        listBox.appendChild(empty);
        return;
      }

      window.deathLog.forEach((entry, idx) => {
        const card = document.createElement('div');
        Object.assign(card.style, {
          background: idx === 0 ? '#2a1010' : '#0f151b',
          borderRadius: '6px', padding: '8px 10px',
          borderLeft: `3px solid ${idx === 0 ? '#ff5c7a' : '#2c3a46'}`,
        });

        const topRow = document.createElement('div');
        Object.assign(topRow.style, { display: 'flex', justifyContent: 'space-between', marginBottom: '4px' });

        const charEl = document.createElement('span');
        charEl.textContent = `💀 ${entry.char}`;
        Object.assign(charEl.style, { color: idx === 0 ? '#ff6b6b' : '#aaa', fontSize: '11px', fontWeight: 'bold' });

        const timeEl = document.createElement('span');
        timeEl.textContent = entry.time;
        Object.assign(timeEl.style, { color: '#555', fontSize: '9px' });

        topRow.appendChild(charEl); topRow.appendChild(timeEl);

        const mapRow = document.createElement('div');
        mapRow.textContent = `🗺 ${entry.map}`;
        Object.assign(mapRow.style, { color: '#ccc', fontSize: '10px', marginBottom: '3px' });

        if (entry.msg) {
          const msgEl = document.createElement('div');
          msgEl.textContent = entry.msg;
          Object.assign(msgEl.style, { color: '#888', fontSize: '9px', marginBottom: '3px', fontStyle: 'italic' });
          card.appendChild(msgEl);
        }

        const coordRow = document.createElement('div');
        Object.assign(coordRow.style, { display: 'flex', alignItems: 'center', justifyContent: 'space-between' });

        const coords = document.createElement('span');
        coords.textContent = `📍 X: ${entry.x}  Y: ${entry.y}`;
        Object.assign(coords.style, { color: '#01ffe6', fontSize: '11px', fontWeight: 'bold' });

        const copyBtn = document.createElement('button');
        copyBtn.textContent = '📋 Copiar';
        Object.assign(copyBtn.style, {
          padding: '2px 8px', borderRadius: '4px', border: '1px solid #2c3a46',
          background: '#1b242d', color: '#aaa', cursor: 'pointer', fontSize: '9px',
        });
        copyBtn.onmouseenter = () => copyBtn.style.background = '#26323d';
        copyBtn.onmouseleave = () => copyBtn.style.background = '#1b242d';
        copyBtn.onclick = () => {
          navigator.clipboard?.writeText(`${entry.char} morreu em ${entry.map} — X:${entry.x} Y:${entry.y} (${entry.time})`)
            .then(() => dsk.localMsg('Death Tracker: copiado!', '#5f5'))
            .catch(() => {});
        };

        coordRow.appendChild(coords); coordRow.appendChild(copyBtn);

        card.appendChild(topRow);
        card.appendChild(mapRow);
        card.appendChild(coordRow);
        listBox.appendChild(card);
      });
    }

    renderList();
    body.appendChild(listBox);

    const actRow = document.createElement('div');
    Object.assign(actRow.style, { display: 'flex', gap: '6px' });

    function makeActionBtn(txt, color, fn) {
      const b = document.createElement('button');
      b.textContent = txt;
      Object.assign(b.style, {
        flex: '1', padding: '7px 0', borderRadius: '7px',
        border: `1px solid ${color}`, background: '#0f151b',
        color: color, cursor: 'pointer', fontFamily: '"Segoe UI", Verdana, sans-serif', fontSize: '10px',
      });
      b.onmouseenter = () => b.style.background = '#1b242d';
      b.onmouseleave = () => b.style.background = '#0f151b';
      b.onclick = fn;
      return b;
    }

    actRow.appendChild(makeActionBtn('🗑 Resetar Histórico', '#ff5c7a', () => {
      window.deathLog = [];
      deathLogSave();
      renderList();
      dsk.localMsg('Death Tracker: histórico resetado!', '#ff0');
    }));

    actRow.appendChild(makeActionBtn('↺ Atualizar', '#0cf', () => {
      renderList();
    }));

    body.appendChild(actRow);

    const footer = document.createElement('div');
    footer.textContent = '⚡ Sempre ativo — registra mortes automaticamente';
    Object.assign(footer.style, { color: '#2c3a46', fontSize: '9px', textAlign: 'center', paddingTop: '2px' });
    body.appendChild(footer);

    dtPanel.appendChild(header);
    dtPanel.appendChild(body);
    document.body.appendChild(dtPanel);
  }

  function removePanel() {
    if (dtPanel) { dtPanel.remove(); dtPanel = null; }
  }

  dsk.setCmd('/deathtracker', () => {
    if (dtPanel) { removePanel(); dsk.localMsg('Death Tracker: Fechado', '#f55'); }
    else         { createPanel(); dsk.localMsg('Death Tracker: Aberto', '#5f5'); }
  });
})();

window.currentQuest  = jv.quest?.hunting || null;
window.questInterval = null;

function blockQuestDialog(ms) {
  jv.quest_dialog.show = function () {};

  const forceClose = setInterval(() => {
    if (jv.quest_dialog.visible) jv.quest_dialog.visible = false;
  }, 50);

  setTimeout(() => {
    clearInterval(forceClose);
    jv.quest_dialog.visible = false;
    jv.quest_dialog.show = function () {
      for (var e in jv.Dialog.list) {
        if (jv.Dialog.list[e].visible && jv.Dialog.list[e].modal) return;
        jv.Dialog.list[e].visible = false;
      }
      this.visible = true;
      this.on_open && this.on_open();
    };
  }, ms || 800);
}

const questRefresh = () => {
  blockQuestDialog(800);
  connection.send(JSON.stringify({ type: 'c', r: 'qs' }));
  setTimeout(() => {
    window.currentQuest = jv.quest?.hunting || null;
  }, 800);
};

dsk.questHud = { enabled: false, dragging: false, ox: 0, oy: 0 };

dsk.questHud.label = jv.text('', {
  font: '13px Segoe UI',
  fill: 0x01ffe6,
  stroke: 0x000000,
  strokeThickness: 3,
  lineJoin: 'round',
  align: 'left',
});
dsk.questHud.label.x = 8;
dsk.questHud.label.y = 65;
dsk.questHud.label.visible     = false;
dsk.questHud.label.interactive = true;
dsk.questHud.label.buttonMode  = true;
ui_container.addChild(dsk.questHud.label);

dsk.questHud.label.on('pointerdown', e => {
  dsk.questHud.dragging = true;
  const pos = e.data.getLocalPosition(ui_container);
  dsk.questHud.ox = pos.x - dsk.questHud.label.x;
  dsk.questHud.oy = pos.y - dsk.questHud.label.y;
});
dsk.questHud.label.on('pointermove', e => {
  if (!dsk.questHud.dragging) return;
  const pos = e.data.getLocalPosition(ui_container);
  dsk.questHud.label.x = pos.x - dsk.questHud.ox;
  dsk.questHud.label.y = pos.y - dsk.questHud.oy;
});
dsk.questHud.label.on('pointerup',        () => { dsk.questHud.dragging = false; });
dsk.questHud.label.on('pointerupoutside', () => { dsk.questHud.dragging = false; });

dsk.on('postLoop', () => {
  if (!dsk.questHud.enabled) return;
  const quest = currentQuest;
  if (!quest) { dsk.questHud.label.text = '📜 Sem quest ativa'; return; }
  const match   = quest.desc.match(/Defeat an? (.+?) \d+ times/i);
  const mobName = match ? match[1] : quest.name;
  dsk.questHud.label.text = `📜 ${mobName}: ${quest.prog || '0/0'}`;
});

dsk.setCmd('/questtext', () => {
  dsk.questHud.enabled = !dsk.questHud.enabled;
  dsk.questHud.label.visible = dsk.questHud.enabled;

  if (dsk.questHud.enabled) {
    questRefresh();
    window.questInterval = setInterval(questRefresh, 3000);
  } else {
    clearInterval(window.questInterval);
    window.questInterval = null;
  }

  dsk.localMsg(
    `Quest HUD: ${dsk.questHud.enabled ? 'Ativado' : 'Desativado'}`,
    dsk.questHud.enabled ? '#5f5' : '#f55'
  );

  if (typeof qhUpdateHudBtn === 'function') qhUpdateHudBtn();
});

dsk.questHub = { data: null, waiting: false };

(function () {
  const __gameParse = _originalParse;

  _originalParse = function (packet) {
    if (dsk.questHub.waiting && packet?.type === 'pkg' && packet.data) {
      try {
        const arr      = JSON.parse(packet.data);
        const hasQuest = arr.some(raw => {
          try { return JSON.parse(raw).type === 'quest'; } catch { return false; }
        });

        if (hasQuest) {
          const filtered = arr.filter(raw => {
            try { return JSON.parse(raw).type !== 'quest'; } catch { return true; }
          });
          const origData  = packet.data;
          packet.data     = JSON.stringify(filtered);
          __gameParse(packet);
          packet.data     = origData;
          return;
        }
      } catch (e) {}
    }
    __gameParse(packet);
  };
})();

dsk.on('postPacket:pkg', packet => {
  if (!dsk.questHub.waiting || !packet?.data) return;
  try {
    JSON.parse(packet.data).forEach(raw => {
      const item = JSON.parse(raw);
      if (item.type !== 'quest') return;
      dsk.questHub.data    = item.obj;
      dsk.questHub.waiting = false;
      if (typeof qhRender === 'function') qhRender();
    });
  } catch (e) {}
});

(function () {
  let qhPanel = null;

  window.qhUpdateHudBtn = () => {
    if (!qhPanel) return;
    const btn = qhPanel.querySelector('[data-qh="hudBtn"]');
    if (!btn) return;
    const on = dsk.questHud.enabled;
    btn.textContent    = on ? '👁 HUD: ON' : '👁 HUD: OFF';
    btn.style.color    = on ? '#5f5' : '#aaa';
    btn.style.border   = `1px solid ${on ? '#5f5' : '#555'}`;
  };

  window.qhRender = () => {
    if (!qhPanel) return;
    const listEl   = qhPanel.querySelector('[data-qh="list"]');
    const statusEl = qhPanel.querySelector('[data-qh="status"]');
    if (!listEl) return;

    listEl.innerHTML = '';
    const data = dsk.questHub.data;

    if (!data || Object.keys(data).length === 0) {
      const empty = document.createElement('div');
      empty.textContent = 'Nenhuma quest ativa.';
      Object.assign(empty.style, {
        color: '#555', fontSize: '11px',
        textAlign: 'center', padding: '16px 0',
      });
      listEl.appendChild(empty);
      if (statusEl) statusEl.textContent = '';
      return;
    }

    Object.entries(data).forEach(([category, quest]) => {
      if (!quest) return;

      const prog    = quest.prog || '0/0';
      const parts   = prog.split('/');
      const current = parseInt(parts[0]) || 0;
      const total   = parseInt(parts[1]) || 1;
      const pct     = Math.min(100, Math.round((current / total) * 100));
      const mobMatch = (quest.desc || '').match(/Defeat (?:a |an )?(.+?) \d+/i);
      const mobName  = mobMatch ? mobMatch[1] : '?';

      const card = document.createElement('div');
      Object.assign(card.style, {
        background: '#0b1015', borderRadius: '7px',
        padding: '10px 12px', borderLeft: '3px solid #01ffe6',
      });

      const topRow = document.createElement('div');
      Object.assign(topRow.style, {
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '6px',
      });
      const nameEl = document.createElement('span');
      nameEl.textContent = quest.name || 'Quest';
      Object.assign(nameEl.style, { color: '#01ffe6', fontSize: '12px', fontWeight: 'bold' });

      const catEl = document.createElement('span');
      catEl.textContent = category.charAt(0).toUpperCase() + category.slice(1);
      Object.assign(catEl.style, {
        color: '#555', fontSize: '9px',
        background: '#1b242d', padding: '2px 6px', borderRadius: '4px',
      });
      topRow.appendChild(nameEl);
      topRow.appendChild(catEl);

      const mobRow = document.createElement('div');
      Object.assign(mobRow.style, { marginBottom: '6px' });
      const mobLabel = document.createElement('span');
      mobLabel.textContent = 'Alvo: ';
      Object.assign(mobLabel.style, { color: '#888', fontSize: '11px' });
      const mobVal = document.createElement('span');
      mobVal.textContent = mobName;
      Object.assign(mobVal.style, { color: '#fff', fontSize: '11px', fontWeight: 'bold' });
      mobRow.appendChild(mobLabel);
      mobRow.appendChild(mobVal);

      const descEl = document.createElement('div');
      descEl.textContent = quest.desc || '';
      Object.assign(descEl.style, {
        color: '#555', fontSize: '9px',
        fontStyle: 'italic', marginBottom: '8px',
      });

      const barWrap = document.createElement('div');
      Object.assign(barWrap.style, { display: 'flex', alignItems: 'center', gap: '8px' });
      const barBg   = document.createElement('div');
      Object.assign(barBg.style, {
        flex: '1', height: '8px',
        background: '#1b242d', borderRadius: '4px', overflow: 'hidden',
      });
      const barFill = document.createElement('div');
      Object.assign(barFill.style, {
        width: pct + '%', height: '100%',
        background: pct === 100 ? '#2ee6a6' : '#01ffe6',
        borderRadius: '4px',
      });
      barBg.appendChild(barFill);
      const progEl = document.createElement('span');
      progEl.textContent = prog;
      Object.assign(progEl.style, {
        color: pct === 100 ? '#2ee6a6' : '#01ffe6',
        fontSize: '12px', fontWeight: 'bold',
        minWidth: '40px', textAlign: 'right',
      });
      barWrap.appendChild(barBg);
      barWrap.appendChild(progEl);

      card.appendChild(topRow);
      card.appendChild(mobRow);
      card.appendChild(descEl);
      card.appendChild(barWrap);
      listEl.appendChild(card);
    });

    if (statusEl) statusEl.textContent = '';
  };

  function fetchQuest() {
    dsk.questHub.waiting = true;

    blockQuestDialog(800);

    const statusEl = qhPanel?.querySelector('[data-qh="status"]');
    if (statusEl) statusEl.textContent = 'Carregando...';

    _originalSend({ type: 'c', r: 'qs' });
  }

  function makeBtn(txt, color, fn, extraAttr) {
    const b = document.createElement('button');
    b.textContent = txt;
    if (extraAttr) Object.entries(extraAttr).forEach(([k, v]) => b.dataset[k] = v);
    Object.assign(b.style, {
      flex: '1', padding: '7px 0', borderRadius: '7px',
      border: `1px solid ${color}`, background: '#0f151b',
      color: color, cursor: 'pointer', fontFamily: '"Segoe UI", Verdana, sans-serif',
      fontSize: '11px', fontWeight: 'bold',
    });
    b.onmouseenter = () => b.style.background = '#1b242d';
    b.onmouseleave = () => b.style.background = '#0f151b';
    b.onclick = fn;
    return b;
  }

  function createPanel() {
    if (qhPanel) { removePanel(); return; }

    qhPanel = document.createElement('div');
    Object.assign(qhPanel.style, {
      position: 'fixed', top: '80px', left: '50%',
      transform: 'translateX(-50%)',
      width: '300px',
      background: '#11171d', border: '1px solid #01ffe6',
      borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.8)',
      zIndex: '99997', fontFamily: '"Segoe UI", Verdana, sans-serif', userSelect: 'none',
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 10px', background: '#2a2a10',
      borderRadius: '10px 10px 0 0', cursor: 'move', borderBottom: '1px solid #01ffe6',
    });
    const title = document.createElement('span');
    title.textContent = '📜 Quest Hub';
    Object.assign(title.style, { color: '#01ffe6', fontWeight: 'bold', fontSize: '13px' });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    Object.assign(closeBtn.style, {
      background: 'none', border: 'none', color: '#aaa',
      cursor: 'pointer', fontSize: '15px', padding: '0 2px',
    });
    closeBtn.onclick = () => removePanel();
    header.appendChild(title);
    header.appendChild(closeBtn);

    let dragging = false, ox = 0, oy = 0;
    const _getXY = e => e.touches ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY };
    header.addEventListener('mousedown', _startDrag);
    header.addEventListener('touchstart', _startDrag, { passive: false });
    function _startDrag(e) {
      if (e.target === closeBtn) return;
      e.preventDefault(); dragging = true;
      const _xy = _getXY(e);
      const r   = qhPanel.getBoundingClientRect();
      ox = _xy.x - r.left;
      oy = _xy.y - r.top;
      qhPanel.style.transform = 'none';
    }
    const _mvFn = e => {
      if (!dragging) return;
      const _xy = _getXY(e);
      qhPanel.style.left = (_xy.x - ox) + 'px';
      qhPanel.style.top  = (_xy.y - oy) + 'px';
    };
    const _upFn = () => { dragging = false; };
    window.addEventListener('mousemove',  _mvFn);
    window.addEventListener('touchmove',  _mvFn, { passive: false });
    window.addEventListener('mouseup',    _upFn);
    window.addEventListener('touchend',   _upFn);

    const body = document.createElement('div');
    Object.assign(body.style, {
      padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px',
    });

    const statusEl = document.createElement('div');
    statusEl.dataset.qh = 'status';
    statusEl.textContent = 'Carregando...';
    Object.assign(statusEl.style, { color: '#888', fontSize: '10px', textAlign: 'center' });
    body.appendChild(statusEl);

    const listEl = document.createElement('div');
    listEl.dataset.qh = 'list';
    Object.assign(listEl.style, {
      display: 'flex', flexDirection: 'column', gap: '8px',
      maxHeight: '320px', overflowY: 'auto',
    });
    body.appendChild(listEl);

    const btnRow = document.createElement('div');
    Object.assign(btnRow.style, {
      display: 'flex', gap: '6px',
      borderTop: '1px solid #333', paddingTop: '8px',
    });

    btnRow.appendChild(makeBtn('↺ Atualizar', '#0cf', () => fetchQuest()));

    btnRow.appendChild(makeBtn('🎲 Reroll', '#fa0', () => {
      _originalSend({ type: 'chat', data: '/reroll' });
      dsk.localMsg('Quest Hub: reroll enviado!', '#fa0');
      setTimeout(() => fetchQuest(), 1500);
    }));

    const hudBtn = makeBtn(
      dsk.questHud.enabled ? '👁 HUD: ON' : '👁 HUD: OFF',
      dsk.questHud.enabled ? '#5f5' : '#aaa',
      () => {
        dsk.commands['/questtext']?.();
        qhUpdateHudBtn();
      }
    );
    hudBtn.dataset.qh = 'hudBtn';
    btnRow.appendChild(hudBtn);

    body.appendChild(btnRow);
    qhPanel.appendChild(header);
    qhPanel.appendChild(body);
    document.body.appendChild(qhPanel);

    fetchQuest();
  }

  function removePanel() {
    if (qhPanel) { qhPanel.remove(); qhPanel = null; }
  }

  dsk.setCmd('/questhub', () => {
    if (qhPanel) { removePanel(); dsk.localMsg('Quest Hub: Fechado', '#f55'); }
    else         { createPanel(); dsk.localMsg('Quest Hub: Aberto',  '#5f5'); }
  });
})();

dsk.autoTool = {
  enabled: localStorage.getItem('dsk_autotool') !== '0',
  lastSwap: 0,
  avisado: Object.create(null),

  regras: [
    { alvo: /rock|stone|boulder|\bore\b/i, usar: 'picareta' },
    { alvo: /tree|stump/i,                 usar: 'machado'  },
    { alvo: /bush/i,                       usar: 'mao'      },
  ],
  ferramentas: {
    picareta: /pick/i,
    machado:  /\baxe\b|hatchet/i,
  },
};

dsk.autoTool.alvoNaFrente = () => {
  const u = dsk.ultimaDir;
  const d = u && Date.now() - u.t < 4000 ? u.d : myself.dir;
  const fx = myself.x + (d === 1 ? 1 : d === 3 ? -1 : 0);
  const fy = myself.y + (d === 2 ? 1 : d === 0 ? -1 : 0);
  for (const i in objects.items) {
    const o = objects.items[i];
    if (o && o.name && o.x === fx && o.y === fy && o.can_pickup == 0) return o;
  }
  return null;
};

dsk.autoTool.itens = () => {
  const lista = [];
  for (const k in item_data) {
    const it = item_data[k];
    if (it && it.n && it.slot !== undefined) lista.push(it);
  }
  return lista;
};

dsk.autoTool.usar = (it, texto) => {
  dsk.autoTool.lastSwap = Date.now();
  _originalSend({ type: 'u', slot: it.slot });
  dsk.localMsg(`AutoTool: ${texto}`, '#0ff');
};

dsk.autoTool.avisar = (chave, texto) => {
  const agora = Date.now();
  if (agora - (dsk.autoTool.avisado[chave] || 0) < 60000) return;
  dsk.autoTool.avisado[chave] = agora;
  dsk.localMsg(texto, '#fa5');
};

dsk.autoTool.beforeAttack = () => {
  if (!myself || game_state !== 2) return;
  if (Date.now() - dsk.autoTool.lastSwap < 800) return;
  const alvo = dsk.autoTool.alvoNaFrente();
  if (!alvo) return;
  const regra = dsk.autoTool.regras.find(r => r.alvo.test(alvo.name));
  if (!regra) return;

  const itens = dsk.autoTool.itens();
  const ferramentas = Object.values(dsk.autoTool.ferramentas);
  const ehFerramenta = it => ferramentas.some(rx => rx.test(it.n));
  const equipado = it => it.eqp === 1 || it.eqp === 2;

  if (regra.usar === 'mao') {
    const naMao = itens.find(it => equipado(it) && ehFerramenta(it));
    if (naMao) dsk.autoTool.usar(naMao, `mão (guardando ${naMao.n})`);
    return;
  }

  const rx = dsk.autoTool.ferramentas[regra.usar];
  const nome = regra.usar === 'picareta' ? 'picareta' : 'machado';
  if (itens.some(it => it.eqp === 1 && rx.test(it.n))) return;
  const opcao = itens.find(it => it.eqp === 0 && rx.test(it.n));
  if (opcao) { dsk.autoTool.usar(opcao, `${opcao.n} para ${alvo.name}`); return; }

  const quebrada = itens.find(it => it.eqp === 2 && rx.test(it.n));
  if (quebrada) {
    dsk.autoTool.avisar(regra.usar, `AutoTool: ${quebrada.n} está quebrada e não há outra`);
    return;
  }

  dsk.autoTool.avisar(regra.usar, `AutoTool: sem ${nome}, batendo na mão`);
  const errada = itens.find(it => equipado(it) && ehFerramenta(it));
  if (errada) dsk.autoTool.usar(errada, `mão (guardando ${errada.n})`);
};

dsk.setCmd('/autotool', () => {
  dsk.autoTool.enabled = !dsk.autoTool.enabled;
  localStorage.setItem('dsk_autotool', dsk.autoTool.enabled ? '1' : '0');
  dsk.localMsg(`Auto Ferramenta: ${dsk.autoTool.enabled ? 'Ativada' : 'Desativada'}`, dsk.autoTool.enabled ? '#5f5' : '#f55');
});

const PERFIL_FORA = /^dsk_(perfil|perfis)/;
const perfilChaves = () => { const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('dsk_') && !PERFIL_FORA.test(k)) ks.push(k); } return ks; };
const perfilFoto = () => { const o = {}; perfilChaves().forEach(k => { o[k] = localStorage.getItem(k); }); return o; };
function perfilAplicar(foto) {
  perfilChaves().forEach(k => localStorage.removeItem(k));
  Object.entries(foto || {}).forEach(([k, v]) => { if (k.startsWith('dsk_') && !PERFIL_FORA.test(k) && typeof v === 'string') localStorage.setItem(k, v); });
}
const perfisLer = () => { try { return JSON.parse(localStorage.getItem('dsk_perfis') || '{}') || {}; } catch (_) { return {}; } };
const perfisSalvar = p => { try { localStorage.setItem('dsk_perfis', JSON.stringify(p)); } catch (_) {} };
dsk.perfil = {
  separar: localStorage.getItem('dsk_perfil_separar') !== '0',
  ativo: localStorage.getItem('dsk_perfil_ativo') || '',
  pendente: false,
  guardar() { if (!this.ativo) return; const p = perfisLer(); p[this.ativo] = perfilFoto(); perfisSalvar(p); },
};
dsk.on('postPacket:accepted', () => {
  setTimeout(() => {
    const nome = String((typeof myName !== 'undefined' && myName) || myself?.name || '').trim();
    const pf = dsk.perfil;
    if (!nome || !pf.separar) return;
    if (!pf.ativo) { pf.ativo = nome; localStorage.setItem('dsk_perfil_ativo', nome); pf.guardar(); return; }
    if (pf.ativo === nome) return;
    pf.guardar();
    const p = perfisLer();
    if (p[nome]) perfilAplicar(p[nome]);
    pf.ativo = nome;
    localStorage.setItem('dsk_perfil_ativo', nome);
    pf.guardar();
    pf.pendente = true;
    dsk.localMsg(p[nome]
      ? `Perfil de ${nome} carregado. Aperte F5 (ou Recarregar no painel Perfis) para usar as configurações dele.`
      : `Perfil novo para ${nome}, começando com as configurações atuais.`, '#9cf');
    if (!p[nome]) pf.pendente = false;
  }, 1500);
});
setInterval(() => { if (dsk.perfil.ativo && !dsk.perfil.pendente) dsk.perfil.guardar(); }, 60000);
window.addEventListener('beforeunload', () => { if (dsk.perfil.ativo && !dsk.perfil.pendente) dsk.perfil.guardar(); });

dsk.perfisPainel = skMiniPainel('skymer-perfis', 'Perfis', 'pessoa', (corpo, el) => {
  const linSep = el('div', 'p-lin');
  linSep.append(el('span', null, 'Configurações separadas por personagem'), SK.toggle(dsk.perfil.separar, v => {
    dsk.perfil.separar = v; localStorage.setItem('dsk_perfil_separar', v ? '1' : '0');
  }));
  const info = el('div', 'p-info');
  const lista = el('div', 'p-caixa');
  const bts = el('div', 'p-btns');
  const bRel = el('button', 'p-b', 'Recarregar página');
  bRel.onclick = () => location.reload();
  const bExp = el('button', 'p-b', 'Copiar configurações');
  bExp.onclick = async () => {
    const txt = JSON.stringify({ skymer: 1, dados: perfilFoto() });
    try { await navigator.clipboard.writeText(txt); dsk.localMsg('Configurações copiadas. Cole em outra conta com "Colar configurações".', '#5f5'); }
    catch (_) { prompt('Copie o texto abaixo:', txt); }
  };
  const bImp = el('button', 'p-b', 'Colar configurações');
  bImp.onclick = async () => {
    let txt = '';
    try { txt = await navigator.clipboard.readText(); } catch (_) {}
    if (!txt || !txt.includes('"skymer"')) txt = prompt('Cole aqui o texto copiado da outra conta:') || '';
    let o = null;
    try { o = JSON.parse(txt); } catch (_) {}
    if (!o || !o.dados) { dsk.localMsg('Texto inválido: copie de novo na outra conta.', '#f55'); return; }
    perfilAplicar(o.dados);
    dsk.perfil.pendente = true;
    const p = perfisLer(); if (dsk.perfil.ativo) { p[dsk.perfil.ativo] = perfilFoto(); perfisSalvar(p); }
    dsk.localMsg('Configurações coladas. Recarregue a página para usar.', '#5f5');
  };
  bts.append(bRel, bExp, bImp);
  corpo.append(linSep, info, lista, bts,
    el('div', 'p-info', 'Cada uma das 4 janelas do Mystera Multi já guarda as configurações separadas. Com a opção ligada, cada personagem também tem as suas: quando você entra com outro personagem, ele troca e pede para recarregar. Para passar as configurações de uma conta para outra, use Copiar e Colar.'));
  return () => {
    const pf = dsk.perfil;
    info.textContent = pf.ativo ? `Personagem atual: ${pf.ativo}${pf.pendente ? ' · recarregue a página para aplicar' : ''}` : 'Entre no jogo para criar o perfil.';
    info.classList.toggle('ruim', pf.pendente);
    const nomes = Object.keys(perfisLer());
    const txt = nomes.length ? 'Perfis salvos: ' + nomes.join(', ') : 'Nenhum perfil salvo ainda.';
    if (lista.textContent !== txt) lista.textContent = txt;
    bRel.classList.toggle('sel', pf.pendente);
  };
});

const dropCfg = { equipados: localStorage.getItem('dsk_drop_eqp') !== '0' };
dsk.dropTudo = async (manterEquip = dropCfg.equipados) => {
  if (typeof myself === 'undefined' || !myself || game_state !== 2) return 0;
  const lista = item_data.filter(el => el && el.n && el.slot !== undefined && !(manterEquip && (el.eqp === 1 || el.eqp === 2)));
  for (const it of lista) { await xDoDropSlot('all', it.slot + 1); await xDelay(320); }
  dsk.localMsg(`Dropar tudo: larguei ${lista.length} item(ns)${manterEquip ? ', fiquei com os equipados' : ''}`, '#9cf');
  return lista.length;
};
dsk.setCmd('/dropall', (ctx) => { dsk.dropTudo(/tudo|all/i.test(ctx || '') ? false : dropCfg.equipados); });
dsk.dropPainel = skMiniPainel('skymer-drop', 'Dropar inventário', 'lixo', (corpo, el) => {
  const lin = el('div', 'p-lin');
  lin.append(el('span', null, 'Ficar com os equipados'), SK.toggle(dropCfg.equipados, v => { dropCfg.equipados = v; localStorage.setItem('dsk_drop_eqp', v ? '1' : '0'); }));
  const b = el('button', 'p-ligar');
  let armado = 0;
  b.onclick = async () => {
    if (Date.now() - armado > 3000) { armado = Date.now(); b.textContent = 'Clique de novo para confirmar'; b.classList.add('on'); return; }
    armado = 0;
    b.textContent = 'Largando...';
    await dsk.dropTudo();
    b.classList.remove('on');
  };
  const info = el('div', 'p-info');
  corpo.append(lin, b, info, el('div', 'p-info', 'Larga tudo do inventário no chão, embaixo de você. Precisa clicar 2 vezes para não largar sem querer. No chat: /dropall (ou /dropall tudo para largar até os equipados).'));
  return () => {
    if (!armado || Date.now() - armado > 3000) { armado = 0; b.textContent = '⤓ Dropar tudo agora'; b.classList.remove('on'); }
    if (!skNoJogo()) { info.textContent = 'Entre no jogo.'; return; }
    const tot = item_data.filter(el => el && el.n).length;
    const eq = item_data.filter(el => el && el.n && (el.eqp === 1 || el.eqp === 2)).length;
    info.textContent = `${tot} item(ns) no inventário, ${eq} equipado(s)`;
  };
});

const agendaCfg = { min: Math.min(1440, Math.max(1, Number(localStorage.getItem('dsk_agenda_min')) || 60)) };
dsk.agendaCfg = agendaCfg;
dsk.agenda = { enabled: false, fim: 0 };
dsk.setCmd('/agenda', (ctx) => {
  const ag = dsk.agenda;
  if (ag.enabled) { ag.enabled = false; dsk.localMsg('Deslogar depois: cancelado', '#f55'); return; }
  const n = parseInt(ctx, 10);
  if (n >= 1 && n <= 1440) { agendaCfg.min = n; localStorage.setItem('dsk_agenda_min', String(n)); }
  ag.enabled = true;
  ag.fim = Date.now() + agendaCfg.min * 60000;
  dsk.localMsg(`Deslogar depois: sai do jogo em ${agendaCfg.min} min`, '#5f5');
});
setInterval(() => {
  const ag = dsk.agenda;
  if (!ag.enabled || Date.now() < ag.fim) return;
  ag.enabled = false;
  dsk.localMsg('Deslogar depois: tempo acabou, saindo do jogo', '#fa5');
  try { dsk.pararTudo?.(); } catch (_) {}
  setTimeout(() => { try { xDoLogOff('tempo do agendador acabou'); } catch (_) {} }, 1500);
}, 1000);

dsk.agendaPainel = skMiniPainel('skymer-agenda', 'Agendador', 'relogio', (corpo, el) => {
  const ligar = el('button', 'p-ligar');
  ligar.onclick = () => { dsk.commands['/agenda'](); setTimeout(() => ligar.atualizar(), 100); };
  ligar.atualizar = () => { const on = dsk.agenda.enabled; ligar.textContent = on ? '■ Cancelar' : '▶ Começar a contar'; ligar.classList.toggle('on', on); };
  const lin = el('div', 'p-lin');
  const inM = el('input'); inM.type = 'number'; inM.min = '1'; inM.max = '1440'; inM.value = agendaCfg.min;
  inM.onchange = () => { const v = parseInt(inM.value, 10); if (v >= 1 && v <= 1440) { agendaCfg.min = v; localStorage.setItem('dsk_agenda_min', String(v)); } inM.value = agendaCfg.min; };
  lin.append(el('span', null, 'Deslogar depois de (minutos)'), inM);
  const info = el('div', 'p-info');
  corpo.append(ligar, lin, info, el('div', 'p-info', 'Quando o tempo acaba, ele para todos os bots e sai do jogo. Também dá para usar no chat: /agenda 90'));
  return () => {
    ligar.atualizar();
    const ag = dsk.agenda;
    if (!ag.enabled) { info.textContent = 'Parado'; info.classList.remove('ruim'); return; }
    const s = Math.max(0, Math.round((ag.fim - Date.now()) / 1000));
    info.textContent = `Sai do jogo em ${Math.floor(s / 3600) ? Math.floor(s / 3600) + 'h ' : ''}${Math.floor(s / 60) % 60}min ${String(s % 60).padStart(2, '0')}s`;
    info.classList.add('ruim');
  };
});

(function () {
  const LEGADO = { cooking: ['Cooking', '/cook'], smelting: ['Smelting', '/smelt'], fish: ['Fishing', '/fish'], pena: ['Feather Farm', '/pena'],
    recursos: ['Recursos Bot', '/recursos'], autokill: ['AutoKill', '/autokill'], follow: ['Follow', '/follow'], radar: null };
  const nomeDe = k => (LEGADO[k] && LEGADO[k][0]) || k.charAt(0).toUpperCase() + k.slice(1);
  function chavesAtivas() {
    const ks = new Set();
    for (const [k, b] of Object.entries(dsk.bots || {})) if (b && b.enabled) ks.add(k);
    for (const k of [...Object.keys(LEGADO), ...LOGOUT_BOTS]) if (LEGADO[k] !== null && dsk[k] && dsk[k].enabled) ks.add(k);
    return [...ks];
  }
  dsk.atividades = () => chavesAtivas().map(k => (dsk.bots?.[k]?.nome) || nomeDe(k));
  dsk.pararTudo = () => {
    for (const k of chavesAtivas()) {
      try {
        const b = dsk.bots?.[k];
        if (b && b.desligar) { b.desligar('parado pela barra'); continue; }
        const cmd = (LEGADO[k] && LEGADO[k][1]) || '/' + k;
        if (dsk.commands[cmd]) dsk.commands[cmd]();
        if (dsk[k] && dsk[k].enabled) dsk[k].enabled = false;
      } catch (_) {}
    }
    try { xDoKeyUp(6); xStopMove(); } catch (_) {}
    if (window.__skPausa) { window.__skPausa = false; if (game_state === 2) dskPaused = false; }
  };
  dsk.pausarTudo = (v) => {
    window.__skPausa = v === undefined ? !window.__skPausa : !!v;
    if (window.__skPausa) {
      dskPaused = true;
      try { xDoKeyUp(6); xStopMove(); } catch (_) {}
      dsk.localMsg('Pausado: os bots esperam até você clicar em continuar', '#fa5');
    } else {
      if (typeof game_state !== 'undefined' && game_state === 2) dskPaused = false;
      dsk.localMsg('Continuando', '#5f5');
    }
  };
  dsk.on('postPacket:accepted', () => { if (window.__skPausa) dskPaused = true; });
  dsk.setCmd('/pausar', () => dsk.pausarTudo());
  dsk.setCmd('/parartudo', () => dsk.pararTudo());

  const st = document.createElement('style');
  st.textContent = `
#skymer-ctrl{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);cursor:move;touch-action:none;z-index:99996;display:none;align-items:center;gap:6px;padding:5px 6px 5px 12px;background:var(--sk-panel);border:1px solid var(--sk-borda);border-radius:999px;box-shadow:var(--sk-sombra);font:12px var(--sk-fonte);color:var(--sk-t1);user-select:none;opacity:var(--sk-op,1)}
#skymer-ctrl .tx{display:flex;flex-direction:column;min-width:0;line-height:1.25}
#skymer-ctrl .nm{max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--sk-t2)}
#skymer-ctrl .nm{font-variant-numeric:tabular-nums;min-width:44px}
#skymer-ctrl button.mais{padding:0 8px}
#skymer-ctrl button.mais.on{background:rgba(50,230,196,.18);color:var(--sk-ac)}
#skymer-ctrl-lista{position:fixed;z-index:99996;display:none;min-width:230px;max-width:320px;max-height:50vh;overflow-y:auto;background:var(--sk-panel);border:1px solid var(--sk-borda);border-radius:12px;box-shadow:var(--sk-sombra);font:12px var(--sk-fonte);color:var(--sk-t1);padding:8px 10px;opacity:var(--sk-op,1);scrollbar-width:thin}
#skymer-ctrl-lista .cab{color:var(--sk-t3);font-size:10.5px;text-transform:uppercase;letter-spacing:1px;font-weight:700;margin:4px 0 4px}
#skymer-ctrl-lista .lin{display:flex;gap:8px;align-items:baseline;padding:3px 0;border-bottom:1px solid var(--sk-borda2)}
#skymer-ctrl-lista .lin:last-child{border-bottom:0}
#skymer-ctrl-lista .n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#skymer-ctrl-lista .q{font-weight:650;font-variant-numeric:tabular-nums}
#skymer-ctrl-lista .h{color:var(--sk-ac);font-size:11px;font-variant-numeric:tabular-nums;min-width:56px;text-align:right}
#skymer-ctrl-lista .vz{color:var(--sk-t3);padding:2px 0}
#skymer-ctrl .dot{width:8px;height:8px;border-radius:50%;background:var(--sk-ac);box-shadow:0 0 8px var(--sk-ac);flex:none}
#skymer-ctrl.pausa .dot{background:#e5b65b;box-shadow:0 0 8px #e5b65b}
#skymer-ctrl button{all:unset;display:flex;align-items:center;gap:5px;height:28px;padding:0 11px;border-radius:999px;cursor:pointer;font-weight:600;font-size:12px;background:var(--sk-surf);color:var(--sk-t1)}
#skymer-ctrl button:hover{filter:brightness(1.25)}
#skymer-ctrl button.stop{background:rgba(255,90,100,.16);color:#ff8a95}`;
  document.head.appendChild(st);
  const bar = document.createElement('div');
  bar.id = 'skymer-ctrl';
  const dot = document.createElement('span'); dot.className = 'dot';
  const nm = document.createElement('span'); nm.className = 'nm';
  const bP = document.createElement('button');
  const bS = document.createElement('button'); bS.className = 'stop';
  bS.innerHTML = '■ <span>Parar tudo</span>';
  bP.onclick = () => { dsk.pausarTudo(); atualizar(); };
  bS.onclick = () => { dsk.pararTudo(); setTimeout(atualizar, 200); };
  ['keydown', 'keyup', 'keypress', 'mousedown'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation()));
  const bL = document.createElement('button'); bL.className = 'mais'; bL.textContent = '▾'; bL.title = 'Ver o que pegou';
  const lista = document.createElement('div'); lista.id = 'skymer-ctrl-lista';
  ['keydown', 'keyup', 'keypress', 'mousedown'].forEach(ev => lista.addEventListener(ev, e => e.stopPropagation()));
  document.body.appendChild(lista);
  let aberta = false;
  bL.onclick = () => { aberta = !aberta; bL.classList.toggle('on', aberta); bL.textContent = aberta ? '▴' : '▾'; atualizar(); };
  bar.append(dot, nm, bL, bP, bS);
  document.body.appendChild(bar);
  const porEm = (x, y) => {
    x = Math.max(0, Math.min(window.innerWidth - 60, x));
    y = Math.max(0, Math.min(window.innerHeight - 30, y));
    Object.assign(bar.style, { left: x + 'px', top: y + 'px', bottom: 'auto', transform: 'none' });
  };
  try { const p = JSON.parse(localStorage.getItem('dsk_ctrl_pos') || 'null'); if (p) porEm(p.x, p.y); } catch (_) {}
  let arr = null;
  bar.addEventListener('pointerdown', ev => {
    if (ev.target.closest('button')) return;
    const r = bar.getBoundingClientRect();
    arr = { ox: ev.clientX - r.left, oy: ev.clientY - r.top };
    try { bar.setPointerCapture(ev.pointerId); } catch (_) {}
    ev.preventDefault();
  });
  bar.addEventListener('pointermove', ev => { if (arr) porEm(ev.clientX - arr.ox, ev.clientY - arr.oy); });
  const soltar = () => {
    if (!arr) return;
    arr = null;
    const r = bar.getBoundingClientRect();
    try { localStorage.setItem('dsk_ctrl_pos', JSON.stringify({ x: r.left, y: r.top })); } catch (_) {}
  };
  bar.addEventListener('pointerup', soltar);
  bar.addEventListener('pointercancel', soltar);
  bar.addEventListener('dblclick', ev => {
    if (ev.target.closest('button')) return;
    localStorage.removeItem('dsk_ctrl_pos');
    Object.assign(bar.style, { left: '', top: '', bottom: '', transform: '' });
  });
  const IGNORAR = /Seed|Repair Kit|Shovel|Bucket|Pickaxe|Axe|Hammer|Fishing Rod|Pole/i;
  let sessao = null;
  function totais() {
    const t = {};
    (typeof item_data !== 'undefined' ? item_data : []).forEach(el => { if (el && el.n && !IGNORAR.test(el.n)) t[el.n] = (t[el.n] || 0) + (el.qty || 1); });
    return t;
  }
  const valorSkill = sk => { const lv = jv.skills?.[sk]?.[1]; if (lv === undefined) return undefined; return Math.floor(lv) * 100 + (Number(dsk.skillPct?.[sk]) || 0); };
  function medir(ativo) {
    if (!ativo || typeof myself === 'undefined' || !myself || game_state !== 2) { if (!ativo) sessao = null; return; }
    if (!sessao) sessao = { ini: Date.now(), ult: totais(), ganho: {}, sk: null, skIni: 0, skT: 0 };
    const agora = totais();
    for (const n in agora) { const d = agora[n] - (sessao.ult[n] || 0); if (d > 0 && d < 500) sessao.ganho[n] = (sessao.ganho[n] || 0) + d; }
    sessao.ult = agora;
    const sk = typeof skillName !== 'undefined' ? skillName : '';
    const v = sk ? valorSkill(sk) : undefined;
    if (sk && v !== undefined && sessao.sk !== sk) { sessao.sk = sk; sessao.skIni = v; sessao.skT = Date.now(); }
  }
  function tempo() {
    if (!sessao) return '0:00';
    const s = Math.floor((Date.now() - sessao.ini) / 1000);
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${m}:${String(ss).padStart(2, '0')}`;
  }
  function montarLista(at) {
    const el = (c, t) => { const e = document.createElement('div'); if (c) e.className = c; if (t !== undefined) e.textContent = t; return e; };
    lista.innerHTML = '';
    lista.append(el('cab', 'Ligado'), el('vz', at.length ? at.join(', ') : 'nada'));
    lista.append(el('cab', 'Pegou nesta sessão'));
    const h = sessao ? Math.max(Date.now() - sessao.ini, 60000) / 3600000 : 1;
    const itens = sessao ? Object.entries(sessao.ganho).sort((a, b) => b[1] - a[1]) : [];
    if (!itens.length) lista.append(el('vz', 'Nada ainda.'));
    itens.forEach(([n, q]) => {
      const l = el('lin');
      l.append(el('n', n), el('q', String(q)), el('h', Math.round(q / h) + '/h'));
      lista.append(l);
    });
    if (sessao?.sk) {
      const v = valorSkill(sessao.sk);
      if (v !== undefined) {
        const hs = Math.max(Date.now() - sessao.skT, 60000) / 3600000;
        const ganho = Math.max(0, v - sessao.skIni);
        lista.append(el('cab', 'Skill'));
        const l = el('lin');
        l.append(el('n', sessao.sk), el('q', '+' + Math.round(ganho) + '%'), el('h', Math.round(ganho / hs) + '%/h'));
        lista.append(l);
      }
    }
    const r = bar.getBoundingClientRect();
    const lw = lista.offsetWidth || 240, lh = lista.offsetHeight || 120;
    const x = Math.max(4, Math.min(window.innerWidth - lw - 4, r.left + r.width / 2 - lw / 2));
    const y = r.top > window.innerHeight / 2 ? r.top - lh - 6 : r.bottom + 6;
    lista.style.left = x + 'px';
    lista.style.top = Math.max(4, y) + 'px';
  }
  function atualizar() {
    const at = dsk.atividades();
    const pausa = !!window.__skPausa;
    const mostrar = at.length > 0 || pausa;
    try { medir(at.length > 0); } catch (_) {}
    bar.style.display = mostrar ? 'flex' : 'none';
    lista.style.display = mostrar && aberta ? 'block' : 'none';
    if (!mostrar) return;
    bar.classList.toggle('pausa', pausa);
    const txt = pausa ? 'Pausado' : tempo();
    if (nm.textContent !== txt) nm.textContent = txt;
    bar.title = at.join(', ');
    if (aberta) { lista.style.display = 'block'; montarLista(at); }
    const bt = pausa ? '▶ <span>Continuar</span>' : '❚❚ <span>Pausar</span>';
    if (bP.innerHTML !== bt) bP.innerHTML = bt;
  }
  setInterval(atualizar, 700);
})();

dsk.once('postPacket:accepted', () => {
  dsk.localMsg('Skymer Mod carregado! Digite /cmd para ver os comandos', '#01ffe6');
});

})();
