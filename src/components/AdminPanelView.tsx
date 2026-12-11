import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode,
  LayoutDashboard,
  Newspaper,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Edit3,
} from 'lucide-react';
import {
  Article,
  FanPoll,
  NewsCategory,
  NextMatch,
  StandingsRow,
  ThemePreset,
  ThemeSettings,
} from '../types/portal';
import {
  downloadWordPressThemeZip,
  generateWordPressThemeFiles,
} from '../utils/wordpressThemeGenerator';
import { TricolorCrest } from './TricolorCrest';

type AdminTab = 'overview' | 'posts' | 'appearance' | 'widgets' | 'wordpress';

interface AdminPanelViewProps {
  articles: Article[];
  settings: ThemeSettings;
  nextMatch: NextMatch;
  standings: StandingsRow[];
  poll: FanPoll;
  onUpdateArticles: (articles: Article[]) => void;
  onUpdateSettings: (settings: ThemeSettings) => void;
  onUpdateNextMatch: (match: NextMatch) => void;
  onUpdateStandings: (rows: StandingsRow[]) => void;
  onUpdatePoll: (poll: FanPoll) => void;
  onResetDefaults: () => void;
  onBackToPortal: () => void;
}

const ALL_CATEGORIES: NewsCategory[] = [
  'Últimas',
  'Mercado da Bola',
  'Brasileirão',
  'Libertadores',
  'Bastidores',
  'Colunas',
];

const AVAILABLE_IMAGES = [
  {
    label: 'Arena do Grêmio à Noite',
    url: '/src/assets/images/hero_arena_night_1796964034478.jpg',
  },
  {
    label: 'Ação em Campo (Tricolor)',
    url: '/src/assets/images/news_match_action_1796964036803.jpg',
  },
  {
    label: 'Técnico à Beira do Gramado',
    url: '/src/assets/images/news_coach_tactics_1796964037009.jpg',
  },
  {
    label: 'Treino no CT Luiz Carvalho',
    url: '/src/assets/images/news_training_ct_1796964036827.jpg',
  },
  {
    label: 'Festa da Torcida na Arquibancada',
    url: '/src/assets/images/news_crowd_celebration_1796964038894.jpg',
  },
];

const TAB_LABELS: Record<AdminTab, string> = {
  overview: 'Visão Geral',
  posts: 'Notícias & Posts',
  appearance: 'Aparência & Tema',
  widgets: 'Jogos & Enquete',
  wordpress: 'Tema WordPress (.ZIP)',
};

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  articles,
  settings,
  nextMatch,
  standings,
  poll,
  onUpdateArticles,
  onUpdateSettings,
  onUpdateNextMatch,
  onUpdateStandings,
  onUpdatePoll,
  onResetDefaults,
  onBackToPortal,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [postSearch, setPostSearch] = useState('');
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const wpFiles = useMemo(
    () => generateWordPressThemeFiles(settings, nextMatch, poll),
    [settings, nextMatch, poll]
  );
  const [selectedFilePath, setSelectedFilePath] = useState<string>('inc/admin-panel.php');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const selectedWpFile = useMemo(
    () => wpFiles.find((f) => f.path === selectedFilePath) || wpFiles[0],
    [wpFiles, selectedFilePath]
  );

  const totalViews = useMemo(
    () => articles.reduce((sum, a) => sum + a.views, 0),
    [articles]
  );
  const publishedCount = useMemo(
    () => articles.filter((a) => a.status === 'published').length,
    [articles]
  );
  const totalPollVotes = useMemo(
    () => poll.options.reduce((sum, o) => sum + o.votes, 0),
    [poll.options]
  );

  const filteredPosts = useMemo(() => {
    const q = postSearch.trim().toLowerCase();
    return articles.filter(
      (a) =>
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q)
    );
  }, [articles, postSearch]);

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadWordPressThemeZip(settings, nextMatch, poll);
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleCopyCode = async () => {
    if (!selectedWpFile) return;
    await navigator.clipboard.writeText(selectedWpFile.content);
    setCopiedPath(selectedWpFile.path);
    setTimeout(() => setCopiedPath(null), 1800);
  };

  const handleApplyPreset = (preset: ThemePreset) => {
    if (preset === 'tricolor-classico') {
      onUpdateSettings({
        ...settings,
        preset,
        primaryColor: '#009FE3',
        darkMode: false,
        heroLayout: '3-tier-grid',
      });
    } else if (preset === 'arena-noturna') {
      onUpdateSettings({
        ...settings,
        preset,
        primaryColor: '#38BDF8',
        darkMode: true,
        heroLayout: '3-tier-grid',
      });
    } else {
      onUpdateSettings({
        ...settings,
        preset,
        primaryColor: '#0284C7',
        darkMode: false,
        heroLayout: 'editorial-split',
      });
    }
  };

  const startNewArticle = () => {
    setIsCreatingNew(true);
    setEditingArticle({
      id: `art-${Date.now()}`,
      title: '',
      subtitle: '',
      category: 'Últimas',
      author: 'Redação 1903',
      publishedAt: 'Agora',
      readTime: '3 min',
      views: 0,
      featured: false,
      heroSlot: 'none',
      imageUrl: AVAILABLE_IMAGES[0].url,
      imageCaption: '',
      content: [''],
      pullQuote: '',
      status: 'published',
    });
  };

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle || !editingArticle.title.trim()) return;

    const sanitizedArticle: Article = {
      ...editingArticle,
      content:
        editingArticle.content.filter((p) => p.trim().length > 0).length > 0
          ? editingArticle.content.filter((p) => p.trim().length > 0)
          : [editingArticle.subtitle || editingArticle.title],
    };

    let nextList = [...articles];
    if (sanitizedArticle.heroSlot === 'lead') {
      nextList = nextList.map((item) =>
        item.id !== sanitizedArticle.id && item.heroSlot === 'lead'
          ? { ...item, heroSlot: 'none' }
          : item
      );
    }

    if (isCreatingNew) {
      nextList = [sanitizedArticle, ...nextList];
    } else {
      nextList = nextList.map((item) =>
        item.id === sanitizedArticle.id ? sanitizedArticle : item
      );
    }

    onUpdateArticles(nextList);
    setEditingArticle(null);
    setIsCreatingNew(false);
  };

  const handleDeleteArticle = (id: string) => {
    onUpdateArticles(articles.filter((a) => a.id !== id));
    if (editingArticle?.id === id) {
      setEditingArticle(null);
      setIsCreatingNew(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0D1117] flex flex-col lg:flex-row">
      {/* Left Admin Sidebar */}
      <aside className="w-full lg:w-[260px] shrink-0 bg-[#0D1117] text-slate-200 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        <div>
          <div className="px-5 h-16 flex items-center gap-2.5 border-b border-slate-800">
            <TricolorCrest primaryColor={settings.primaryColor} size={26} />
            <div className="min-w-0">
              <p className="font-display text-xl font-extrabold text-white leading-none truncate">
                {settings.siteName}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                Painel WordPress Personalizado
              </p>
            </div>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto" aria-label="Menu Administrativo">
            {(
              [
                { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
                { id: 'posts', label: 'Notícias & Posts', icon: Newspaper },
                { id: 'appearance', label: 'Aparência & Tema', icon: Palette },
                { id: 'widgets', label: 'Jogos & Enquete', icon: Calendar },
                { id: 'wordpress', label: 'Tema WordPress (.ZIP)', icon: Code2 },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1C232E] text-white border border-slate-700'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <Icon
                    size={17}
                    style={active ? { color: settings.primaryColor } : undefined}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-slate-800 space-y-2">
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloadingZip}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold text-white cursor-pointer hover:opacity-95 disabled:opacity-60"
            style={{ backgroundColor: settings.primaryColor }}
          >
            <Download size={15} />
            <span>{downloadingZip ? 'Gerando ZIP...' : 'Exportar Tema WP (.zip)'}</span>
          </button>
          <button
            type="button"
            onClick={onBackToPortal}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 bg-[#161B22] hover:bg-slate-800 cursor-pointer"
          >
            <ExternalLink size={14} />
            <span>Voltar ao Portal ao Vivo</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract for SaaS Dashboard */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-400 truncate hidden sm:inline">{settings.siteName}</span>
            <span className="text-slate-300 hidden sm:inline">/</span>
            <span className="text-slate-500 truncate hidden sm:inline">Painel WP</span>
            <span className="text-slate-300 hidden sm:inline">/</span>
            <h1 className="font-semibold text-[#0D1117] truncate">
              {TAB_LABELS[activeTab]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBackToPortal}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <ExternalLink size={14} />
              <span>Ver Site</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloadingZip}
              className="px-3.5 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
              style={{ backgroundColor: settings.primaryColor }}
            >
              <Download size={14} />
              <span>Baixar Tema .ZIP</span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-[1180px] w-full mx-auto space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Matérias Publicadas</p>
                  <p className="font-display text-4xl font-extrabold mt-1 tabular-nums">
                    {publishedCount}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    {articles.length - publishedCount} em rascunho
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Leituras Acumuladas</p>
                  <p className="font-display text-4xl font-extrabold mt-1 tabular-nums">
                    {totalViews.toLocaleString('pt-BR')}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Últimos 7 dias</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Votos na Enquete</p>
                  <p className="font-display text-4xl font-extrabold mt-1 tabular-nums">
                    {totalPollVotes.toLocaleString('pt-BR')}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{poll.options.length} opções ativas</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Arquivos do Tema WP</p>
                  <p className="font-display text-4xl font-extrabold mt-1 tabular-nums">
                    {wpFiles.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Pronto para upload no WordPress</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
                    <div>
                      <h2 className="font-display text-2xl font-bold">Publicações Recentes</h2>
                      <p className="text-xs text-slate-500">
                        Clique em qualquer matéria para editar manchete, destaque ou categoria.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('posts');
                        startNewArticle();
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-white rounded-lg cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      style={{ backgroundColor: settings.primaryColor }}
                    >
                      <Plus size={14} />
                      <span>Nova Matéria</span>
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {articles.slice(0, 5).map((art) => (
                      <div
                        key={art.id}
                        className="py-3 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{art.title}</p>
                          <p className="text-xs text-slate-500">
                            {art.category} · {art.author} · {art.views.toLocaleString('pt-BR')} leituras
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('posts');
                            setEditingArticle(art);
                            setIsCreatingNew(false);
                          }}
                          className="text-xs font-semibold px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 shrink-0 cursor-pointer"
                        >
                          Editar
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <h2 className="font-display text-2xl font-bold pb-3 mb-4 border-b border-slate-200">
                      Exportação WordPress
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      Todas as configurações feitas neste painel (nome do portal, cor principal tricolor, plantão urgente, próximo jogo e widgets ativos) são gravadas automaticamente dentro de{' '}
                      <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                        inc/admin-panel.php
                      </code>{' '}
                      e{' '}
                      <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                        assets/css/gremio1903.css
                      </code>
                      .
                    </p>
                    <ul className="space-y-2 text-xs text-slate-600 mb-6">
                      <li>• Compatível com WordPress 6.2+ e PHP 8.0+</li>
                      <li>• Menu próprio no WP Admin: Grêmio 1903</li>
                      <li>• Templates completos: Capa, Artigo, Arquivo e Busca</li>
                    </ul>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('wordpress')}
                      className="flex-1 px-4 py-2.5 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Inspecionar Código PHP
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadZip}
                      className="flex-1 px-4 py-2.5 text-xs font-semibold text-white rounded-lg cursor-pointer inline-flex items-center justify-center gap-1.5"
                      style={{ backgroundColor: settings.primaryColor }}
                    >
                      <Download size={14} />
                      <span>Baixar .ZIP</span>
                    </button>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* TAB 2: POSTS CRUD */}
          {activeTab === 'posts' && (
            <div className="space-y-6">
              {editingArticle ? (
                <form
                  onSubmit={handleSaveArticle}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                    <h2 className="font-display text-2xl font-bold">
                      {isCreatingNew ? 'Publicar Nova Matéria' : 'Editar Matéria'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingArticle(null);
                        setIsCreatingNew(false);
                      }}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Manchete
                      </label>
                      <input
                        type="text"
                        required
                        value={editingArticle.title}
                        onChange={(e) =>
                          setEditingArticle({ ...editingArticle, title: e.target.value })
                        }
                        placeholder="Ex: Grêmio confirma escalação titular para confronto na Arena"
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Linha de Apoio (Subtítulo)
                      </label>
                      <input
                        type="text"
                        value={editingArticle.subtitle}
                        onChange={(e) =>
                          setEditingArticle({ ...editingArticle, subtitle: e.target.value })
                        }
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Editoria
                      </label>
                      <select
                        value={editingArticle.category}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            category: e.target.value as NewsCategory,
                          })
                        }
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm bg-white"
                      >
                        {ALL_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Posição na Capa
                      </label>
                      <select
                        value={editingArticle.heroSlot || 'none'}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            heroSlot: e.target.value as 'lead' | 'secondary' | 'none',
                            featured: e.target.value !== 'none',
                          })
                        }
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm bg-white"
                      >
                        <option value="none">Feed Padrão</option>
                        <option value="secondary">Destaque Secundário (Hero)</option>
                        <option value="lead">Manchete Principal (Hero)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Autor
                      </label>
                      <input
                        type="text"
                        value={editingArticle.author}
                        onChange={(e) =>
                          setEditingArticle({ ...editingArticle, author: e.target.value })
                        }
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Status de Publicação
                      </label>
                      <select
                        value={editingArticle.status}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            status: e.target.value as 'published' | 'draft',
                          })
                        }
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm bg-white"
                      >
                        <option value="published">Publicado</option>
                        <option value="draft">Rascunho</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Imagem de Destaque
                      </label>
                      <select
                        value={editingArticle.imageUrl || ''}
                        onChange={(e) =>
                          setEditingArticle({ ...editingArticle, imageUrl: e.target.value })
                        }
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm bg-white"
                      >
                        <option value="">Sem imagem (card tipográfico)</option>
                        {AVAILABLE_IMAGES.map((img) => (
                          <option key={img.url} value={img.url}>
                            {img.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Corpo da Matéria (separe parágrafos com uma linha em branco)
                      </label>
                      <textarea
                        rows={7}
                        value={editingArticle.content.join('\n\n')}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            content: e.target.value.split(/\n\s*\n/),
                          })
                        }
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm leading-relaxed"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Citação em Destaque (Opcional)
                      </label>
                      <input
                        type="text"
                        value={editingArticle.pullQuote || ''}
                        onChange={(e) =>
                          setEditingArticle({ ...editingArticle, pullQuote: e.target.value })
                        }
                        className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingArticle(null);
                        setIsCreatingNew(false);
                      }}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer"
                      style={{ backgroundColor: settings.primaryColor }}
                    >
                      Salvar Matéria
                    </button>
                  </div>
                </form>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                    <div className="relative w-full sm:w-80">
                      <Search
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="search"
                        value={postSearch}
                        onChange={(e) => setPostSearch(e.target.value)}
                        placeholder="Filtrar matérias..."
                        className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-sky-500"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={startNewArticle}
                      className="px-4 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      style={{ backgroundColor: settings.primaryColor }}
                    >
                      <Plus size={15} />
                      <span>Nova Matéria</span>
                    </button>
                  </div>

                  {filteredPosts.length === 0 ? (
                    <div className="py-12 text-center">
                      <p className="font-display text-2xl font-bold mb-1">
                        Nenhuma notícia encontrada
                      </p>
                      <p className="text-sm text-slate-500 mb-4">
                        Ajuste sua busca ou crie uma nova matéria para a capa do portal.
                      </p>
                      <button
                        type="button"
                        onClick={startNewArticle}
                        className="px-4 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer"
                        style={{ backgroundColor: settings.primaryColor }}
                      >
                        Criar Primeira Matéria
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs text-slate-500">
                            <th className="py-3 text-left font-semibold">Título</th>
                            <th className="py-3 text-left font-semibold">Editoria</th>
                            <th className="py-3 text-left font-semibold">Destaque</th>
                            <th className="py-3 text-left font-semibold">Status</th>
                            <th className="py-3 text-right font-semibold">Leituras</th>
                            <th className="py-3 text-right font-semibold">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredPosts.map((art) => (
                            <tr key={art.id} className="hover:bg-slate-50/70">
                              <td className="py-3 pr-4 max-w-md">
                                <p className="font-semibold text-slate-900 truncate">
                                  {art.title}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {art.author} · {art.publishedAt}
                                </p>
                              </td>
                              <td className="py-3 pr-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                                {art.category}
                              </td>
                              <td className="py-3 pr-4 text-xs text-slate-600 whitespace-nowrap">
                                {art.heroSlot === 'lead'
                                  ? 'Principal'
                                  : art.heroSlot === 'secondary'
                                  ? 'Secundário'
                                  : 'Feed'}
                              </td>
                              <td className="py-3 pr-4 text-xs whitespace-nowrap">
                                <span
                                  className={
                                    art.status === 'published'
                                      ? 'text-emerald-700 font-semibold'
                                      : 'text-amber-700 font-semibold'
                                  }
                                >
                                  {art.status === 'published' ? 'Publicado' : 'Rascunho'}
                                </span>
                              </td>
                              <td className="py-3 pr-4 text-right font-mono-tabular text-xs text-slate-600">
                                {art.views.toLocaleString('pt-BR')}
                              </td>
                              <td className="py-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingArticle(art);
                                      setIsCreatingNew(false);
                                    }}
                                    aria-label={`Editar ${art.title}`}
                                    className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-white cursor-pointer"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteArticle(art.id)}
                                    aria-label={`Excluir ${art.title}`}
                                    className="p-1.5 rounded-md border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: APPEARANCE & THEME CUSTOMIZER */}
          {activeTab === 'appearance' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <div>
                    <h2 className="font-display text-2xl font-bold">
                      Personalizador do Tema WordPress
                    </h2>
                    <p className="text-xs text-slate-500">
                      Alterações refletem imediatamente no portal ao vivo e no tema .ZIP exportado.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onResetDefaults}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw size={13} />
                    <span>Restaurar Padrão</span>
                  </button>
                </div>

                {/* Presets */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Estilos Predefinidos
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(
                      [
                        {
                          id: 'tricolor-classico',
                          name: 'Tricolor Clássico',
                          desc: 'Fundo claro editorial + celeste #009FE3',
                        },
                        {
                          id: 'arena-noturna',
                          name: 'Arena Noturna',
                          desc: 'Tema escuro de alta legibilidade',
                        },
                        {
                          id: 'copeiro-editorial',
                          name: 'Copeiro Editorial',
                          desc: 'Capa dividida 50/50 + azul profundo',
                        },
                      ] as const
                    ).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset.id)}
                        className={`text-left border rounded-xl p-4 transition-colors cursor-pointer ${
                          settings.preset === preset.id
                            ? 'border-sky-500 bg-sky-50/40'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <p className="text-sm font-bold">{preset.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{preset.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nome do Portal
                    </label>
                    <input
                      type="text"
                      value={settings.siteName}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, siteName: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Cor Principal Tricolor
                    </label>
                    <div className="flex items-center gap-2.5">
                      <input
                        type="color"
                        value={settings.primaryColor}
                        onChange={(e) =>
                          onUpdateSettings({ ...settings, primaryColor: e.target.value })
                        }
                        className="h-9 w-12 rounded border border-slate-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={settings.primaryColor}
                        onChange={(e) =>
                          onUpdateSettings({ ...settings, primaryColor: e.target.value })
                        }
                        className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono-tabular"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Slogan Editorial
                    </label>
                    <input
                      type="text"
                      value={settings.tagline}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, tagline: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Texto da Faixa Plantão
                    </label>
                    <input
                      type="text"
                      value={settings.breakingText}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, breakingText: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nota Institucional do Rodapé
                    </label>
                    <textarea
                      rows={2}
                      value={settings.footerNote}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, footerNote: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-5">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h3 className="font-display text-xl font-bold pb-3 border-b border-slate-200">
                    Opções de Exibição
                  </h3>

                  <label className="flex items-center justify-between gap-3 text-sm cursor-pointer">
                    <span>Modo Noturno da Arena</span>
                    <input
                      type="checkbox"
                      checked={settings.darkMode}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, darkMode: e.target.checked })
                      }
                      className="h-4 w-4 accent-sky-600"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-3 text-sm cursor-pointer">
                    <span>Exibir Faixa Plantão</span>
                    <input
                      type="checkbox"
                      checked={settings.showBreakingRibbon}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          showBreakingRibbon: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-sky-600"
                    />
                  </label>

                  <div className="pt-2 border-t border-slate-100">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Layout da Grade Hero
                    </label>
                    <select
                      value={settings.heroLayout}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          heroLayout: e.target.value as '3-tier-grid' | 'editorial-split',
                        })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
                    >
                      <option value="3-tier-grid">Grade Assimétrica (7/5)</option>
                      <option value="editorial-split">Divisão Simétrica (6/6)</option>
                    </select>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3.5">
                  <h3 className="font-display text-xl font-bold pb-3 border-b border-slate-200">
                    Widgets da Barra Lateral
                  </h3>

                  {(
                    [
                      { key: 'nextMatch', label: 'Card Próximo Jogo' },
                      { key: 'standings', label: 'Tabela do Brasileirão' },
                      { key: 'mostRead', label: 'Mais Lidas da Semana' },
                      { key: 'fanPoll', label: 'Enquete da Torcida' },
                    ] as const
                  ).map((w) => (
                    <label
                      key={w.key}
                      className="flex items-center justify-between gap-3 text-sm cursor-pointer"
                    >
                      <span>{w.label}</span>
                      <input
                        type="checkbox"
                        checked={settings.widgets[w.key]}
                        onChange={(e) =>
                          onUpdateSettings({
                            ...settings,
                            widgets: {
                              ...settings.widgets,
                              [w.key]: e.target.checked,
                            },
                          })
                        }
                        className="h-4 w-4 accent-sky-600"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: MATCH & POLL WIDGETS */}
          {activeTab === 'widgets' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold pb-3 border-b border-slate-200">
                  Card Próximo Jogo
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Competição
                    </label>
                    <input
                      type="text"
                      value={nextMatch.competition}
                      onChange={(e) =>
                        onUpdateNextMatch({ ...nextMatch, competition: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Rodada / Fase
                    </label>
                    <input
                      type="text"
                      value={nextMatch.round}
                      onChange={(e) =>
                        onUpdateNextMatch({ ...nextMatch, round: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Adversário
                    </label>
                    <input
                      type="text"
                      value={nextMatch.opponent}
                      onChange={(e) =>
                        onUpdateNextMatch({ ...nextMatch, opponent: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Mando de Campo
                    </label>
                    <select
                      value={nextMatch.isHome ? 'home' : 'away'}
                      onChange={(e) =>
                        onUpdateNextMatch({
                          ...nextMatch,
                          isHome: e.target.value === 'home',
                        })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
                    >
                      <option value="home">Grêmio Mandante</option>
                      <option value="away">Grêmio Visitante</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Data
                    </label>
                    <input
                      type="text"
                      value={nextMatch.dateLabel}
                      onChange={(e) =>
                        onUpdateNextMatch({ ...nextMatch, dateLabel: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Horário
                    </label>
                    <input
                      type="text"
                      value={nextMatch.timeLabel}
                      onChange={(e) =>
                        onUpdateNextMatch({ ...nextMatch, timeLabel: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Estádio
                    </label>
                    <input
                      type="text"
                      value={nextMatch.stadium}
                      onChange={(e) =>
                        onUpdateNextMatch({ ...nextMatch, stadium: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Transmissão
                    </label>
                    <input
                      type="text"
                      value={nextMatch.broadcast}
                      onChange={(e) =>
                        onUpdateNextMatch({ ...nextMatch, broadcast: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </section>

              <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display text-2xl font-bold pb-3 border-b border-slate-200">
                  Enquete da Torcida &amp; Tabela
                </h2>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Pergunta da Enquete
                  </label>
                  <input
                    type="text"
                    value={poll.question}
                    onChange={(e) => onUpdatePoll({ ...poll, question: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div className="space-y-2.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Opções de Resposta
                  </label>
                  {poll.options.map((opt, idx) => (
                    <div key={opt.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={opt.label}
                        onChange={(e) => {
                          const updated = [...poll.options];
                          updated[idx] = { ...opt, label: e.target.value };
                          onUpdatePoll({ ...poll, options: updated });
                        }}
                        className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-sm"
                      />
                      <span className="text-xs font-mono-tabular text-slate-500 w-16 text-right">
                        {opt.votes} v.
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Pontuação do Grêmio na Tabela
                  </label>
                  <div className="flex items-center gap-3">
                    {standings
                      .filter((r) => r.isGremio)
                      .map((row) => (
                        <div key={row.team} className="flex items-center gap-3 text-sm">
                          <span>Posição:</span>
                          <input
                            type="number"
                            value={row.position}
                            onChange={(e) =>
                              onUpdateStandings(
                                standings.map((r) =>
                                  r.isGremio
                                    ? { ...r, position: Number(e.target.value) || 1 }
                                    : r
                                )
                              )
                            }
                            className="w-20 border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm font-mono-tabular"
                          />
                          <span>Pontos:</span>
                          <input
                            type="number"
                            value={row.points}
                            onChange={(e) =>
                              onUpdateStandings(
                                standings.map((r) =>
                                  r.isGremio
                                    ? { ...r, points: Number(e.target.value) || 0 }
                                    : r
                                )
                              )
                            }
                            className="w-20 border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm font-mono-tabular"
                          />
                        </div>
                      ))}
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* TAB 5: WORDPRESS THEME CODE & ZIP EXPORTER */}
          {activeTab === 'wordpress' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold">
                    Pacote Completo do Tema WordPress — {settings.siteName}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Inclui templates PHP nativos, folha de estilos responsiva e o arquivo{' '}
                    <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                      inc/admin-panel.php
                    </code>{' '}
                    com o painel de administração personalizado já preenchido com suas configurações atuais.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadZip}
                  disabled={downloadingZip}
                  className="px-5 py-3 text-sm font-semibold text-white rounded-lg cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 hover:opacity-95"
                  style={{ backgroundColor: settings.primaryColor }}
                >
                  <Download size={16} />
                  <span>
                    {downloadingZip
                      ? 'Compactando Tema...'
                      : 'Baixar Tema WordPress (.zip)'}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* File Tree */}
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <p className="text-xs font-bold text-slate-700">
                      gremio-1903.zip ({wpFiles.length} arquivos + screenshot.png)
                    </p>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
                    {wpFiles.map((file) => {
                      const active = file.path === selectedWpFile?.path;
                      return (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => setSelectedFilePath(file.path)}
                          className={`w-full text-left px-4 py-2.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
                            active ? 'bg-sky-50' : 'hover:bg-slate-50'
                          }`}
                        >
                          <FileCode
                            size={15}
                            className="mt-0.5 shrink-0"
                            style={{
                              color: active ? settings.primaryColor : '#64748B',
                            }}
                          />
                          <div className="min-w-0">
                            <p
                              className={`font-mono text-xs truncate ${
                                active ? 'font-bold text-slate-900' : 'text-slate-700'
                              }`}
                            >
                              {file.path}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {file.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Code Viewer */}
                <div className="lg:col-span-8 bg-[#0D1117] text-slate-100 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-white truncate">
                        {selectedWpFile?.path}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {selectedWpFile?.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="px-3 py-1.5 text-xs font-semibold bg-[#161B22] border border-slate-700 rounded-lg text-slate-200 hover:text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {copiedPath === selectedWpFile?.path ? (
                        <>
                          <Check size={13} className="text-emerald-400" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="p-4 text-xs font-mono leading-relaxed overflow-auto max-h-[520px] text-slate-200">
                    <code>{selectedWpFile?.content}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
