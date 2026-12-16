// The three tools as feeds.mjs reads them, and the news page's merged list:
// UI Jig's own posts (content/news) and the tools' blog posts, newest first.

import { getCollection } from 'astro:content';
import { artPaths } from '@uijig/site-kit/art';
import { cachedToolPosts, cachedToolReleases } from '../../scripts/feeds.mjs';

export interface Tool { id: string; title: string; website: string; repository: string }
export interface NewsItem { title: string; href: string; date: Date; description: string; tool?: Tool; image?: { src: string; alt: string } }
export interface Release { tool: string; toolName: string; tag: string; name: string; link: string; date: Date; prerelease: boolean }

export async function tools(): Promise<Tool[]> {
  return (await getCollection('tools'))
    .sort((a, b) => a.data.order - b.data.order)
    .map(({ id, data }) => ({ id, title: data.title, website: data.website, repository: data.repository }));
}

export async function news(): Promise<NewsItem[]> {
  const suite = await tools();
  const own: NewsItem[] = (await getCollection('news')).map(({ id, data }) => ({
    title: data.title,
    href: `/news/${id}/`,
    date: data.date,
    description: data.description,
    image: { src: artPaths('news', id).thumb, alt: data.cover.alt },
  }));
  const posts: NewsItem[] = (await cachedToolPosts(suite)).map((p: { title: string; link: string; date: Date; description: string; tool: string }) => ({
    title: p.title,
    href: p.link,
    date: p.date,
    description: p.description,
    tool: suite.find((t) => t.id === p.tool),
  }));
  // Newest first; on the same day, UI Jig's own posts lead.
  return [...own, ...posts].sort(
    (a, b) => b.date.getTime() - a.date.getTime() || Number(Boolean(a.tool)) - Number(Boolean(b.tool)) || a.title.localeCompare(b.title),
  );
}

export async function releases(): Promise<Release[]> {
  return cachedToolReleases(await tools());
}

export const day = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });
