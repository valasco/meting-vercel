import Meting from '@meting/core';

const SOURCES = ['netease', 'tencent', 'kugou', 'kuwo', 'baidu'];

export default async function handler(req, res) {
  const reply = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.end(body);
  };
  const fail = (status, msg) => reply(status, JSON.stringify({ error: msg }));

  const q = new URL(req.url, 'http://localhost').searchParams;
  const type = q.get('types');
  const source = q.get('source') || 'netease';
  const id = q.get('id');
  if (!SOURCES.includes(source)) return fail(400, 'unsupported source');

  try {
    const m = new Meting(source);
    m.format(type !== 'playlist');
    let out;
    if (type === 'search') {
      out = await m.search(q.get('name') || '', {
        limit: Number(q.get('count')) || 20,
        page: Number(q.get('pages')) || 1,
      });
    } else if (type === 'url') out = await m.url(id, Number(q.get('br')) || 320);
    else if (type === 'pic') out = await m.pic(id, Number(q.get('size')) || 300);
    else if (type === 'lyric') out = await m.lyric(id);
    else if (type === 'playlist') out = await m.playlist(id);
    else return fail(400, 'unsupported types');
    return reply(200, out);
  } catch (e) {
    return fail(502, e.message);
  }
}
