import { SiteFooter, siteReadings } from '@/components/shared/SiteFooter';
import { getPosts } from '@/lib/posts/post-utils';
import { blogData, serialize } from '@/lib/seo/structured-data';

import { IndexSection } from './_components/Home/IndexSection';
import { PostsList } from './_components/Home/PostsList';

export default async function Page() {
  const posts = await getPosts();

  return (
    <div className="grid min-h-dvh grid-cols-1 overflow-x-clip lg:grid-cols-2">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(blogData()) }} />
      <IndexSection />
      <div className="flex flex-col">
        <PostsList
          posts={posts.map(({ slug, metadata }) => ({
            slug,
            metadata: { title: metadata.title, date: metadata.date },
          }))}
        />
        <SiteFooter readings={siteReadings()} className="px-8 pb-40 lg:border-l lg:px-10" />
      </div>
    </div>
  );
}
