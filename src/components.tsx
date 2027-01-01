import { forwardRef, useCallback, useEffect, useId, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, CSSProperties, HTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { AlertTriangle, ArrowRight, BookOpen, Check, CheckCircle, Copy, Download, ExternalLink, Globe, ImagePlus, Instagram, Link2, LogOut, MapPin, MessageCircle, Plus, Share2, Trash2, X, XCircle } from 'lucide-react'
import { Outlet, useNavigate } from 'react-router-dom'
import { supabase, fotoEnviada, hexValido, lerTema, linkPublico, linkWeb, luminosidade, temSecoes, tintaSobre, TITULO_CANAIS_EDITORIAL } from './core'
import type { Botao, Secoes, Tema, TipoBotao } from './core'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', disabled, children, style, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-md cursor-pointer transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants: Record<Variant, { className: string; style?: CSSProperties }> = {
      primary: {
        className: '',
        style: {
          backgroundColor: 'var(--color-primary)',
          color: 'var(--color-on-primary)',
          '--tw-ring-color': 'var(--color-primary-light)',
        } as CSSProperties,
      },
      secondary: {
        className: 'border',
        style: {
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text)',
        },
      },
      danger: {
        className: 'text-white hover:opacity-90',
        style: { backgroundColor: 'var(--color-danger)', '--tw-ring-color': 'var(--color-danger)' } as CSSProperties,
      },
      ghost: {
        className: 'hover:bg-[var(--color-nav-hover)]',
        style: { color: 'var(--color-text-secondary)', '--tw-ring-color': 'var(--color-border)' } as CSSProperties,
      },
    };

    const v = variants[variant];

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={`${base} ${v.className} ${sizeClasses[size]} ${className}`}
        style={{ ...v.style, ...style }}
        onMouseEnter={(e) => {
          if (variant === 'primary') {
            (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-primary-hover)';
          }
          props.onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          if (variant === 'primary') {
            (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-primary)';
          }
          props.onMouseLeave?.(e);
        }}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`
            w-full px-3 py-2 text-sm rounded-md border
            focus:outline-none focus:ring-2 focus:border-transparent
            disabled:opacity-60 disabled:cursor-not-allowed
            transition-all duration-200
            ${className}
          `}
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: error ? 'var(--color-danger)' : 'var(--color-border)',
            color: 'var(--color-text)',
            ...({ '--tw-ring-color': error ? 'var(--color-danger)' : 'var(--color-primary-light)' } as CSSProperties),
          }}
          {...props}
        />
        {error && <p className="text-meta" style={{ color: 'var(--color-danger)' }}>{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ className = '', children, style, ...props }: CardProps) {
  return (
    <div
      className={`rounded-lg ${className}`}
      style={{ backgroundColor: 'var(--color-surface)', boxShadow: 'var(--shadow-card)', ...style }}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = '', children, ...props }: CardProps) {
  return (
    <div className={`flex flex-col gap-1 p-5 pb-2 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ className = '', children, style, ...props }: CardProps) {
  return (
    <h3 className={`text-base font-semibold leading-none ${className}`} style={{ color: 'var(--color-text)', ...style }} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ className = '', children, style, ...props }: CardProps) {
  return (
    <p className={`text-sm ${className}`} style={{ color: 'var(--color-text-secondary)', ...style }} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ className = '', children, ...props }: CardProps) {
  return (
    <div className={`px-5 pb-5 flex-1 flex flex-col ${className}`} {...props}>
      {children}
    </div>
  );
}

interface BadgeProps {
  variant: 'success' | 'danger' | 'info' | 'warning' | 'neutral';
  children: ReactNode;
  dot?: boolean;
}

const tom = (n: string) => ({ backgroundColor: `var(--color-${n}-bg)`, color: `var(--color-${n})`, borderColor: `var(--color-${n}-border)` });
const variantStyles: Record<BadgeProps['variant'], CSSProperties> = {
  success: tom('success'),
  danger: tom('danger'),
  info: tom('info'),
  warning: tom('warning'),
  neutral: { backgroundColor: 'var(--color-nav-hover)', color: 'var(--color-text-secondary)', borderColor: 'var(--color-border)' },
};

export function Badge({ variant, children, dot = false }: BadgeProps) {
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-meta font-medium rounded-full border"
      style={variantStyles[variant]}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'currentColor' }} />}
      {children}
    </span>
  );
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const modalSizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn"
      style={{ backgroundColor: 'var(--color-scrim)' }}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div className={`w-full ${modalSizeClasses[size]} rounded-xl transform transition-all duration-200 animate-scaleIn`} style={{ backgroundColor: 'var(--color-surface)', boxShadow: 'var(--shadow-overlay)' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <h2 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{title}</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-[var(--color-nav-hover)] transition-all duration-200"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export interface ToastData {
  id: string;
  type: 'success' | 'error';
  message: string;
}

interface ToastProps {
  toast: ToastData;
  onRemove: (id: string) => void;
}

export function Toast({ toast, onRemove }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const tom = toast.type === 'success' ? 'success' : 'danger';
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-lg border text-sm font-medium animate-slideIn"
      style={{
        backgroundColor: `var(--color-${tom}-bg)`, borderColor: `var(--color-${tom}-border)`, color: `var(--color-${tom})`,
        boxShadow: 'var(--shadow-overlay)',
      }}
    >
      {toast.type === 'success' ? <CheckCircle size={18} className="shrink-0" /> : <XCircle size={18} className="shrink-0" />}
      <span className="flex-1">{toast.message}</span>
      <button onClick={() => onRemove(toast.id)} className="p-0.5 rounded hover:bg-black/5 transition-colors">
        <X size={14} />
      </button>
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastData[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  );
}

interface CheckboxProps {
  label?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function Checkbox({
  label,
  checked = false,
  onChange,
  disabled = false,
  className = '',
  id,
}: CheckboxProps) {
  const checkboxId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <label
      htmlFor={checkboxId}
      className={`inline-flex items-center gap-2.5 cursor-pointer select-none ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      <button
        type="button"
        role="checkbox"
        id={checkboxId}
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange?.(!checked)}
        className={`
          w-[18px] h-[18px] rounded shrink-0
          border flex items-center justify-center
          transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-offset-1
        `}
        style={{
          backgroundColor: checked ? 'var(--color-primary)' : 'var(--color-surface)',
          borderColor: checked ? 'var(--color-primary)' : 'var(--color-border)',
          '--tw-ring-color': 'var(--color-primary-light)',
          '--tw-ring-offset-color': 'var(--color-surface)',
        } as CSSProperties}
      >
        {checked && <Check size={13} strokeWidth={3} style={{ color: 'var(--color-on-primary)' }} />}
      </button>
      {label && (
        <span className="text-sm" style={{ color: 'var(--color-text)' }}>
          {label}
        </span>
      )}
    </label>
  );
}

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Excluir',
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col items-center text-center gap-4">
        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
          <AlertTriangle size={24} />
        </div>
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{message}</p>
        <div className="flex gap-3 w-full">
          <Button variant="secondary" className="flex-1" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button variant="danger" className="flex-1" onClick={onConfirm} disabled={loading}>
            {loading ? 'Excluindo...' : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const addToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = Date.now().toString() + Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, addToast, removeToast };
}

export function Shell() {
  const navigate = useNavigate()
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--color-bg)' }}>
      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-10 flex items-center justify-between px-4 md:px-6 h-14" style={{ background: 'var(--color-nav)', boxShadow: 'var(--shadow-card)' }}>
          <button className="flex items-center gap-2 font-semibold cursor-pointer" style={{ color: 'var(--color-text)' }} onClick={() => navigate('/')}>
            <span className="w-8 h-8 rounded-md flex items-center justify-center" style={{ background: 'var(--color-primary)', color: 'var(--color-on-primary)' }}><Link2 size={16} /></span>
            Link na Bio
          </button>
          <Button variant="ghost" size="sm" onClick={() => { void supabase.auth.signOut(); navigate('/login') }}>
            <LogOut size={16} /> Sair
          </Button>
        </header>
        <Outlet />
      </main>
    </div>
  )
}

export function qrUrl(link: string, tamanho = 480): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${tamanho}x${tamanho}&margin=12&data=${encodeURIComponent(link)}`
}

export function QrCard({ link, titulo }: { link: string; titulo: string }) {
  const [aviso, setAviso] = useState('')
  const [falhou, setFalhou] = useState(false)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link)
      setAviso('Link copiado.')
    } catch {
      setAviso('Não foi possível copiar o link.')
    }
  }

  async function baixar() {
    try {
      const resposta = await fetch(qrUrl(link, 800))
      const blob = await resposta.blob()
      const endereco = URL.createObjectURL(blob)
      const ancora = document.createElement('a')
      ancora.href = endereco
      ancora.download = `qrcode-${titulo.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
      ancora.click()
      URL.revokeObjectURL(endereco)
    } catch {
      setAviso('Não foi possível baixar o QR Code.')
    }
  }

  return (
    <Card>
      <CardContent className="p-5 flex flex-col md:flex-row items-center gap-6">
        <div className="shrink-0 rounded-lg p-3" style={{ background: '#ffffff', boxShadow: 'var(--shadow-card)' }}>
          {falhou ? (
            <div className="w-44 h-44 flex items-center justify-center text-center" style={{ color: '#5b6472' }}>Não foi possível gerar o QR Code.</div>
          ) : (
            <img src={qrUrl(link, 400)} alt={`QR Code de ${titulo}`} width={176} height={176} className="w-44 h-44" onError={() => setFalhou(true)} />
          )}
        </div>
        <div className="flex flex-col gap-3 min-w-0 w-full">
          <h2 className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>QR Code do link: {titulo}</h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>Aponte a câmera do celular para abrir a página. Use em cartões, vitrines e posts.</p>
          <p className="break-all font-medium" style={{ color: 'var(--color-primary-text)' }}>{link}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => void copiar()}><Copy size={16} /> Copiar link</Button>
            <Button variant="secondary" onClick={() => window.open(link, '_blank')}><ExternalLink size={16} /> Abrir</Button>
            <Button onClick={() => void baixar()}><Download size={16} /> Baixar QR Code</Button>
          </div>
          {aviso && <p style={{ color: 'var(--color-text-secondary)' }}>{aviso}</p>}
        </div>
      </CardContent>
    </Card>
  )
}

export function FundoMidia({ tema, compacto }: { tema: Tema; compacto: boolean }) {
  return (
    <div className="bio-tema-fundo" data-compacto={compacto || undefined} style={{ background: tema.fundoCss }} aria-hidden="true">
      {tema.video && (
        <>
          <video className="absolute inset-0 w-full h-full object-cover" src={tema.video} poster={tema.imagem || undefined} autoPlay muted loop playsInline preload="metadata" />
          <div className="absolute inset-0" style={{ background: tema.veu }} />
        </>
      )}
    </div>
  )
}

export function BotaoCompartilhar({ slug, titulo, fundo, tinta }: { slug?: string; titulo: string; fundo: string; tinta: string }) {
  const [copiado, setCopiado] = useState(false)

  async function compartilhar() {
    const url = slug ? linkPublico(slug) : window.location.href
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: titulo, text: titulo, url })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 2200)
    } catch {
      window.prompt('Copie o link da página:', url)
    }
  }

  return (
    <div style={{ position: 'sticky', bottom: '1rem', display: 'flex', justifyContent: 'flex-end', padding: '0 1rem', marginTop: '-3.5rem', pointerEvents: 'none', zIndex: 5 }}>
      <button type="button" onClick={() => void compartilhar()} className="cursor-pointer" style={{ pointerEvents: 'auto', minHeight: '2.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0 1.25rem', borderRadius: 999, border: 'none', font: 'inherit', fontWeight: 600, background: fundo, color: tinta, boxShadow: '0 6px 20px rgba(0,0,0,0.25)' }}>
        {copiado ? <Check size={18} /> : <Share2 size={18} />} {copiado ? 'Link copiado' : 'Compartilhar'}
      </button>
    </div>
  )
}

const LIMITE_IMAGEM = 380000

async function prepararImagem(arquivo: File, transparente: boolean, compacta: boolean): Promise<string> {
  const url = URL.createObjectURL(arquivo)
  try {
    const imagem = new Image()
    imagem.src = url
    await imagem.decode().catch(() => { throw new Error('Arquivo de imagem inválido.') })
    const tela = document.createElement('canvas')
    const contexto = tela.getContext('2d')
    if (!contexto) throw new Error('Não foi possível preparar a imagem.')
    const limite = compacta ? 60000 : LIMITE_IMAGEM
    let tamanho = transparente || compacta ? 800 : 1400
    let qualidade = 0.72
    for (let tentativa = 0; tentativa < 8; tentativa += 1) {
      const escala = Math.min(1, tamanho / Math.max(imagem.naturalWidth, imagem.naturalHeight))
      tela.width = Math.max(1, Math.round(imagem.naturalWidth * escala))
      tela.height = Math.max(1, Math.round(imagem.naturalHeight * escala))
      if (!transparente) {
        contexto.fillStyle = '#ffffff'
        contexto.fillRect(0, 0, tela.width, tela.height)
      }
      contexto.drawImage(imagem, 0, 0, tela.width, tela.height)
      const resultado = tela.toDataURL(transparente ? 'image/webp' : 'image/jpeg', qualidade)
      if (resultado.startsWith('data:image/') && resultado.length <= limite) return resultado
      tamanho = Math.round(tamanho * 0.8)
      qualidade = Math.max(0.5, qualidade - 0.05)
    }
    throw new Error('A imagem é muito pesada. Escolha uma menor.')
  } finally {
    URL.revokeObjectURL(url)
  }
}

interface SeletorImagemProps {
  valor: string
  onChange: (valor: string) => void
  onErro: (mensagem: string) => void
  logomarca?: boolean
  compacta?: boolean
  disabled?: boolean
  rotulo?: string
  onPreparando?: (preparando: boolean) => void
}

export function SeletorImagem({ valor, onChange, onErro, logomarca = false, compacta = false, disabled = false, rotulo, onPreparando }: SeletorImagemProps) {
  const seletor = useRef<HTMLInputElement>(null)
  const [preparando, setPreparando] = useState(false)

  async function enviar(arquivo: File | undefined) {
    if (!arquivo || disabled || preparando) return
    if (!arquivo.type.startsWith('image/')) { onErro('Escolha um arquivo de imagem.'); return }
    setPreparando(true)
    onPreparando?.(true)
    try {
      onChange(await prepararImagem(arquivo, logomarca, compacta))
    } catch (error) {
      onErro(error instanceof Error ? error.message : 'Não foi possível usar a imagem.')
    } finally {
      setPreparando(false)
      onPreparando?.(false)
    }
  }

  return <>
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="secondary" size="sm" disabled={disabled || preparando} onClick={() => seletor.current?.click()}>
        <ImagePlus size={16} /> {preparando ? 'Preparando imagem…' : rotulo ?? (logomarca ? 'Trocar logomarca' : valor ? 'Trocar imagem' : 'Enviar imagem')}
      </Button>
      {valor && <Button type="button" variant="ghost" size="sm" disabled={disabled || preparando} onClick={() => onChange('')}>
        <Trash2 size={16} /> {logomarca ? 'Voltar à imagem original' : 'Remover'}
      </Button>}
    </div>
    <input ref={seletor} type="file" accept="image/*" className="hidden" onChange={event => {
      const arquivo = event.currentTarget.files?.[0]
      event.currentTarget.value = ''
      void enviar(arquivo)
    }} />
  </>
}

const FUNDOS = ['#ffffff', '#f6f7f4', '#fdf2e9', '#e8f1ff', '#1c2327', '#0F172A', '#2b1d3d', '#14352b']
const BOTOES = ['#7839EE', '#5577F6', '#1D9D6C', '#D4327F', '#EF4444', '#F97316', '#0F172A', '#C98A16']

function Paleta({ titulo, cores, valor, onChange, padrao, corPadrao }: { titulo: string; cores: string[]; valor: string; onChange: (valor: string) => void; padrao: string; corPadrao: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{titulo}</span>
      <div className="flex flex-wrap items-center gap-2">
        {cores.map((cor) => (
          <button key={cor} type="button" title={cor} aria-label={`${titulo}: ${cor}`} aria-pressed={valor.trim().toLowerCase() === cor.toLowerCase()} className="w-10 h-10 rounded-full cursor-pointer" style={{ background: cor, border: '1px solid var(--color-border)', outline: valor.toLowerCase() === cor.toLowerCase() ? '3px solid var(--color-primary-light)' : 'none', outlineOffset: 2 }} onClick={() => onChange(cor)} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input type="color" aria-label={`Escolher ${titulo.toLowerCase()}`} className="w-10 h-10 rounded-md cursor-pointer" value={hexValido(valor) ? valor.trim() : corPadrao} onChange={event => onChange(event.target.value)} />
        <input type="text" aria-label={`${titulo} em hexadecimal`} placeholder="#RRGGBB" className="w-28 h-10 rounded-md px-3" style={{ background: 'var(--color-surface)', color: 'var(--color-text)', border: `1px solid ${valor && !hexValido(valor) ? 'var(--color-danger)' : 'var(--color-border)'}` }} value={valor} onChange={(event) => onChange(event.target.value)} />
        <Button size="sm" variant={valor ? 'secondary' : 'primary'} onClick={() => onChange('')}>{padrao}</Button>
      </div>
    </div>
  )
}

export function EditorTema({ secoes, corPrincipal, onChange, onErro }: { secoes: Secoes; corPrincipal: string; onChange: (parcial: Partial<Secoes>) => void; onErro: (mensagem: string) => void }) {
  const opcoes: { valor: string; rotulo: string }[] = [{ valor: '', rotulo: 'Automática' }, { valor: 'claro', rotulo: 'Letra clara' }, { valor: 'escuro', rotulo: 'Letra escura' }]

  return (
    <Card>
      <CardContent className="p-5 flex flex-col gap-3">
        <h2 className="text-base font-semibold">Paletas de cores</h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>Escolha uma amostra ou uma cor personalizada. A prévia muda na hora.</p>
        <Paleta titulo="Cor de fundo da página" cores={FUNDOS} valor={secoes.temaFundo} onChange={(temaFundo) => onChange({ temaFundo })} padrao="Padrão" corPadrao="#f6f7f4" />
        <Paleta titulo="Cor dos botões" cores={BOTOES} valor={secoes.temaBotao} onChange={(temaBotao) => onChange({ temaBotao })} padrao="Cor principal" corPadrao={hexValido(corPrincipal) ? corPrincipal.trim() : BOTOES[0]} />
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Cor das letras</span>
          <div className="flex flex-wrap gap-2">
            {opcoes.map((opcao) => (
              <Button key={opcao.valor} size="sm" variant={secoes.temaTexto === opcao.valor ? 'primary' : 'secondary'} onClick={() => onChange({ temaTexto: opcao.valor })}>{opcao.rotulo}</Button>
            ))}
          </div>
          <p style={{ color: 'var(--color-text-secondary)' }}>Automática alterna entre letra clara e escura conforme o fundo.</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Vídeo de fundo</span>
          <input type="url" aria-label="Endereço do vídeo de fundo" placeholder="https://exemplo.com/fundo.mp4" className="w-full h-10 rounded-md px-3" style={{ background: 'var(--color-surface)', color: 'var(--color-text)', border: '1px solid var(--color-border)' }} value={secoes.temaVideo} onChange={(event) => onChange({ temaVideo: event.target.value })} />
          <p style={{ color: 'var(--color-text-secondary)' }}>Cole o link de um vídeo curto e leve em MP4 ou WebM (de 5 a 15 segundos, até 3 MB). Ele toca em repetição, sem som, no lugar da imagem.</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Imagem de fundo</span>
          {secoes.temaImagem && <div className="w-full h-28 rounded-md" style={{ background: `url("${secoes.temaImagem}") center / cover no-repeat`, border: '1px solid var(--color-border)' }} role="img" aria-label="Imagem de fundo escolhida" />}
          <SeletorImagem valor={secoes.temaImagem} onChange={temaImagem => onChange({ temaImagem })} onErro={onErro} />
          <p style={{ color: 'var(--color-text-secondary)' }}>A imagem aparece enquanto o vídeo carrega ou se não houver vídeo.</p>
        </div>
      </CardContent>
    </Card>
  )
}

const textoArea = { background: 'var(--color-surface)', color: 'var(--color-text)', border: '1px solid var(--color-border)' }

function Texto({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = useId()
  return <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="font-medium">{label}</label>
    <textarea id={id} className="w-full rounded-md px-3 py-2 min-h-20" style={textoArea} value={value} onChange={event => onChange(event.target.value)} />
  </div>
}

interface Uploads {
  ocupado: boolean
  onPreparando: (preparando: boolean) => void
  onErro: (mensagem: string) => void
}

function Lista<Campo extends string>({ itens, campos, adicionar, onChange, uploads }: {
  itens: Record<Campo, string>[]
  campos: { nome: Campo; rotulo: string; longo?: boolean; upload?: string }[]
  adicionar: string
  onChange: (atualizar: (itens: Record<Campo, string>[]) => Record<Campo, string>[]) => void
  uploads?: Uploads
}) {
  const id = useId()
  return <>
    {itens.map((item, indice) => <div key={indice} className="flex flex-col gap-2 border-b border-[var(--color-border)] pb-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium">Item {indice + 1}</span>
        <Button variant="ghost" size="sm" aria-label={`Remover item ${indice + 1}`} disabled={uploads?.ocupado} onClick={() => onChange(atuais => atuais.filter((_, posicao) => posicao !== indice))}><Trash2 size={16} /></Button>
      </div>
      {campos.map(({ nome, rotulo, longo, upload }) => {
        const alterar = (value: string) => onChange(atuais => atuais.map((current, posicao) => posicao === indice ? { ...current, [nome]: value } : current))
        if (upload && uploads) {
          const foto = fotoEnviada(item[nome])
          return <div key={nome} className="flex flex-col gap-2">
            <Input id={`${id}-${indice}-${nome}`} label={rotulo} placeholder={foto ? 'Foto enviada — cole um link para substituir' : 'https://…'} value={foto ? '' : item[nome]} disabled={uploads.ocupado} onChange={event => alterar(event.target.value)} />
            {foto && <img src={foto} alt="Foto enviada" className="w-16 h-16 rounded-md object-cover" />}
            <SeletorImagem compacta valor={foto ?? ''} rotulo={foto ? 'Trocar foto enviada' : upload} disabled={uploads.ocupado} onPreparando={uploads.onPreparando} onChange={alterar} onErro={uploads.onErro} />
          </div>
        }
        return longo ? <Texto key={nome} label={rotulo} value={item[nome]} onChange={alterar} /> : <Input key={nome} label={rotulo} value={item[nome]} onChange={event => alterar(event.target.value)} />
      })}
    </div>)}
    <Button variant="secondary" size="sm" className="self-start" disabled={uploads?.ocupado} onClick={() => onChange(atuais => [...atuais, Object.fromEntries(campos.map(({ nome }) => [nome, ''])) as Record<Campo, string>])}><Plus size={16} /> {adicionar}</Button>
  </>
}

export function EditorSecoes({ secoes, onChange, uploads }: { secoes: Secoes; onChange: (atualizar: (secoes: Secoes) => Partial<Secoes>) => void; uploads: Uploads }) {
  const alterar = (parcial: Partial<Secoes>) => onChange(() => parcial)
  return <>
    <Card><CardContent className="p-5 flex flex-col gap-3">
      <h2 className="text-base font-semibold">Visual da página</h2>
      <Checkbox label="Usar o visual editorial mesmo sem outras seções" checked={secoes.editorial} onChange={editorial => alterar({ editorial })} />
      <p className="text-[var(--color-text-secondary)]">A vitrine, os blocos de texto e as informações da loja usam o visual editorial.</p>
      <Input label="Linha acima da marca" value={secoes.chamada} onChange={event => alterar({ chamada: event.target.value })} />
      <Input label="Link da marca no destaque" placeholder="https://..." value={secoes.marca} onChange={event => alterar({ marca: event.target.value })} />
      <Texto label="Apresentação do destaque" value={secoes.apresentacao} onChange={apresentacao => alterar({ apresentacao })} />
      <Texto label="Destaques (um por linha)" value={secoes.destaques} onChange={destaques => alterar({ destaques })} />
    </CardContent></Card>
    <Card><CardContent className="p-5 flex flex-col gap-3">
      <h2 className="text-base font-semibold">Vitrine de produtos</h2>
      <Input label="Título da vitrine" value={secoes.vitrineTitulo} onChange={event => alterar({ vitrineTitulo: event.target.value })} />
      <Texto label="Descrição da vitrine" value={secoes.vitrineTexto} onChange={vitrineTexto => alterar({ vitrineTexto })} />
      <Lista itens={secoes.produtos} campos={[{ nome: 'nome', rotulo: 'Nome da peça' }, { nome: 'imagem', rotulo: 'Link da foto', upload: 'Enviar foto da vitrine' }, { nome: 'link', rotulo: 'Link da peça', upload: 'Enviar foto para abrir ao clicar' }, { nome: 'preco', rotulo: 'Preço atual' }, { nome: 'precoAnterior', rotulo: 'Preço anterior (opcional)' }]} adicionar="Adicionar produto" uploads={uploads} onChange={atualizar => onChange(atual => ({ produtos: atualizar(atual.produtos) }))} />
    </CardContent></Card>
    <Card><CardContent className="p-5 flex flex-col gap-3">
      <h2 className="text-base font-semibold">Blocos de texto</h2>
      <Input label="Linha acima do título" value={secoes.blocosChamada} onChange={event => alterar({ blocosChamada: event.target.value })} />
      <Input label="Título da seção" value={secoes.blocosTitulo} onChange={event => alterar({ blocosTitulo: event.target.value })} />
      <Lista itens={secoes.blocos} campos={[{ nome: 'titulo', rotulo: 'Título do bloco' }, { nome: 'texto', rotulo: 'Texto do bloco', longo: true }]} adicionar="Adicionar bloco" onChange={atualizar => onChange(atual => ({ blocos: atualizar(atual.blocos) }))} />
    </CardContent></Card>
    <Card><CardContent className="p-5 flex flex-col gap-3">
      <h2 className="text-base font-semibold">Loja e horários</h2>
      <Input label="Título da seção da loja" value={secoes.lojaTitulo} onChange={event => alterar({ lojaTitulo: event.target.value })} />
      <Input label="Endereço" value={secoes.endereco} onChange={event => alterar({ endereco: event.target.value })} />
      <Input label="Bairro e cidade" value={secoes.complemento} onChange={event => alterar({ complemento: event.target.value })} />
      <Input label="E-mail da loja" type="email" value={secoes.email} onChange={event => alterar({ email: event.target.value })} />
      <Texto label="Observação ao visitante" value={secoes.nota} onChange={nota => alterar({ nota })} />
      <Lista itens={secoes.horarios} campos={[{ nome: 'dia', rotulo: 'Dia ou dias da semana' }, { nome: 'hora', rotulo: 'Horário ou fechado' }]} adicionar="Adicionar horário" onChange={atualizar => onChange(atual => ({ horarios: atualizar(atual.horarios) }))} />
    </CardContent></Card>
  </>
}

interface PaginaEditorialProps {
  nome: string
  instagram: string
  bio: string | null
  foto: string | null
  secoes: Secoes
  botoes: Botao[]
  link: (botao: Botao) => string
  rotulo: (botao: Botao) => string
  compacto: boolean
}

function Titulo({ chamada, titulo, texto }: { chamada: string; titulo: string; texto?: string }) {
  return <div className="bio-editorial-titulo"><p className="bio-editorial-chamada">{chamada}</p><h2>{titulo}</h2>{texto && <p>{texto}</p>}</div>
}

export function PaginaEditorial({ nome, instagram, bio, foto, secoes, botoes, link, rotulo, compacto }: PaginaEditorialProps) {
  const prefixo = useId()
  const dialogo = useRef<HTMLDialogElement>(null)
  const [fotoDaPeca, setFotoDaPeca] = useState<{ src: string; nome: string } | null>(null)
  const ancora = (secao: string) => compacto ? `${prefixo}-${secao}` : secao
  const loja = botoes.find(botao => botao.tipo === 'site' && linkWeb(link(botao)))
  const whatsapp = botoes.find(botao => botao.tipo === 'whatsapp' && linkWhatsApp(botao.url))
  const lojaUrl = loja ? linkWeb(link(loja)) : undefined
  const whatsappUrl = whatsapp ? linkWhatsApp(whatsapp.url) : undefined
  const mapa = secoes.endereco.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${secoes.endereco} ${secoes.complemento}`)}` : undefined
  const email = secoes.email.trim()
  const emailUrl = /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email) ? `mailto:${email}` : undefined
  const produtos = secoes.produtos.filter(item => item.nome.trim())
  const blocos = secoes.blocos.filter(item => item.titulo.trim() || item.texto.trim())
  const horarios = secoes.horarios.filter(item => item.dia.trim() && item.hora.trim())
  const temLoja = Boolean(mapa || emailUrl || horarios.length)
  const marca = secoes.marcaImagem || linkWeb(secoes.marca) || linkWeb(foto ?? '')
  const destaques = secoes.destaques.split('\n').map(item => item.trim()).filter(Boolean)
  const canais = botoes.flatMap(botao => {
    const href = botao.tipo === 'whatsapp' ? linkWhatsApp(botao.url) : linkWeb(link(botao))
    return href ? [{ href, titulo: botao.rotulo?.trim() || 'Acessar' }] : []
  })
  if (emailUrl) canais.push({ href: emailUrl, titulo: 'E-mail' })
  if (mapa && !botoes.some(botao => botao.tipo === 'mapa')) canais.push({ href: mapa, titulo: 'Como chegar' })
  return (
    <div className="bio-editorial" data-compacto={compacto || undefined}>
      <nav className="bio-editorial-nav" aria-label="Seções da página">
        <span>{secoes.marcaImagem ? <img src={secoes.marcaImagem} alt={nome} style={{ maxHeight: "2.25rem", maxWidth: "100%", objectFit: "contain", display: "block" }} /> : nome}</span>
        <div>
          {canais.length > 0 && <a href={`#${ancora('links')}`}>Links</a>}
          {produtos.length > 0 && <a href={`#${ancora('vitrine')}`}>Vitrine</a>}
          {temLoja && <a href={`#${ancora('loja')}`}>Loja</a>}
        </div>
        {lojaUrl && <a className="bio-editorial-pill" href={lojaUrl} target="_blank" rel="noopener noreferrer">Comprar</a>}
      </nav>
      <header className="bio-editorial-faixa bio-editorial-hero">
        <div className="bio-editorial-estreito">
          <p className="bio-editorial-chamada">{secoes.chamada.trim() || `@${instagram}`}</p>
          <h1>{marca ? <img src={marca} alt={nome} /> : nome}</h1>
          {(secoes.apresentacao || bio) && <p className="bio-editorial-apresentacao">{secoes.apresentacao || bio}</p>}
          {(lojaUrl || whatsappUrl) && <div className="bio-editorial-acoes">
            {lojaUrl && <a className="bio-editorial-pill" href={lojaUrl} target="_blank" rel="noopener noreferrer">Comprar no site</a>}
            {whatsappUrl && <a className="bio-editorial-pill bio-editorial-contorno" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a>}
          </div>}
          {destaques.length > 0 && <ul className="bio-editorial-destaques">{destaques.map((destaque, indice) => <li key={indice}>{destaque}</li>)}</ul>}
        </div>
      </header>
      {canais.length > 0 && <section id={ancora('links')} className="bio-editorial-faixa">
        <div className="bio-editorial-estreito">
          <Titulo chamada="Todos os canais" titulo={secoes.canaisTitulo.trim() || TITULO_CANAIS_EDITORIAL} />
          <ul className="bio-editorial-links">
            {canais.map((canal, indice) => <li key={indice}><a href={canal.href} target={canal.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
              <strong>{canal.titulo}</strong><span aria-hidden="true">→</span>
            </a></li>)}
          </ul>
        </div>
      </section>}
      {produtos.length > 0 && <section id={ancora('vitrine')} className="bio-editorial-faixa bio-editorial-alt">
        <div className="bio-editorial-largo">
          <Titulo chamada="Vitrine" titulo={secoes.vitrineTitulo.trim() || 'Conheça os produtos'} texto={secoes.vitrineTexto} />
          <ul className="bio-editorial-produtos">
            {produtos.map((produto, indice) => {
              const destino = linkWeb(produto.link)
              const imagem = fotoEnviada(produto.imagem) ?? linkWeb(produto.imagem)
              const fotoDestino = fotoEnviada(produto.link)
              const conteudo = <>
                {imagem ? <img src={imagem} alt="" loading="lazy" width={640} height={854} /> : <div className="bio-editorial-sem-foto" aria-hidden="true" />}
                <strong>{produto.nome}</strong>
                <div>{produto.preco && <span>{produto.preco}</span>} {produto.precoAnterior && <s>{produto.precoAnterior}</s>}</div>
              </>
              return <li key={indice}>{destino ? <a href={destino} target="_blank" rel="noopener noreferrer">{conteudo}</a> : fotoDestino ? (
                <button type="button" className="w-full cursor-pointer text-left hover:underline" aria-haspopup="dialog" onClick={() => {
                  setFotoDaPeca({ src: fotoDestino, nome: produto.nome })
                  dialogo.current?.showModal()
                }}>{conteudo}<span className="block mt-1">Ver foto da peça</span></button>
              ) : <div>{conteudo}</div>}
                {whatsappUrl && <a className="bio-editorial-whatsapp" href={linkWhatsAppDaPeca(whatsappUrl, produto.nome)} target="_blank" rel="noopener noreferrer" aria-label={'Pedir pelo WhatsApp: ' + produto.nome.trim()}>
                  <MessageCircle size={16} aria-hidden="true" /> <span>Pedir pelo WhatsApp</span>
                </a>}
              </li>
            })}
          </ul>
          {lojaUrl && <div className="bio-editorial-acoes"><a className="bio-editorial-pill" href={lojaUrl} target="_blank" rel="noopener noreferrer">Ver tudo no site</a></div>}
          <dialog ref={dialogo} aria-labelledby={`${prefixo}-foto`} onClose={() => setFotoDaPeca(null)} className="fixed m-auto w-full max-w-xl rounded-xl p-4 md:p-5 backdrop:bg-[var(--color-scrim)]" style={{ background: 'var(--color-surface)', color: 'var(--color-text)' }}>
            <form method="dialog" className="flex items-center justify-between gap-3 mb-3">
              <h3 id={`${prefixo}-foto`} className="text-base font-semibold">{fotoDaPeca?.nome ?? 'Foto da peça'}</h3>
              <Button type="submit" variant="secondary" size="sm">Fechar</Button>
            </form>
            {fotoDaPeca && <img src={fotoDaPeca.src} alt={fotoDaPeca.nome} className="w-full max-h-[70dvh] object-contain" />}
          </dialog>
        </div>
      </section>}
      {blocos.length > 0 && <section className="bio-editorial-faixa"><div className="bio-editorial-largo">
        <Titulo chamada={secoes.blocosChamada.trim() || 'Sobre nós'} titulo={secoes.blocosTitulo.trim() || 'Conheça nossa história'} />
        <div className="bio-editorial-colunas">{blocos.map((bloco, indice) => <article key={indice} className="bio-editorial-bloco">
          {bloco.titulo && <h3>{bloco.titulo}</h3>}{bloco.texto && <p>{bloco.texto}</p>}
        </article>)}</div>
      </div></section>}
      {temLoja && <section id={ancora('loja')} className="bio-editorial-faixa"><div className="bio-editorial-largo">
        <Titulo chamada="A loja" titulo={secoes.lojaTitulo.trim() || 'Venha nos visitar'} />
        <div className="bio-editorial-colunas">
          {mapa && <div className="bio-editorial-info"><h3>Endereço</h3><a href={mapa} target="_blank" rel="noopener noreferrer">{secoes.endereco}</a><p>{secoes.complemento}</p></div>}
          {horarios.length > 0 && <div className="bio-editorial-info"><h3>Horário</h3><dl>{horarios.map((item, indice) => <div key={indice}><dt>{item.dia}</dt><dd>{item.hora}</dd></div>)}</dl></div>}
          {(whatsappUrl || emailUrl) && <div className="bio-editorial-info"><h3>Contato</h3>{whatsappUrl && whatsapp && <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">{rotulo(whatsapp)}</a>}{emailUrl && <p><a href={emailUrl}>{email}</a></p>}</div>}
        </div>
        {whatsappUrl && <div className="bio-editorial-acoes"><a className="bio-editorial-pill" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Falar com a loja</a></div>}
        {secoes.nota && <p className="bio-editorial-nota">{secoes.nota}</p>}
      </div></section>}
      <div className="pb-16" aria-hidden="true" />
    </div>
  )
}

const ICONES = { whatsapp: MessageCircle, instagram: Instagram, site: Globe, catalogo: BookOpen, mapa: MapPin, lojainstagram: Instagram, link: Link2 }
const ROTULOS: Record<TipoBotao, string> = { whatsapp: 'WhatsApp', instagram: 'Instagram', site: 'Loja online', catalogo: 'Catálogo', mapa: 'Como chegar', lojainstagram: 'Loja do Instagram', link: 'Link' }

function urlDoBotao(botao: Botao): string {
  const url = botao.url.trim()
  if (!url) return '#'
  if (botao.tipo === 'whatsapp' && !/^https?:/i.test(url)) return `https://wa.me/${url.replace(/\D/g, '').replace(/^(?!55)(\d{10,11})$/, '55$1')}`
  if (botao.tipo === 'mapa' && !/^https?:/i.test(url)) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(url)}`
  return /^https?:/i.test(url) ? url : `https://${url}`
}

function valorDoBotao(botao: Botao): string {
  const url = botao.url.trim()
  const numero = url.match(/^https?:\/\/wa\.me\/(\d+)/i)?.[1] ?? (!/^https?:/i.test(url) ? url : '')
  if (botao.tipo === 'whatsapp' && numero) {
    const digitos = numero.replace(/\D/g, '').replace(/^55(\d{10,11})$/, '$1')
    return digitos.length === 11 ? `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}` : digitos.length === 10 ? `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}` : url
  }
  if (botao.tipo === 'mapa' && !/^https?:/i.test(url)) return url
  const limpo = url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')
  return limpo.length > 48 ? `${limpo.slice(0, 45)}...` : limpo
}

interface Dados {
  slug?: string
  instagram: string
  nome: string | null
  foto_url: string | null
  bio: string | null
  cor: string
  botoes: Botao[]
  secoes: Secoes
}

export function PaginaView({ dados, compacto = false }: { dados: Dados; compacto?: boolean }) {
  const nome = dados.nome || dados.instagram
  const botoes = dados.botoes.filter((botao) => botao.url.trim())
  const tema = lerTema(dados.secoes, dados.cor)
  const compartilhar = <BotaoCompartilhar slug={dados.slug} titulo={nome} fundo={tema.botaoCor} tinta={tema.botaoTinta} />

  if (temSecoes(dados.secoes)) {
    const variaveis = { '--t-fundo': tema.fundoBase, '--t-tinta': tema.tinta, '--t-botao': tema.botaoCor, '--t-botao-texto': tema.botaoTinta, ...(tema.midia ? { background: tema.fundoBase } : {}) } as CSSProperties
    return (
      <div className="bio-tema" data-cores={tema.temCores || undefined} data-botao={tema.botao ? '' : undefined} data-imagem={tema.midia ? '' : undefined} style={variaveis}>
        {tema.midia && <FundoMidia tema={tema} compacto={compacto} />}
        <PaginaEditorial nome={nome} instagram={dados.instagram} bio={dados.bio} foto={dados.foto_url} secoes={dados.secoes} botoes={botoes} link={urlDoBotao} rotulo={valorDoBotao} compacto={compacto} />
        {compartilhar}
      </div>
    )
  }

  const destaques = botoes.slice(0, 2)
  const foto = dados.secoes.marcaImagem || dados.foto_url
  const corBotao = tema.botaoCor
  const tintaBotao = tema.botaoTinta
  const fundoEscuro = luminosidade(dados.cor) > 200 ? '#19231f' : dados.cor
  const personalizado = tema.temCores
  const tinta = personalizado ? tema.tinta || '#19231f' : '#19231f'
  const secundaria = personalizado ? tinta : '#526158'
  const papel = personalizado ? (tema.claro ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.75)') : '#ffffff'
  const linha = personalizado ? (tema.claro ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.1)') : '#dee5e0'
  const fundoPagina = tema.midia ? tema.fundoBase : personalizado ? tema.fundoCss : '#f6f7f4'
  const cabecalhoFundo = personalizado ? 'transparent' : `linear-gradient(180deg, ${fundoEscuro} 0%, #10131a 160%)`
  const cabecalhoTinta = personalizado ? tinta : '#ffffff'
  const bordaFoto = personalizado ? tinta : '#ffffff'
  const nomeTinta = personalizado ? tintaSobre(tema.fundoBase) : '#19231f'
  return (
    <div className={compacto ? 'relative isolate' : 'relative isolate min-h-screen'} style={{ background: fundoPagina, color: tinta }}>
      {tema.midia && <FundoMidia tema={tema} compacto={compacto} />}
      <nav className="flex items-center justify-between px-5 py-3" style={{ background: personalizado ? papel : '#ffffff', borderBottom: `1px solid ${linha}` }}>
        {dados.secoes.marcaImagem ? <img src={dados.secoes.marcaImagem} alt={nome} className="h-9 max-w-[60%] object-contain" /> : <span className="font-semibold truncate" style={{ color: personalizado ? tinta : nomeTinta }}>{nome}</span>}
        {botoes[0] && (
          <a href={urlDoBotao(botoes[0])} target="_blank" rel="noopener noreferrer" className="h-9 px-4 rounded-full inline-flex items-center font-medium cursor-pointer" style={{ background: corBotao, color: tintaBotao }}>
            {ROTULOS[botoes[0].tipo] === 'Link' ? 'Abrir' : botoes[0].rotulo || 'Abrir'}
          </a>
        )}
      </nav>

      <header className="px-5 py-10 text-center" style={{ background: cabecalhoFundo, color: cabecalhoTinta }}>
        <div className="max-w-md mx-auto flex flex-col items-center gap-3">
          {foto ? (
            <img src={foto} alt={nome} className={`w-28 h-28 rounded-full ${dados.secoes.marcaImagem ? 'object-contain' : 'object-cover'}`} style={{ border: `4px solid ${bordaFoto}`, boxShadow: '0 6px 20px rgba(0,0,0,0.25)' }} />
          ) : (
            <div className="w-28 h-28 rounded-full flex items-center justify-center text-2xl font-semibold" style={{ background: corBotao, color: tintaBotao, border: `4px solid ${bordaFoto}` }}>
              {nome.slice(0, 2).toUpperCase()}
            </div>
          )}
          <p className="text-meta uppercase" style={{ letterSpacing: '0.12em', opacity: 0.8 }}>@{dados.instagram}</p>
          <h1 className="text-2xl font-semibold">{nome}</h1>
          {dados.bio && <p className="whitespace-pre-line" style={{ opacity: 0.9 }}>{dados.bio}</p>}
          {destaques.length > 0 && (
            <div className="flex flex-wrap justify-center gap-3 mt-2">
              {destaques.map((botao, indice) => {
                const Icone = ICONES[botao.tipo] ?? Link2
                const estilo = personalizado || tema.botao
                  ? indice === 0 ? { background: corBotao, color: tintaBotao } : { border: `1px solid ${cabecalhoTinta}`, color: cabecalhoTinta }
                  : indice === 0 ? { background: '#ffffff', color: '#10131a' } : { border: '1px solid rgba(255,255,255,0.7)', color: '#ffffff' }
                return (
                  <a key={indice} href={urlDoBotao(botao)} target="_blank" rel="noopener noreferrer" className="h-11 px-5 rounded-full inline-flex items-center gap-2 font-medium cursor-pointer" style={estilo}>
                    <Icone size={18} /> {botao.rotulo || 'Abrir'}
                  </a>
                )
              })}
            </div>
          )}
        </div>
      </header>

      {botoes.length > 0 && (
        <section className="px-5 py-10">
          <div className="max-w-md mx-auto flex flex-col gap-6">
            <div className="text-center">
              <p className="text-meta uppercase font-medium" style={{ letterSpacing: '0.12em', color: secundaria, opacity: personalizado ? 0.75 : 1 }}>Todos os canais</p>
              <h2 className="text-lg font-semibold mt-1">{dados.secoes.canaisTitulo.trim() || 'Fale com a gente, compre, venha nos visitar'}</h2>
            </div>
            <ul className="flex flex-col gap-3 list-none p-0 m-0">
              {botoes.map((botao, indice) => (
                <li key={indice}>
                  <a href={urlDoBotao(botao)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer" style={{ background: tema.botao ? corBotao : papel, border: `1px solid ${tema.botao ? corBotao : linha}`, color: tema.botao ? tintaBotao : tinta }}>
                    <span className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center" style={{ background: tema.botao ? 'transparent' : corBotao, color: tintaBotao }}>
                      {(() => { const Icone = ICONES[botao.tipo] ?? Link2; return <Icone size={18} /> })()}
                    </span>
                    <span className="min-w-0 font-medium break-words">{botao.rotulo?.trim() || ROTULOS[botao.tipo]}</span>
                    <ArrowRight size={18} className="ml-auto shrink-0" style={{ color: tema.botao ? tintaBotao : personalizado ? tinta : dados.cor === '#ffffff' ? '#19231f' : dados.cor }} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <div className="pb-16" aria-hidden="true" />
      {compartilhar}
    </div>
  )
}
