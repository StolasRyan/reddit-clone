import { EnrichedCommentNode, nestCommentRows } from "../comment-tree";
import { PostModel } from "../generated/prisma/models";
import { prisma } from "../prisma";
import { FeedSort, Post, Tag, User, Comment } from "../types";

export async function batchAuthorsForIds(
  authorIds: string[],
): Promise<Map<string, User>> {
  const unique = [...new Set(authorIds)];
  if (unique.length === 0) return new Map();
  const rows = await prisma.userProfile.findMany({
    where: { id: { in: unique } },
  });
  const result = new Map<string, User>();
  for (const row of rows) {
    result.set(row.id, { id: row.id, username: row.username });
  }
  for (const id of unique) {
    if (!result.has(id)) {
      result.set(id, { id, username: `user_${id.slice(0, 6)}` });
    }
  }

  return result;
}

export async function listTags(): Promise<Tag[]> {
  const rows = await prisma.tag.findMany({ orderBy: { slug: "asc" } });
  return rows.map((row) => ({
    slug: row.slug,
    label: row.label,
    hasColor: row.hasColor,
  }));
}

export type FeedPostRow = {
  post: Post;
  score: number;
  userVote: -1 | 0 | 1;
};

export async function listPostsSorted(
  sort: FeedSort,
  tagFilter: string | undefined,
  userId: string | undefined,
): Promise<FeedPostRow[]> {
  const where = tagFilter
    ? { postTags: { some: { tagSlug: tagFilter.toLowerCase() } } }
    : undefined;

  const postRows = await prisma.post.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const ids = postRows.map((p) => p.id);
  if (ids.length === 0) return [];

  const [tagMap, ccMap, vsMap, uvMap] = await Promise.all([
    tagsForPosts(ids),
    commentCountsForPosts(ids),
    voteSumsForPosts(ids),
    userVotesForPosts(userId, ids),
  ]);

  const mapped = postRows.map((row) => {
    const slugs = tagMap.get(row.id) ?? [];
    const cc = ccMap.get(row.id) ?? 0;
    const vs = vsMap.get(row.id) ?? 0;
    return {
      post: mapPostRow(row, slugs, cc),
      voteScore: vs,
      created: row.createdAt.getTime(),
      userVote: uvMap.get(row.id) ?? 0,
    };
  });

  if (sort === "new") {
    mapped.sort((a, b) => b.created - a.created);
  } else if (sort === "top") {
    mapped.sort(
      (a, b) =>
        b.voteScore - a.voteScore ||
        b.post.commentCount - a.post.commentCount ||
        b.created - a.created,
    );
  } else {
    mapped.sort((a, b) => {
      const hotB = b.voteScore + 2 * b.post.commentCount;
      const hotA = a.voteScore + 2 * a.post.commentCount;
      return hotB - hotA || b.created - a.created;
    });
  }

  return mapped.map((p) => ({
    post: p.post,
    score: p.voteScore,
    userVote: p.userVote,
  }));
}

async function tagsForPosts(postIds: string[]): Promise<Map<string, string[]>> {
  const map = new Map<string, string[]>();
  if (postIds.length === 0) return map;
  const rows = await prisma.postTag.findMany({
    where: { postId: { in: postIds } },
  });
  for (const postId of postIds) map.set(postId, []);
  for (const row of rows) {
    const list = map.get(row.postId) ?? [];
    list.push(row.tagSlug);
    map.set(row.postId, list);
  }
  return map;
};

export async function tagPostCounts():Promise<{tag:Tag, count:number}[]> {
  const allTags = await listTags();
  const rows = await prisma.postTag.groupBy({
    by: ["tagSlug"],
    _count: { _all: true },
  })
  const countMap = new Map(rows.map(r => [r.tagSlug, r._count._all]));

  return allTags.map(t => ({
    tag: t,
    count: countMap.get(t.slug) ?? 0
  }));
}

async function commentCountsForPosts(
  postIds: string[],
): Promise<Map<string, number>> {
  if (postIds.length === 0) return new Map();
  const rows = await prisma.comment.groupBy({
    by: ["postId"],
    where: { postId: { in: postIds } },
    _count: { _all: true },
  });
  const map = new Map<string, number>();
  for (const row of rows) {
    map.set(row.postId, row._count._all);
  }
  return map;
}

export async function getPostById(id: string): Promise<Post | undefined> {
  const row = await prisma.post.findUnique({ where: { id } });
  if (!row) return undefined;

  const [tagMap, ccMap] = await Promise.all([
    tagsForPosts([id]),
    commentCountsForPosts([id]),
  ]);
  return mapPostRow(row, tagMap.get(id) ?? [], ccMap.get(id) ?? 0);
}

export async function getAuthorById(authorId: string): Promise<User> {
  const row = await prisma.userProfile.findUnique({ where: { id: authorId } });
  return row
    ? { id: row.id, username: row.username }
    : { id: authorId, username: `user_${authorId.slice(0, 6)}` };
}

export async function getPostScore(postId: string): Promise<number> {
  const aggrregate = await prisma.vote.aggregate({
    where: { targetType: "post", targetId: postId },
    _sum: { value: true },
  });
  return Number(aggrregate._sum.value ?? 0);
}

async function voteSumsForPosts(
  postIds: string[],
): Promise<Map<string, number>> {
  if (postIds.length === 0) return new Map();
  const rows = await prisma.vote.groupBy({
    by: ["targetId"],
    where: {
      targetType: "post",
      targetId: { in: postIds },
    },
    _sum: { value: true },
  });
  const map = new Map<string, number>();
  for (const row of rows) {
    map.set(row.targetId, row._sum.value ?? 0);
  }
  return map;
}

async function userVotesForPosts(
  userId: string | undefined,
  postIds: string[],
): Promise<Map<string, -1 | 0 | 1>> {
  const map = new Map<string, -1 | 0 | 1>();
  if (!userId || postIds.length === 0) return map;
  const rows = await prisma.vote.findMany({
    where: {
      userId,
      targetType: "post",
      targetId: { in: postIds },
    },
  });

  for (const row of rows) {
    const value = row.value;
    map.set(row.targetId, value === 1 || value === -1 ? value : 0);
  }
  return map;
}

async function batchCommentScores(
  commentIds: string[],
): Promise<Map<string, number>> {
  if (commentIds.length === 0) return new Map();
  const rows = await prisma.vote.groupBy({
    by: ["targetId"],
    where: {
      targetType: "comment",
      targetId: { in: commentIds },
    },
    _sum: { value: true },
  });
  const map = new Map<string, number>();
  for (const row of rows) {
    map.set(row.targetId, Number(row._sum.value ?? 0));
  }
  return map;
}

async function batchUserVotesForComments(
  userId: string,
  commentIds: string[],
): Promise<Map<string, -1 | 0 | 1>> {
  const map = new Map<string, -1 | 0 | 1>();
  if (commentIds.length === 0) return map;
  const rows = await prisma.vote.findMany({
    where: {
      userId,
      targetType: "comment",
      targetId: { in: commentIds },
    },
  });
  for (const row of rows) {
    const value = row.value;
    map.set(row.targetId, value === -1 || value === 1 ? value : 0);
  }
  return map;
}

function mapPostRow(
  row: PostModel,
  tagSlugs: string[],
  commentCount: number,
): Post {
  return {
    id: row.id,
    authorId: row.authorId,
    title: row.title,
    body: row.body,
    tagSlugs,
    createdAt: row.createdAt.toISOString(),
    commentCount,
  };
}

export async function getUserVote(
  userId: string | undefined,
  type: "post" | "comment",
  targetId: string,
): Promise<-1 | 0 | 1> {
  if (!userId) return 0;
  const row = await prisma.vote.findUnique({
    where: {
      userId_targetType_targetId: {
        userId,
        targetType: type,
        targetId,
      },
    },
  });

  const value = row?.value;
  return value === 1 || value === -1 ? value : 0;
}

export async function getCommentTree(
  postId: string,
  sessionUserId?: string,
): Promise<EnrichedCommentNode[]> {
  const flat = await listCommentsForPost(postId);
  if (flat.length === 0) return [];
  const authorIds = [...new Set(flat.map((c) => c.authorId))];
  const authorMap = await batchAuthorsForIds(authorIds);
  const commentIds = flat.map((c) => c.id);
  const scoreMap = await batchCommentScores(commentIds);
  const voteMap = sessionUserId
    ? await batchUserVotesForComments(sessionUserId, commentIds)
    : new Map<string, -1 | 0 | 1>();

    const enriched = flat.map((c)=>{
      const author = authorMap.get(c.authorId);
      if(!author) return null;
      
      return{
        ...c,
        author,
        score: scoreMap.get(c.id) ?? 0,
        userVote: (voteMap.get(c.id) ?? 0) as -1 | 0 | 1,
      }
    }).filter((x):x is NonNullable<typeof x>=> x !== null);

    return nestCommentRows(enriched);
}

export async function listCommentsForPost(postId: string): Promise<Comment[]> {
  const rows = await prisma.comment.findMany({ where: { postId } });
  return rows.map((row) => ({
    id: row.id,
    postId: row.postId,
    authorId: row.authorId,
    parentId: row.parentId,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
  }));
}
