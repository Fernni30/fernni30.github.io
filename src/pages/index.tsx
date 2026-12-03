import * as React from 'react';
import { graphql, Link, type HeadFC, type PageProps } from 'gatsby';

import Layout from '../components/layout';
import Seo from '../components/seo';
import Constellation, { type StarGroup } from '../components/constellation';

import type { PostMeta } from '../types';

type Node = {
  parent: { relativeDirectory: string };
  frontmatter: PostMeta & { x: number | null; y: number | null };
};

type Data = { allMarkdownRemark: { nodes: Node[] } };

// content/posts 아래 폴더 이름 → 별자리 이름. 없는 폴더는 폴더 이름을 그대로 다듬어 씁니다.
const CATEGORY_LABELS: Record<string, string> = {
  cyber_defence_framworks: 'Cyber Defence',
  phishing_analysis: 'Phishing Analysis',
};

const toGroups = (nodes: Node[]): StarGroup[] => {
  // 폴더 이름 순서(1_, 2_, …, 10_)가 곧 별을 잇는 순서입니다.
  const sorted = [...nodes].sort((a, b) =>
    a.parent.relativeDirectory.localeCompare(b.parent.relativeDirectory, 'en', {
      numeric: true,
    }),
  );
  const byFolder = new Map<string, Node[]>();
  sorted.forEach((node) => {
    const key = node.parent.relativeDirectory.split('/')[0];
    byFolder.set(key, [...(byFolder.get(key) ?? []), node]);
  });

  return [...byFolder].map(([key, list], row) => {
    // 좌표(x, y)를 적지 않은 글은 지도 아래쪽의 묶음별 줄에 차례로 놓습니다.
    let unplaced = 0;
    return {
      key,
      label: CATEGORY_LABELS[key] ?? key.replace(/_/g, ' '),
      posts: list.map(({ frontmatter }) => {
        if (frontmatter.x != null && frontmatter.y != null) {
          return { ...frontmatter, x: frontmatter.x, y: frontmatter.y };
        }
        const x = -460 + unplaced++ * 130;
        return { ...frontmatter, x, y: 320 + row * 200 };
      }),
    };
  });
};

const heading = (
  <header className="flex flex-col items-start gap-1">
    <p className="hidden font-hand text-xl font-bold text-muted md:block">
      오늘의 기록, 차곡차곡
    </p>
    <h1 className="text-[28px] leading-tight text-accent md:text-[44px]">
      #Constellation
    </h1>
    <p className="hidden text-sm text-muted md:block">
      글 하나가 별 하나, 같은 주제끼리 별자리로 이어져요
    </p>
    <Link
      to="/tech"
      className="inline-flex min-h-11 items-center text-sm underline"
    >
      전체 글 목록 보기
    </Link>
  </header>
);

const HomePage = ({ data, location }: PageProps<Data>) => (
  <Layout pathname={location.pathname}>
    <main className="flex flex-1 flex-col">
      <Constellation groups={toGroups(data.allMarkdownRemark.nodes)} />
    </main>
  </Layout>
);

export default HomePage;

export const Head: HeadFC = () => <Seo />;

export const query = graphql`
  query {
    allMarkdownRemark {
      nodes {
        parent {
          ... on File {
            relativeDirectory
          }
        }
        frontmatter {
          slug
          x
          y
          title
          description
          date(formatString: "YYYY.MM.DD")
          tags
          cover
        }
      }
    }
  }
`;
