import * as React from 'react';

import { graphql, type HeadFC, type PageProps } from 'gatsby';

import Layout from '../components/layout';
import Seo from '../components/seo';

import Space from '../components/space';

import type { PostMeta } from '../types';
import type { StarGroup } from '../components/space/type';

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

const HomePage = ({ data, location }: PageProps<Data>) => (
  <Layout pathname={location.pathname}>
    <main className="flex flex-1 flex-col">
      <Space groups={toGroups(data.allMarkdownRemark.nodes)} />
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
