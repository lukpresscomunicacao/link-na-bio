import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Routes, Route, Navigate, useNavigate, useParams } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { ArrowDown, ArrowLeft, ArrowUp, Copy, ExternalLink, Link2, Pencil, Plus, QrCode, RefreshCw, Trash2 } from 'lucide-react'
import { supabase, alternarPagina, criarPagina, duplicarPagina, excluirPagina, extrairSite, fotoEnviada, linkPublico, linkWeb, listarPaginas, obterPagina, obterPublica, salvarPagina, temSecoes, TITULO_CANAIS_EDITORIAL } from './core'
import type { Botao, PaginaCompleta, PaginaPublica, PaginaResumo, Secoes, TipoBotao } from './core'
import { Badge, Button, Card, CardContent, Checkbox, ConfirmDialog, EditorSecoes, EditorTema, Input, PaginaView, QrCard, SeletorImagem, Shell, Toast, useToast } from './components'

export function App() {
  const [sessao, setSessao] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSessao(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, nova) => setSessao(nova))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (window.location.pathname.startsWith('/p/')) {
    return (
      <Routes>
        <Route path="/p/:slug" element={<PublicaPage />} />
      </Routes>
    )
  }

  if (sessao === undefined) return null

  return (
    <Routes>
      <Route element={sessao ? <Shell /> : <Navigate to="/login" replace />}>
        <Route path="/" element={<PaginasPage />} />
        <Route path="/paginas/:id" element={<EditorPage />} />
      </Route>
      <Route path="/login" element={sessao ? <Navigate to="/" replace /> : <LoginPage onLogin={() => undefined} />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [entrando, setEntrando] = useState(false)

  async function entrar(event: FormEvent) {
    event.preventDefault()
    if (!email.trim() || !senha || entrando) return
    setEntrando(true)
    setErro('')
    setAviso('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    setEntrando(false)
    if (error) {
      setErro('E-mail ou senha incorretos.')
      return
    }
    onLogin()
  }

  async function recuperar() {
    if (!email.trim()) {
      setErro('Digite seu e-mail para receber o link.')
      return
    }
    setErro('')
    setAviso('')
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` })
    if (error) {
      setErro('Não foi possível enviar o e-mail agora. Tente de novo em instantes.')
      return
    }
    setAviso('Enviamos um link para criar uma nova senha. Confira seu e-mail.')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--color-bg)' }}>
      <Card className="w-full max-w-sm">
        <CardContent className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-md flex items-center justify-center" style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)' }}><Link2 size={18} /></span>
            <h1 className="text-lg font-semibold">Link na Bio</h1>
          </div>
          <p style={{ color: 'var(--color-text-secondary)' }}>Entre com o e-mail e a senha do painel.</p>
          <form className="flex flex-col gap-3" onSubmit={(event) => void entrar(event)}>
            <Input label="E-mail" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            <Input label="Senha" type="password" autoComplete="current-password" value={senha} onChange={(event) => setSenha(event.target.value)} />
            {erro && <p style={{ color: 'var(--color-danger)' }}>{erro}</p>}
            {aviso && <p style={{ color: 'var(--color-success)' }}>{aviso}</p>}
            <Button type="submit" disabled={!email.trim() || !senha || entrando}>{entrando ? 'Entrando...' : 'Entrar'}</Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => void recuperar()}>Esqueci minha senha</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [senha, setSenha] = useState('')
  const [confirma, setConfirma] = useState('')
  const [erro, setErro] = useState('')
  const [pronto, setPronto] = useState(false)
  const [salvo, setSalvo] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setPronto(Boolean(data.session)))
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, sessao) => { if (sessao) setPronto(true) })
    return () => sub.subscription.unsubscribe()
  }, [])

  async function salvar(event: FormEvent) {
    event.preventDefault()
    if (senha.length < 6) { setErro('A senha precisa ter pelo menos 6 caracteres.'); return }
    if (senha !== confirma) { setErro('As duas senhas precisam ser iguais.'); return }
    setErro('')
    const { error } = await supabase.auth.updateUser({ password: senha })
    if (error) { setErro('Não foi possível salvar a senha. Abra o link do e-mail de novo.'); return }
    setSalvo(true)
    window.setTimeout(() => navigate('/'), 1200)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--color-bg)' }}>
      <Card className="w-full max-w-sm">
        <CardContent className="p-6 flex flex-col gap-4">
          <h1 className="text-lg font-semibold">Criar nova senha</h1>
          {salvo ? (
            <p style={{ color: 'var(--color-success)' }}>Senha salva. Abrindo o painel...</p>
          ) : !pronto ? (
            <p style={{ color: 'var(--color-text-secondary)' }}>Abra esta página pelo link que chegou no seu e-mail.</p>
          ) : (
            <form className="flex flex-col gap-3" onSubmit={(event) => void salvar(event)}>
              <Input label="Nova senha" type="password" autoComplete="new-password" value={senha} onChange={(event) => setSenha(event.target.value)} />
              <Input label="Repita a senha" type="password" autoComplete="new-password" value={confirma} onChange={(event) => setConfirma(event.target.value)} />
              {erro && <p style={{ color: 'var(--color-danger)' }}>{erro}</p>}
              <Button type="submit" disabled={!senha || !confirma}>Salvar senha</Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

const PAGE = 50

export function PaginasPage() {
  const navigate = useNavigate()
  const { toasts, addToast, removeToast } = useToast()
  const [paginas, setPaginas] = useState<PaginaResumo[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [temMais, setTemMais] = useState(false)
  const [instagram, setInstagram] = useState('')
  const [criando, setCriando] = useState(false)
  const [excluindo, setExcluindo] = useState<PaginaResumo | null>(null)
  const [qrId, setQrId] = useState<number | null>(null)

  const carregar = useCallback(async (offset: number) => {
    try {
      const rows = await listarPaginas(offset, PAGE)
      setPaginas((atual) => (offset === 0 ? rows : [...atual, ...rows]))
      setTemMais(rows.length === PAGE)
      setErro('')
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível carregar as páginas.')
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => { void carregar(0) }, [carregar])

  const linkDe = linkPublico
  const paginaDoQr = paginas.find((item) => item.id === qrId) ?? paginas[0]

  async function criar() {
    if (!instagram.trim() || criando) return
    setCriando(true)
    try {
      const pagina = await criarPagina(instagram, '#7839EE')
      setPaginas((atual) => [pagina, ...atual])
      setInstagram('')
      navigate(`/paginas/${pagina.id}`)
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Não foi possível criar a página.')
    } finally {
      setCriando(false)
    }
  }

  async function alternar(pagina: PaginaResumo) {
    const nova = !pagina.ativa
    setPaginas((atual) => atual.map((item) => (item.id === pagina.id ? { ...item, ativa: nova } : item)))
    try {
      await alternarPagina(pagina.id, nova)
    } catch {
      setPaginas((atual) => atual.map((item) => (item.id === pagina.id ? { ...item, ativa: pagina.ativa } : item)))
      addToast('error', 'Não foi possível salvar.')
    }
  }

  async function duplicar(pagina: PaginaResumo) {
    try {
      const copia = await duplicarPagina(pagina.id, pagina.slug)
      setPaginas((atual) => [copia, ...atual])
      addToast('success', 'Página duplicada (desativada até você ativar).')
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Não foi possível duplicar.')
    }
  }

  async function excluir() {
    if (!excluindo) return
    const alvo = excluindo
    try {
      await excluirPagina(alvo.id)
      setPaginas((atual) => atual.filter((item) => item.id !== alvo.id))
      setExcluindo(null)
    } catch {
      addToast('error', 'Não foi possível excluir.')
    }
  }

  async function copiar(slug: string) {
    try {
      await navigator.clipboard.writeText(linkDe(slug))
      addToast('success', 'Link copiado.')
    } catch {
      addToast('error', 'Não foi possível copiar o link.')
    }
  }

  return (
    <div className="p-4 md:p-6 flex flex-col gap-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>Suas páginas</h1>
        <p style={{ color: 'var(--color-text-secondary)' }}>Digite o endereço do site do cliente. Se não houver site, digite o link ou o @ do Instagram. Com site, nome, descrição, foto e links são lidos dele para montar a página.</p>
      </div>

      <Card>
        <CardContent className="p-5">
          <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); void criar() }}>
            <div className="w-full sm:w-96">
              <Input label="Endereço do site ou @ do Instagram" placeholder="https://www.meusite.com.br ou @meuperfil" value={instagram} onChange={(event) => setInstagram(event.target.value)} />
            </div>
            <Button type="submit" disabled={!instagram.trim() || criando}><Plus size={16} /> {criando ? 'Lendo o site...' : 'Criar página'}</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          {carregando ? (
            <p style={{ color: 'var(--color-text-secondary)' }}>Carregando...</p>
          ) : erro ? (
            <p style={{ color: 'var(--color-danger)' }}>{erro}</p>
          ) : paginas.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-6 text-center">
              <Link2 size={28} style={{ color: 'var(--color-text-secondary)' }} />
              <p style={{ color: 'var(--color-text-secondary)' }}>Você ainda não criou nenhuma página. Digite o site ou o Instagram acima para começar.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-meta text-left" style={{ color: 'var(--color-text-secondary)' }}>
                    <th className="px-3 py-2 font-medium">Página</th>
                    <th className="px-3 py-2 font-medium text-right">Botões</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {paginas.map((pagina) => (
                    <tr key={pagina.id} className="border-t" style={{ borderColor: 'var(--color-border)' }}>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-full shrink-0" style={{ background: pagina.cor }} />
                          <div className="leading-tight">
                            <div className="font-medium" style={{ color: 'var(--color-text)' }}>{pagina.nome || pagina.instagram}</div>
                            <div style={{ color: 'var(--color-text-secondary)' }}>/p/{pagina.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">{pagina.total_botoes}</td>
                      <td className="px-3 py-3">
                        <button className="cursor-pointer" onClick={() => void alternar(pagina)} title="Clique para alternar">
                          <Badge variant={pagina.ativa ? 'success' : 'neutral'}>{pagina.ativa ? 'Ativa' : 'Desativada'}</Badge>
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" title="Editar" onClick={() => navigate(`/paginas/${pagina.id}`)}><Pencil size={16} /></Button>
                          <Button variant="ghost" size="sm" title="Ver QR Code" onClick={() => setQrId(pagina.id)}><QrCode size={16} /></Button>
                          <Button variant="ghost" size="sm" title="Copiar link" onClick={() => void copiar(pagina.slug)}><Link2 size={16} /></Button>
                          <Button variant="ghost" size="sm" title="Abrir página" onClick={() => window.open(linkDe(pagina.slug), '_blank')}><ExternalLink size={16} /></Button>
                          <Button variant="ghost" size="sm" title="Duplicar" onClick={() => void duplicar(pagina)}><Copy size={16} /></Button>
                          <Button variant="ghost" size="sm" title="Excluir" onClick={() => setExcluindo(pagina)}><Trash2 size={16} /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {temMais && <div className="pt-3 text-center"><Button variant="secondary" onClick={() => void carregar(paginas.length)}>Carregar mais</Button></div>}
            </div>
          )}
        </CardContent>
      </Card>

      {paginaDoQr && (
        <QrCard key={paginaDoQr.id} link={linkDe(paginaDoQr.slug)} titulo={paginaDoQr.nome || paginaDoQr.instagram} />
      )}

      <ConfirmDialog isOpen={excluindo !== null} onClose={() => setExcluindo(null)} onConfirm={() => void excluir()} title="Excluir página" message={`A página ${excluindo?.nome || excluindo?.instagram || ''} e o link dela deixam de existir. Deseja continuar?`} />
      <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-50">
        {toasts.map((toast) => <Toast key={toast.id} toast={toast} onRemove={removeToast} />)}
      </div>
    </div>
  )
}

const CORES = ['#7839EE', '#5577F6', '#1D9D6C', '#D4327F', '#EF4444', '#F97316', '#0F172A', '#C98A16']
const TIPOS: { valor: TipoBotao; rotulo: string; dica: string }[] = [
  { valor: 'whatsapp', rotulo: 'WhatsApp', dica: 'Número com DDD ou link do WhatsApp' },
  { valor: 'instagram', rotulo: 'Instagram', dica: 'Link do perfil' },
  { valor: 'site', rotulo: 'Site', dica: 'https://seusite.com.br' },
  { valor: 'catalogo', rotulo: 'Catálogo', dica: 'Link do catálogo' },
  { valor: 'mapa', rotulo: 'Mapa', dica: 'Endereço ou link do Google Maps' },
  { valor: 'lojainstagram', rotulo: 'Loja do Instagram', dica: 'Link da sua loja no Instagram' },
  { valor: 'link', rotulo: 'Link livre', dica: 'https://...' },
]


function chaveProduto(link: string) {
  const endereco = linkWeb(link)
  if (!endereco) return ''
  const url = new URL(endereco)
  return url.hostname.replace(/^www\./, '') + url.pathname.replace(/\/$/, '') + url.search
}

export function EditorPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { toasts, addToast, removeToast } = useToast()
  const [pagina, setPagina] = useState<PaginaCompleta | null>(null)
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [publicando, setPublicando] = useState(false)
  const [importandoFotos, setImportandoFotos] = useState(false)
  const [enviandoFotoDeProduto, setEnviandoFotoDeProduto] = useState(false)

  useEffect(() => {
    obterPagina(Number(id))
      .then((dados) => (dados ? setPagina(dados) : setErro('Página não encontrada.')))
      .catch((error) => setErro(error instanceof Error ? error.message : 'Não foi possível carregar.'))
  }, [id])

  if (erro) return <div className="p-6" style={{ color: 'var(--color-danger)' }}>{erro}</div>
  if (!pagina) return <div className="p-6" style={{ color: 'var(--color-text-secondary)' }}>Carregando...</div>

  const site = pagina.botoes.find(botao => botao.tipo === 'site' && linkWeb(botao.url))?.url
  const alterar = (parcial: Partial<PaginaCompleta>) => setPagina(atual => atual?.id === pagina.id ? { ...atual, ...parcial } : atual)
  const alterarSecoes = (parcial: Partial<Secoes> | ((secoes: Secoes) => Partial<Secoes>)) => setPagina(atual => atual?.id === pagina.id ? { ...atual, secoes: { ...atual.secoes, ...(typeof parcial === 'function' ? parcial(atual.secoes) : parcial) } } : atual)
  const alterarBotao = (indice: number, parcial: Partial<Botao>) =>
    alterar({ botoes: pagina.botoes.map((botao, posicao) => (posicao === indice ? { ...botao, ...parcial } : botao)) })
  const mover = (indice: number, passo: number) => {
    const destino = indice + passo
    if (destino < 0 || destino >= pagina.botoes.length) return
    const lista = [...pagina.botoes]
    ;[lista[indice], lista[destino]] = [lista[destino], lista[indice]]
    alterar({ botoes: lista })
  }
  const adicionar = (tipo: TipoBotao) => {
    const info = TIPOS.find((item) => item.valor === tipo)
    alterar({ botoes: [...pagina.botoes, { tipo, rotulo: info?.rotulo ?? 'Link', url: '' }] })
  }

  async function alternarPublicacao() {
    if (!pagina) return
    const publicar = !pagina.ativa
    setPublicando(true)
    alterar({ ativa: publicar })
    try {
      await alternarPagina(pagina.id, publicar)
      addToast('success', publicar ? 'Página publicada. Já está visível pelo link.' : 'Página despublicada.')
    } catch (error) {
      alterar({ ativa: !publicar })
      addToast('error', error instanceof Error ? error.message : 'Não foi possível alterar a publicação.')
    } finally {
      setPublicando(false)
    }
  }

  async function atualizarFotos() {
    if (!site || !pagina) return
    setImportandoFotos(true)
    try {
      const dados = await extrairSite(site)
      const importados = (dados.produtos ?? []).filter(produto => linkWeb(produto.imagem))
      const foto = linkWeb(dados.foto_url)
      const imagens = new Map(importados.flatMap(produto => {
        const chave = chaveProduto(produto.link)
        return chave ? [[chave, produto.imagem] as const] : []
      }))
      const temFotosDaVitrine = pagina.secoes.produtos.length
        ? pagina.secoes.produtos.some(produto => imagens.has(chaveProduto(produto.link)))
        : importados.length > 0
      if (!foto && !temFotosDaVitrine) {
        addToast('error', 'Não encontramos fotos para importar deste site.')
        return
      }
      setPagina(atual => {
        if (!atual || atual.id !== pagina.id || !atual.botoes.some(botao => botao.tipo === 'site' && botao.url === site)) return atual
        const produtos = atual.secoes.produtos.length ? atual.secoes.produtos.map(produto => {
          const imagem = imagens.get(chaveProduto(produto.link))
          return imagem && !fotoEnviada(produto.imagem) ? { ...produto, imagem } : produto
        }) : importados
        return { ...atual, foto_url: foto ?? atual.foto_url, secoes: { ...atual.secoes, produtos } }
      })
      addToast('success', 'Confira as fotos na prévia e clique em Salvar para aplicar.')
    } catch {
      addToast('error', 'Não foi possível atualizar as fotos do site. Tente novamente.')
    } finally {
      setImportandoFotos(false)
    }
  }

  async function salvar() {
    if (!pagina) return
    setSalvando(true)
    try {
      await salvarPagina(pagina)
      addToast('success', 'Página salva.')
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Não foi possível salvar.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/')}><ArrowLeft size={16} /> Voltar</Button>
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--color-text)' }}>@{pagina.instagram}</h1>
        <div className="ml-auto flex gap-2">
          <Button variant={pagina.ativa ? 'secondary' : 'primary'} onClick={() => void alternarPublicacao()} disabled={publicando || salvando}>{publicando ? 'Aguarde...' : pagina.ativa ? 'Despublicar' : 'Publicar página'}</Button>
          <Button variant="secondary" onClick={() => window.open(linkPublico(pagina.slug), '_blank')}><ExternalLink size={16} /> Ver página</Button>
          <Button onClick={() => void salvar()} disabled={salvando || importandoFotos || enviandoFotoDeProduto}>{salvando ? 'Salvando...' : 'Salvar'}</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="flex flex-col gap-6">
          <EditorTema key={pagina.id} secoes={pagina.secoes} corPrincipal={pagina.cor} onChange={alterarSecoes} onErro={mensagem => addToast('error', mensagem)} />
          <Card>
            <CardContent className="p-5 flex flex-col gap-3">
              <h2 className="text-base font-semibold">Perfil</h2>
              <Input label="Nome" value={pagina.nome ?? ''} onChange={(event) => alterar({ nome: event.target.value })} />
              <Input label="Link da foto" placeholder="https://..." value={pagina.foto_url ?? ''} onChange={(event) => alterar({ foto_url: event.target.value })} />
              {site && <div className="flex flex-col items-start gap-1.5">
                <Button variant="secondary" onClick={() => void atualizarFotos()} disabled={importandoFotos || salvando || enviandoFotoDeProduto}><RefreshCw size={16} /> {importandoFotos ? 'Buscando fotos…' : 'Atualizar fotos do site'}</Button>
                <p style={{ color: 'var(--color-text-secondary)' }}>Busca a foto do perfil e da vitrine no site, sem alterar a logomarca enviada.</p>
              </div>}
              <div className="flex flex-col gap-1.5">
                <span className="font-medium">Logomarca do cabeçalho</span>
                <p className="text-[var(--color-text-secondary)]">Envie a logo da galeria do aparelho. Ela aparece no cabeçalho no topo da página.</p>
                <SeletorImagem key={pagina.id} logomarca valor={pagina.secoes.marcaImagem} onChange={marcaImagem => alterarSecoes({ marcaImagem })} onErro={mensagem => addToast('error', mensagem)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Texto de apresentação</label>
                <textarea
                  className="w-full rounded-md px-3 py-2 min-h-24"
                  style={{ background: 'var(--color-surface)', color: 'var(--color-text)', border: '1px solid var(--color-border)' }}
                  value={pagina.bio ?? ''}
                  onChange={(event) => alterar({ bio: event.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Cor</span>
                <div className="flex flex-wrap items-center gap-2">
                  {CORES.map((cor) => (
                    <button key={cor} aria-label={cor} className="w-10 h-10 rounded-full cursor-pointer" style={{ background: cor, outline: pagina.cor === cor ? '3px solid var(--color-primary-light)' : 'none', outlineOffset: 2 }} onClick={() => alterar({ cor })} />
                  ))}
                  <input type="text" className="w-28 h-10 rounded-md px-3" style={{ background: 'var(--color-surface)', color: 'var(--color-text)', border: '1px solid var(--color-border)' }} value={pagina.cor} onChange={(event) => alterar({ cor: event.target.value })} />
                </div>
              </div>
              <Checkbox label="Página ativa (visível para quem acessar o link)" checked={pagina.ativa} onChange={ativa => alterar({ ativa })} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex flex-col gap-3">
              <h2 className="text-base font-semibold">Botões</h2>
              <p className="text-[var(--color-text-secondary)]">O primeiro WhatsApp configurado aqui recebe os pedidos dos produtos da vitrine.</p>
              <Input label="Título acima dos botões" placeholder={temSecoes(pagina.secoes) ? TITULO_CANAIS_EDITORIAL : 'Fale com a gente, compre, venha nos visitar'} value={pagina.secoes.canaisTitulo} onChange={event => alterarSecoes({ canaisTitulo: event.target.value })} />
              {pagina.botoes.length === 0 && <p style={{ color: 'var(--color-text-secondary)' }}>Nenhum botão ainda. Adicione abaixo.</p>}
              {pagina.botoes.map((botao, indice) => {
                const info = TIPOS.find((item) => item.valor === botao.tipo)
                return (
                  <div key={indice} className="flex flex-col gap-2 pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="flex items-center gap-2">
                      <span className="font-medium flex-1">{info?.rotulo}</span>
                      <Button variant="ghost" size="sm" aria-label="Subir" onClick={() => mover(indice, -1)}><ArrowUp size={16} /></Button>
                      <Button variant="ghost" size="sm" aria-label="Descer" onClick={() => mover(indice, 1)}><ArrowDown size={16} /></Button>
                      <Button variant="ghost" size="sm" aria-label="Remover" onClick={() => alterar({ botoes: pagina.botoes.filter((_, posicao) => posicao !== indice) })}><Trash2 size={16} /></Button>
                    </div>
                    <Input label="Texto do botão" value={botao.rotulo} onChange={(event) => alterarBotao(indice, { rotulo: event.target.value })} />
                    <Input label="Destino" placeholder={info?.dica} value={botao.url} onChange={(event) => alterarBotao(indice, { url: event.target.value })} />
                  </div>
                )
              })}
              <div className="flex flex-wrap gap-2">
                {TIPOS.map((tipo) => (
                  <Button key={tipo.valor} variant="secondary" size="sm" onClick={() => adicionar(tipo.valor)}><Plus size={14} /> {tipo.rotulo}</Button>
                ))}
              </div>
            </CardContent>
          </Card>
          <EditorSecoes secoes={pagina.secoes} onChange={alterarSecoes} uploads={{ ocupado: enviandoFotoDeProduto || importandoFotos || salvando, onPreparando: setEnviandoFotoDeProduto, onErro: mensagem => addToast('error', mensagem) }} />
        </div>

        <div className="lg:sticky lg:top-20 mx-auto w-full max-w-sm">
          <h2 className="text-base font-semibold mb-3">Prévia da página</h2>
          <div className="rounded-3xl max-h-[70dvh] overflow-y-auto" style={{ boxShadow: 'var(--shadow-overlay)', background: '#f6f7fb' }}>
            <PaginaView dados={pagina} compacto />
          </div>
        </div>
      </div>
      <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-50">
        {toasts.map((toast) => <Toast key={toast.id} toast={toast} onRemove={removeToast} />)}
      </div>
    </div>
  )
}

export function PublicaPage() {
  const { slug = '' } = useParams()
  const [pagina, setPagina] = useState<PaginaPublica | null>(null)
  const [estado, setEstado] = useState<'carregando' | 'ok' | 'ausente' | 'erro'>('carregando')

  useEffect(() => {
    let ativo = true
    obterPublica(slug)
      .then((dados) => {
        if (!ativo) return
        setPagina(dados)
        setEstado(dados ? 'ok' : 'ausente')
        if (dados) document.title = dados.nome || dados.instagram
      })
      .catch(() => ativo && setEstado('erro'))
    return () => { ativo = false }
  }, [slug])

  if (estado === 'ok' && pagina) return <PaginaView dados={pagina} />
  return (
    <div className="min-h-screen flex items-center justify-center p-6 text-center" style={{ background: '#f6f7fb', color: '#5b6472' }}>
      {estado === 'carregando' ? 'Carregando...' : estado === 'ausente' ? 'Esta página não está disponível.' : 'Não foi possível carregar a página. Tente de novo.'}
    </div>
  )
}
