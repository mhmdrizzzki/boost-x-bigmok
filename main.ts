// A make.fun boost-posts entry (Node 22, standard library only).
// The entry itself is my posts on X; this program's only job is to read
// POSTS.json from the repository root, check that it names one to four X
// post addresses, and write the list to /output. Nothing it writes is scored.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_RE = /^https:\/\/(?:x|twitter)\.com\/[^/]+\/status\/(\d+)$/;

const postsPath = join(BOT_DIR, 'POSTS.json');
mkdirSync(OUTPUT_DIR, { recursive: true });

const parsed = JSON.parse(readFileSync(postsPath, 'utf8')) as { posts?: string[] };
const posts = Array.isArray(parsed.posts) ? parsed.posts : [];
if (posts.length < 1 || posts.length > 4) {
  console.error(`POSTS.json must name one to four posts, found ${posts.length}`);
  process.exit(1);
}

const seen = new Set<string>();
for (const url of posts) {
  const m = POST_RE.exec(url);
  if (!m) {
    console.error(`POSTS.json holds a post address that is not a status link: ${url}`);
    process.exit(1);
  }
  // One post of mine per make.fun post: the addresses must all be distinct.
  if (!seen.add(m[1])) {
    console.error(`POSTS.json names the same post twice: ${url}`);
    process.exit(1);
  }
}

copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
console.log(`wrote ${posts.length} post address(es) to ${join(OUTPUT_DIR, 'POSTS.json')}`);
