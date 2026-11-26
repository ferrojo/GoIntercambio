// Cada resultado viaja cifrado (AES-GCM) dentro del fragmento (#) del link.
// El fragmento nunca se envía a ningún servidor.
const Cifrado = (() => {
  const aB64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const deB64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

  async function cifrar(obj) {
    const clave = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 128 }, true, ['encrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const datos = new TextEncoder().encode(JSON.stringify(obj));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, clave, datos));
    const raw = new Uint8Array(await crypto.subtle.exportKey('raw', clave));
    return `d=${aB64(new Uint8Array([...iv, ...ct]))}&k=${aB64(raw)}`;
  }

  async function descifrar(hash) {
    const p = new URLSearchParams(hash.replace(/^#/, ''));
    const buf = deB64(p.get('d'));
    const clave = await crypto.subtle.importKey('raw', deB64(p.get('k')), 'AES-GCM', false, ['decrypt']);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, clave, buf.slice(12));
    return JSON.parse(new TextDecoder().decode(pt));
  }
  return { cifrar, descifrar };
})();
if (typeof module !== 'undefined') module.exports = Cifrado;
