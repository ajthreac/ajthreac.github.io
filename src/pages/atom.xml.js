import { getPosts, getPostPath } from '../lib/posts.js';

const escapeXml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

export async function GET({ site }) {
  const posts = await getPosts();
  const entries = posts
    .map((post) => {
      const url = new URL(getPostPath(post), site);
      const updated = post.data.updated ?? post.data.date;

      return [
        '<entry>',
        '<title>' + escapeXml(post.data.title) + '</title>',
        '<id>' + escapeXml(url.href) + '</id>',
        '<link href="' + escapeXml(url.href) + '" />',
        '<updated>' + updated.toISOString() + '</updated>',
        '<published>' + post.data.date.toISOString() + '</published>',
        '<summary>' + escapeXml(post.data.description) + '</summary>',
        '</entry>',
      ].join('');
    })
    .join('');

  const latest = posts[0];
  const updated = latest?.data.updated ?? latest?.data.date ?? new Date();
  const homeUrl = escapeXml(site.href);
  const feedUrl = escapeXml(new URL('/atom.xml', site).href);
  const feed = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    '<title>ajthreac · 随手记</title>',
    '<id>' + homeUrl + '</id>',
    '<link href="' + homeUrl + '" />',
    '<link href="' + feedUrl + '" rel="self" />',
    '<updated>' + updated.toISOString() + '</updated>',
    entries,
    '</feed>',
  ].join('');

  return new Response(feed, {
    headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
  });
}
