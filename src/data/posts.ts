import { getCollection, type CollectionEntry } from 'astro:content';

const postFiles = import.meta.glob('../content/posts/*.md');

export async function getAllPosts(): Promise<CollectionEntry<'posts'>[]> {
  if (Object.keys(postFiles).length === 0) {
    return [];
  }
  const posts = await getCollection('posts');
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
