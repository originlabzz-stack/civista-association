import {
  GALLERY_CATEGORIES,
  NOTICE_CATEGORIES,
  SLIDESHOW_CATEGORIES,
  USEFUL_LINK_CATEGORIES,
} from '../../lib/constants';

export const COLLECTION_SCHEMAS = {
  slideshow: {
    collectionName: 'portal_slideshow',
    title: 'Slideshow',
    description: 'Curated hero slides shown on the Home page. Categories: Lab, Activity, College, Brand.',
    fields: [
      {
        name: 'imageUrl',
        label: 'Slide Image',
        type: 'image',
        hint: 'Upload an image or paste a URL. Optional for a logo-only Brand slide.',
      },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        options: SLIDESHOW_CATEGORIES,
        defaultValue: 'Lab',
        required: true,
      },
      {
        name: 'caption',
        label: 'Caption',
        type: 'text',
        required: true,
        placeholder: 'One-line description shown on the slide',
      },
      {
        name: 'linkTo',
        label: 'Optional Link',
        type: 'text',
        placeholder: '/labs, /techfest, or https://...',
      },
      {
        name: 'order',
        label: 'Display Order',
        type: 'number',
        defaultValue: 1,
      },
    ],
    getTitle: (item) => item.caption || 'Untitled slide',
    getSubtitle: (item) => `${item.category || 'Slide'}${item.linkTo ? ` · ${item.linkTo}` : ''} · Order ${item.order ?? '-'}`,
  },

  notices: {
    collectionName: 'portal_notices',
    title: 'Notices',
    description: 'Announcements shown on the Home page and Notice Board. Expired notices hide automatically.',
    autoPublishedAt: true,
    fields: [
      {
        name: 'title',
        label: 'Notice Title',
        type: 'text',
        required: true,
        placeholder: 'e.g., S4 Surveying Practical Exam Schedule',
      },
      {
        name: 'body',
        label: 'Details',
        type: 'textarea',
        required: true,
        placeholder: 'Full notice text...',
      },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        options: NOTICE_CATEGORIES,
        defaultValue: 'Event',
        required: true,
      },
      {
        name: 'expiresAt',
        label: 'Expiry Date & Time (Optional)',
        type: 'datetime',
        hint: 'Leave blank if the notice should remain visible indefinitely.',
      },
      {
        name: 'order',
        label: 'Display Order',
        type: 'number',
        defaultValue: 1,
      },
    ],
    getTitle: (item) => item.title || 'Untitled notice',
    getSubtitle: (item) => `${item.category || 'Notice'} · Order ${item.order ?? '-'}`,
  },

  committee: {
    collectionName: 'portal_committee',
    title: 'Committee',
    description: 'Student office bearers for the current academic year.',
    fields: [
      { name: 'name', label: 'Full Name', type: 'text', required: true },
      {
        name: 'role',
        label: 'Role / Position',
        type: 'text',
        required: true,
        placeholder: 'e.g., Secretary, Chairman, Treasurer',
      },
      { name: 'photoUrl', label: 'Photo', type: 'image' },
      { name: 'contact', label: 'Contact (Phone / Email)', type: 'text' },
      {
        name: 'year',
        label: 'Academic Year',
        type: 'text',
        required: true,
        placeholder: 'e.g., 2026–27',
      },
      { name: 'order', label: 'Display Order', type: 'number', defaultValue: 1 },
    ],
    getTitle: (item) => item.name || 'Unnamed member',
    getSubtitle: (item) => `${item.role || 'Member'}${item.year ? ` (${item.year})` : ''} · Order ${item.order ?? '-'}`,
  },

  faculty: {
    collectionName: 'portal_faculty',
    title: 'Faculty',
    description: 'Civil Engineering department faculty directory.',
    fields: [
      { name: 'name', label: 'Faculty Name', type: 'text', required: true },
      {
        name: 'designation',
        label: 'Designation',
        type: 'text',
        required: true,
        placeholder: 'e.g., Head of Section, Lecturer in Civil Engineering',
      },
      {
        name: 'qualification',
        label: 'Qualification',
        type: 'text',
        required: true,
        placeholder: 'e.g., M.Tech Structural Engineering',
      },
      { name: 'email', label: 'Email', type: 'text', placeholder: 'faculty@example.com' },
      { name: 'photoUrl', label: 'Photo', type: 'image' },
      { name: 'order', label: 'Display Order', type: 'number', defaultValue: 1 },
    ],
    getTitle: (item) => item.name || 'Unnamed faculty',
    getSubtitle: (item) => `${item.designation || ''}${item.qualification ? ` · ${item.qualification}` : ''}`,
  },

  labs: {
    collectionName: 'portal_labs',
    title: 'Labs',
    description: 'Department laboratories and equipment chips.',
    fields: [
      {
        name: 'name',
        label: 'Laboratory Name',
        type: 'text',
        required: true,
        placeholder: 'e.g., Concrete & Material Testing Lab',
      },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'imageUrl', label: 'Lab Photo', type: 'image' },
      {
        name: 'equipment',
        label: 'Equipment List (comma-separated)',
        type: 'list',
        placeholder: 'Compression Testing Machine, Vicat Apparatus, Slump Cone',
      },
      { name: 'order', label: 'Display Order', type: 'number', defaultValue: 1 },
    ],
    getTitle: (item) => item.name || 'Unnamed lab',
    getSubtitle: (item) =>
      `${Array.isArray(item.equipment) ? item.equipment.length : 0} equipment items · Order ${item.order ?? '-'}`,
  },

  fests: {
    collectionName: 'portal_fests',
    title: 'Tech Fest',
    description: 'Karnak Tech Fest editions (most recent 1–2 editions are displayed in the archive).',
    fields: [
      {
        name: 'title',
        label: 'Edition Title',
        type: 'text',
        required: true,
        placeholder: 'e.g., Karnak 2026',
      },
      { name: 'year', label: 'Year', type: 'number', required: true, placeholder: '2026' },
      { name: 'date', label: 'Event Dates', type: 'text', placeholder: 'e.g., 14–15 Feb 2026' },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'imageUrl', label: 'Banner / Photo', type: 'image' },
      {
        name: 'highlights',
        label: 'Highlights (comma-separated)',
        type: 'list',
        placeholder: 'Total Station Challenge, AutoCAD Drafting, Concrete Cube Test',
      },
      { name: 'order', label: 'Display Order', type: 'number', defaultValue: 1 },
    ],
    getTitle: (item) => item.title || 'Untitled edition',
    getSubtitle: (item) => `${item.year || ''}${item.date ? ` · ${item.date}` : ''}`,
  },

  recruiters: {
    collectionName: 'portal_recruiters',
    title: 'Recruiters',
    description: 'Recruiting companies and engineering firms. Sample companies can be hidden, deleted individually, or cleared altogether below.',
    fields: [
      { name: 'name', label: 'Company Name', type: 'text', required: true },
      { name: 'sector', label: 'Sector / Focus (Optional)', type: 'text', placeholder: 'e.g., Structural Engineering' },
      {
        name: 'icon',
        label: 'Fallback Icon (if no logo image)',
        type: 'select',
        options: ['building', 'hardhat', 'compass', 'layers', 'landmark', 'ruler', 'truck', 'drafting', 'waves', 'hammer'],
        defaultValue: 'building',
      },
      { name: 'logoUrl', label: 'Company Logo (Optional)', type: 'image' },
      { name: 'order', label: 'Display Order', type: 'number', defaultValue: 1 },
    ],
    getTitle: (item) => item.name || 'Unnamed company',
    getSubtitle: (item) =>
      `${item.isSample ? 'Sample company · ' : ''}${item.sector ? `${item.sector} · ` : ''}Order ${item.order ?? '-'}`,
  },

  links: {
    collectionName: 'portal_useful_links',
    title: 'Useful Links',
    description: 'Links grouped by SITTTR, Results, Infosphere, and External.',
    fields: [
      { name: 'label', label: 'Link Label', type: 'text', required: true },
      { name: 'url', label: 'URL', type: 'text', required: true, placeholder: 'https://...' },
      { name: 'description', label: 'Description', type: 'textarea' },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        options: USEFUL_LINK_CATEGORIES,
        defaultValue: 'SITTTR',
        required: true,
      },
      { name: 'order', label: 'Display Order', type: 'number', defaultValue: 1 },
    ],
    getTitle: (item) => item.label || 'Untitled link',
    getSubtitle: (item) => `${item.category || 'External'} · ${item.url || ''}`,
  },

  gallery: {
    collectionName: 'portal_gallery',
    title: 'Gallery',
    description: 'Campus, laboratory, fieldwork, and Karnak Tech Fest photos displayed on the /gallery page.',
    fields: [
      {
        name: 'imageUrl',
        label: 'Photo',
        type: 'image',
        required: true,
        hint: 'Upload an image file or paste a direct photo URL.',
      },
      {
        name: 'title',
        label: 'Photo Title',
        type: 'text',
        required: true,
        placeholder: 'e.g., Surveying Fieldwork in Wayanad',
      },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        options: GALLERY_CATEGORIES,
        defaultValue: 'Labs',
        required: true,
      },
      {
        name: 'caption',
        label: 'Caption (Optional)',
        type: 'textarea',
        placeholder: 'Short description shown below the photo or in lightbox preview...',
      },
      { name: 'order', label: 'Display Order', type: 'number', defaultValue: 1 },
    ],
    getTitle: (item) => item.title || 'Untitled photo',
    getSubtitle: (item) => `${item.category || 'Photo'} · Order ${item.order ?? '-'}`,
  },

  festEvents: {
    collectionName: 'portal_fest_events',
    title: 'Tech Fest Events',
    description: 'Competition tracks shown on /techfest and selectable on /techfest/register.',
    fields: [
      { name: 'name', label: 'Event Name', type: 'text', required: true },
      {
        name: 'type',
        label: 'Participation Type',
        type: 'select',
        options: ['individual', 'team'],
        defaultValue: 'individual',
        required: true,
      },
      { name: 'fee', label: 'Entry Fee (₹, 0 for free)', type: 'number', defaultValue: 0 },
      { name: 'track', label: 'Track / Corner Label (Optional)', type: 'text', placeholder: 'e.g., Flagship Lab, CAD Studio' },
      { name: 'description', label: 'Short Description / Rules Summary', type: 'textarea' },
      { name: 'order', label: 'Display Order', type: 'number', defaultValue: 1 },
    ],
    getTitle: (item) => item.name || 'Unnamed event',
    getSubtitle: (item) =>
      `${item.type || 'individual'} · ${item.track ? `${item.track} · ` : ''}₹${Number(item.fee) || 0} · Order ${item.order ?? '-'}`,
  },
};
