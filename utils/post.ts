import { promises as fs } from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import rehypeSlug from 'rehype-slug';
import rehypeHighlight from 'rehype-highlight';

const postsDirectory = path.join(process.cwd(), "posts");

// 获取文章ID列表
export async function getAllPostIds(): Promise<{ id: string }[]> {
    let fileNames: string[];
    try {
      fileNames = await fs.readdir(postsDirectory);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to read posts directory "${postsDirectory}": ${msg}`);
    }
  
    return fileNames
      .filter((fileName) => fileName.endsWith(".md"))
      .map((fileName) => ({
        id: fileName.replace(/\.md$/, ""),
      }));
  }


// 获取文章内容
export async function getPost(id: string) {
    const filePath = path.join(postsDirectory, id + ".md");

    let markdownWithMeta: string;
    try {
      markdownWithMeta = await fs.readFile(filePath, "utf-8");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to read post "${id}": ${msg}`);
    }

    const { data: frontmatter, content } = matter(markdownWithMeta);

    let contentHtml: string;
    try {
      const processedContent = await remark()
        .use(remarkRehype)
        .use(rehypeSlug)
        .use(rehypeHighlight)
        .use(rehypeStringify)
        .process(content);

      contentHtml = processedContent.toString();
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to process markdown for post "${id}": ${msg}`);
    }

    frontmatter.categories = Array.isArray(frontmatter.categories) ? frontmatter.categories : [frontmatter.categories || "Default"]
    
    return {
        id,
        contentHtml,
        frontmatter,
    }
}

// 获取所有文章列表+内容
export async function getAllPostList() {
    const ids = await getAllPostIds();
    const results = await Promise.allSettled(ids.map(m => getPost(m.id)));

    const posts = [];
    for (const result of results) {
      if (result.status === "fulfilled") {
        posts.push(result.value);
      } else {
        console.error("[getAllPostList] Skipping post due to error:", result.reason);
      }
    }

    return posts.sort((a, b) => b.frontmatter.date.localeCompare(a.frontmatter.date));
}
