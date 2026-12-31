import { getCollection } from 'astro:content';

export async function getPosts() {
    const posts = await getCollection('blog');

    return posts.sort((a, b) => b.data.date - a.data.date);
}

export function formatDate(date) {
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        timeZone: 'UTC',
    });
}
