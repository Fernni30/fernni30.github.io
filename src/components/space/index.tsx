import * as React from 'react';

import SpaceMap from './spaceMap';
import PostPreview from './postPreview';
import StarGroupView from './starGroupView';

import useSelectedPost from './hooks';

import type { StarGroup } from './type';

type Props = { groups: StarGroup[] };

const Space = ({ groups }: Props) => {
  const { all, latest, current, select } = useSelectedPost(groups);

  if (!current) {
    return (
      <p className="p-10 text-center text-muted">아직 작성한 글이 없어요.</p>
    );
  }

  return (
    <SpaceMap
      points={all.map(({ post }) => post)}
      focus={latest.post}
      preview={<PostPreview post={current.post} label={current.label} />}
    >
      {groups.map((group, index) => (
        <StarGroupView
          key={group.key}
          group={group}
          highlight={index % 2 === 0}
          selectedSlug={current.post.slug}
          onSelect={select}
        />
      ))}
    </SpaceMap>
  );
};

export default Space;
