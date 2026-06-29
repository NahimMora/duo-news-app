const fs = require('fs');
const path = require('path');
require('dotenv').config();

const { PrismaClient } = require('../generated/prisma');

const prisma = new PrismaClient();

const DEFAULT_JSON_PATH =
  'C:\\Users\\pc10\\Desktop\\AutoPublicadores\\Scrapping_HolaSalta\\data\\noticias_ejecutadas_sg.json';
const LEGACY_IMAGE_ROOT = 'C:\\Users\\pc10\\Desktop\\Script_HolaSalta\\data\\FotosHs';
const IMAGE_ROOT = 'C:\\Users\\pc10\\Desktop\\AutoPublicadores\\Scrapping_HolaSalta\\data\\FotosHs';
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'uploads', 'holasalta');

const CATEGORY_KEYWORDS = [
  { category: 'sports', keywords: ['deporte', 'futbol', 'fútbol', 'torneo', 'liga'] },
  { category: 'technology', keywords: ['tecnolog', 'inteligencia artificial', 'digital', 'internet'] },
  { category: 'entertainment', keywords: ['festival', 'cultura', 'música', 'musica', 'teatro'] },
  { category: 'business', keywords: ['econom', 'mercado', 'finanza', 'inversi'] },
  { category: 'health', keywords: ['salud', 'hospital', 'vacuna', 'respiratoria'] },
  { category: 'politics', keywords: ['gobierno', 'ministerio', 'legisl', 'municip', 'provincia'] },
];

const TAG_BY_CATEGORY = {
  politics: 'Política',
  sports: 'Deportes',
  technology: 'Tecnología',
  entertainment: 'Cultura',
  world: 'Mundo',
  business: 'Economía',
  health: 'Salud',
};

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

function inferCategory(title, content) {
  const haystack = `${title} ${content}`.toLowerCase();
  for (const entry of CATEGORY_KEYWORDS) {
    if (entry.keywords.some((keyword) => haystack.includes(keyword))) {
      return entry.category;
    }
  }
  return 'world';
}

function resolveImagePath(rawPath) {
  if (!rawPath) return null;
  const candidates = [];
  candidates.push(rawPath);
  if (rawPath.startsWith(LEGACY_IMAGE_ROOT)) {
    candidates.push(rawPath.replace(LEGACY_IMAGE_ROOT, IMAGE_ROOT));
  }
  candidates.push(path.join(IMAGE_ROOT, path.basename(rawPath)));

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
    const fixedDot = candidate.replace(/(original|optimizada)jpg$/i, '$1.jpg');
    if (fixedDot !== candidate && fs.existsSync(fixedDot)) return fixedDot;
    if (!path.extname(candidate)) {
      const jpg = `${candidate}.jpg`;
      if (fs.existsSync(jpg)) return jpg;
      const png = `${candidate}.png`;
      if (fs.existsSync(png)) return png;
    }
  }
  return null;
}

function copyImage(sourcePath, baseName) {
  if (!sourcePath) return null;
  const ext = path.extname(sourcePath) || '.jpg';
  const fileName = `${baseName}${ext}`;
  const targetPath = path.join(OUTPUT_DIR, fileName);
  if (!fs.existsSync(targetPath)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    fs.copyFileSync(sourcePath, targetPath);
  }
  return `/uploads/holasalta/${fileName}`;
}

async function purgeContent() {
  if (prisma.articleMedia?.deleteMany) {
    await prisma.articleMedia.deleteMany();
  } else {
    await prisma.$executeRawUnsafe('DELETE FROM \"ArticleMedia\"');
  }
  await prisma.comment.deleteMany();
  await prisma.sEO.deleteMany();
  await prisma.statsDaily.deleteMany();
  await prisma.breakingNewsConfig.deleteMany();
  await prisma.article.deleteMany();
  await prisma.media.deleteMany();
}

async function getAdminUser() {
  const existing = await prisma.user.findFirst({ where: { role: 'admin' } });
  if (existing) return existing;
  return prisma.user.create({
    data: {
      name: 'Admin Duo Noticias',
      email: 'admin@duonoticias.local',
      role: 'admin',
      status: 'active',
    },
  });
}

async function main() {
  const jsonPath = process.argv.find((arg) => arg.startsWith('--file='))?.split('=')[1]
    ?? DEFAULT_JSON_PATH;
  const limitArg = process.argv.find((arg) => arg.startsWith('--limit='))?.split('=')[1];
  const limit = limitArg ? Number.parseInt(limitArg, 10) : 10;

  const raw = fs.readFileSync(jsonPath, 'utf8');
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) {
    throw new Error('El archivo JSON no contiene un arreglo de noticias.');
  }

  const admin = await getAdminUser();
  await purgeContent();
  const supportsArticleMedia = Boolean(prisma.articleMedia?.create);

  const selected = data.filter((item) => item?.titulo).slice(0, Number.isFinite(limit) ? limit : 10);
  const createdIds = [];

  for (let index = 0; index < selected.length; index += 1) {
    const item = selected[index];
    const title = String(item.titulo).trim();
    const paragraphs = Array.isArray(item.parrafos) ? item.parrafos.filter(Boolean) : [];
    const description = paragraphs[0]?.trim() || title;
    const content = paragraphs.length ? paragraphs.join('\n\n') : description;
    const category = inferCategory(title, content);
    const tag = TAG_BY_CATEGORY[category] ?? 'Salta';
    const slugBase = slugify(title) || `noticia-${index + 1}`;
    const slug = `${slugBase}-${index + 1}`;

    const coverSource =
      resolveImagePath(item.imagen_optimizada) ?? resolveImagePath(item.imagen);
    const coverUrl = coverSource ? copyImage(coverSource, `${slug}-cover`) : null;

    let coverImageId = null;
    if (coverUrl) {
      const media = await prisma.media.create({
        data: {
          url: coverUrl,
          alt: title,
        },
      });
      coverImageId = media.id;
    }

    const article = await prisma.article.create({
      data: {
        title,
        slug,
        tag,
        description,
        content,
        category,
        isActive: true,
        isBreaking: index < 5,
        isFeatured: index < 4,
        isHero: index === 0,
        authorId: admin.id,
        coverImageId,
        publishedAt: new Date(Date.now() - index * 60 * 60 * 1000),
      },
    });
    createdIds.push(article.id);

    const galleryPaths = Array.isArray(item.imagenes_secundarias)
      ? item.imagenes_secundarias.slice(0, 5)
      : [];
    if (galleryPaths.length && !supportsArticleMedia) {
      console.warn('Galería omitida: Prisma Client no incluye ArticleMedia. Ejecuta prisma generate.');
    }
    if (!supportsArticleMedia) continue;
    for (let order = 0; order < galleryPaths.length; order += 1) {
      const gallerySource = resolveImagePath(galleryPaths[order]);
      if (!gallerySource) continue;
      const galleryUrl = copyImage(gallerySource, `${slug}-gallery-${order + 1}`);
      if (!galleryUrl) continue;
      const media = await prisma.media.create({
        data: {
          url: galleryUrl,
          alt: `${title} - galería ${order + 1}`,
        },
      });
      await prisma.articleMedia.create({
        data: {
          articleId: article.id,
          mediaId: media.id,
          order,
        },
      });
    }
  }

  if (createdIds.length) {
    await prisma.breakingNewsConfig.upsert({
      where: { id: 'singleton' },
      update: { articleIds: createdIds.slice(0, 5) },
      create: { id: 'singleton', articleIds: createdIds.slice(0, 5) },
    });
  }

  console.log(`Importadas ${createdIds.length} noticias.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
