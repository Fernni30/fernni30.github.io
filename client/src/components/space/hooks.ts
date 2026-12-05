import * as React from 'react';

import type { StarGroup } from './type';

/** 어떤 글(별)이 선택되어 있는지 관리합니다. */
const useSelectedPost = (groups: StarGroup[]) => {
  const all = groups.flatMap((group) =>
    group.posts.map((post) => ({ post, label: group.label })),
  );

  const latest = [...all].sort((a, b) =>
    b.post.date.localeCompare(a.post.date),
  )[0];

  const [selected, select] = React.useState(latest?.post.slug ?? '');
  const current = all.find(({ post }) => post.slug === selected) ?? latest;

  return { all, latest, current, select };
};

export default useSelectedPost;
