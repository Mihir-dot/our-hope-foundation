import { CmsPage, cmsMetadata } from '@/components/site/CmsPage';

export const generateMetadata = () => cmsMetadata('support-our-foundation', 'Support Our Foundation');

export default function SupportPage() {
  return (
    <CmsPage
      slug="support-our-foundation"
      eyebrow="Get Involved"
      fallbackTitle="Support Our Foundation"
      lede="Ways to support learning for disability families across Australia."
    />
  );
}
