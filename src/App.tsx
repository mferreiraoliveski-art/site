/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AdminPanelView } from './components/AdminPanelView';
import { NewsPortalView } from './components/NewsPortalView';
import {
  INITIAL_ARTICLES,
  INITIAL_NEXT_MATCH,
  INITIAL_POLL,
  INITIAL_STANDINGS,
  INITIAL_THEME_SETTINGS,
} from './data/initialData';
import {
  Article,
  FanPoll,
  NextMatch,
  StandingsRow,
  ThemeSettings,
} from './types/portal';

const STORAGE_KEYS = {
  articles: 'gremio1903_articles_v1',
  settings: 'gremio1903_settings_v1',
  nextMatch: 'gremio1903_next_match_v1',
  standings: 'gremio1903_standings_v1',
  poll: 'gremio1903_poll_v1',
  votedOption: 'gremio1903_voted_option_v1',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [mode, setMode] = useState<'portal' | 'admin'>('portal');
  const [articles, setArticles] = useState<Article[]>(() =>
    loadStored(STORAGE_KEYS.articles, INITIAL_ARTICLES)
  );
  const [settings, setSettings] = useState<ThemeSettings>(() =>
    loadStored(STORAGE_KEYS.settings, INITIAL_THEME_SETTINGS)
  );
  const [nextMatch, setNextMatch] = useState<NextMatch>(() =>
    loadStored(STORAGE_KEYS.nextMatch, INITIAL_NEXT_MATCH)
  );
  const [standings, setStandings] = useState<StandingsRow[]>(() =>
    loadStored(STORAGE_KEYS.standings, INITIAL_STANDINGS)
  );
  const [poll, setPoll] = useState<FanPoll>(() =>
    loadStored(STORAGE_KEYS.poll, INITIAL_POLL)
  );
  const [votedOptionId, setVotedOptionId] = useState<string | null>(() =>
    loadStored(STORAGE_KEYS.votedOption, null)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.articles, JSON.stringify(articles));
    } catch {
      // Ignore storage quota errors
    }
  }, [articles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
    document.title = `${settings.siteName} — ${settings.tagline}`;
  }, [settings]);

  useEffect(() => {
    if (mode === 'portal' && settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [mode, settings.darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.nextMatch, JSON.stringify(nextMatch));
    } catch {
      // Ignore storage quota errors
    }
  }, [nextMatch]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.standings, JSON.stringify(standings));
    } catch {
      // Ignore storage quota errors
    }
  }, [standings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.poll, JSON.stringify(poll));
    } catch {
      // Ignore storage quota errors
    }
  }, [poll]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.votedOption, JSON.stringify(votedOptionId));
    } catch {
      // Ignore storage quota errors
    }
  }, [votedOptionId]);

  const handleVotePoll = (optionId: string) => {
    if (votedOptionId === optionId) return;
    setPoll((prev) => ({
      ...prev,
      options: prev.options.map((opt) => {
        if (opt.id === optionId) {
          return { ...opt, votes: opt.votes + 1 };
        }
        if (votedOptionId && opt.id === votedOptionId) {
          return { ...opt, votes: Math.max(0, opt.votes - 1) };
        }
        return opt;
      }),
    }));
    setVotedOptionId(optionId);
  };

  const handleResetDefaults = () => {
    setSettings(INITIAL_THEME_SETTINGS);
    setArticles(INITIAL_ARTICLES);
    setNextMatch(INITIAL_NEXT_MATCH);
    setStandings(INITIAL_STANDINGS);
    setPoll(INITIAL_POLL);
    setVotedOptionId(null);
  };

  if (mode === 'admin') {
    return (
      <AdminPanelView
        articles={articles}
        settings={settings}
        nextMatch={nextMatch}
        standings={standings}
        poll={poll}
        onUpdateArticles={setArticles}
        onUpdateSettings={setSettings}
        onUpdateNextMatch={setNextMatch}
        onUpdateStandings={setStandings}
        onUpdatePoll={setPoll}
        onResetDefaults={handleResetDefaults}
        onBackToPortal={() => {
          setMode('portal');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <NewsPortalView
      articles={articles}
      settings={settings}
      nextMatch={nextMatch}
      standings={standings}
      poll={poll}
      votedOptionId={votedOptionId}
      onVotePoll={handleVotePoll}
      onOpenAdmin={() => {
        setMode('admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    />
  );
}
