import PageClient from './page-client';
import { getPortfolioData } from './_lib/content';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Page() {
  const data = await getPortfolioData();
  return <PageClient data={data} />;
}
