/** 태그를 눌렀을 때 이동할 목록 주소 (메인 페이지의 ?tag= 쿼리로 필터링됩니다) */
export const tagPath = (tag: string) => `/?tag=${encodeURIComponent(tag)}`;

/** 태그별 사용 횟수. 많이 쓴 순(같으면 가나다순)으로 정렬해서 돌려줍니다. */
export const tagCounts = (allTags: string[][]) => {
  const counts = new Map<string, number>();
  allTags.flat().forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1));

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
};

/** 자주 쓴 태그 이름 상위 limit개 */
export const topTags = (allTags: string[][], limit: number) =>
  tagCounts(allTags)
    .slice(0, limit)
    .map(({ name }) => name);
