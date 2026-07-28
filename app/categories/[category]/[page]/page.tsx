import { getAllPostList } from "@/utils/post";
import { getAllCategories, filterPostsByCategory } from "@/utils/categories";
import { paginatePosts, POSTS_PER_PAGE } from "@/utils/pagination";
import Pagination from "@/components/pagination";
import CategorySidebar from "@/components/category-sidebar";
import PostList from "@/components/post-list";
import PageLayout from "@/components/page-layout";

type Params = Promise<{ category: string; page: string }>;

export async function generateStaticParams() {
  const posts = await getAllPostList();
  const categories = getAllCategories(posts);

  const params = [];
  for (const category of categories) {
    const categoryPosts = filterPostsByCategory(posts, category);
    const totalPages = Math.ceil(categoryPosts.length / POSTS_PER_PAGE);

    for (let page = 1; page <= totalPages; page++) {
      params.push({
        category,
        page: page.toString(),
      });
    }
  }
  return params;
}

async function CategoryPage({ params }: { params: Params }) {
  const { page, category } = await params;
  const posts = await getAllPostList();
  const categories = getAllCategories(posts);

  const currentPage = Number(page);
  const filteredPosts = filterPostsByCategory(posts, category);
  const { currentPosts, totalPages } = paginatePosts(filteredPosts, currentPage);

  return (
    <PageLayout>
      <CategorySidebar
        categories={categories}
        posts={posts}
        currentCategory={category}
      />
      <div className="flex-grow mx-4">
        <PostList posts={currentPosts} />
        <Pagination currentPage={currentPage} totalPages={totalPages} />
      </div>
    </PageLayout>
  );
}

export default CategoryPage;
