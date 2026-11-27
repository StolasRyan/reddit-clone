export type User = {
  id: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
};

export type FeedSort = "new" | "top" | "hot";

export type Post = {
  id: string;
  authorId: string;
  title: string;
  body: string;
  tagSlugs: string[];
  createdAt: string;
  commentCount: number;
};

export type Tag={
  slug: string,
  label: string,
  hasColor: string
}

export type Comment={
  id:string,
  postId:string,
  authorId:string,
  parentId:string | null,
  body:string,
  createdAt:string
}
