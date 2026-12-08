import rss from '@astrojs/rss';
import { getAllPosts } from '../data/posts';
import { SITE } from '../data/site';

export async function GET(context: { site: URL }) {
  const posts = await getAllPosts();

  return rss({
    title: `${SITE.name.zh} · ${SITE.name.en}`,
    description: SITE.description.zh,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      link: `/blog/${post.id}/`,
    })),
  });
}
