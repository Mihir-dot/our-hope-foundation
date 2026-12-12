import { CmsPage, cmsMetadata } from '@/components/site/CmsPage';

export const generateMetadata = () => cmsMetadata('volunteer', 'Volunteer');

export default function VolunteerPage() {
  return (
    <CmsPage
      slug="volunteer"
      eyebrow="Get Involved"
      fallbackTitle="Volunteer"
      lede="Share time with families. Placeholders stay until the Foundation approves final volunteer wording."
    />
  );
}
