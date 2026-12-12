import { CmsPage, cmsMetadata } from '@/components/site/CmsPage';

export const generateMetadata = () => cmsMetadata('partnerships', 'Partnerships');

export default function PartnershipsPage() {
  return (
    <CmsPage
      slug="partnerships"
      eyebrow="Get Involved"
      fallbackTitle="Partnerships"
      lede="Organisations that want to work with Our Hope Foundation."
    />
  );
}
