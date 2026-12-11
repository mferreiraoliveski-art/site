import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  MapPin,
  MessageSquare,
  Search,
  Tv,
  X,
} from 'lucide-react';
import {
  Article,
  FanPoll,
  NewsCategory,
  NextMatch,
  StandingsRow,
  ThemeSettings,
} from '../types/portal';
import { TricolorCrest } from './TricolorCrest';

interface NewsPortalViewProps {
  articles: Article[];
  settings: ThemeSettings;
  nextMatch: NextMatch;
  standings: StandingsRow[];
  poll: FanPoll;
  votedOptionId: string | null;
  onVotePoll: (optionId: string) => void;
  onOpenAdmin: () => void;
}

const CATEGORIES: Array<'Todas' | NewsCategory> = [
  'Todas',
  'Últimas',
  'Mercado da Bola',
  'Brasileirão',
  'Bastidores',
  'Colunas',
  'Libertadores',
];

interface SafeMediaProps {
  src?: string;
  alt: string;
  primaryColor: string;
  className?: string;
  titleFallback: string;
}

const SafeEditorialMedia: React.FC<SafeMediaProps> = ({
  src,
  alt,
  primaryColor,
  className = '',
  titleFallback,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#0D1117] text-white p-6 text-center ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 20% 20%, ${primaryColor}33, transparent 60%)`,
        }}
      >
        <TricolorCrest primaryColor={primaryColor} size={36} className="mb-3 opacity-90" />
        <p className="font-display text-lg font-bold leading-tight max-w-xs text-slate-200">
          {titleFallback}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

interface CommentItem {
  id: string;
  author: string;
  text: string;
  time: string;
}

export const NewsPortalView: React.FC<NewsPortalViewProps> = ({
  articles,
  settings,
  nextMatch,
  standings,
  poll,
  votedOptionId,
  onVotePoll,
  onOpenAdmin,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | NewsCategory>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [commentsByArticle, setCommentsByArticle] = useState<Record<string, CommentItem[]>>({
    'art-1': [
      {
        id: 'c-1',
        author: 'Fernando Silveira',
        text: 'Com a Arena lotada e o time pressionando desde o início, a vitória fica muito mais próxima.',
        time: 'Há 12 min',
      },
    ],
  });
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');

  const publishedArticles = useMemo(
    () => articles.filter((item) => item.status === 'published'),
    [articles]
  );

  const heroLead = useMemo(() => {
    return (
      publishedArticles.find((a) => a.heroSlot === 'lead') || publishedArticles[0]
    );
  }, [publishedArticles]);

  const heroSecondary = useMemo(() => {
    const secondaries = publishedArticles.filter(
      (a) => a.id !== heroLead?.id && (a.heroSlot === 'secondary' || a.featured)
    );
    if (secondaries.length >= 2) return secondaries.slice(0, 2);
    return publishedArticles.filter((a) => a.id !== heroLead?.id).slice(0, 2);
  }, [publishedArticles, heroLead]);

  const filteredFeed = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedArticles.filter((article) => {
      const matchesCat =
        selectedCategory === 'Todas' || article.category === selectedCategory;
      const matchesQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.subtitle.toLowerCase().includes(q) ||
        article.author.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [publishedArticles, selectedCategory, searchQuery]);

  const mostRead = useMemo(
    () => [...publishedArticles].sort((a, b) => b.views - a.views).slice(0, 4),
    [publishedArticles]
  );

  const activeArticle = useMemo(
    () => publishedArticles.find((a) => a.id === activeArticleId) || null,
    [publishedArticles, activeArticleId]
  );

  const totalPollVotes = useMemo(
    () => poll.options.reduce((sum, opt) => sum + opt.votes, 0),
    [poll.options]
  );

  const isDark = settings.darkMode;
  const surfaceClass = isDark
    ? 'bg-[#161B22] border-[#262F3D] text-slate-100'
    : 'bg-white border-slate-200 text-[#0D1117]';
  const mutedTextClass = isDark ? 'text-slate-400' : 'text-slate-600';
  const borderClass = isDark ? 'border-[#262F3D]' : 'border-slate-200';

  const handleNavFilter = (cat: 'Todas' | NewsCategory, scrollTargetId?: string) => {
    setActiveArticleId(null);
    setSelectedCategory(cat);
    if (scrollTargetId) {
      const el = document.getElementById(scrollTargetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleOpenArticle = (id: string) => {
    setActiveArticleId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeArticle || !commentText.trim()) return;
    const authorName = commentAuthor.trim() || 'Torcedor Tricolor';
    const nextComment: CommentItem = {
      id: `c-${Date.now()}`,
      author: authorName,
      text: commentText.trim(),
      time: 'Agora',
    };
    setCommentsByArticle((prev) => ({
      ...prev,
      [activeArticle.id]: [nextComment, ...(prev[activeArticle.id] || [])],
    }));
    setCommentText('');
  };

  return (
    <div
      className={
        isDark
          ? 'min-h-screen bg-[#0D1117] text-slate-100'
          : 'min-h-screen bg-[#F8FAFC] text-[#0D1117]'
      }
    >
      {/* Top Bar Contract: Zone 1 Brand | Zone 2 Nav Links | Zone 3 1 Primary CTA */}
      <header
        className={`sticky top-0 z-30 border-b ${
          isDark
            ? 'bg-[#11161D]/95 border-[#262F3D]'
            : 'bg-white/95 border-slate-200'
        } backdrop-blur-sm`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#capa"
            onClick={(e) => {
              e.preventDefault();
              handleNavFilter('Todas');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 font-display text-2xl sm:text-[28px] font-extrabold tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
            style={{ outlineColor: settings.primaryColor }}
          >
            <TricolorCrest primaryColor={settings.primaryColor} size={28} />
            <span>{settings.siteName}</span>
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 text-sm font-semibold"
          >
            <button
              type="button"
              onClick={() => handleNavFilter('Últimas', 'feed-noticias')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-current transition-colors cursor-pointer ${
                selectedCategory === 'Últimas' && !activeArticle
                  ? ''
                  : mutedTextClass
              }`}
              style={
                selectedCategory === 'Últimas' && !activeArticle
                  ? { color: settings.primaryColor, borderColor: settings.primaryColor }
                  : undefined
              }
            >
              Últimas
            </button>
            <button
              type="button"
              onClick={() => handleNavFilter('Mercado da Bola', 'feed-noticias')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-current transition-colors cursor-pointer ${
                selectedCategory === 'Mercado da Bola' && !activeArticle
                  ? ''
                  : mutedTextClass
              }`}
              style={
                selectedCategory === 'Mercado da Bola' && !activeArticle
                  ? { color: settings.primaryColor, borderColor: settings.primaryColor }
                  : undefined
              }
            >
              Mercado
            </button>
            <button
              type="button"
              onClick={() => handleNavFilter('Todas', 'widget-proximo-jogo')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-current transition-colors cursor-pointer ${mutedTextClass}`}
            >
              Jogos
            </button>
            <button
              type="button"
              onClick={() => handleNavFilter('Todas', 'widget-tabela')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-current transition-colors cursor-pointer ${mutedTextClass}`}
            >
              Tabela
            </button>
            <button
              type="button"
              onClick={() => handleNavFilter('Colunas', 'feed-noticias')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-current transition-colors cursor-pointer ${
                selectedCategory === 'Colunas' && !activeArticle
                  ? ''
                  : mutedTextClass
              }`}
              style={
                selectedCategory === 'Colunas' && !activeArticle
                  ? { color: settings.primaryColor, borderColor: settings.primaryColor }
                  : undefined
              }
            >
              Colunas
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-4 py-2 text-sm font-semibold text-white rounded-lg transition-transform active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-95"
              style={{ backgroundColor: settings.primaryColor }}
            >
              Painel Admin
            </button>
          </div>
        </div>
      </header>

      {/* Utility Ribbon below header: Breaking News + Live Search */}
      {settings.showBreakingRibbon && (
        <div className="bg-[#0D1117] text-slate-200 border-b border-slate-800">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0 text-xs sm:text-sm">
              <span
                className="font-display font-bold uppercase tracking-wider shrink-0"
                style={{ color: settings.primaryColor }}
              >
                Plantão
              </span>
              <span className="text-slate-500" aria-hidden="true">
                /
              </span>
              <p className="truncate text-slate-200 font-medium">
                {settings.breakingText}
              </p>
            </div>

            <div className="relative w-full sm:w-64 shrink-0">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeArticleId) setActiveArticleId(null);
                }}
                placeholder="Buscar no Grêmio 1903..."
                aria-label="Buscar notícias"
                className="w-full bg-[#161B22] border border-slate-700 text-slate-100 placeholder:text-slate-400 text-xs rounded-lg pl-9 pr-8 py-1.5 focus:outline-none focus:border-sky-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
        {activeArticle ? (
          /* Single Article View (single.php equivalent) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <article className={`lg:col-span-8 border rounded-xl p-6 sm:p-8 ${surfaceClass}`}>
              <button
                type="button"
                onClick={() => setActiveArticleId(null)}
                className={`inline-flex items-center gap-2 text-xs font-semibold mb-6 hover:underline cursor-pointer ${mutedTextClass}`}
              >
                <ArrowLeft size={15} />
                Voltar para a capa do {settings.siteName}
              </button>

              <div className={`flex flex-wrap items-center gap-2 text-xs font-medium mb-3 ${mutedTextClass}`}>
                <span style={{ color: settings.primaryColor }} className="font-semibold">
                  {activeArticle.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <span>Por {activeArticle.author}</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.readTime} de leitura</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.06] tracking-tight headline-balance mb-4">
                {activeArticle.title}
              </h1>

              <p className={`text-base sm:text-lg leading-relaxed mb-6 ${mutedTextClass}`}>
                {activeArticle.subtitle}
              </p>

              <figure className="mb-8">
                <div className="overflow-hidden rounded-xl aspect-video bg-slate-900">
                  <SafeEditorialMedia
                    src={activeArticle.imageUrl}
                    alt={activeArticle.title}
                    primaryColor={settings.primaryColor}
                    titleFallback={activeArticle.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                {activeArticle.imageCaption && (
                  <figcaption className={`text-xs mt-2.5 ${mutedTextClass}`}>
                    {activeArticle.imageCaption}
                  </figcaption>
                )}
              </figure>

              <div className="max-w-2xl space-y-5 text-[16px] leading-[1.75]">
                {activeArticle.content.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'first-letter:font-display first-letter:text-5xl first-letter:font-extrabold first-letter:float-left first-letter:mr-3 first-letter:leading-[0.88]'
                        : ''
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {activeArticle.pullQuote && (
                <blockquote
                  className={`max-w-2xl my-8 py-6 border-y ${borderClass} font-display text-2xl sm:text-3xl font-bold leading-tight headline-balance`}
                >
                  “{activeArticle.pullQuote}”
                </blockquote>
              )}

              {/* Reader Comments Section */}
              <section className={`mt-10 pt-8 border-t ${borderClass}`}>
                <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
                  <MessageSquare size={20} style={{ color: settings.primaryColor }} />
                  Comentários da Torcida ({(commentsByArticle[activeArticle.id] || []).length})
                </h2>

                <form onSubmit={handleSubmitComment} className="space-y-3 mb-6 max-w-2xl">
                  <input
                    type="text"
                    value={commentAuthor}
                    onChange={(e) => setCommentAuthor(e.target.value)}
                    placeholder="Seu nome"
                    className={`w-full border rounded-lg px-3.5 py-2 text-sm focus:outline-none ${
                      isDark
                        ? 'bg-[#0D1117] border-[#262F3D] text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <textarea
                    rows={3}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Deixe sua opinião sobre a matéria..."
                    className={`w-full border rounded-lg px-3.5 py-2 text-sm focus:outline-none ${
                      isDark
                        ? 'bg-[#0D1117] border-[#262F3D] text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-semibold text-white rounded-lg cursor-pointer hover:opacity-95"
                    style={{ backgroundColor: settings.primaryColor }}
                  >
                    Publicar Comentário
                  </button>
                </form>

                <div className="space-y-4 max-w-2xl">
                  {(commentsByArticle[activeArticle.id] || []).map((c) => (
                    <div
                      key={c.id}
                      className={`pb-4 border-b last:border-b-0 ${borderClass}`}
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold mb-1">
                        <span>{c.author}</span>
                        <span className={mutedTextClass} aria-hidden="true">
                          ·
                        </span>
                        <span className={mutedTextClass}>{c.time}</span>
                      </div>
                      <p className={`text-sm ${mutedTextClass}`}>{c.text}</p>
                    </div>
                  ))}
                </div>
              </section>
            </article>

            {/* Sidebar on Single Article */}
            <SidebarColumn
              settings={settings}
              nextMatch={nextMatch}
              standings={standings}
              mostRead={mostRead}
              poll={poll}
              totalPollVotes={totalPollVotes}
              votedOptionId={votedOptionId}
              onVotePoll={onVotePoll}
              onOpenArticle={handleOpenArticle}
              surfaceClass={surfaceClass}
              mutedTextClass={mutedTextClass}
              borderClass={borderClass}
            />
          </div>
        ) : (
          /* Front Page (front-page.php equivalent) */
          <>
            {/* Editorial Masthead Bar */}
            <div className={`pb-5 mb-6 border-b ${borderClass} flex flex-col sm:flex-row sm:items-end justify-between gap-3`}>
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-none">
                  {settings.siteName}
                </h1>
                <p className={`text-sm mt-1.5 ${mutedTextClass}`}>
                  {settings.tagline}
                </p>
              </div>
              <p className={`text-xs font-mono-tabular ${mutedTextClass}`}>
                Edição atualizada · {publishedArticles.length} matérias publicadas
              </p>
            </div>

            {/* Tier 1: Hero Editorial Grid */}
            {heroLead && !searchQuery && selectedCategory === 'Todas' && (
              <section
                aria-label="Destaques da Capa"
                className={`grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10 items-stretch`}
              >
                <article
                  onClick={() => handleOpenArticle(heroLead.id)}
                  className={`${
                    settings.heroLayout === 'editorial-split'
                      ? 'lg:col-span-6'
                      : 'lg:col-span-7'
                  } relative rounded-xl overflow-hidden min-h-[380px] lg:min-h-[450px] cursor-pointer group`}
                >
                  <SafeEditorialMedia
                    src={heroLead.imageUrl}
                    alt={heroLead.title}
                    primaryColor={settings.primaryColor}
                    titleFallback={heroLead.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-200 mb-2">
                      <span
                        className="font-bold"
                        style={{ color: settings.primaryColor }}
                      >
                        {heroLead.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{heroLead.publishedAt}</span>
                      <span aria-hidden="true">·</span>
                      <span>Por {heroLead.author}</span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-[1.06] headline-balance mb-2.5 group-hover:underline">
                      {heroLead.title}
                    </h2>
                    <p className="text-sm text-slate-200 line-clamp-2 max-w-2xl">
                      {heroLead.subtitle}
                    </p>
                  </div>
                </article>

                <div
                  className={`${
                    settings.heroLayout === 'editorial-split'
                      ? 'lg:col-span-6'
                      : 'lg:col-span-5'
                  } flex flex-col gap-5`}
                >
                  {heroSecondary.map((story) => (
                    <article
                      key={story.id}
                      onClick={() => handleOpenArticle(story.id)}
                      className={`flex-1 border rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center cursor-pointer transition-colors hover:border-sky-500/60 ${surfaceClass}`}
                    >
                      <div className="sm:col-span-5 overflow-hidden rounded-lg aspect-[4/3] bg-slate-900 h-full">
                        <SafeEditorialMedia
                          src={story.imageUrl}
                          alt={story.title}
                          primaryColor={settings.primaryColor}
                          titleFallback={story.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="sm:col-span-7 flex flex-col justify-center">
                        <div className={`flex items-center gap-2 text-xs mb-1.5 ${mutedTextClass}`}>
                          <span
                            className="font-semibold"
                            style={{ color: settings.primaryColor }}
                          >
                            {story.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{story.publishedAt}</span>
                        </div>
                        <h3 className="font-display text-xl sm:text-2xl font-bold leading-[1.12] headline-balance mb-1.5">
                          {story.title}
                        </h3>
                        <p className={`text-xs line-clamp-2 ${mutedTextClass}`}>
                          {story.subtitle}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* Tier 2: News Feed + Sports Sidebar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <section id="feed-noticias" className="lg:col-span-8">
                {/* Interactive Category Filter Bar */}
                <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b ${borderClass}`}>
                  <h2 className="font-display text-2xl font-bold tracking-tight">
                    {searchQuery
                      ? `Resultados para "${searchQuery}"`
                      : selectedCategory === 'Todas'
                      ? 'Últimas Notícias do Tricolor'
                      : selectedCategory}
                  </h2>

                  <div
                    role="tablist"
                    aria-label="Filtrar notícias por categoria"
                    className={`flex items-center gap-1 p-1 rounded-lg overflow-x-auto max-w-full ${
                      isDark ? 'bg-[#161B22]' : 'bg-slate-100'
                    }`}
                  >
                    {CATEGORIES.map((category) => {
                      const active = selectedCategory === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedCategory(category)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? isDark
                                ? 'bg-[#0D1117] text-white'
                                : 'bg-white text-[#0D1117] shadow-xs'
                              : `${mutedTextClass} hover:text-current`
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Article List */}
                {filteredFeed.length === 0 ? (
                  <div className={`border rounded-xl p-10 text-center mt-6 ${surfaceClass}`}>
                    <p className="font-display text-2xl font-bold mb-2">
                      Nenhuma matéria encontrada
                    </p>
                    <p className={`text-sm mb-4 ${mutedTextClass}`}>
                      Tente limpar o filtro ou buscar por outro termo relacionado ao Grêmio.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('Todas');
                        setSearchQuery('');
                      }}
                      className="px-4 py-2 text-sm font-semibold text-white rounded-lg cursor-pointer"
                      style={{ backgroundColor: settings.primaryColor }}
                    >
                      Mostrar todas as notícias
                    </button>
                  </div>
                ) : (
                  <div className={`divide-y ${isDark ? 'divide-[#262F3D]' : 'divide-slate-200'}`}>
                    {filteredFeed.map((article) => (
                      <article
                        key={article.id}
                        onClick={() => handleOpenArticle(article.id)}
                        className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center cursor-pointer group"
                      >
                        <div className="sm:col-span-4 overflow-hidden rounded-lg aspect-[4/3] bg-slate-900">
                          <SafeEditorialMedia
                            src={article.imageUrl}
                            alt={article.title}
                            primaryColor={settings.primaryColor}
                            titleFallback={article.title}
                            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        </div>
                        <div className="sm:col-span-8">
                          <div className={`flex flex-wrap items-center gap-2 text-xs mb-1.5 ${mutedTextClass}`}>
                            <span
                              className="font-semibold"
                              style={{ color: settings.primaryColor }}
                            >
                              {article.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{article.publishedAt}</span>
                            <span aria-hidden="true">·</span>
                            <span>{article.readTime} de leitura</span>
                          </div>
                          <h3 className="font-display text-2xl font-bold leading-[1.12] headline-balance mb-2 group-hover:underline">
                            {article.title}
                          </h3>
                          <p className={`text-sm line-clamp-2 leading-relaxed ${mutedTextClass}`}>
                            {article.subtitle}
                          </p>
                          <div className={`mt-2.5 inline-flex items-center gap-1 text-xs font-semibold ${mutedTextClass}`}>
                            <span>Ler matéria completa</span>
                            <ChevronRight size={14} />
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <SidebarColumn
                settings={settings}
                nextMatch={nextMatch}
                standings={standings}
                mostRead={mostRead}
                poll={poll}
                totalPollVotes={totalPollVotes}
                votedOptionId={votedOptionId}
                onVotePoll={onVotePoll}
                onOpenArticle={handleOpenArticle}
                surfaceClass={surfaceClass}
                mutedTextClass={mutedTextClass}
                borderClass={borderClass}
              />
            </div>
          </>
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="bg-[#0D1117] text-slate-300 border-t border-slate-800 mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-6">
            <div className="flex items-center gap-2.5 font-display text-2xl font-extrabold text-white mb-3">
              <TricolorCrest primaryColor={settings.primaryColor} size={26} />
              <span>{settings.siteName}</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              {settings.footerNote}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-lg font-bold text-white mb-3">Editorias</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              {(['Últimas', 'Mercado da Bola', 'Brasileirão', 'Colunas'] as NewsCategory[]).map(
                (cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => handleNavFilter(cat, 'feed-noticias')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {cat}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-lg font-bold text-white mb-3">Tema WordPress</h3>
            <p className="text-sm text-slate-400 mb-3">
              Personalize cores, notícias e exporte os arquivos PHP diretamente pelo painel.
            </p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-4 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer"
              style={{ backgroundColor: settings.primaryColor }}
            >
              Abrir Painel Admin WP
            </button>
          </div>
        </div>

        <div className="border-t border-slate-800">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>© 2026 {settings.siteName}. Todos os direitos reservados.</span>
            <span>Tema WordPress Tricolor · Porto Alegre, RS</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

interface SidebarColumnProps {
  settings: ThemeSettings;
  nextMatch: NextMatch;
  standings: StandingsRow[];
  mostRead: Article[];
  poll: FanPoll;
  totalPollVotes: number;
  votedOptionId: string | null;
  onVotePoll: (optionId: string) => void;
  onOpenArticle: (id: string) => void;
  surfaceClass: string;
  mutedTextClass: string;
  borderClass: string;
}

const SidebarColumn: React.FC<SidebarColumnProps> = ({
  settings,
  nextMatch,
  standings,
  mostRead,
  poll,
  totalPollVotes,
  votedOptionId,
  onVotePoll,
  onOpenArticle,
  surfaceClass,
  mutedTextClass,
  borderClass,
}) => {
  return (
    <aside className="lg:col-span-4 space-y-6">
      {/* Widget 1: Next Match */}
      {settings.widgets.nextMatch && (
        <section id="widget-proximo-jogo" className={`border rounded-xl p-5 ${surfaceClass}`}>
          <div className={`flex items-center justify-between pb-3 mb-4 border-b ${borderClass}`}>
            <h2 className="font-display text-xl font-bold">Próximo Jogo</h2>
            <span className={`text-xs font-medium ${mutedTextClass}`}>
              {nextMatch.round}
            </span>
          </div>

          <p className="text-xs font-semibold mb-3" style={{ color: settings.primaryColor }}>
            {nextMatch.competition}
          </p>

          <div className="flex items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-2">
              <TricolorCrest primaryColor={settings.primaryColor} size={24} />
              <span className="font-display text-2xl font-extrabold">
                {nextMatch.isHome ? 'Grêmio' : nextMatch.opponent}
              </span>
            </div>
            <span className={`font-mono-tabular text-sm ${mutedTextClass}`}>×</span>
            <span className="font-display text-2xl font-extrabold text-right">
              {nextMatch.isHome ? nextMatch.opponent : 'Grêmio'}
            </span>
          </div>

          <div className={`mt-3 pt-3 border-t ${borderClass} space-y-1.5 text-xs ${mutedTextClass}`}>
            <div className="flex items-center gap-2">
              <Calendar size={14} />
              <span>{nextMatch.dateLabel}</span>
              <span aria-hidden="true">·</span>
              <Clock size={14} />
              <span className="font-mono-tabular">{nextMatch.timeLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={14} />
              <span>{nextMatch.stadium}</span>
            </div>
            <div className="flex items-center gap-2">
              <Tv size={14} />
              <span>Transmissão: {nextMatch.broadcast}</span>
            </div>
          </div>
        </section>
      )}

      {/* Widget 2: Brasileirão Standings */}
      {settings.widgets.standings && (
        <section id="widget-tabela" className={`border rounded-xl p-5 ${surfaceClass}`}>
          <div className={`flex items-center justify-between pb-3 mb-3 border-b ${borderClass}`}>
            <h2 className="font-display text-xl font-bold">Classificação</h2>
            <span className={`text-xs ${mutedTextClass}`}>Série A</span>
          </div>

          <table className="w-full text-xs tabular-nums">
            <thead>
              <tr className={`border-b ${borderClass} ${mutedTextClass}`}>
                <th className="py-2 text-left font-semibold">#</th>
                <th className="py-2 text-left font-semibold">Clube</th>
                <th className="py-2 text-right font-semibold">P</th>
                <th className="py-2 text-right font-semibold">J</th>
                <th className="py-2 text-right font-semibold">V</th>
                <th className="py-2 text-right font-semibold">SG</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${settings.darkMode ? 'divide-[#262F3D]' : 'divide-slate-100'}`}>
              {standings.map((row) => (
                <tr
                  key={row.team}
                  className={
                    row.isGremio
                      ? settings.darkMode
                        ? 'bg-sky-500/10 font-bold'
                        : 'bg-sky-50 font-bold'
                      : ''
                  }
                >
                  <td className="py-2.5 text-left font-mono-tabular">{row.position}º</td>
                  <td className="py-2.5 text-left">
                    <span
                      style={row.isGremio ? { color: settings.primaryColor } : undefined}
                    >
                      {row.team}
                    </span>
                  </td>
                  <td className="py-2.5 text-right font-mono-tabular">{row.points}</td>
                  <td className="py-2.5 text-right font-mono-tabular">{row.played}</td>
                  <td className="py-2.5 text-right font-mono-tabular">{row.wins}</td>
                  <td className="py-2.5 text-right font-mono-tabular">
                    {row.goalDiff > 0 ? `+${row.goalDiff}` : row.goalDiff}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Widget 3: Most Read */}
      {settings.widgets.mostRead && (
        <section className={`border rounded-xl p-5 ${surfaceClass}`}>
          <h2 className={`font-display text-xl font-bold pb-3 mb-3 border-b ${borderClass}`}>
            Mais Lidas da Semana
          </h2>
          <ol className={`divide-y ${settings.darkMode ? 'divide-[#262F3D]' : 'divide-slate-100'}`}>
            {mostRead.map((item, idx) => (
              <li key={item.id} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  onClick={() => onOpenArticle(item.id)}
                  className="flex items-start gap-3 text-left group cursor-pointer w-full"
                >
                  <span
                    className="font-display text-2xl font-extrabold leading-none shrink-0 tabular-nums"
                    style={{ color: settings.primaryColor }}
                  >
                    0{idx + 1}.
                  </span>
                  <div>
                    <p className="text-sm font-semibold leading-snug group-hover:underline">
                      {item.title}
                    </p>
                    <span className={`text-xs ${mutedTextClass}`}>
                      {item.category} · {item.views.toLocaleString('pt-BR')} leituras
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Widget 4: Interactive Fan Poll */}
      {settings.widgets.fanPoll && (
        <section className={`border rounded-xl p-5 ${surfaceClass}`}>
          <h2 className={`font-display text-xl font-bold pb-3 mb-3 border-b ${borderClass}`}>
            Enquete da Torcida
          </h2>
          <p className="text-sm font-semibold mb-4 leading-snug">{poll.question}</p>

          <div className="space-y-2.5">
            {poll.options.map((opt) => {
              const pct =
                totalPollVotes > 0
                  ? Math.round((opt.votes / totalPollVotes) * 100)
                  : 0;
              const isSelected = votedOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onVotePoll(opt.id)}
                  className={`w-full text-left border rounded-lg p-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-sky-500'
                      : settings.darkMode
                      ? 'border-[#262F3D] hover:border-slate-600'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-1.5">
                    <span>{opt.label}</span>
                    {votedOptionId && (
                      <span className="font-mono-tabular">{pct}%</span>
                    )}
                  </div>
                  {votedOptionId && (
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: settings.primaryColor,
                        }}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <p className={`text-xs mt-3 tabular-nums ${mutedTextClass}`}>
            {votedOptionId
              ? `${totalPollVotes.toLocaleString('pt-BR')} votos computados`
              : 'Clique em uma opção para votar'}
          </p>
        </section>
      )}
    </aside>
  );
};
