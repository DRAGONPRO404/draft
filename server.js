const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cheerio = require('cheerio');
const path = require('path');

const app = express();
let PORT = process.env.PORT || 3000;

const SOURCES = {
  rukhee: {
    id: 'rukhee',
    name: 'รักหี.com',
    baseUrl: 'https://xn--12c1ezaww.com',
    icon: '🔥'
  },
  heedeng: {
    id: 'heedeng',
    name: 'หีเด้ง.com',
    baseUrl: 'https://xn--72caa3cygoc0d9c.com',
    icon: '⚡'
  }
};

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory cache
const cache = new Map();
const getCached = (key) => {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() > item.expiry) {
    cache.delete(key);
    return null;
  }
  return item.value;
};
const setCache = (key, value, ttlSeconds = 300) => {
  cache.set(key, {
    value,
    expiry: Date.now() + ttlSeconds * 1000
  });
};

const axiosConfig = {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'th,en-US;q=0.9,en;q=0.8'
  },
  timeout: 10000
};

const getTargetBase = (sourceKey) => {
  const source = SOURCES[sourceKey] || SOURCES.rukhee;
  return source.baseUrl;
};

const getSourceKeys = (sourceKey) => {
  if (sourceKey === 'all') return Object.keys(SOURCES);
  if (SOURCES[sourceKey]) return [sourceKey];
  return [Object.keys(SOURCES)[0]];
};

const mapPost = (post, sourceKey) => {
  let thumbnail = null;
  if (post._embedded && post._embedded['wp:featuredmedia'] && post._embedded['wp:featuredmedia'][0]) {
    const media = post._embedded['wp:featuredmedia'][0];
    thumbnail = media.media_details?.sizes?.medium?.source_url ||
                media.media_details?.sizes?.large?.source_url ||
                media.media_details?.sizes?.full?.source_url ||
                media.source_url;
  }

  if (!thumbnail && post.yoast_head_json?.og_image?.[0]?.url) {
    thumbnail = post.yoast_head_json.og_image[0].url;
  }

  return {
    id: post.id,
    source: sourceKey,
    sourceName: SOURCES[sourceKey]?.name || sourceKey,
    sourceIcon: SOURCES[sourceKey]?.icon || '',
    title: post.title?.rendered || 'Untitled',
    link: post.link,
    slug: post.slug,
    date: post.date,
    thumbnail: thumbnail || 'https://via.placeholder.com/640x360?text=No+Thumbnail',
    categories: post.categories,
    tags: post.tags,
    excerpt: post.excerpt?.rendered?.replace(/<[^>]+>/g, '').trim() || ''
  };
};

// Cached category fetch for a single source
const fetchCategories = async (sourceKey) => {
  const cacheKey = `cats_raw_${sourceKey}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const targetBase = getTargetBase(sourceKey);
  const response = await axios.get(`${targetBase}/wp-json/wp/v2/categories?per_page=100`, axiosConfig);
  const categories = response.data.map(cat => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    count: cat.count
  }));

  setCache(cacheKey, categories, 600);
  return categories;
};

// Merge categories from every source, deduped by name (case-insensitive)
const fetchMergedCategories = async () => {
  const byName = new Map();
  for (const key of Object.keys(SOURCES)) {
    const cats = await fetchCategories(key);
    cats.forEach(c => {
      const norm = c.name.toLowerCase().trim();
      if (byName.has(norm)) {
        const existing = byName.get(norm);
        existing.count += c.count;
        existing.ids[key] = c.id;
      } else {
        byName.set(norm, {
          id: c.id,
          name: c.name,
          slug: c.slug,
          count: c.count,
          ids: { [key]: c.id }
        });
      }
    });
  }
  return Array.from(byName.values());
};

// API: Get sources list
app.get('/api/sources', (req, res) => {
  res.json(Object.values(SOURCES));
});

// API: Get categories (single source or merged "all")
app.get('/api/categories', async (req, res) => {
  const sourceKey = req.query.source || 'all';
  try {
    const categories = sourceKey === 'all'
      ? await fetchMergedCategories()
      : await fetchCategories(sourceKey);
    res.json(categories);
  } catch (error) {
    console.error(`Error fetching categories for ${sourceKey}:`, error.message);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// API: Get posts list (single source or merged "all")
app.get('/api/posts', async (req, res) => {
  const sourceKey = req.query.source || 'all';
  const page = parseInt(req.query.page) || 1;
  const perPage = Math.min(parseInt(req.query.per_page) || 12, 50);
  const search = req.query.search || '';
  const category = req.query.category || ''; // legacy: numeric id(s), comma separated
  const catname = req.query.catname || '';   // category name (resolved per source)
  const tag = req.query.tag || '';

  const sourceKeys = getSourceKeys(sourceKey);
  const cacheKey = `posts_${sourceKeys.join('+')}_${page}_${perPage}_${search}_${category}_${catname}_${tag}`;
  const cached = getCached(cacheKey);
  if (cached) return res.json(cached);

  try {
    const mergedPosts = [];
    const perSourceTotals = [];

    await Promise.all(sourceKeys.map(async (key) => {
      const targetBase = getTargetBase(key);
      let url = `${targetBase}/wp-json/wp/v2/posts?page=${page}&per_page=${perPage}&_embed=1`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (tag) url += `&tags=${tag}`;

      // Resolve category filter (numeric id or name)
      let catIds = [];
      if (category) {
        catIds = category.split(',').map(s => parseInt(s)).filter(Boolean);
      } else if (catname) {
        const cats = await fetchCategories(key);
        const match = cats.find(c => c.name.toLowerCase().trim() === catname.toLowerCase().trim());
        if (match) catIds = [match.id];
      }
      if (catIds.length) url += `&categories=${catIds.join(',')}`;

      const response = await axios.get(url, axiosConfig);
      perSourceTotals.push(parseInt(response.headers['x-wp-total'] || 0));
      response.data.forEach(p => mergedPosts.push(mapPost(p, key)));
    }));

    // Newest first across all sources
    mergedPosts.sort((a, b) => new Date(b.date) - new Date(a.date));

    const posts = sourceKey === 'all' ? mergedPosts.slice(0, perPage) : mergedPosts;

    const totalPosts = perSourceTotals.reduce((a, b) => a + b, 0);
    const totalPages = perSourceTotals.length
      ? Math.max(...perSourceTotals.map(t => Math.ceil(t / perPage)), 1)
      : 1;

    const result = {
      posts,
      page,
      perPage,
      totalPosts,
      totalPages,
      source: sourceKey
    };

    setCache(cacheKey, result, 180);
    res.json(result);
  } catch (error) {
    console.error(`Error fetching posts for ${sourceKey}:`, error.message);
    res.status(500).json({ error: 'Failed to fetch posts', details: error.message });
  }
});

// API: Get single post detail for a source
app.get('/api/post-detail', async (req, res) => {
  const { link, id, source: sourceKey } = req.query;
  if (!link && !id) return res.status(400).json({ error: 'Link or ID required' });

  const resolvedSource = SOURCES[sourceKey] ? sourceKey : 'rukhee';
  const targetBase = getTargetBase(resolvedSource);

  let targetUrl = link;
  if (!targetUrl && id) {
    targetUrl = `${targetBase}/?p=${id}`;
  }

  const cacheKey = `post_detail_${targetUrl}`;
  const cached = getCached(cacheKey);
  if (cached) return res.json(cached);

  try {
    const response = await axios.get(targetUrl, axiosConfig);
    const $ = cheerio.load(response.data);

    // Extract meta info & iframe
    const embedURL = $('meta[itemprop="embedURL"]').attr('content') ||
                     $('iframe').attr('src') || '';

    const title = $('h1.is-size-5, h1.entry-title, h1').first().text().trim() ||
                  $('meta[property="og:title"]').attr('content') ||
                  $('title').text().trim();

    const thumbnailUrl = $('meta[itemprop="thumbnailUrl"]').attr('content') ||
                         $('meta[property="og:image"]').attr('content') || '';

    const excerpt = $('meta[property="og:description"]').attr('content') ||
                    $('meta[name="description"]').attr('content') || '';

    const duration = $('meta[itemprop="duration"]').attr('content') || '';
    const uploadDate = $('meta[itemprop="uploadDate"]').attr('content') || '';
    const views = $('#views').text().trim() || '0';
    const likes = $('#likes').text().trim() || '0';

    // Extract categories & tags
    const categories = [];
    $('.video-categories a, .category-link').each((_, el) => {
      const name = $(el).text().trim();
      if (name) categories.push({ name, url: $(el).attr('href') });
    });

    const tags = [];
    $('.tags-scroll a, .tags-container a, .tag-link').each((_, el) => {
      const name = $(el).text().trim();
      if (name) tags.push({ name, url: $(el).attr('href') });
    });

    // Related posts extraction (deduped by link)
    const relatedPosts = [];
    const seenRelated = new Set();
    $('.search-hot-posts a, .results-show-box a, .related-posts a').each((_, el) => {
      const relTitle = $(el).find('.result-item, .post-title').text().trim();
      const relLink = $(el).attr('href');
      const relThumb = $(el).find('img').attr('data-src') || $(el).find('img').attr('src');
      if (relTitle && relLink && !seenRelated.has(relLink)) {
        seenRelated.add(relLink);
        relatedPosts.push({
          title: relTitle,
          link: relLink,
          thumbnail: relThumb || ''
        });
      }
    });

    const postDetail = {
      id,
      source: resolvedSource,
      sourceName: SOURCES[resolvedSource].name,
      sourceIcon: SOURCES[resolvedSource].icon,
      title,
      embedURL,
      thumbnailUrl,
      excerpt,
      duration,
      uploadDate,
      views,
      likes,
      categories,
      tags,
      relatedPosts
    };

    setCache(cacheKey, postDetail, 600);
    res.json(postDetail);
  } catch (error) {
    console.error('Error fetching post detail:', error.message);
    res.status(500).json({ error: 'Failed to fetch post detail', details: error.message });
  }
});

// Fallback to SPA index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const startServer = (port) => {
  const server = app.listen(port, () => {
    console.log(`🚀 Clip Viewer App running on http://localhost:${port}`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} in use, trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('Server error:', err);
    }
  });
};

startServer(PORT);
