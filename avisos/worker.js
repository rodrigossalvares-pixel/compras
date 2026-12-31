// Avisos do Compraí. Roda na Cloudflare, plano Free. Recebe "fulano pôs tais itens" e manda a notificação
// para os outros celulares da mesma lista. Não guarda nada e não tem acesso próprio ao banco: lê os celulares
// da lista com o login de quem chamou, então valem as mesmas regras do Firestore (Google + e-mail liberado).
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const te = new TextEncoder(), junta = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return r; };
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
// só servidores de aviso conhecidos: Google, Apple, Mozilla e Microsoft
const servidor = u => { try { const { protocol, hostname: h } = new URL(u); return protocol === 'https:' && (h === 'fcm.googleapis.com' || h === 'updates.push.services.mozilla.com' || h === 'web.push.apple.com' || h.endsWith('.push.apple.com') || h.endsWith('.notify.windows.com')); } catch { return false; } };

// RFC 8291: só o celular que recebe consegue ler o texto
export async function cifra(sub, texto) {
  const ua = un64(sub.keys.p256dh), auth = un64(sub.keys.auth), salt = crypto.getRandomValues(new Uint8Array(16)), par = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), eu = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey));
  const dela = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []), seg = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: dela }, par.privateKey, 256));
  const ikm = await hkdf(auth, seg, junta(te.encode('WebPush: info\0'), ua, eu), 32), cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), junta(te.encode(texto), new Uint8Array([2]))));
  return junta(salt, new Uint8Array([0, 0, 16, 0, eu.length]), eu, c);
}
// RFC 8292: assinatura que prova que o aviso é deste app
export async function assina(endpoint, env) {
  const pub = un64(env.VAPID_PUBLICA), k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', d: env.VAPID_PRIVADA, x: b64(pub.slice(1, 33)), y: b64(pub.slice(33)) }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const t = b64(te.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(te.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.SITE })));
  return `vapid t=${t}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, te.encode(t)))}, k=${env.VAPID_PUBLICA}`;
}
const limpo = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);
export function frase(por, itens) {
  const n = itens.slice(0, 3), r = itens.length - n.length, l = r ? n.join(', ') + ` e mais ${r}` : n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n.at(-1) : n[0];
  return `${por || 'Alguém'} pôs ${l} na lista`;
}
export default {
  async fetch(req, env) {
    const de = req.headers.get('origin'), cors = { 'access-control-allow-origin': env.ORIGEM, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400', vary: 'origin' }, diz = (s, o) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'content-type': 'application/json' } });
    if (de !== env.ORIGEM) return new Response('não', { status: 403 });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return diz(405, { erro: 'só POST' });
    const txt = await req.text(); if (txt.length > 9000) return diz(400, { erro: 'pedido inválido' });
    let d; try { d = JSON.parse(txt); } catch { return diz(400, { erro: 'pedido inválido' }); }
    const token = /^[\w-]+\.[\w-]+\.[\w-]+$/.test(d?.token) ? d.token : ''; // vai no corpo para o pedido sair mesmo com o app fechando
    const itens = Array.isArray(d?.itens) ? d.itens.slice(0, 60).map(x => limpo(x, 40)).filter(Boolean) : []; if (!token || !/^[A-Za-z0-9]{20,40}$/.test(d?.lista) || !itens.length) return diz(400, { erro: 'pedido inválido' });
    const base = `https://firestore.googleapis.com/v1/projects/${env.PROJETO}/databases/(default)/documents/lists/${d.lista}/push`, h = { authorization: 'Bearer ' + token };
    const r = await fetch(base + '?pageSize=12', { headers: h }); if (!r.ok) return diz(r.status === 401 ? 401 : 403, { erro: 'sem acesso a esta lista' }); // quem decide é o Firestore
    const corpo = JSON.stringify({ t: 'Compraí', b: frase(limpo(d.por, 20), itens) }), eu = limpo(d.aparelho, 40); let foi = 0, falhou = 0;
    await Promise.all(((await r.json()).documents || []).map(async x => { const id = x.name.split('/').pop(); if (id === eu) return; let s; try { s = JSON.parse(x.fields.sub.stringValue); if (!servidor(s.endpoint)) return; } catch { return; }
      try { const p = await fetch(s.endpoint, { method: 'POST', headers: { authorization: await assina(s.endpoint, env), 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '43200', urgency: 'high' }, body: await cifra(s, corpo) }); if (p.ok) foi++; else { falhou++; if (p.status === 404 || p.status === 410) await fetch(`${base}/${id}`, { method: 'DELETE', headers: h }); } } catch { falhou++; } }));
    return diz(200, { foi, falhou });
  }
};
