import { getAllPostList } from "@/utils/post";
import { getAllCategories } from "@/utils/categories";
import { paginatePosts, POSTS_PER_PAGE } from "@/utils/pagination";
import Pagination from "@/components/pagination";
import CategorySidebar from "@/components/category-sidebar";
import PostList from "@/components/post-list";
import PageLayout from "@/components/page-layout";

export async function generateStaticParams() {
  const posts = await getAllPostList();
  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE);

  return Array.from({ length: totalPages }, (_, i) => ({
    id: (i + 1).toString(),
  }));
}

const Page = async ({ params }: { params: any }) => {
  const currentPage = Number(params.id) || 1;
  const posts = await getAllPostList();
  const categories = getAllCategories(posts);
  const { currentPosts, totalPages } = paginatePosts(posts, currentPage);

  return (
    <PageLayout>
      <CategorySidebar categories={categories} posts={posts} />
      <div className="flex-grow mx-4">
        <PostList posts={currentPosts} />
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      </div>
    </PageLayout>
  );
};

export default Page;
