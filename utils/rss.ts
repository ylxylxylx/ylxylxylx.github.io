import { Feed } from 'feed';
import { getAllPostList } from './post';
import fs from 'fs';
import path from 'path';

export async function generateRssFeed() {
  const posts = await getAllPostList();
  const siteURL = process.env.NEXT_PUBLIC_SITE_URL || 'https://chennlang.github.io';
  const siteTitle = process.env.NEXT_PUBLIC_TITLE || 'Alang\' Blog';
  const siteDescription = process.env.NEXT_PUBLIC_SUB_TITLE || '做自己的追风者~';
  const date = new Date();

  const feed = new Feed({
    title: siteTitle,
    description: siteDescription,
    id: siteURL,
    link: siteURL,
    language: 'zh-CN',
    image: `${siteURL}/favicon.ico`,
    favicon: `${siteURL}/favicon.ico`,
    copyright: `All rights reserved ${date.getFullYear()}, ${siteTitle}`,
    updated: date,
    feedLinks: {
      rss2: `${siteURL}/rss.xml`,
      json: `${siteURL}/feed.json`,
      atom: `${siteURL}/atom.xml`,
    },
    author: {
      name: siteTitle,
      email: process.env.NEXT_PUBLIC_AUTHOR_EMAIL || '',
      link: siteURL,
    },
  });

  for (const post of posts) {
    const url = `${siteURL}/post/${post.id}/`;
    const postDate = new Date(post.frontmatter.date);

    if (isNaN(postDate.getTime())) {
      console.warn(`[generateRssFeed] Skipping post "${post.id}": invalid date "${post.frontmatter.date}"`);
      continue;
    }

    feed.addItem({
      title: post.frontmatter.title || '',
      id: url,
      link: url,
      description: post.frontmatter.description || '',
      content: post.contentHtml,
      author: [
        {
          name: post.frontmatter.author || siteTitle,
          link: siteURL,
        },
      ],
      date: postDate,
      image: post.frontmatter.cover ? `${siteURL}${post.frontmatter.cover}` : undefined,
    });
  }

  const publicDir = path.join(process.cwd(), 'public');

  try {
    fs.mkdirSync(publicDir, { recursive: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to create public directory: ${msg}`);
  }

  try {
    fs.writeFileSync(path.join(publicDir, 'rss.xml'), feed.rss2());
    fs.writeFileSync(path.join(publicDir, 'atom.xml'), feed.atom1());
    fs.writeFileSync(path.join(publicDir, 'feed.json'), feed.json1());
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to write RSS feed files: ${msg}`);
  }
}
