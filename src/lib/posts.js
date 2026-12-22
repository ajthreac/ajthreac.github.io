import { getCollection } from 'astro:content';

export async function getPosts() {
  const posts = await getCollection('posts');

  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function getPostPath(post) {
  const date = post.data.date;

  return `/${date.getUTCFullYear()}/${String(date.getUTCMonth() + 1).padStart(2, '0')}/${String(date.getUTCDate()).padStart(2, '0')}/${post.id}/`;
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    timeZone: 'Asia/Shanghai',
  }).format(date);
}
