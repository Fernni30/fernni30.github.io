import type { Point } from './spaceMap/type';
import type { PostMeta } from '../../types';

export type MapPost = PostMeta & Point;
export type StarGroup = { key: string; label: string; posts: MapPost[] };
