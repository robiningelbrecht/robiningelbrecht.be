import rss from '@astrojs/rss';
import { getPosts } from '../lib/blog.js';

export async function GET(context) {
    const posts = await getPosts();

    return rss({
        title: 'Robin Ingelbrecht',
        description: 'Blog posts by Robin Ingelbrecht about PHP, open source, self-hosting and more.',
        site: context.site,
        items: posts.map((post) => ({
            title: post.data.title,
            description: post.data.description,
            link: `/blog/${post.id}/`,
            pubDate: post.data.date,
        })),
    });
}
