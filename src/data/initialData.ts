import {
  Article,
  FanPoll,
  NextMatch,
  StandingsRow,
  ThemeSettings,
} from '../types/portal';

export const INITIAL_THEME_SETTINGS: ThemeSettings = {
  siteName: 'Grêmio 1903',
  tagline: 'Notícias, mercado da bola e bastidores do Tricolor Gaúcho',
  preset: 'tricolor-classico',
  primaryColor: '#009FE3',
  darkMode: false,
  showBreakingRibbon: true,
  breakingText:
    'Grêmio fecha preparação no CT Luiz Carvalho com novidade na lista de relacionados para a Arena',
  heroLayout: '3-tier-grid',
  widgets: {
    nextMatch: true,
    standings: true,
    mostRead: true,
    fanPoll: true,
  },
  footerNote:
    'Grêmio 1903 é um portal independente dedicado à cobertura jornalística diária do Grêmio Foot-Ball Porto Alegrense.',
};

export const INITIAL_NEXT_MATCH: NextMatch = {
  competition: 'Brasileirão Série A',
  round: '24ª Rodada',
  opponent: 'Atlético-MG',
  isHome: true,
  dateLabel: 'Domingo, 14 Set',
  timeLabel: '16:00',
  stadium: 'Arena do Grêmio',
  broadcast: 'Globo e Premiere',
};

export const INITIAL_STANDINGS: StandingsRow[] = [
  { position: 5, team: 'Bahia', points: 39, played: 23, wins: 11, goalDiff: 9 },
  { position: 6, team: 'Cruzeiro', points: 37, played: 23, wins: 11, goalDiff: 7 },
  { position: 7, team: 'Grêmio', points: 35, played: 22, wins: 10, goalDiff: 6, isGremio: true },
  { position: 8, team: 'Internacional', points: 34, played: 22, wins: 9, goalDiff: 4 },
  { position: 9, team: 'Vasco', points: 31, played: 23, wins: 9, goalDiff: -2 },
];

export const INITIAL_POLL: FanPoll = {
  question: 'Qual deve ser a prioridade do Tricolor nesta janela de transferências?',
  options: [
    { id: 'opt-1', label: 'Zagueiro canhoto titular', votes: 428 },
    { id: 'opt-2', label: 'Camisa 10 articulador', votes: 512 },
    { id: 'opt-3', label: 'Lateral-direito de força', votes: 194 },
    { id: 'opt-4', label: 'Manter a base e dar espaço aos guris', votes: 266 },
  ],
};

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-1',
    title: 'Arena do Grêmio deve receber mais de 42 mil torcedores em noite decisiva pelo Brasileirão',
    subtitle:
      'Com ingressos esgotados na Arquibancada Norte, comissão técnica ajusta pressão alta e saída de três zagueiros para empurrar o adversário desde o primeiro minuto.',
    category: 'Brasileirão',
    author: 'Lucas Dornelles',
    publishedAt: 'Há 18 min',
    readTime: '4 min',
    views: 18420,
    featured: true,
    heroSlot: 'lead',
    imageUrl: '/src/assets/images/hero_arena_night_1796964034478.jpg',
    imageCaption: 'Torcida tricolor prepara grande festa nas arquibancadas da Arena para o duelo do fim de semana.',
    pullQuote:
      'Quando a Arena pulsa com mais de 40 mil vozes, a intensidade dentro de campo muda nos primeiros quinze minutos.',
    status: 'published',
    content: [
      'A projeção divulgada pela administração da Arena do Grêmio aponta público superior a 42 mil torcedores para o confronto deste domingo pelo Campeonato Brasileiro. A Arquibancada Norte teve todos os bilhetes comercializados ainda nas primeiras horas de abertura ao quadro social.',
      'Nos trabalhos fechados no CT Presidente Luiz Carvalho, a comissão técnica testou variações no corredor esquerdo para dar maior amplitude ao ataque e liberar o camisa 10 para atuar entrelinhas. A ideia central é impedir a saída curta do adversário e acelerar as transições assim que a bola for recuperada no meio-campo.',
      'Além do apoio das arquibancadas, o departamento médico confirmou o retorno de duas peças importantes ao banco de reservas, ampliando o leque de opções para o segundo tempo. A lista final de concentrados será divulgada após o treino tático da véspera.',
    ],
  },
  {
    id: 'art-2',
    title: 'Mercado da Bola: Grêmio avança por meia sul-americano e define modelo de compra em definitivo',
    subtitle:
      'Diretoria de futebol alinhou bases salariais com o estafe do atleta e aguarda assinatura de garantias bancárias até sexta-feira.',
    category: 'Mercado da Bola',
    author: 'Mariana Becker',
    publishedAt: 'Há 47 min',
    readTime: '3 min',
    views: 14930,
    featured: true,
    heroSlot: 'secondary',
    imageUrl: '/src/assets/images/news_match_action_1796964036803.jpg',
    imageCaption: 'Departamento de futebol prioriza atletas com capacidade de decisão no último terço.',
    pullQuote:
      'O modelo de negócio prevê parcelamento em três safras com bônus vinculados a metas de desempenho.',
    status: 'published',
    content: [
      'As tratativas do Grêmio para reforçar o setor de criação entraram na reta final nesta semana. Após duas rodadas de videoconferências com representantes do clube vendedor, o Tricolor chegou a um denominador comum para adquirir 70% dos direitos econômicos.',
      'Internamente, o nome é tratado como prioridade absoluta pela comissão técnica, que busca um jogador capaz de cadenciar a posse de bola fora de casa e oferecer passes verticais em jogos truncados na Arena.',
      'A expectativa da cúpula tricolor é realizar os exames médicos no início da próxima semana para que o atleta seja integrado ao grupo principal o quanto antes.',
    ],
  },
  {
    id: 'art-3',
    title: 'Análise tática: o ajuste na recomposição que devolveu solidez defensiva ao sistema tricolor',
    subtitle:
      'Compactação entre linhas reduziu em 38% as finalizações sofridas da entrada da área nas últimas quatro partidas.',
    category: 'Colunas',
    author: 'Rafael Teixeira',
    publishedAt: 'Há 2 horas',
    readTime: '5 min',
    views: 9840,
    featured: true,
    heroSlot: 'secondary',
    imageUrl: '/src/assets/images/news_coach_tactics_1796964037009.jpg',
    imageCaption: 'Comissão técnica ajustou altura do bloco médio e proteção à zona central.',
    status: 'published',
    content: [
      'Mais do que mudanças nominais na escalação, o salto competitivo recente do Grêmio passa diretamente pela distância entre o volante de contenção e a dupla de zaga. Nos últimos quatro jogos, a equipe diminuiu drasticamente o espaço concedido entre linhas.',
      'Quando o lateral avança pelo lado forte, o ponta oposto fecha por dentro para recompor o corredor central, formando uma linha de quatro bem definida sem perder velocidade para o contra-ataque.',
      'Os números comprovam a evolução: foram apenas três chances claras cedidas em 360 minutos, com aumento expressivo nos desarmes realizados no campo ofensivo.',
    ],
  },
  {
    id: 'art-4',
    title: 'Treino no CT Luiz Carvalho tem duelo intenso em campo reduzido e destaque da base entre os titulares',
    subtitle:
      'Meia-atacante formado em Eldorado do Sul participou de todas as jogadas de gol na atividade desta manhã.',
    category: 'Últimas',
    author: 'Lucas Dornelles',
    publishedAt: 'Há 3 horas',
    readTime: '3 min',
    views: 7650,
    featured: false,
    heroSlot: 'none',
    imageUrl: '/src/assets/images/news_training_ct_1796964036827.jpg',
    imageCaption: 'Grupo principal realizou atividade técnica de alta intensidade sob sol forte em Porto Alegre.',
    status: 'published',
    content: [
      'A manhã no Centro de Treinamento Presidente Luiz Carvalho foi marcada por trabalhos de transição rápida e finalização de média distância. Sob olhar atento da diretoria, os jovens promovidos da base mostraram personalidade ao encarar a marcação dos veteranos.',
      'Um dos destaques da atividade foi o camisa 38, que deu duas assistências em jogadas construídas pela direita e arrancou aplausos da comissão técnica ao recuperar uma bola na linha lateral.',
      'O elenco volta a treinar nesta quinta-feira pela manhã, novamente com foco em bolas paradas defensivas e ofensivas.',
    ],
  },
  {
    id: 'art-5',
    title: 'Bastidores: movimento do quadro social supera marca histórica e impulsiona receitas de matchday',
    subtitle:
      'Adesão de novos sócios fora da Região Metropolitana cresceu 24% no último trimestre com benefícios digitais.',
    category: 'Bastidores',
    author: 'Camila Soares',
    publishedAt: 'Há 5 horas',
    readTime: '4 min',
    views: 11210,
    featured: false,
    heroSlot: 'none',
    imageUrl: '/src/assets/images/news_crowd_celebration_1796964038894.jpg',
    imageCaption: 'Engajamento da torcida fora de Porto Alegre tem sido decisivo no orçamento anual do clube.',
    status: 'published',
    content: [
      'O departamento de marketing e o quadro social celebraram nesta semana um novo patamar de adimplência entre os associados. O programa voltado a torcedores do interior e de outros estados apresentou crescimento de 24% nos últimos noventa dias.',
      'Segundo dirigentes ouvidos pela reportagem, a previsibilidade da receita mensal permite ao clube honrar compromissos de fluxo de caixa e manter o planejamento de investimentos no futebol profissional e nas categorias de base.',
      'Novas ativações estão previstas para o segundo semestre, incluindo experiências exclusivas em dias de jogo na Arena.',
    ],
  },
  {
    id: 'art-6',
    title: 'Libertadores: Conmebol confirma datas-base e critérios de inscrição para a fase decisiva',
    subtitle:
      'Clubes brasileiros poderão realizar até cinco alterações na lista oficial antes do início do mata-mata.',
    category: 'Libertadores',
    author: 'Mariana Becker',
    publishedAt: 'Ontem',
    readTime: '2 min',
    views: 6410,
    featured: false,
    heroSlot: 'none',
    status: 'published',
    content: [
      'A entidade sul-americana divulgou nesta quarta-feira o caderno atualizado de regulamento para a sequência dos torneios continentais. Os clubes terão prazo estendido para enviar a documentação de novos reforços contratados na janela de meio de ano.',
      'No Grêmio, a comissão de futebol já mapeou quais atletas serão incluídos nas vagas disponíveis, priorizando jogadores com experiência em jogos eliminatórios fora do país.',
    ],
  },
  {
    id: 'art-7',
    title: 'Goleiro titular completa 100 jogos com a camisa tricolor e projeta marca histórica na Arena',
    subtitle:
      'Atleta falou com exclusividade sobre liderança no vestiário, cobrança interna e ambição por títulos.',
    category: 'Últimas',
    author: 'Rafael Teixeira',
    publishedAt: 'Ontem',
    readTime: '4 min',
    views: 5890,
    featured: false,
    heroSlot: 'none',
    status: 'published',
    content: [
      'Alcançar a marca centenária defendendo a meta do Grêmio foi motivo de celebração discreta, mas carregada de significado no vestiário tricolor. Em entrevista após o treino, o goleiro destacou a responsabilidade de vestir uma camisa multicampeã.',
      'Com índice de defesas difíceis entre os três maiores da Série A, o camisa 1 credita a regularidade ao trabalho diário da preparação de goleiros e à comunicação constante com a linha defensiva.',
    ],
  },
];
