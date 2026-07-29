import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { site } from '../../lib/site';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const posts = (await getCollection('journal')).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );

  return rss({
    title: `${site.name} — Journal`,
    description: 'Notes on craftsmanship, fit, fabric and wardrobe strategy.',
    site: context.site!,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.standfirst,
      pubDate: p.data.date,
      categories: [p.data.category],
      link: `/journal/${p.id}/`,
    })),
    customData: '<language>en-gb</language>',
  });
}
