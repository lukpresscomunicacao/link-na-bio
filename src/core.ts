import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)

export interface Produto { nome: string; imagem: string; link: string; preco: string; precoAnterior: string }
export interface Horario { dia: string; hora: string }
export interface Bloco { titulo: string; texto: string }

export interface Secoes {
  editorial: boolean
  chamada: string
  apresentacao: string
  marca: string
  marcaImagem: string
  canaisTitulo: string
  destaques: string
  vitrineTitulo: string
  vitrineTexto: string
  produtos: Produto[]
  blocosChamada: string
  blocosTitulo: string
  blocos: Bloco[]
  lojaTitulo: string
  endereco: string
  complemento: string
  email: string
  nota: string
  horarios: Horario[]
  temaFundo: string
  temaBotao: string
  temaTexto: string
  temaImagem: string
  temaVideo: string
}

export const TITULO_CANAIS_EDITORIAL = 'Compre, fale com a gente, venha provar'

const campos = ['chamada', 'apresentacao', 'marca', 'marcaImagem', 'canaisTitulo', 'destaques', 'vitrineTitulo', 'vitrineTexto', 'blocosChamada', 'blocosTitulo', 'lojaTitulo', 'endereco', 'complemento', 'email', 'nota', 'temaFundo', 'temaBotao', 'temaTexto', 'temaImagem', 'temaVideo'] as const

function objeto(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function texto(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function itens<Campo extends string>(value: unknown, keys: readonly Campo[]): Record<Campo, string>[] {
  if (!Array.isArray(value)) return []
  return value.map(item => Object.fromEntries(keys.map(key => [key, texto(objeto(item)[key])])) as Record<Campo, string>)
}

export function normalizarSecoes(value: unknown): Secoes {
  const data = objeto(value)
  return {
    ...Object.fromEntries(campos.map(key => [key, texto(data[key])])) as Record<(typeof campos)[number], string>,
    editorial: data.editorial === true,
    produtos: itens(data.produtos, ['nome', 'imagem', 'link', 'preco', 'precoAnterior']),
    horarios: itens(data.horarios, ['dia', 'hora']),
    blocos: itens(data.blocos, ['titulo', 'texto']),
  }
}

export function temSecoes(secoes: Secoes): boolean {
  return secoes.editorial || Boolean(secoes.endereco.trim() || secoes.email.trim()) ||
    secoes.produtos.some(item => item.nome.trim()) || secoes.horarios.some(item => item.dia.trim() && item.hora.trim()) ||
    secoes.blocos.some(item => item.titulo.trim() || item.texto.trim())
}

export function linkWeb(value: string): string | undefined {
  try {
    const url = new URL(value.trim())
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href
  } catch { return undefined }
}

export function fotoEnviada(valor: string): string | undefined {
  const foto = valor.trim()
  return /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(foto) ? foto : undefined
}

export function linkWhatsApp(valor: string): string | undefined {
  const texto = valor.trim()
  if (/^\+?[\d\s().-]+$/.test(texto)) {
    const numero = texto.replace(/\D/g, '')
    const internacional = !texto.startsWith('+') && /^\d{10,11}$/.test(numero) ? '55' + numero : numero
    return /^[1-9]\d{7,14}$/.test(internacional) ? 'https://wa.me/' + internacional : undefined
  }
  const semProtocolo = !/^https?:\/\//i.test(texto)
  const endereco = linkWeb(semProtocolo ? 'https://' + texto : texto)
  if (!endereco) return undefined
  const url = new URL(endereco)
  if (url.username || url.password || url.port) return undefined
  const host = url.hostname.replace(/^www\./, '')
  const telefone = host === 'wa.me' ? url.pathname.match(/^\/(\d+)\/?$/)?.[1] :
    ['whatsapp.com', 'api.whatsapp.com', 'web.whatsapp.com'].includes(host) && /^\/send\/?$/.test(url.pathname) ? url.searchParams.get('phone') : null
  if (telefone && /^[1-9]\d{7,14}$/.test(telefone)) {
    const numero = semProtocolo && /^\d{10,11}$/.test(telefone) ? '55' + telefone : telefone
    url.searchParams.delete('phone')
    return 'https://wa.me/' + numero + url.search
  }
  if (host === 'wa.me' && /^\/message\/[a-z\d]+\/?$/i.test(url.pathname)) return 'https://wa.me' + url.pathname + url.search
  return undefined
}

export function linkWhatsAppDaPeca(endereco: string, nome: string): string {
  const url = new URL(endereco)
  if (url.pathname.startsWith('/message/')) return endereco
  const mensagem = url.searchParams.get('text')?.trim() || 'Olá!'
  url.searchParams.set('text', mensagem + ' Tenho interesse na peça: ' + nome.trim() + '.')
  return url.href
}

export function hexValido(valor: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(valor.trim())
}

export function luminosidade(hex: string): number {
  const limpo = hex.replace('#', '')
  if (limpo.length !== 6) return 0
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(limpo.slice(i, i + 2), 16))
  return (r * 299 + g * 587 + b * 114) / 1000
}

export function tintaSobre(hex: string): string {
  if (!hexValido(hex)) return '#ffffff'
  const canais = hex.trim().slice(1).match(/../g) ?? []
  const [vermelho, verde, azul] = canais.map(canal => {
    const srgb = parseInt(canal, 16) / 255
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
  })
  const relativa = 0.2126 * vermelho + 0.7152 * verde + 0.0722 * azul
  return 1.05 / (relativa + 0.05) >= 4.5 ? '#ffffff' : '#000000'
}

function rgba(hex: string, alfa: number): string {
  const limpo = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(limpo.slice(i, i + 2), 16))
  return `rgba(${r},${g},${b},${alfa})`
}

export interface Tema {
  fundo: string
  botao: string
  imagem: string
  video: string
  midia: boolean
  tinta: string
  claro: boolean
  temCores: boolean
  botaoCor: string
  botaoTinta: string
  veu: string
  fundoBase: string
  fundoCss: string
}

export function lerTema(secoes: Secoes, corPadrao: string): Tema {
  const fundo = hexValido(secoes.temaFundo) ? secoes.temaFundo.trim() : ''
  const botao = hexValido(secoes.temaBotao) ? secoes.temaBotao.trim() : ''
  const bruta = secoes.temaImagem.trim()
  const imagem = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(bruta) ? bruta : (linkWeb(bruta) ?? '')
  const video = linkWeb(secoes.temaVideo ?? '') ?? ''
  const midia = Boolean(imagem || video)
  const preferencia = secoes.temaTexto
  const automatica = fundo ? tintaSobre(fundo) : midia ? '#ffffff' : ''
  const tinta = preferencia === 'claro' ? '#ffffff' : preferencia === 'escuro' ? '#10131a' : automatica
  const temCores = Boolean(fundo || midia || tinta)
  const claro = tinta === '#ffffff'
  const fundoBase = fundo || (claro ? '#1c2327' : '#f6f7f4')
  const veu = fundo ? rgba(fundo, 0.6) : claro ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.6)'
  const botaoCor = botao || corPadrao
  const fundoCss = imagem ? `linear-gradient(${veu}, ${veu}), url("${imagem}") center / cover no-repeat` : fundoBase
  return { fundo, botao, imagem, video, midia, tinta, claro, temCores, botaoCor, botaoTinta: tintaSobre(botaoCor), veu, fundoBase, fundoCss }
}

export function baseDasPaginas(): string {
  return window.location.origin
}

export function linkPublico(slug: string): string {
  return `${baseDasPaginas()}/p/${slug}`
}

export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ');
}

export type TipoBotao = 'instagram' | 'whatsapp' | 'site' | 'catalogo' | 'mapa' | 'lojainstagram' | 'link'

export interface Botao {
  tipo: TipoBotao
  rotulo: string
  url: string
}

export interface PaginaResumo {
  id: number
  slug: string
  instagram: string
  nome: string | null
  foto_url: string | null
  cor: string
  ativa: boolean
  criada_em: string
  total_botoes: number
}

export interface PaginaCompleta extends PaginaResumo {
  bio: string | null
  botoes: Botao[]
  secoes: Secoes
}

export interface PaginaPublica {
  slug: string
  instagram: string
  nome: string | null
  foto_url: string | null
  bio: string | null
  cor: string
  botoes: Botao[]
  secoes: Secoes
}

interface DadosDoSite {
  nome: string
  bio: string
  foto_url: string
  instagram: string
  hostname: string
  botoes: Botao[]
  produtos?: Produto[]
}

function parseJson(value: unknown): unknown {
  let current = value
  for (let i = 0; i < 3; i += 1) {
    if (typeof current === 'string') {
      try { current = JSON.parse(current) } catch { return current }
    } else if (current && typeof current === 'object' && 'value' in current) {
      current = (current as { value: unknown }).value
    } else break
  }
  return current
}

function normalizarBotoes(value: unknown): Botao[] {
  const parsed = parseJson(value)
  return Array.isArray(parsed) ? (parsed as Botao[]) : []
}

export async function listarPaginas(offset = 0, limit = 50): Promise<PaginaResumo[]> {
  const { data, error } = await supabase.rpc('pg_listar', { p_limit: limit, p_offset: offset })
  if (error) throw new Error(error.message)
  return (data ?? []) as PaginaResumo[]
}

export async function obterPagina(id: number): Promise<PaginaCompleta | null> {
  const { data, error } = await supabase.rpc('pg_obter', { p_id: id })
  if (error) throw new Error(error.message)
  const row = (data ?? [])[0]
  if (!row) return null
  return { ...(row as PaginaCompleta), botoes: normalizarBotoes(row.botoes), secoes: normalizarSecoes(parseJson(row.secoes)) }
}

export function slugDe(valor: string): string {
  return valor.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

export function slugDoInstagram(valor: string): string {
  return slugDe(usuarioInstagram(valor))
}

export function usuarioInstagram(valor: string): string {
  return valor.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').split(/[/?#]/)[0]
}

function ehSite(valor: string): boolean {
  const texto = valor.trim()
  if (!texto || texto.startsWith('@') || /instagram\.com/i.test(texto)) return false
  return /^https?:\/\//i.test(texto) || /^[^\s/]+\.[a-z]{2,}(\/|$)/i.test(texto)
}

export async function extrairSite(url: string): Promise<DadosDoSite> {
  const { data, error } = await supabase.functions.invoke('site-extrair', { body: { url } })
  if (error) throw new Error('Não foi possível ler o site.')
  if (!data || typeof data !== 'object') throw new Error('Não foi possível ler o site.')
  if (data.error) throw new Error(String(data.error))
  return data as DadosDoSite
}

async function inserir(base: string, instagram: string, cor: string, botoes: Botao[]): Promise<PaginaResumo> {
  let ultimoErro: unknown
  for (let tentativa = 0; tentativa < 4; tentativa += 1) {
    const slug = tentativa === 0 ? base : `${base}-${Math.floor(100 + Math.random() * 900)}`
    const { data, error } = await supabase.rpc('pg_criar', { p_slug: slug, p_instagram: instagram, p_cor: cor, p_botoes: botoes })
    if (!error) return (data as PaginaResumo[])[0]
    ultimoErro = new Error(error.message)
  }
  throw ultimoErro instanceof Error ? ultimoErro : new Error('Não foi possível criar a página.')
}

export async function criarPagina(entrada: string, cor: string): Promise<PaginaResumo> {
  if (ehSite(entrada)) {
    let dados: DadosDoSite
    try {
      dados = await extrairSite(entrada.trim())
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Não foi possível ler o site.')
    }
    const base = slugDe(dados.nome || dados.hostname) || slugDe(dados.hostname)
    if (!base) throw new Error('Informe um endereço de site válido.')
    const criada = await inserir(base, dados.instagram || base, cor, dados.botoes)
    const secoes = normalizarSecoes({ produtos: dados.produtos ?? [] })
    const completa: PaginaCompleta = { ...criada, nome: dados.nome || null, foto_url: dados.foto_url || null, bio: dados.bio || null, cor, botoes: dados.botoes, secoes }
    return await salvarPagina(completa)
  }
  const instagram = usuarioInstagram(entrada)
  const base = slugDoInstagram(entrada)
  if (!base) throw new Error('Informe o endereço do site.')
  const botoes: Botao[] = [{ tipo: 'instagram', rotulo: 'Siga no Instagram', url: `https://instagram.com/${instagram}` }]
  return inserir(base, instagram, cor, botoes)
}

export async function salvarPagina(pagina: PaginaCompleta): Promise<PaginaResumo> {
  const { data, error } = await supabase.rpc('pg_atualizar_com_secoes', {
    p_id: pagina.id,
    p_nome: pagina.nome ?? '',
    p_foto_url: pagina.foto_url ?? '',
    p_bio: pagina.bio ?? '',
    p_cor: pagina.cor,
    p_ativa: pagina.ativa,
    p_botoes: pagina.botoes,
    p_secoes: pagina.secoes,
  })
  if (error) throw new Error(error.message)
  const row = (data ?? [])[0]
  if (!row) throw new Error('Não foi possível salvar: página não encontrada.')
  return row as PaginaResumo
}

export async function alternarPagina(id: number, ativa: boolean): Promise<void> {
  const { error } = await supabase.rpc('pg_alternar', { p_id: id, p_ativa: ativa })
  if (error) throw new Error(error.message)
}

export async function duplicarPagina(id: number, slugBase: string): Promise<PaginaResumo> {
  let ultimoErro: unknown
  for (let tentativa = 0; tentativa < 4; tentativa += 1) {
    const slug = `${slugBase}-${Math.floor(100 + Math.random() * 900)}`
    const { data, error } = await supabase.rpc('pg_duplicar', { p_id: id, p_slug: slug })
    if (!error) return (data as PaginaResumo[])[0]
    ultimoErro = new Error(error.message)
  }
  throw ultimoErro instanceof Error ? ultimoErro : new Error('Não foi possível duplicar a página.')
}

export async function excluirPagina(id: number): Promise<void> {
  const { error } = await supabase.rpc('pg_excluir', { p_id: id })
  if (error) throw new Error(error.message)
}

export async function obterPublica(slug: string): Promise<PaginaPublica | null> {
  const { data, error } = await supabase.rpc('pg_publica', { p_slug: slug })
  if (error) throw new Error(error.message)
  const row = (data ?? [])[0]
  if (!row) return null
  return { ...(row as PaginaPublica), botoes: normalizarBotoes(row.botoes), secoes: normalizarSecoes(parseJson(row.secoes)) }
}
