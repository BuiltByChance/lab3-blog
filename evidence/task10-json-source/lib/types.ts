export type Post = {
  id: string;
  slug: string;
  title: string;
  content: string;
  category: string;
  publishedAt: string;
};

export type PostStats = { likes: number; views: number };
export type PostWithStats = Post & PostStats;
export type SortKey = "publishedAt" | "likes" | "views";
export type SortOrder = "asc" | "desc";

export type PostsQuery = {
  page: number;
  size: number;
  q: string;
  category: string;
  sort: SortKey;
  order: SortOrder;
};

export type PostsPage = {
  items: PostWithStats[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
  revision: string;
};

export type Comment = {
  id: string;
  slug: string;
  author: string;
  content: string;
  createdAt: string;
};
