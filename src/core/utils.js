// Utilidades puras: datas, formatação, ids, hash e compressão de imagem.

export const lerArquivo = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(f); });
export const fmtBytes = n => !n ? '—' : n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
export const labelReg = d => (d && (d.nome || d.numero || d.numeroLaudo || d.titulo || d.descricao || d.razao || d.id)) || '—';
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const fmt = iso => iso ? new Date(iso).toLocaleString('pt-BR') : '';
export const brl = v => (v === '' || v == null || isNaN(v)) ? '—' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const sha = async s => {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
};
export const canon = o => Array.isArray(o) ? '[' + o.map(canon).join(',') + ']'
  : (o && typeof o === 'object') ? '{' + Object.keys(o).filter(k => o[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(o[k])).join(',') + '}'
    : JSON.stringify(o);
// Mantém a imagem inteira (inclusive carimbos) e limita o data URL para o Firestore.
export const comprimir = (f, { max = 1920, formato = 'image/jpeg' } = {}) => new Promise((res, rej) => {
  if (!f?.type?.startsWith('image/')) { rej(new Error('Selecione uma imagem JPG, PNG ou WebP.')); return; }
  const img = new Image();
  const url = URL.createObjectURL(f);
  img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Não foi possível abrir a imagem. Exporte a foto como JPG ou PNG e tente novamente.')); };
  img.onload = () => {
    try {
      let s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      for (let tentativa = 0; tentativa < 12; tentativa++) {
        c.width = Math.max(1, Math.round(img.width * s));
        c.height = Math.max(1, Math.round(img.height * s));
        const ctx = c.getContext('2d');
        if (formato === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const src = c.toDataURL(formato, 0.88);
        if (src.length <= 750000) { res(src); return; }
        s *= 0.85;
      }
      rej(new Error('A imagem é grande demais. Exporte uma cópia menor e tente novamente.'));
    } catch (err) { rej(err); }
    finally { URL.revokeObjectURL(url); }
  };
  img.src = url;
});
export const dataBR = data => data ? new Date(data + 'T12:00:00').toLocaleDateString('pt-BR') : '—';
