const { PrismaClient } = require('../generated/prisma');

const prisma = new PrismaClient();

const categories = [
  'politics',
  'sports',
  'technology',
  'entertainment',
  'world',
  'business',
  'health',
];

const authors = [
  {
    name: 'Admin Principal',
    email: 'admin@duonoticias.local',
    role: 'admin',
    status: 'active',
  },
  {
    name: 'Redacción Duo Noticias',
    email: 'redaccion@duonoticias.local',
    role: 'viewer',
    status: 'active',
  },
];

const images = [
  {
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475',
    alt: 'Tecnología e innovación',
  },
  {
    url: 'https://images.unsplash.com/photo-1521412644187-c49fa049e84d',
    alt: 'Deportes y competencia',
  },
  {
    url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee',
    alt: 'Naturaleza y medio ambiente',
  },
  {
    url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d',
    alt: 'Negocios y estrategia',
  },
  {
    url: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26',
    alt: 'Entretenimiento y cultura',
  },
  {
    url: 'https://images.unsplash.com/photo-1500534623283-312aade485b7',
    alt: 'Ciudades y mundo',
  },
  {
    url: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528',
    alt: 'Salud y bienestar',
  },
  {
    url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05',
    alt: 'Política y sociedad',
  },
  {
    url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
    alt: 'Equipos de trabajo y desarrollo',
  },
  {
    url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429',
    alt: 'Economía global',
  },
];

const articles = [
  {
    title: 'Gigante tecnológico presenta su nueva plataforma de IA generativa',
    tag: 'Último momento',
    description:
      'La compañía anunció un ecosistema completo para desarrolladores con foco en salud, finanzas y productividad.',
    content:
      'La presentación incluyó herramientas para entrenar modelos propios, un mercado de extensiones y alianzas con universidades.\n\nAnalistas destacan que la propuesta reduce costos de adopción y mejora la seguridad de los datos.\n\nLa compañía planea abrir acceso gradual durante el segundo trimestre.',
    category: 'technology',
    isBreaking: true,
  },
  {
    title: 'Selección nacional asegura su pase tras una remontada histórica',
    tag: 'Deportes',
    description:
      'Un gol en el minuto 89 selló el resultado y desató celebraciones en todo el país.',
    content:
      'El equipo ajustó su estrategia en el segundo tiempo y logró neutralizar el ataque rival.\n\nEl cuerpo técnico destacó la resiliencia del grupo y el respaldo de la afición.',
    category: 'sports',
  },
  {
    title: 'Nuevo pacto regional para acelerar infraestructura sostenible',
    tag: 'Mundo',
    description:
      'Gobiernos y empresas privadas anunciaron inversiones conjuntas para energías limpias.',
    content:
      'El acuerdo contempla proyectos solares, eólicos y de almacenamiento para los próximos cinco años.\n\nLas autoridades aseguraron que la iniciativa reducirá emisiones y creará empleos especializados.',
    category: 'world',
  },
  {
    title: 'Mercados cierran en alza tras reportes positivos del sector financiero',
    tag: 'Economía',
    description:
      'Las acciones de banca y fintech impulsaron los principales índices.',
    content:
      'Los analistas explican que la mejora en tasas de interés y el aumento de usuarios digitales sostienen el repunte.\n\nSe espera mayor volatilidad en la próxima semana.',
    category: 'business',
  },
  {
    title: 'Estreno global rompe récords de taquilla en su primer fin de semana',
    tag: 'Cultura',
    description:
      'La nueva franquicia superó proyecciones y consolidó el regreso del cine familiar.',
    content:
      'La película lideró la asistencia en salas y motivó funciones extra en grandes ciudades.\n\nCríticos destacan efectos visuales y un guion emocional.',
    category: 'entertainment',
  },
  {
    title: 'Informe sanitario alerta sobre crecimiento de enfermedades respiratorias',
    tag: 'Salud',
    description:
      'Autoridades recomiendan reforzar controles preventivos y vacunación.',
    content:
      'Los hospitales registraron un aumento sostenido en consultas durante las últimas dos semanas.\n\nSe reforzarán campañas de información y vigilancia epidemiológica.',
    category: 'health',
  },
  {
    title: 'Congreso debate reforma clave para modernizar el sistema educativo',
    tag: 'Política',
    description:
      'El proyecto busca actualizar currículos y ampliar el acceso digital.',
    content:
      'La propuesta incluye financiamiento para infraestructura y capacitación docente.\n\nSe espera una votación definitiva en las próximas sesiones.',
    category: 'politics',
  },
  {
    title: 'Startup latinoamericana levanta ronda histórica de inversión',
    tag: 'Negocios',
    description:
      'La firma planea expandirse a tres nuevos mercados en 2026.',
    content:
      'Los fondos se destinarán a contratar talento, mejorar operaciones y lanzar una nueva plataforma en la nube.\n\nLa empresa ya supera el millón de usuarios activos.',
    category: 'business',
  },
  {
    title: 'Festival cultural llena plazas con música y gastronomía local',
    tag: 'Agenda',
    description:
      'Artistas de la región y emprendedores gastronómicos impulsaron la economía local.',
    content:
      'La programación incluyó conciertos, talleres para niños y exhibiciones artísticas.\n\nLa alcaldía anunció que el evento será anual.',
    category: 'entertainment',
  },
  {
    title: 'Nueva agenda climática fija metas exigentes para 2030',
    tag: 'Ambiente',
    description:
      'Organizaciones sociales piden medidas rápidas para reducir emisiones.',
    content:
      'El plan prioriza transporte eléctrico, reforestación y eficiencia energética.\n\nExpertos señalan que la implementación dependerá de incentivos locales.',
    category: 'world',
  },
];

async function main() {
  const [admin, editor] = await Promise.all(
    authors.map((author) =>
      prisma.user.upsert({
        where: { email: author.email },
        update: {},
        create: author,
      })
    )
  );

  const media = [];
  for (const image of images) {
    const record = await prisma.media.create({
      data: {
        url: image.url,
        alt: image.alt,
      },
    });
    media.push(record);
  }

  for (let index = 0; index < articles.length; index += 1) {
    const article = articles[index];
    const coverImage = media[index % media.length];
    const slug = article.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    await prisma.article.upsert({
      where: { slug },
      update: {
        tag: article.tag,
        title: article.title,
        description: article.description,
        content: article.content,
        category: article.category,
        isBreaking: Boolean(article.isBreaking),
        isFeatured: index < 4,
        isHero: index === 0,
        isActive: true,
        coverImageId: coverImage.id,
        authorId: index % 2 === 0 ? admin.id : editor.id,
        publishedAt: new Date(),
      },
      create: {
        title: article.title,
        slug,
        tag: article.tag,
        description: article.description,
        content: article.content,
        category: article.category,
        isBreaking: Boolean(article.isBreaking),
        isFeatured: index < 4,
        isHero: index === 0,
        isActive: true,
        coverImageId: coverImage.id,
        authorId: index % 2 === 0 ? admin.id : editor.id,
        publishedAt: new Date(),
      },
    });
  }

  const hero = await prisma.article.findFirst({ where: { isHero: true } });
  const featured = await prisma.article.findMany({
    where: { isFeatured: true },
    select: { id: true },
  });


  const metricCount = await prisma.metric.count();
  if (metricCount === 0) {
    await prisma.metric.createMany({
      data: [
        {
          label: 'Dólar oficial',
          value: '$ 1.000',
          change: '+0,8%',
          unit: 'ARS',
          category: 'market',
          order: 1,
          sourceUrl: 'https://www.bcra.gob.ar',
        },
        {
          label: 'Dólar blue',
          value: '$ 1.200',
          change: '+1,2%',
          unit: 'ARS',
          category: 'market',
          order: 2,
          sourceUrl: 'https://www.bcra.gob.ar',
        },
        {
          label: 'Riesgo país',
          value: '1.950',
          change: '-0,6%',
          unit: 'pts',
          category: 'interest',
          order: 1,
        },
        {
          label: 'Inflación mensual',
          value: '8,2%',
          change: '+0,2%',
          unit: 'IPC',
          category: 'interest',
          order: 2,
        },
        {
          label: 'Tasa de referencia',
          value: '75%',
          change: '0%',
          unit: 'BCRA',
          category: 'interest',
          order: 3,
        },
      ],
    });
  }

  const adCount = await prisma.adSlot.count();
  if (adCount === 0) {
    await prisma.adSlot.createMany({
      data: [
        {
          name: 'Banner principal',
          placement: 'header',
          imageUrl: 'https://placehold.co/1200x250/0f0f0f/ffffff?text=Publicidad+Header',
          linkUrl: 'https://example.com',
          order: 1,
          isActive: true,
        },
        {
          name: 'Sidebar 1',
          placement: 'sidebar',
          imageUrl: 'https://placehold.co/400x500/0f0f0f/ffffff?text=Publicidad+Sidebar',
          linkUrl: 'https://example.com',
          order: 1,
          isActive: true,
        },
      ],
    });
  }
  if (hero) {
    await prisma.breakingNewsConfig.upsert({
      where: { id: 'singleton' },
      update: {
        articleIds: featured.slice(0, 5).map((item) => item.id),
      },
      create: {
        id: 'singleton',
        articleIds: featured.slice(0, 5).map((item) => item.id),
      },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
