/*
 * Sello: cifra y descifra los proyectos que se publican para cada cliente.
 * AES-GCM 256 con una clave derivada del código de acceso (PBKDF2, SHA-256, 200.000 iteraciones).
 * El archivo publicado (proyectos/<id>.json) es público, pero sin el código no se puede leer.
 */
(function () {
  const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rand = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => CH[x % 32]).join('');
  const b64 = (buf) => { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const norm = (code) => String(code || '').replace(/[^a-z0-9]/gi, '').toUpperCase();
  async function key(code, salt, raw) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(raw ? String(code) : norm(code)), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function seal(obj, code, raw) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(code, salt, raw), new TextEncoder().encode(JSON.stringify(obj)));
    return { app: 'marcaplano', v: 1, salt: b64(salt), iv: b64(iv), data: b64(ct) };
  }
  async function open(file, code, raw) {
    if (!file || !file.salt || !file.iv || !file.data) throw new Error('archivo no válido');
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(file.iv) }, await key(code, unb64(file.salt), raw), unb64(file.data));
    return JSON.parse(new TextDecoder().decode(pt));
  }
  /* Contraseña del panel: solo se guarda su huella (PBKDF2) en config.js, nunca la contraseña. */
  async function hashPw(pw, salt) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pw)), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(String(salt || '')), iterations: 200000, hash: 'SHA-256' }, base, 256);
    return [...new Uint8Array(bits)].map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  const newSalt = () => [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('');
  window.Sello = { seal, open, norm, hashPw, newSalt, newCode: () => rand(4) + '-' + rand(4), newId: () => rand(10).toLowerCase() };
})();
