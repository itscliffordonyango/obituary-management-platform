import { validationResult } from 'express-validator';
import { Op } from 'sequelize';
import Obituary from '../models/obituary.js';
import { generateUniqueSlug } from '../utils/slugGenerator.js';

export const getHomePage = async (req, res, next) => {
  try {
    const recentObituaries = await Obituary.findAll({
      order: [['created_at', 'DESC']],
      limit: 3
    });

    const totalCount = await Obituary.count();

    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;

    res.render('index', {
      pageTitle: 'Obituary Management Platform - Remembering Loved Ones',
      metaDescription: 'A respectful platform to submit, preserve, search, and share obituaries and memorials for loved ones with SEO and social sharing capabilities.',
      keywords: 'obituaries, memorial platform, in memory, tribute, death notices, remember loved ones',
      canonicalUrl: `${baseUrl}/`,
      path: '/',
      recentObituaries,
      totalCount,
      baseUrl
    });
  } catch (error) {
    next(error);
  }
};

export const getSubmitForm = (req, res) => {
  const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;

  res.render('obituary-form', {
    pageTitle: 'Submit an Obituary | Obituary Management Platform',
    metaDescription: 'Submit a respectful obituary or memorial notice for a loved one.',
    keywords: 'submit obituary, create memorial, publish obituary, tribute submission',
    canonicalUrl: `${baseUrl}/submit-obituary`,
    path: '/submit-obituary',
    errors: [],
    formData: {},
    baseUrl
  });
};

export const postSubmitObituary = async (req, res, next) => {
  const errors = validationResult(req);
  const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;

  let validationErrors = errors.array();
  if (req.fileValidationError) {
    validationErrors.push({ path: 'image', msg: req.fileValidationError });
  }

  if (validationErrors.length > 0) {
    return res.status(422).render('obituary-form', {
      pageTitle: 'Submit an Obituary | Obituary Management Platform',
      metaDescription: 'Submit a respectful obituary or memorial notice for a loved one.',
      keywords: 'submit obituary, create memorial, publish obituary',
      canonicalUrl: `${baseUrl}/submit-obituary`,
      path: '/submit-obituary',
      errors: validationErrors,
      formData: req.body,
      baseUrl
    });
  }

  try {
    const { name, date_of_birth, date_of_death, content, author } = req.body;

    const slug = await generateUniqueSlug(name);

    let image_url = null;
    if (req.file) {
      image_url = `/uploads/${req.file.filename}`;
    }

    const newObituary = await Obituary.create({
      name,
      date_of_birth,
      date_of_death,
      content,
      author,
      image_url,
      slug,
      submission_date: new Date()
    });

    res.redirect(`/obituary/${newObituary.slug}?submitted=true`);
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      const formattedErrors = error.errors.map(e => ({ msg: e.message }));
      return res.status(422).render('obituary-form', {
        pageTitle: 'Submit an Obituary | Obituary Management Platform',
        metaDescription: 'Submit a respectful obituary or memorial notice for a loved one.',
        keywords: 'submit obituary, create memorial',
        canonicalUrl: `${baseUrl}/submit-obituary`,
        path: '/submit-obituary',
        errors: formattedErrors,
        formData: req.body,
        baseUrl
      });
    }
    next(error);
  }
};

export const getObituaries = async (req, res, next) => {
  try {
    const searchQuery = (req.query.search || '').trim();
    const page = parseInt(req.query.page, 10) || 1;
    const limit = 6;
    const offset = (page - 1) * limit;

    let whereClause = {};
    if (searchQuery) {
      whereClause = {
        [Op.or]: [
          { name: { [Op.like]: `%${searchQuery}%` } },
          { author: { [Op.like]: `%${searchQuery}%` } },
          { content: { [Op.like]: `%${searchQuery}%` } }
        ]
      };
    }

    const { count, rows: obituaries } = await Obituary.findAndCountAll({
      where: whereClause,
      order: [['created_at', 'DESC']],
      limit,
      offset
    });

    const totalPages = Math.max(1, Math.ceil(count / limit));
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;

    res.render('obituaries', {
      pageTitle: searchQuery ? `Search: "${searchQuery}" - Obituaries` : 'Browse Obituaries | Obituary Management Platform',
      metaDescription: 'Browse and search through published obituaries and memorial tributes.',
      keywords: 'browse obituaries, search obituaries, memorial list, tributes archive',
      canonicalUrl: `${baseUrl}/obituaries${searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : ''}`,
      path: '/obituaries',
      obituaries,
      searchQuery,
      currentPage: page,
      totalPages,
      totalCount: count,
      limit,
      baseUrl
    });
  } catch (error) {
    next(error);
  }
};

export const getObituaryBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const obituary = await Obituary.findOne({ where: { slug } });

    if (!obituary) {
      return res.status(404).render('errors/404', {
        pageTitle: 'Obituary Not Found | Obituary Management Platform',
        metaDescription: 'The requested obituary notice could not be found.',
        path: req.originalUrl,
        baseUrl: process.env.BASE_URL || `${req.protocol}://${req.get('host')}`
      });
    }

    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
    const pageUrl = `${baseUrl}/obituary/${obituary.slug}`;
    const imageUrl = obituary.image_url
      ? (obituary.image_url.startsWith('http') ? obituary.image_url : `${baseUrl}${obituary.image_url}`)
      : `${baseUrl}/images/default-obituary-image.svg`;

    // Excerpt for description
    const contentExcerpt = obituary.content.length > 160
      ? obituary.content.substring(0, 157) + '...'
      : obituary.content;

    const pageTitle = `Remembering ${obituary.name} | Obituary Management Platform`;
    const metaDescription = `In Loving Memory of ${obituary.name} (${obituary.date_of_birth} to ${obituary.date_of_death}). ${contentExcerpt}`;
    const keywords = `${obituary.name}, obituary, memorial, in memory, tribute, ${obituary.author}`;

    // Schema.org JSON-LD structured data
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      'headline': `In Loving Memory of ${obituary.name}`,
      'description': contentExcerpt,
      'articleBody': obituary.content,
      'author': {
        '@type': 'Person',
        'name': obituary.author
      },
      'datePublished': obituary.submission_date || obituary.created_at,
      'dateModified': obituary.updated_at || obituary.created_at,
      'url': pageUrl,
      'image': imageUrl,
      'publisher': {
        '@type': 'Organization',
        'name': 'Obituary Management Platform',
        'url': baseUrl
      }
    };

    res.render('obituary-detail', {
      pageTitle,
      metaDescription,
      keywords,
      canonicalUrl: pageUrl,
      path: '/obituary',
      obituary,
      baseUrl,
      pageUrl,
      imageUrl,
      contentExcerpt,
      jsonLd: JSON.stringify(jsonLd),
      submittedJustNow: req.query.submitted === 'true'
    });
  } catch (error) {
    next(error);
  }
};

export const getSitemapXml = async (req, res, next) => {
  try {
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
    const obituaries = await Obituary.findAll({
      attributes: ['slug', 'updated_at', 'created_at']
    });

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    // Static core pages
    xml += `  <url>\n    <loc>${baseUrl}/</loc>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;
    xml += `  <url>\n    <loc>${baseUrl}/obituaries</loc>\n    <changefreq>always</changefreq>\n    <priority>0.9</priority>\n  </url>\n`;
    xml += `  <url>\n    <loc>${baseUrl}/submit-obituary</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;

    // Dynamic obituary detail pages
    obituaries.forEach(item => {
      const lastMod = (item.updated_at || item.created_at || new Date()).toISOString().split('T')[0];
      xml += `  <url>\n    <loc>${baseUrl}/obituary/${item.slug}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
    });

    xml += `</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (error) {
    next(error);
  }
};

export const getRobotsTxt = (req, res) => {
  const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
  const content = `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`;
  res.header('Content-Type', 'text/plain');
  res.send(content);
};
