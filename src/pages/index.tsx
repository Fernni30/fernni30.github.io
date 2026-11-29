import * as React from 'react';
import { graphql, type HeadFC, type PageProps } from 'gatsby';

import type { PostMeta } from '../types';
import PostCard from '../components/postcard';
import Layout from '../components/layout';
import Seo from '../components/seo';

type Data = { allMarkdownRemark: { nodes: { frontmatter: PostMeta }[] } };

// 처음에 보여줄 개수이자, + 버튼을 누를 때마다 추가되는 개수
const PAGE_SIZE = 4;

// 모바일: 한 줄(contents로 풀어 order 정렬) / 데스크탑: 엇갈린 두 단
const column = 'contents md:flex md:min-w-0 md:flex-1 md:flex-col md:gap-12';

const IndexPage = ({ data }: PageProps<Data>) => {
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);

  const { nodes } = data.allMarkdownRemark;
  const hasMore = visibleCount < nodes.length;

  // 앞에서부터 자르기 때문에 index가 유지되어, 기존 카드의 위치가 바뀌지 않아요
  const posts = nodes.slice(0, visibleCount).map((n, index) => ({
    post: n.frontmatter,
    index,
  }));

  const cards = (parity: number) =>
    posts
      .filter(({ index }) => index % 2 === parity)
      .map(({ post, index }) => (
        <PostCard key={post.slug} post={post} index={index} />
      ));

  const showMore = () => setVisibleCount((count) => count + PAGE_SIZE);

  return (
    <Layout>
      <main className="mx-auto flex max-w-page flex-col gap-9 px-6 pb-14 pt-4 md:gap-14 md:px-12 md:pb-[72px] md:pt-10">
        <div className="flex flex-col gap-9 md:flex-row md:items-start md:gap-14">
          <div className={column}>
            <div className="flex flex-col items-start gap-1">
              <p className="font-hand text-[22px] font-bold text-muted">
                오늘의 기록, 차곡차곡
              </p>
              <h1 className="text-[64px] leading-tight text-accent md:text-[120px]">
                #Tech
              </h1>
              <span className="ml-10 inline-block -rotate-[4deg] rounded-full bg-fg px-7 py-1 text-3xl text-bg md:ml-24 md:text-[44px]">
                #All
              </span>
            </div>
            {cards(1)}
          </div>
          <div className={column}>
            {cards(0)}
            {hasMore && (
              <div
                className={`order-last flex items-center justify-center h-[200px] w-100%`}
              >
                <button
                  type="button"
                  onClick={showMore}
                  aria-label="글 더 보기"
                  className="flex h-14 w-14 items-center justify-center self-center rounded-full bg-fg text-3xl leading-none text-bg transition-transform hover:rotate-90"
                >
                  +
                </button>
              </div>
            )}
          </div>
        </div>
        {nodes.length === 0 && (
          <p className="text-center text-muted">아직 작성한 글이 없어요.</p>
        )}
        {!hasMore && (
          <p className="text-center font-hand text-xl font-bold text-muted">
            여기까지 읽어줘서 고마워요
          </p>
        )}
      </main>
    </Layout>
  );
};

export default IndexPage;

export const Head: HeadFC = () => <Seo />;

export const query = graphql`
  query {
    allMarkdownRemark(sort: { frontmatter: { date: DESC } }) {
      nodes {
        frontmatter {
          slug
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
