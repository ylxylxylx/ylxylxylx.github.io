import { PostData } from "@/types/post";

/**
 * Extract all unique categories from a list of posts.
 */
export function getAllCategories(posts: PostData[]): string[] {
  return Array.from(
    new Set(posts.flatMap((post) => post.frontmatter.categories || []))
  );
}

/**
 * Filter posts that belong to a given category.
 */
export function filterPostsByCategory(
  posts: PostData[],
  category: string
): PostData[] {
  return posts.filter((post) =>
    post.frontmatter.categories?.includes(category)
  );
}

/**
 * Count posts belonging to a given category.
 */
export function getPostCountByCategory(
  posts: PostData[],
  category: string
): number {
  return filterPostsByCategory(posts, category).length;
}
