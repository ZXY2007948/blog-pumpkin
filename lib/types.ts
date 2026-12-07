export type ContentKind = "article" | "essay";

export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  kind: ContentKind;
  readingTime: number;
  cover?: string;
}

export interface Post extends PostMeta {
  content: string;
}

export interface Heading {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface GuestbookMessage {
  id: string;
  authorId: string;
  login: string;
  name: string;
  avatar: string;
  content: string;
  createdAt: string;
  likes: number;
  likedByMe: boolean;
}

export interface StoredGuestbookMessage {
  id: string;
  authorId: string;
  login: string;
  name: string;
  avatar: string;
  content: string;
  createdAt: string;
}

export interface ArticleComment {
  id: string;
  authorId: string;
  login: string;
  name: string;
  avatar: string;
  content: string;
  createdAt: string;
}

export interface SiteStats {
  articleCount: number;
  essayCount: number;
  messageCount: number;
  totalTags: number;
  totalReadingMinutes: number;
  averageReadingMinutes: number;
  longestReadingMinutes: number;
  tagCounts: Array<{ tag: string; count: number }>;
  monthlyCounts: Array<{ month: string; count: number }>;
  guestbookAvailable: boolean;
}
