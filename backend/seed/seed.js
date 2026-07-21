require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Article = require('../src/models/Article');
const Page = require('../src/models/Page');

// Sample Tiptap/ProseMirror JSON document exercising every rich-content
// requirement from the assignment: headings, multiple paragraphs, an
// unordered list with a nested ordered sub-list, a table, a math equation
// (custom node rendered client-side with KaTeX), a code block and a quote.
const sampleDoc = {
  type: 'doc',
  content: [
    { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Getting Started with the Platform API' }] },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'This guide walks through authenticating, making your first request, and understanding ' },
        { type: 'text', marks: [{ type: 'bold' }], text: 'rate limits' },
        { type: 'text', text: '. It is a good first read for any new integration.' },
      ],
    },
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Authentication' }] },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'All requests must include a bearer token. See the ' },
        { type: 'text', marks: [{ type: 'italic' }], text: 'Credentials' },
        { type: 'text', text: ' section of your dashboard to generate one.' },
      ],
    },
    { type: 'codeBlock', attrs: { language: 'bash' }, content: [{ type: 'text', text: 'curl https://api.example.com/v1/ping \\\n  -H "Authorization: Bearer <token>"' }] },
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Supported Endpoints' }] },
    {
      type: 'bulletList',
      content: [
        { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Articles' }] },
            { type: 'orderedList', content: [
                { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'List published articles' }] }] },
                { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Fetch a single article by slug' }] }] },
              ] },
          ] },
        { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Categories' }] }] },
        { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Pages' }] }] },
      ],
    },
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Rate Limits' }] },
    {
      type: 'table',
      content: [
        { type: 'tableRow', content: [
            { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Plan' }] }] },
            { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Requests / min' }] }] },
            { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Burst' }] }] },
          ] },
        { type: 'tableRow', content: [
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Free' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '60' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '10' }] }] },
          ] },
        { type: 'tableRow', content: [
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Pro' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '600' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: '100' }] }] },
          ] },
      ],
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: 'The allowed request rate for a rolling window can be expressed as:' }],
    },
    { type: 'mathBlock', attrs: { latex: 'R(t) = \\left\\lfloor \\frac{N \\cdot t}{W} \\right\\rfloor' } },
    {
      type: 'blockquote',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Exceeding the burst limit returns a 429 status with a Retry-After header.' }] }],
    },
  ],
};

const heroDoc = {
  type: 'doc',
  content: [
    { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Build faster with a docs site that keeps itself up to date' }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Every word on this page is served from the CMS — edit it in the admin panel and it updates here instantly.' }] },
  ],
};

const introDoc = {
  type: 'doc',
  content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'This starter ships with a documentation-style content model: categories group articles, and each article body supports headings, lists, tables, math and code — all editable without touching frontend code.' }] },
  ],
};

async function run() {
  await connectDB();

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
  const adminName = process.env.SEED_ADMIN_NAME || 'Site Administrator';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({ name: adminName, email: adminEmail, password: adminPassword, role: 'admin' });
    console.log(`[seed] created admin user: ${adminEmail}`);
  } else {
    console.log(`[seed] admin user already exists: ${adminEmail}`);
  }

  let category = await Category.findOne({ slug: 'getting-started' });
  if (!category) {
    category = await Category.create({ name: 'Getting Started', slug: 'getting-started', description: 'Onboarding guides for new users.', order: 0 });
  }
  await Category.findOneAndUpdate(
    { slug: 'api-reference' },
    { name: 'API Reference', slug: 'api-reference', description: 'Endpoint-level documentation.', order: 1 },
    { upsert: true }
  );

  const existingArticle = await Article.findOne({ slug: 'getting-started-with-the-platform-api' });
  if (!existingArticle) {
    await Article.create({
      title: 'Getting Started with the Platform API',
      slug: 'getting-started-with-the-platform-api',
      excerpt: 'Authenticate, make your first request, and understand rate limits.',
      category: category._id,
      content: sampleDoc,
      status: 'published',
      tags: ['api', 'onboarding'],
      createdBy: admin._id,
      updatedBy: admin._id,
      publishedAt: new Date(),
    });
    console.log('[seed] created sample article');
  } else {
    console.log('[seed] sample article already exists');
  }

  await Page.findOneAndUpdate(
    { slug: 'home' },
    {
      slug: 'home',
      title: 'Home',
      sections: [
        { key: 'hero', title: 'Hero', content: heroDoc, order: 0 },
        { key: 'intro', title: 'Introduction', content: introDoc, order: 1 },
      ],
      updatedBy: admin._id,
    },
    { upsert: true, setDefaultsOnInsert: true }
  );
  console.log('[seed] home page ready');

  console.log('\n[seed] done. Admin credentials:');
  console.log(`  email:    ${adminEmail}`);
  console.log(`  password: ${adminPassword}`);

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
