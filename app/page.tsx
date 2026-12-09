import { getPosts } from '@/lib/posts/post-utils';
import { blogData, serialize } from '@/lib/seo/structured-data';

import { IndexSection } from './_components/Home/IndexSection';
import { PostsList } from './_components/Home/PostsList';

export default async function Page() {
  const posts = await getPosts();

  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(blogData()) }} />
      <IndexSection />
      <PostsList
        posts={posts.map(({ slug, metadata }) => ({
          slug,
          metadata: { title: metadata.title, date: metadata.date },
        }))}
      />
    </div>
  );
}
