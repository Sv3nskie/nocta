import { config, fields, collection, singleton } from '@keystatic/core';

// Keystatic CMS for the Nocta theme.
// local  → edits write straight to src/cms/*.json (run `npm run dev`, open /keystatic)
// github → set PUBLIC_KEYSTATIC_STORAGE=github + repo and the admin commits to GitHub (needs an SSR host: Vercel, Netlify, Cloudflare…)
const storage =
  import.meta.env.PUBLIC_KEYSTATIC_STORAGE === 'github'
    ? { kind: 'github' as const, repo: { owner: 'Sv3nskie', name: 'nocta' } }
    : { kind: 'local' as const };

const image = (label: string) => fields.pathReference({ label, pattern: 'public/media/**/*.{jpg,jpeg,png,webp}', description: 'Pick an image from public/media' });
const video = (label: string) => fields.pathReference({ label, pattern: 'public/media/**/*.mp4', description: 'Pick a video from public/media', validation: { isRequired: false } });

export default config({
  storage,
  ui: { brand: { name: 'Nocta' }, navigation: { Content: ['work'], Settings: ['site', 'hero', 'testimonials'] } },
  collections: {
    work: collection({
      label: 'Work',
      path: 'src/cms/work/*',
      format: { data: 'json' },
      slugField: 'title',
      columns: ['client', 'year'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        client: fields.text({ label: 'Client' }),
        year: fields.text({ label: 'Year' }),
        tags: fields.array(fields.text({ label: 'Tag' }), { label: 'Tags', itemLabel: (p) => p.value }),
        summary: fields.text({ label: 'Summary', multiline: true }),
        poster: image('Poster'),
        video: video('Hover video'),
        gallery: fields.array(image('Image'), { label: 'Gallery', itemLabel: (p) => p.value ?? 'image' }),
        order: fields.integer({ label: 'Order', description: 'Lower numbers show first', defaultValue: 99 }),
      },
    }),
  },
  singletons: {
    site: singleton({
      label: 'Site',
      path: 'src/cms/settings/site',
      format: { data: 'json' },
      schema: {
        brand: fields.text({ label: 'Brand' }),
        tagline: fields.text({ label: 'Tagline' }),
        description: fields.text({ label: 'Meta description', multiline: true }),
        email: fields.text({ label: 'Email' }),
        phone: fields.text({ label: 'Phone' }),
        location: fields.text({ label: 'Location' }),
        socials: fields.array(fields.object({ label: fields.text({ label: 'Label' }), href: fields.url({ label: 'URL', validation: { isRequired: false } }) }), { label: 'Social links', itemLabel: (p) => p.fields.label.value }),
      },
    }),
    hero: singleton({
      label: 'Hero & statement',
      path: 'src/cms/settings/hero',
      format: { data: 'json' },
      schema: {
        titleTop: fields.text({ label: 'Headline, first line' }),
        titleBottom: fields.text({ label: 'Headline, second line (serif)' }),
        sub: fields.text({ label: 'Sub line', multiline: true }),
        invite: fields.text({ label: 'Scroll hint' }),
        statement: fields.text({ label: 'Statement paragraph', multiline: true }),
      },
    }),
    testimonials: singleton({
      label: 'Testimonials',
      path: 'src/cms/settings/testimonials',
      format: { data: 'json' },
      schema: {
        items: fields.array(fields.object({ quote: fields.text({ label: 'Quote', multiline: true }), name: fields.text({ label: 'Name' }), role: fields.text({ label: 'Role' }) }), { label: 'Quotes', itemLabel: (p) => p.fields.name.value }),
      },
    }),
  },
});
