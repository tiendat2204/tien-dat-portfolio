export type PostMetadata = {
  title: string;
  // The title for search results and shared links, which cut off at about 60 characters.
  seoTitle?: string;
  summary: string;
  description: string;
  image?: string;
  category?: string;
  // shadcn registry item name, served at /r/<registry>.json
  registry?: string;
  new?: boolean;
  publishedAt: string;
  tags: string[];
}

export type Post = {
  metadata: PostMetadata;
  slug: string;
  content: string;
}
