import { NewsArticle, MenuItem, User, Statistics } from './types';

export const mockNews: NewsArticle[] = [
  {
    id: '1',
    title: 'Actuación histórica lleva a la nadadora a una victoria récord',
    imageUrl: 'https://placehold.co/1200x675/1a1a1a/ffffff?text=Swimming+Championship',
    category: 'sports',
    timestamp: new Date('2026-01-27T10:30:00'),
    description:
      'Un vistazo a la final del campeonato donde se rompieron récords y se hizo historia en la piscina.',
    content:
      'La final del campeonato dejó una actuación histórica, con la nadadora líder marcando un nuevo récord personal y del evento.\n\n' +
      'Los entrenadores atribuyeron el resultado a un ciclo de entrenamiento afinado y a un plan de recuperación mejorado.\n\n' +
      'Los organizadores anunciaron que la atleta encabezará la próxima gira internacional a finales de este año.',
    isFeatured: true,
    isBreaking: true,
    author: 'John Sports',
  },
  {
    id: '2',
    title: 'Gigante tecnológico presenta una plataforma de IA revolucionaria',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=AI+Technology',
    category: 'technology',
    timestamp: new Date('2026-01-27T09:15:00'),
    description:
      'Un gran avance en inteligencia artificial promete transformar industrias en todo el mundo.',
    content:
      'La plataforma introduce una nueva arquitectura de modelos diseñada para un despliegue más rápido y un uso más seguro.\n\n' +
      'Analistas anticipan una adopción acelerada en salud, finanzas y logística a medida que inician pilotos empresariales.\n\n' +
      'La empresa abrirá un programa de desarrolladores el próximo trimestre con acceso temprano a herramientas y APIs.',
    isBreaking: true,
    author: 'Sarah Tech',
  },
  {
    id: '3',
    title: 'Líderes globales se reúnen en cumbre climática',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Climate+Summit',
    category: 'world',
    timestamp: new Date('2026-01-27T08:00:00'),
    description:
      'Dirigentes de todo el mundo debaten acciones urgentes frente al cambio climático y metas de sostenibilidad.',
    content:
      'Las delegaciones se comprometieron a acelerar objetivos de emisiones y ampliar la inversión en infraestructura verde.\n\n' +
      'Varias regiones anunciaron investigaciones conjuntas sobre almacenamiento de energía renovable y resiliencia de redes.\n\n' +
      'La cumbre concluye mañana con un marco de políticas que se espera publicar al mediodía.',
    author: 'Mike Global',
  },
  {
    id: '4',
    title: 'La bolsa alcanza un máximo histórico',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Stock+Market',
    category: 'business',
    timestamp: new Date('2026-01-27T07:45:00'),
    description: 'Los mercados suben mientras los inversores confían en la recuperación económica.',
    author: 'Lisa Business',
  },
  {
    id: '5',
    title: 'Nuevo estudio revela beneficios de la dieta mediterránea',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Health+Diet',
    category: 'health',
    timestamp: new Date('2026-01-27T06:30:00'),
    description:
      'Investigadores publican hallazgos sobre el impacto positivo de los hábitos alimenticios mediterráneos.',
    author: 'Dr. Health',
  },
  {
    id: '6',
    title: 'El debate político se intensifica por una nueva política',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Politics',
    category: 'politics',
    timestamp: new Date('2026-01-27T05:00:00'),
    description:
      'Legisladores chocan por una legislación controversial en una sesión parlamentaria tensa.',
    author: 'Tom Politics',
  },
  {
    id: '7',
    title: 'Estrella de Hollywood anuncia nuevo proyecto cinematográfico',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Entertainment',
    category: 'entertainment',
    timestamp: new Date('2026-01-27T04:15:00'),
    description:
      'El actor galardonado dirigirá y protagonizará el próximo gran estreno.',
    author: 'Emma Entertainment',
  },
  {
    id: '8',
    title: 'La final del campeonato termina con dramatismo',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Sports+Final',
    category: 'sports',
    timestamp: new Date('2026-01-27T03:30:00'),
    description: 'Un partido emocionante se va a tiempo extra con un resultado inesperado.',
    author: 'John Sports',
  },
  {
    id: '9',
    title: 'Avance clave en computación cuántica',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Quantum+Computing',
    category: 'technology',
    timestamp: new Date('2026-01-27T02:00:00'),
    description:
      'Científicos logran un hito importante en el desarrollo de procesadores cuánticos.',
    author: 'Sarah Tech',
  },
  {
    id: '10',
    title: 'Se firma un acuerdo comercial internacional',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Trade+Agreement',
    category: 'world',
    timestamp: new Date('2026-01-27T01:00:00'),
    description: 'Varios países se comprometen con una nueva alianza económica.',
    author: 'Mike Global',
  },
  {
    id: '11',
    title: 'Startup levanta una ronda récord de inversión',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Startup+Funding',
    category: 'business',
    timestamp: new Date('2026-01-26T23:00:00'),
    description:
      'Una startup tecnológica asegura una gran inversión de firmas de capital de riesgo.',
    author: 'Lisa Business',
  },
  {
    id: '12',
    title: 'Se lanza campaña de concientización sobre salud mental',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Mental+Health',
    category: 'health',
    timestamp: new Date('2026-01-26T22:00:00'),
    description:
      'La nueva iniciativa busca reducir el estigma y mejorar el acceso a servicios de salud mental.',
    author: 'Dr. Health',
  },
  {
    id: '13',
    title: 'Resultados electorales sorprenden a analistas políticos',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Elections',
    category: 'politics',
    timestamp: new Date('2026-01-26T20:00:00'),
    description:
      'Un resultado inesperado en elecciones regionales cambia el panorama político.',
    author: 'Tom Politics',
  },
  {
    id: '14',
    title: 'Festival de música anuncia un cartel estelar',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Music+Festival',
    category: 'entertainment',
    timestamp: new Date('2026-01-26T19:00:00'),
    description:
      'El festival anual revela un cartel impresionante de artistas invitados.',
    author: 'Emma Entertainment',
  },
  {
    id: '15',
    title: 'Atletas olímpicos comienzan entrenamiento para los próximos juegos',
    imageUrl: 'https://placehold.co/800x450/1a1a1a/ffffff?text=Olympics',
    category: 'sports',
    timestamp: new Date('2026-01-26T18:00:00'),
    description:
      'Los mejores atletas se preparan para la próxima competencia olímpica con entrenamiento intensivo.',
    author: 'John Sports',
  },
];

export const breakingNews: string[] = [
  'Mantente al día con análisis y noticias de última hora de todo el mundo',
  'Último momento: gran empresa tecnológica presenta una plataforma de IA revolucionaria',
  'Deportes: final del campeonato termina con una actuación histórica',
  'Mundo: líderes globales se reúnen en una cumbre climática decisiva',
  'Política: nuevo debate por una política con implicaciones importantes',
];

export const menuItems: MenuItem[] = [
  {
    label: 'Política',
    href: '/news/category/politics',
  },
  {
    label: 'Deportes',
    href: '/news/category/sports',
  },
  {
    label: 'Tecnología',
    href: '/news/category/technology',
  },
  {
    label: 'Entretenimiento',
    href: '/news/category/entertainment',
  },
  {
    label: 'Mundo',
    href: '/news/category/world',
  },
  {
    label: 'Negocios',
    href: '/news/category/business',
  },
  {
    label: 'Salud',
    href: '/news/category/health',
  },
];

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@tonews.com',
    role: 'admin',
    avatar: 'https://placehold.co/100x100/3b82f6/ffffff?text=AU',
    createdAt: new Date('2026-01-01T10:00:00'),
    lastLogin: new Date('2026-01-27T09:00:00'),
    status: 'active',
  },
  {
    id: '2',
    name: 'John Sports',
    email: 'john@tonews.com',
    role: 'viewer',
    avatar: 'https://placehold.co/100x100/10b981/ffffff?text=JS',
    createdAt: new Date('2026-01-05T14:30:00'),
    lastLogin: new Date('2026-01-27T10:30:00'),
    status: 'active',
  },
  {
    id: '3',
    name: 'Sarah Tech',
    email: 'sarah@tonews.com',
    role: 'viewer',
    avatar: 'https://placehold.co/100x100/8b5cf6/ffffff?text=ST',
    createdAt: new Date('2026-01-10T11:00:00'),
    lastLogin: new Date('2026-01-27T09:15:00'),
    status: 'active',
  },
  {
    id: '4',
    name: 'Mike Global',
    email: 'mike@tonews.com',
    role: 'viewer',
    avatar: 'https://placehold.co/100x100/f59e0b/ffffff?text=MG',
    createdAt: new Date('2026-01-12T16:45:00'),
    lastLogin: new Date('2026-01-27T08:00:00'),
    status: 'active',
  },
  {
    id: '5',
    name: 'Lisa Business',
    email: 'lisa@tonews.com',
    role: 'viewer',
    avatar: 'https://placehold.co/100x100/eab308/ffffff?text=LB',
    createdAt: new Date('2026-01-15T09:20:00'),
    lastLogin: new Date('2026-01-27T07:45:00'),
    status: 'active',
  },
  {
    id: '6',
    name: 'Dr. Health',
    email: 'health@tonews.com',
    role: 'viewer',
    avatar: 'https://placehold.co/100x100/ef4444/ffffff?text=DH',
    createdAt: new Date('2026-01-18T13:10:00'),
    lastLogin: new Date('2026-01-27T06:30:00'),
    status: 'active',
  },
  {
    id: '7',
    name: 'Tom Politics',
    email: 'tom@tonews.com',
    role: 'viewer',
    avatar: 'https://placehold.co/100x100/06b6d4/ffffff?text=TP',
    createdAt: new Date('2026-01-20T10:30:00'),
    lastLogin: new Date('2026-01-26T20:00:00'),
    status: 'active',
  },
  {
    id: '8',
    name: 'Emma Entertainment',
    email: 'emma@tonews.com',
    role: 'viewer',
    avatar: 'https://placehold.co/100x100/ec4899/ffffff?text=EE',
    createdAt: new Date('2026-01-22T15:45:00'),
    lastLogin: new Date('2026-01-26T19:00:00'),
    status: 'active',
  },
  {
    id: '9',
    name: 'Viewer Account',
    email: 'viewer@tonews.com',
    role: 'viewer',
    avatar: 'https://placehold.co/100x100/64748b/ffffff?text=VA',
    createdAt: new Date('2026-01-25T12:00:00'),
    lastLogin: new Date('2026-01-26T18:00:00'),
    status: 'active',
  },
  {
    id: '10',
    name: 'Inactive User',
    email: 'inactive@tonews.com',
    role: 'viewer',
    createdAt: new Date('2025-12-01T10:00:00'),
    lastLogin: new Date('2025-12-15T14:00:00'),
    status: 'inactive',
  },
];

export const mockStatistics: Statistics = {
  totalArticles: 15,
  publishedToday: 8,
  totalViews: 45678,
  totalUsers: 10,
  articlesByCategory: [
    { category: 'sports', count: 3 },
    { category: 'technology', count: 2 },
    { category: 'world', count: 2 },
    { category: 'business', count: 2 },
    { category: 'health', count: 2 },
    { category: 'politics', count: 2 },
    { category: 'entertainment', count: 2 },
  ],
  recentActivity: [
    {
      id: '1',
      action: 'Publicó el artículo "Actuación histórica"',
      user: 'John Sports',
      timestamp: new Date('2026-01-27T10:30:00'),
    },
    {
      id: '2',
      action: 'Publicó el artículo "Plataforma de IA revolucionaria"',
      user: 'Sarah Tech',
      timestamp: new Date('2026-01-27T09:15:00'),
    },
    {
      id: '3',
      action: 'Actualizó el artículo "Cumbre climática"',
      user: 'Mike Global',
      timestamp: new Date('2026-01-27T08:00:00'),
    },
    {
      id: '4',
      action: 'Publicó el artículo "La bolsa alcanza un máximo"',
      user: 'Lisa Business',
      timestamp: new Date('2026-01-27T07:45:00'),
    },
    {
      id: '5',
      action: 'Creó una nueva cuenta de usuario',
      user: 'Admin User',
      timestamp: new Date('2026-01-27T07:00:00'),
    },
  ],
};
