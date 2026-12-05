import express, { type RequestHandler } from 'express';
import cors from 'cors';
import type { Pool, RowDataPacket } from 'mysql2/promise';

// 게시글 frontmatter의 slug 형식만 허용합니다.
const SLUG = /^[A-Za-z0-9_-]{1,191}$/;

type SlugParams = { slug: string };

export function createApp(
  db: Pool,
  { origins = [] }: { origins?: string[] } = {},
) {
  const app = express();
  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: '1kb' }));

  async function getViews(slug: string): Promise<number> {
    const [rows] = await db.execute<RowDataPacket[]>(
      'SELECT views FROM post_views WHERE slug = ?',
      [slug],
    );
    return Number(rows[0]?.views ?? 0);
  }

  const checkSlug: RequestHandler<SlugParams> = (req, res, next) => {
    if (!SLUG.test(req.params.slug)) {
      res.status(400).json({ error: 'invalid slug' });
      return;
    }
    next();
  };

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 조회수 보기
  app.get('/api/views/:slug', checkSlug, async (req, res) => {
    res.json({ views: await getViews(req.params.slug) });
  });

  // 조회수 올리기
  app.post('/api/views/:slug', checkSlug, async (req, res) => {
    await db.execute(
      'INSERT INTO post_views (slug, views) VALUES (?, 1) ON DUPLICATE KEY UPDATE views = views + 1',
      [req.params.slug],
    );
    res.json({ views: await getViews(req.params.slug) });
  });

  return app;
}
