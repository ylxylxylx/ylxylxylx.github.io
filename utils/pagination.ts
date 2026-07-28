import { PostData } from "@/types/post";

export const POSTS_PER_PAGE = 10;

export interface PaginationResult {
  currentPosts: PostData[];
  totalPages: number;
}

/**
 * Paginate a list of posts given the current page number.
 */
export function paginatePosts(
  posts: PostData[],
  currentPage: number,
  postsPerPage: number = POSTS_PER_PAGE
): PaginationResult {
  const totalPages = Math.ceil(posts.length / postsPerPage);
  const currentPosts = posts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage
  );
  return { currentPosts, totalPages };
}
