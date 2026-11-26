// Algoritmo del sorteo (port de scripts/sorteo.py de la skill intercambio-navideno).
// Garantiza: nadie se toca a sí mismo, cada quien da y recibe uno, y se respetan exclusiones.
const Sorteo = (() => {
  // Entero aleatorio en [0, n) sin sesgo, usando crypto en vez de Math.random.
  function azar(n) {
    const buf = new Uint32Array(1), limite = 2 ** 32 - (2 ** 32 % n);
    let x;
    do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= limite);
    return x % n;
  }
  function mezclar(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = azar(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // prohibidos: Set de "quienRegala|aQuien". Devuelve {quienRegala: aQuien} o null si es imposible.
  function sortear(nombres, prohibidos = new Set()) {
    const orden = mezclar(nombres), usados = new Set(), res = {};
    const bt = i => {
      if (i === orden.length) return true;
      const de = orden[i];
      for (const a of mezclar(nombres)) {
        if (a === de || usados.has(a) || prohibidos.has(de + '|' + a)) continue;
        res[de] = a; usados.add(a);
        if (bt(i + 1)) return true;
        usados.delete(a); delete res[de];
      }
      return false;
    };
    return bt(0) ? res : null;
  }
  return { sortear };
})();
if (typeof module !== 'undefined') module.exports = Sorteo;
