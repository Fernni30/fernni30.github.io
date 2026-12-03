import * as React from 'react';
import { Link } from 'gatsby';
import Star from './star';
import StarMap from './starMap';

import type { PostMeta } from '../types';

/** x, y는 지도 가운데를 (0, 0)으로 하는 고정 좌표(px)입니다. */
export type MapPost = PostMeta & { x: number; y: number };
export type StarGroup = { key: string; label: string; posts: MapPost[] };

type Props = { groups: StarGroup[] };

const Constellation = ({ groups }: Props) => {
  const all = groups.flatMap((group) =>
    group.posts.map((post) => ({ post, label: group.label })),
  );
  // 처음에는 가장 최근 글을 선택해 둡니다.
  const latest = [...all].sort((a, b) =>
    b.post.date.localeCompare(a.post.date),
  )[0];
  const [selected, setSelected] = React.useState(latest?.post.slug ?? '');
  const current = all.find(({ post }) => post.slug === selected) ?? latest;

  if (!current) {
    return (
      <p className="p-10 text-center text-muted">아직 작성한 글이 없어요.</p>
    );
  }

  // const preview = (
  //   <div
  //     aria-live="polite"
  //     className="mx-auto flex w-full max-w-3xl flex-col gap-2 rounded-[20px] bg-surface px-5 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.4)] md:flex-row md:items-center md:justify-between md:gap-4 md:px-7 md:py-5"
  //   >
  //     <div className="min-w-0">
  //       <p className="font-hand text-lg font-bold text-accent-tag">
  //         {current.post.date} · {current.label}
  //       </p>
  //       <p className="text-lg md:text-2xl">{current.post.title}</p>
  //     </div>
  //     <Link
  //       to={`/posts/${current.post.slug}/`}
  //       className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-fg px-5 text-bg"
  //     >
  //       글 읽기 →
  //     </Link>
  //   </div>
  // );

  return (
    <StarMap>
      {groups.map((group, index) => {
        const highlight = index % 2 === 0;
        const { posts } = group;
        const Shape = posts.length === 3 ? 'polygon' : 'polyline';
        const left = Math.min(...posts.map((p) => p.x));
        const top = Math.min(...posts.map((p) => p.y));

        return (
          <section key={group.key} aria-label={group.label}>
            <svg
              aria-hidden="true"
              width="1"
              height="1"
              className="pointer-events-none absolute left-0 top-0 overflow-visible"
            >
              <Shape
                points={posts.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="none"
                strokeWidth="2"
                className={highlight ? 'stroke-accent-strong' : 'stroke-tape'}
              />
            </svg>
            <h2
              className={`absolute whitespace-nowrap font-hand text-2xl font-bold ${highlight ? 'text-accent' : 'text-fg'}`}
              style={{ left: left - 40, top: top - 80 }}
            >
              {group.label}
            </h2>
            <ul>
              {posts.map((post) => {
                const active = post.slug === current.post.slug;
                return (
                  <li
                    key={post.slug}
                    className="absolute w-[110px] -translate-x-1/2 -translate-y-6"
                    style={{ left: post.x, top: post.y }}
                  >
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelected(post.slug)}
                      className="group flex w-full flex-col items-center gap-1"
                    >
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-full border-2 bg-bg transition-transform group-hover:scale-125 motion-reduce:transition-none ${active ? 'border-accent' : 'border-transparent'}`}
                      >
                        <Star
                          size={active ? 32 : 26}
                          className={highlight ? 'text-accent' : 'text-fg'}
                        />
                      </span>
                      <span
                        className={`rounded bg-bg/80 px-1 text-sm leading-5 ${active ? 'text-fg' : 'text-muted-raised'}`}
                      >
                        {post.title.replace(/^<[^>]+>\s*/, '')}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </StarMap>
  );
};

export default Constellation;
