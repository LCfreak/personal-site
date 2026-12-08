import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_NAME, sortUpdates, url } from '../consts';

export async function GET(context: APIContext) {
  const updates = sortUpdates(await getCollection('updates'));
  return rss({
    title: `${SITE_NAME}: updates`,
    description: 'Dated log of what I am building.',
    site: context.site!,
    items: updates.map((u) => ({
      title: u.data.title,
      pubDate: u.data.date,
      link: `${url('/')}#${u.id}`,
      description: u.data.metrics?.map((m) => `${m.label}: ${m.value}`).join('; ') ?? '',
    })),
  });
}
