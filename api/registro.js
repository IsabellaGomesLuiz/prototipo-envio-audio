// Registro dos participantes do teste de usabilidade.
// Cada participante vira um arquivo JSON em "registros/" no Vercel Blob do projeto.
// Requer um Blob store conectado ao projeto na Vercel (cria a variável BLOB_READ_WRITE_TOKEN).
const { put } = require('@vercel/blob');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  const nome = body && typeof body.nome === 'string' ? body.nome.trim().slice(0, 60) : '';
  if (!nome) return res.status(400).json({ ok: false, erro: 'nome' });

  const registro = {
    id: String(body.id || '').slice(0, 64),
    nome,
    inicio: String(body.inicio || '').slice(0, 40),
    recebidoEm: new Date().toISOString(),
    proposta: Number(body.proposta) || 1,
    largura: Number(body.largura) || null,
    altura: Number(body.altura) || null,
    userAgent: String(body.userAgent || '').slice(0, 300)
  };
  const slug = nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'participante';
  const arquivo = 'registros/' + registro.recebidoEm.replace(/[:.]/g, '-') + '_' + slug + '.json';

  try {
    await put(arquivo, JSON.stringify(registro, null, 2), {
      access: 'public',
      addRandomSuffix: true,
      contentType: 'application/json'
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('registro falhou', e && e.message);
    return res.status(500).json({ ok: false });
  }
};
