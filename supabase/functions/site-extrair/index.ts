// @ts-nocheck
// Lê um site público e devolve nome, descrição, foto, links e produtos.
// Chamada pelo painel: supabase.functions.invoke('site-extrair', { body: { url } })

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}

const privado = (host) => /^(localhost$|127\.|10\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[?::1\]?$|fc|fd|fe80)/i.test(host)

async function baixar(url) {
  const u = new URL(url)
  if (!/^https?:$/.test(u.protocol)) throw new Error('Endereço inválido.')
  if (privado(u.hostname)) throw new Error('Endereço não permitido.')
  const res = await fetch(u.href, { redirect: 'follow', signal: AbortSignal.timeout(8000), headers: { 'user-agent': 'Mozilla/5.0 LinkNaBio', accept: 'text/html' } })
  if (!res.ok) throw new Error('Não foi possível abrir o site (' + res.status + ').')
  const bytes = await res.arrayBuffer()
  const charset = res.headers.get('content-type')?.match(/charset\s*=\s*['"]?([\w-]+)/i)?.[1] || new TextDecoder().decode(bytes.slice(0, 2048)).match(/charset\s*=\s*['"]?([\w-]+)/i)?.[1]
  let decoder = new TextDecoder()
  if (charset) { try { decoder = new TextDecoder(charset) } catch {} }
  return { html: decoder.decode(bytes).slice(0, 600000), final: res.url }
}

async function extrair(raw) {
  if (!raw) throw new Error('Informe o endereço do site.')
  const start = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw)
    const dec = (s) => String(s || '').replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi, (total, ref) => {
      const named = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }
      if (ref[0] !== '#') return named[ref.toLowerCase()] || total
      const code = /^#x/i.test(ref) ? parseInt(ref.slice(2), 16) : Number(ref.slice(1))
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : total
    }).trim()
    const atributos = (tag) => Object.fromEntries([...tag.matchAll(/\s([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map((match) => [match[1].toLowerCase(), dec(match[2] ?? match[3] ?? match[4])]))
    const abs = (value, base) => {
      if (!value) return ''
      try { const url = new URL(value, base); return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url.href : '' } catch { return '' }
    }
    const principal = await baixar(start.href)
    const docs = [principal]
    const frame = principal.html.match(/<iframe\b[^>]*>/i)
    const iframe = frame && abs(atributos(frame[0]).src, principal.final)
    if (iframe && principal.html.replace(/<[^>]+>/g, '').trim().length < 600) {
      try { docs.push(await baixar(iframe)) } catch {}
    }
    const metadados = docs.flatMap(({html, final}) => [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => ({attrs: atributos(tag), final})))
    const meta = (nome) => metadados.find(({attrs}) => (attrs.property || attrs.name || '').toLowerCase() === nome && attrs.content)
    let nome = meta('og:title')?.attrs.content || meta('og:site_name')?.attrs.content || dec(principal.html.match(/<title[^>]*>([^<]*)/i)?.[1])
    nome = nome.split(/\s[·|\-–—]\s/)[0].trim()
    const bio = meta('og:description')?.attrs.content || meta('description')?.attrs.content || ''
    const foto = ['og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src'].map((key) => {
      const entry = meta(key)
      return entry ? abs(entry.attrs.content, entry.final) : ''
    }).find(Boolean) || ''
    const hrefs = docs.flatMap(({html, final}) => [...html.matchAll(/<a\b[^>]*>/gi)].map(([tag]) => abs(atributos(tag).href, final))).filter(Boolean)
    const acha = (re) => hrefs.find((h) => re.test(h)) || ''
    const insta = acha(/instagram\.com\/[A-Za-z0-9_.]+/i)
    const whats = acha(/(wa\.me|api\.whatsapp\.com|whatsapp\.com\/send)/i)
    const mapa = acha(/(google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)/i)
    const cat = hrefs.find((h) => /^\/(?:catalogo|catalog|loja|shop|produtos|products)\/?$/i.test(new URL(h).pathname) && !/\.(svg|png|jpe?g|webp|gif|ico|css|js)(\?|$)/i.test(h)) || ''
    const botoes = [{ tipo: 'site', rotulo: 'Visite nosso site', url: start.href }]
    if (insta) botoes.push({ tipo: 'instagram', rotulo: 'Siga no Instagram', url: insta })
    if (whats) botoes.push({ tipo: 'whatsapp', rotulo: 'Fale no WhatsApp', url: whats })
    if (mapa) botoes.push({ tipo: 'mapa', rotulo: 'Como chegar', url: mapa })
    if (cat && cat !== start.href && !botoes.some((b) => b.url === cat)) botoes.push({ tipo: 'catalogo', rotulo: 'Ver catálogo', url: cat })
    const usuario = insta.match(/instagram\.com\/([A-Za-z0-9_.]+)/i)?.[1] || ''
    function srcset(valor) {
      if (!valor || /^data:/i.test(valor)) return []
      const imagens = valor.split(/\s*,\s*/).map((item) => item.trim().split(/\s+/))
      return imagens.sort((primeira, segunda) => (parseFloat(segunda[1]) || 0) - (parseFloat(primeira[1]) || 0)).map(([url]) => url)
    }
    const produtos = []
    const vistas = new Set()
    const linksVistos = new Set()
    for (const {html, final} of docs) {
      let linkAberto = ''
      let atributosLink = {}
      for (const match of html.matchAll(/<a\b[^>]*>|<\/a\s*>|<img\b[^>]*>/gi)) {
        if (produtos.length >= 12) break
        const tag = match[0]
        if (/^<\/?a\b/i.test(tag)) {
          atributosLink = /^<\//.test(tag) ? {} : atributos(tag)
          linkAberto = abs(atributosLink.href, final)
          continue
        }
        const attrs = atributos(tag)
        const alt = attrs.alt || attrs.title || atributosLink.title || atributosLink['aria-label'] || ''
        if (!alt || (linkAberto && linksVistos.has(linkAberto))) continue
        const src = [attrs['data-src'], attrs['data-original'], attrs['data-lazy-src'], ...srcset(attrs['data-srcset']), ...srcset(attrs['data-lazy-srcset']), ...srcset(attrs.srcset), attrs.src].map((value) => abs(value, final)).find((url) => {
          if (!url || url === foto) return false
          const path = new URL(url).pathname
          return !/\.(svg|ico|gif)$/i.test(path) && !/(?:placeholder|spacer|favicon|sprite|\bslide[-_]|\b(?:logo|icon|banner|loading|blank)[_.\/-])/i.test(path)
        })
        if (!src || vistas.has(src)) continue
        const trecho = html.slice(match.index + tag.length, match.index + tag.length + 1800).split(/<\/a\s*>|<\/li\s*>|<img\b/i)[0]
        const ehProduto = /produto|product|item|\/p\//i.test(linkAberto) || (attrs.itemprop === 'image' && /itemprop=["'](?:offers|price)["']/i.test(trecho))
        const preco = trecho.match(/R\$\s*(?:<[^>]+>\s*)*([\d.]+,\d{2})(?!\d)/)?.[1] || ''
        if (!ehProduto && !preco) continue
        vistas.add(src)
        if (linkAberto) linksVistos.add(linkAberto)
        produtos.push({ nome: alt.replace(/\s+/g, ' ').slice(0, 80), imagem: src, link: linkAberto, preco: preco ? `R$ ${preco}` : '', precoAnterior: '' })
      }
    }
  return { nome, bio, foto_url: foto, instagram: usuario, hostname: start.hostname, botoes, produtos }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const body = await req.json().catch(() => ({}))
    const dados = await extrair(String(body.url || '').trim())
    return json(dados)
  } catch (erro) {
    return json({ error: erro instanceof Error ? erro.message : 'Não foi possível ler o site.' })
  }
})
