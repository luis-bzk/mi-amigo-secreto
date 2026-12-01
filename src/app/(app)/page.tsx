import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Greeting } from '@/features/auth/components/Greeting';
import { GroupListSkeleton } from '@/features/groups/components/GroupListSkeleton';
import { HomeActions } from '@/features/groups/components/HomeActions';
import { HomeBanners } from '@/features/groups/components/HomeBanners';
import { MyGroups } from '@/features/groups/components/MyGroups';
import styles from './page.module.css';

export default function HomePage() {
  return (
    <PageContainer className={styles.page}>
      <Suspense fallback={<span className={styles.greetingFallback} />}>
        <Greeting />
      </Suspense>
      <Suspense fallback={null}>
        <HomeBanners />
      </Suspense>
      <Suspense fallback={<GroupListSkeleton />}>
        <MyGroups />
      </Suspense>
      <HomeActions />
    </PageContainer>
  );
}
