import {
  audiences,
  auStates,
  donationStatuses,
  enquiryStatuses,
  eventFormats,
  programFormats,
  resourceLanguages,
  resourceTypes,
  roles,
  topics,
} from '@ohf/shared';
import { labelize } from '@/lib/format';
import { publicPathForPage } from '@/lib/routes';

export type FieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'url'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'checks'
  | 'number'
  | 'datetime'
  | 'json'
  | 'media';

export type FieldSpec = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  options?: { value: string; label: string }[];
  optionsFrom?: string;
  optionLabel?: string;
  span?: 2;
  rows?: number;
  readOnly?: boolean;
};

export type ColumnSpec = { key: string; label: string; kind?: 'text' | 'status' | 'date' | 'money' | 'bool' };

export type ResourceConfig = {
  title: string;
  singular: string;
  endpoint: string;
  columns: ColumnSpec[];
  fields: FieldSpec[];
  create?: boolean;
  remove?: 'delete' | 'archive';
  permanentDelete?: boolean;
  publish?: boolean;
  publishable?: boolean;
  readOnly?: boolean;
  publicEffect?: string;
  publicUrlFor?: (row: Record<string, unknown>) => string | null;
  previewKind?: 'program' | 'event' | 'resource' | 'story' | 'team';
  statusFilter?: { value: string; label: string }[];
};

const choice = (values: readonly string[]) => values.map((value) => ({ value, label: labelize(value) }));
const visibilityOptions = [
  { value: 'draft', label: 'Hidden (draft)' },
  { value: 'published', label: 'On the website' },
  { value: 'archived', label: 'Removed' },
];
const status: FieldSpec = {
  name: 'status',
  label: 'Visibility',
  type: 'select',
  required: true,
  options: visibilityOptions,
  hint: 'Hidden and Removed stay off the public site. On the website is what visitors can read.',
};
const webAddress = (hint = 'Filled in automatically from the title. This becomes the public website link.'): FieldSpec => ({
  name: 'slug',
  label: 'Web address',
  type: 'text',
  required: true,
  hint,
});
const seo: FieldSpec[] = [
  { name: 'seoTitle', label: 'Search engine title (optional)', type: 'text', span: 2, hint: 'Shown in Google search results. Leave blank to use the main title.' },
  { name: 'seoDescription', label: 'Search engine description (optional)', type: 'textarea', rows: 3, span: 2, hint: 'A short summary shown under the title in Google.' },
];

const str = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : '');

export const resources = {
  page: {
    title: 'Pages',
    singular: 'Page',
    endpoint: '/admin/pages',
    create: true,
    remove: 'delete',
    publish: true,
    publishable: true,
    publicEffect: 'Open Home to edit every homepage section with simple forms. Other pages (About, Contact, Volunteer, Partnerships, Support, Privacy, Terms, or any new page you create) appear live at their web address when set to On the website.',
    publicUrlFor: (row) => (str(row.slug) ? publicPathForPage(str(row.slug)) : null),
    statusFilter: visibilityOptions,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'slug', label: 'Web address' },
      { key: 'status', label: 'Visibility', kind: 'status' },
      { key: 'updatedAt', label: 'Updated', kind: 'date' },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      webAddress(),
      status,
      ...seo,
      {
        name: 'blocks',
        label: 'Page sections (advanced)',
        type: 'json',
        span: 2,
        rows: 18,
        hint: 'Standard pages and Home use guided forms automatically. Only custom multi-block pages show this box.',
      },
    ],
  },
  program: {
    title: 'Programs',
    singular: 'Program',
    endpoint: '/admin/programs',
    create: true,
    remove: 'archive',
    permanentDelete: true,
    publishable: true,
    previewKind: 'program',
    publicEffect: 'Programs marked On the website appear on /programs and in site Search. Tick "Featured on homepage" to also show this program in the homepage Our Programs section.',
    publicUrlFor: (row) => (str(row.slug) ? `/programs/${str(row.slug)}` : null),
    statusFilter: visibilityOptions,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'format', label: 'Format' },
      { key: 'status', label: 'Visibility', kind: 'status' },
      { key: 'featured', label: 'Featured', kind: 'bool' },
    ],
    fields: [
      { name: 'title', label: 'Program title', type: 'text', required: true },
      webAddress('Filled in from the title. Public link: /programs/this-address'),
      { name: 'summary', label: 'Short summary', type: 'textarea', span: 2, rows: 3, hint: 'Shown on the program card on the homepage and Programs page.' },
      { name: 'body', label: 'Full description', type: 'textarea', span: 2, rows: 8, hint: 'Use a blank line between paragraphs.' },
      { name: 'format', label: 'Format', type: 'select', options: choice(programFormats) },
      { name: 'durationText', label: 'Duration / time commitment', type: 'text', hint: 'For example: 60 minutes, or 3 weekly sessions.' },
      status,
      { name: 'featured', label: 'Featured on homepage', type: 'checkbox' },
      { name: 'audiences', label: 'Who this is for', type: 'checks', options: choice(audiences), span: 2 },
      { name: 'topics', label: 'Topics', type: 'checks', options: choice(topics), span: 2 },
      { name: 'coverId', label: 'Cover photo', type: 'media', span: 2, hint: 'Shown on the program card and at the top of the program page.' },
      ...seo,
    ],
  },
  pathway: {
    title: 'Pathways',
    singular: 'Pathway',
    endpoint: '/admin/pathways',
    create: true,
    remove: 'archive',
    permanentDelete: true,
    publishable: true,
    publicEffect: 'Learning Pathways marked On the website appear on /learn and in the Explore & Learn hub, grouping related resources for families.',
    publicUrlFor: (row) => (str(row.slug) ? `/learn/${str(row.slug)}` : null),
    statusFilter: visibilityOptions,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'slug', label: 'Web address' },
      { key: 'status', label: 'Visibility', kind: 'status' },
    ],
    fields: [
      { name: 'title', label: 'Pathway title', type: 'text', required: true },
      webAddress('Filled in from the title. Public link: /learn/this-address'),
      { name: 'summary', label: 'Short summary', type: 'textarea', span: 2, rows: 3 },
      status,
      { name: 'resourceIds', label: 'Resources included in this pathway', type: 'checks', optionsFrom: '/admin/resources?limit=50', optionLabel: 'title', span: 2, hint: 'Only resources marked On the website will be shown to visitors.' },
    ],
  },
  event: {
    title: 'Events',
    singular: 'Event',
    endpoint: '/admin/events',
    create: true,
    remove: 'archive',
    permanentDelete: true,
    publishable: true,
    previewKind: 'event',
    publicEffect: 'Events marked On the website appear under Upcoming or Past on /events, and upcoming events appear on the homepage. Visitors register right on the event page.',
    publicUrlFor: (row) => (str(row.slug) ? `/events/${str(row.slug)}` : null),
    statusFilter: visibilityOptions,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'startAt', label: 'Starts', kind: 'date' },
      { key: 'format', label: 'Format' },
      { key: 'status', label: 'Visibility', kind: 'status' },
    ],
    fields: [
      { name: 'title', label: 'Event title', type: 'text', required: true },
      webAddress('Filled in from the title. Public link: /events/this-address'),
      { name: 'summary', label: 'Short summary', type: 'textarea', span: 2, rows: 3, hint: 'Shown on the event card on the homepage and Events page.' },
      { name: 'body', label: 'Event details', type: 'textarea', span: 2, rows: 6 },
      { name: 'format', label: 'Format', type: 'select', options: choice(eventFormats) },
      status,
      { name: 'startAt', label: 'Starts (Sydney time)', type: 'datetime', required: true },
      { name: 'endAt', label: 'Ends (Sydney time)', type: 'datetime', required: true },
      { name: 'timezone', label: 'Timezone', type: 'text' },
      { name: 'capacity', label: 'Maximum places', type: 'number', hint: 'Once full, extra registrations go to the waitlist automatically.' },
      { name: 'venueName', label: 'Venue name (for in-person events)', type: 'text' },
      { name: 'state', label: 'State', type: 'select', options: [{ value: '', label: 'None / Australia-wide' }, ...auStates.map((state) => ({ value: state, label: state }))] },
      { name: 'address', label: 'Street address', type: 'text', span: 2 },
      { name: 'onlineUrl', label: 'Online meeting link (Zoom / Teams)', type: 'url', span: 2, hint: 'Private: emailed only to registered attendees, never shown publicly on the page.' },
      { name: 'speakerIds', label: 'Speakers', type: 'checks', optionsFrom: '/admin/speakers?limit=50', optionLabel: 'name', span: 2 },
      { name: 'coverId', label: 'Cover photo', type: 'media', span: 2, hint: 'Optional photo shown on the event card and event page.' },
      ...seo,
    ],
  },
  resource: {
    title: 'Resources',
    singular: 'Resource',
    endpoint: '/admin/resources',
    create: true,
    remove: 'archive',
    permanentDelete: true,
    publishable: true,
    previewKind: 'resource',
    publicEffect: 'Resources marked On the website appear in /resources and in Explore & Learn. Articles show under Articles & Guides, and webinar recordings show under Videos & Downloads.',
    publicUrlFor: (row) => (str(row.slug) ? `/resources/${str(row.slug)}` : null),
    statusFilter: visibilityOptions,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'type', label: 'Type' },
      { key: 'status', label: 'Visibility', kind: 'status' },
      { key: 'language', label: 'Language' },
    ],
    fields: [
      { name: 'title', label: 'Resource title', type: 'text', required: true },
      webAddress('Filled in from the title. Public link: /resources/this-address'),
      { name: 'type', label: 'Type', type: 'select', required: true, options: choice(resourceTypes) },
      { name: 'language', label: 'Language', type: 'select', options: choice(resourceLanguages) },
      { name: 'summary', label: 'Short summary', type: 'textarea', span: 2, rows: 3 },
      { name: 'body', label: 'Resource content', type: 'textarea', span: 2, rows: 8 },
      { name: 'transcript', label: 'Transcript', type: 'textarea', span: 2, rows: 6, hint: 'Required before a Webinar Recording can be set to On the website (for accessibility).' },
      { name: 'externalUrl', label: 'External link (optional)', type: 'url', span: 2, hint: 'For example, a YouTube or external guide URL starting with https://' },
      { name: 'fileId', label: 'Downloadable file (PDF or image)', type: 'media', span: 2, hint: 'Upload or pick a PDF/image for visitors to download.' },
      { name: 'minutes', label: 'Reading / watching minutes', type: 'number' },
      { name: 'pageCount', label: 'Number of pages', type: 'number' },
      status,
      { name: 'featured', label: 'Feature in Explore & Learn', type: 'checkbox' },
      { name: 'topics', label: 'Topics', type: 'checks', options: choice(topics), span: 2 },
      { name: 'audiences', label: 'Who this is for', type: 'checks', options: choice(audiences), span: 2 },
      ...seo,
    ],
  },
  story: {
    title: 'Stories',
    singular: 'Story',
    endpoint: '/admin/stories',
    create: true,
    remove: 'archive',
    permanentDelete: true,
    publishable: true,
    previewKind: 'story',
    publicEffect: 'Stories marked On the website appear on /stories and in the Explore & Learn hub. Only publish stories approved by the family and Foundation.',
    publicUrlFor: (row) => (str(row.slug) ? `/stories/${str(row.slug)}` : null),
    statusFilter: visibilityOptions,
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'authorName', label: 'Author' },
      { key: 'status', label: 'Visibility', kind: 'status' },
      { key: 'publishedAt', label: 'Published', kind: 'date' },
    ],
    fields: [
      { name: 'title', label: 'Story title', type: 'text', required: true },
      webAddress('Filled in from the title. Public link: /stories/this-address'),
      { name: 'authorName', label: 'Author / family name (as approved)', type: 'text' },
      { name: 'publishedAt', label: 'Published date (Sydney)', type: 'datetime' },
      { name: 'excerpt', label: 'Short excerpt', type: 'textarea', span: 2, rows: 3, hint: 'Shown on the story card before a visitor opens the full story.' },
      { name: 'body', label: 'Full story', type: 'textarea', span: 2, rows: 10 },
      status,
      { name: 'coverId', label: 'Cover photo', type: 'media', span: 2, hint: 'Optional photo shown on the story card and story page.' },
      ...seo,
    ],
  },
  speaker: {
    title: 'Speakers',
    singular: 'Speaker',
    endpoint: '/admin/speakers',
    create: true,
    remove: 'delete',
    publicEffect: 'Speakers do not have their own public index page. Their name and role appear on an event page when you attach them to that event.',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'role', label: 'Role' },
      { key: 'organisation', label: 'Organisation' },
    ],
    fields: [
      { name: 'name', label: 'Full name', type: 'text', required: true },
      { name: 'role', label: 'Role / title', type: 'text' },
      { name: 'organisation', label: 'Organisation', type: 'text', span: 2 },
      { name: 'bio', label: 'Short bio', type: 'textarea', span: 2, rows: 6 },
      { name: 'photoId', label: 'Photo (optional)', type: 'media', span: 2 },
    ],
  },
  team: {
    title: 'Team',
    singular: 'Team member',
    endpoint: '/admin/team',
    create: true,
    remove: 'archive',
    permanentDelete: true,
    publishable: true,
    previewKind: 'team',
    publicEffect: 'Team members marked On the website appear in the dedicated Our Team section on the homepage (between Our Values and Explore & Learn) and have a full profile page at /team/their-address. Never use stock portraits — until an approved photo is uploaded, the site displays clean initials.',
    publicUrlFor: (row) => (str(row.slug) ? `/team/${str(row.slug)}` : null),
    statusFilter: visibilityOptions,
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'position', label: 'Position' },
      { key: 'status', label: 'Visibility', kind: 'status' },
      { key: 'sortOrder', label: 'Order' },
    ],
    fields: [
      { name: 'name', label: 'Full name (as approved)', type: 'text', required: true },
      webAddress('Filled in from the name. Public profile link: /team/this-address'),
      { name: 'position', label: 'Position / role', type: 'text', span: 2 },
      { name: 'bio', label: 'Short biography', type: 'textarea', span: 2, rows: 8, hint: 'Brief professional introduction approved before publication.' },
      status,
      { name: 'sortOrder', label: 'Display order (1 shows first)', type: 'number' },
      { name: 'photoId', label: 'Approved headshot / photograph', type: 'media', span: 2, hint: 'Upload an approved real photograph here. Until uploaded, clean initials are shown.' },
      ...seo,
    ],
  },
  donation: {
    title: 'Donations',
    singular: 'Donation',
    endpoint: '/admin/donations',
    readOnly: true,
    publicEffect: 'Read-only record of gifts made through the public Donate page. Viewing this list does not change the donation page.',
    statusFilter: choice(donationStatuses),
    columns: [
      { key: 'donorEmail', label: 'Donor' },
      { key: 'amountCents', label: 'Amount', kind: 'money' },
      { key: 'frequency', label: 'Frequency' },
      { key: 'status', label: 'Status', kind: 'status' },
      { key: 'createdAt', label: 'Received', kind: 'date' },
    ],
    fields: [
      { name: 'donorName', label: 'Name', type: 'text', readOnly: true },
      { name: 'donorEmail', label: 'Email', type: 'text', readOnly: true },
      { name: 'amountCents', label: 'Amount', type: 'text', readOnly: true },
      { name: 'frequency', label: 'Frequency', type: 'text', readOnly: true },
      { name: 'status', label: 'Status', type: 'text', readOnly: true },
      { name: 'dedication', label: 'Dedication', type: 'textarea', span: 2, readOnly: true },
      { name: 'stripeCheckoutSessionId', label: 'Checkout session', type: 'text', span: 2, readOnly: true },
      { name: 'createdAt', label: 'Received', type: 'text', readOnly: true },
    ],
  },
  enquiry: {
    title: 'Enquiries',
    singular: 'Enquiry',
    endpoint: '/admin/enquiries',
    remove: 'delete',
    publicEffect: 'Messages sent by visitors through Contact Us and Get Involved appear here. Updating the status helps your team track replies and does not change the public website.',
    statusFilter: choice(enquiryStatuses),
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'type', label: 'Type' },
      { key: 'email', label: 'Email' },
      { key: 'status', label: 'Status', kind: 'status' },
      { key: 'createdAt', label: 'Received', kind: 'date' },
    ],
    fields: [
      { name: 'status', label: 'Reply status', type: 'select', options: choice(enquiryStatuses) },
      { name: 'type', label: 'Topic', type: 'text', readOnly: true },
      { name: 'name', label: 'Name', type: 'text', readOnly: true },
      { name: 'email', label: 'Email', type: 'email', readOnly: true },
      { name: 'phone', label: 'Phone', type: 'text', readOnly: true },
      { name: 'state', label: 'State', type: 'text', readOnly: true },
      { name: 'organisation', label: 'Organisation', type: 'text', readOnly: true },
      { name: 'wwcc', label: 'WWCC', type: 'text', readOnly: true },
      { name: 'availability', label: 'Availability', type: 'text', span: 2, readOnly: true },
      { name: 'message', label: 'Message', type: 'textarea', span: 2, rows: 8, readOnly: true },
    ],
  },
  user: {
    title: 'Users',
    singular: 'Staff user',
    endpoint: '/admin/users',
    publicEffect: 'Staff accounts that can sign into this admin panel. Nothing on this screen appears on the public website.',
    create: true,
    remove: 'delete',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'role', label: 'Role' },
      { key: 'disabled', label: 'Disabled', kind: 'bool' },
    ],
    fields: [
      { name: 'name', label: 'Full name', type: 'text', required: true },
      { name: 'email', label: 'Email address', type: 'email', required: true, hint: 'Email is set when the account is created.' },
      { name: 'role', label: 'Permission level', type: 'select', options: choice(roles), hint: 'Owner: everything · Admin: content & inbox · Editor: content only · Finance: donations.' },
      { name: 'password', label: 'Password', type: 'password', hint: 'At least 10 characters. Leave blank when editing to keep the current password.', span: 2 },
      { name: 'disabled', label: 'Disable sign-in for this user', type: 'checkbox' },
    ],
  },
} satisfies Record<string, ResourceConfig>;
