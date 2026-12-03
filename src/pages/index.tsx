import * as React from 'react';
import { graphql, navigate, type HeadFC, type PageProps } from 'gatsby';

import { tagCounts, tagPath } from '../tags';
import PostCard from '../components/postcard';
import Layout from '../components/layout';
import Seo from '../components/seo';
import TagPanel from '../components/tagPanel';

import type { PostMeta } from '../types';

type Data = { allMarkdownRemark: { nodes: { frontmatter: PostMeta }[] } };

const IndexPage = ({ data, location }: PageProps<Data>) => {
  return (
    <Layout pathname={location.pathname}>
      <main className="flex flex-1 flex-col">hi</main>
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
