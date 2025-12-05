/**
 * Blue UAS Data Collector
 * Collects data from official Blue UAS list and other public sources
 * 
 * Legal: Government data is public domain
 */

import { prisma } from '../src/lib/prisma';

interface BlueUASProduct {
  company: string;
  product: string;
  model?: string;
  category: string;
  website?: string;
  description?: string;
}

// Official Blue UAS List (you'll need to find the actual source)
// This is a template - you'll need to adapt it to the actual data source
const BLUE_UAS_PRODUCTS: BlueUASProduct[] = [
  // Example structure - replace with actual data
  {
    company: 'Skydio',
    product: 'X2D',
    model: 'X2D',
    category: 'Unmanned Systems',
    website: 'https://www.skydio.com',
    description: 'Autonomous drone approved for Blue UAS program'
  },
  // Add more from official Blue UAS list
];

/**
 * Collect and import Blue UAS products
 */
export async function collectBlueUAS() {
  console.log('🌐 Collecting Blue UAS products from public sources...');

  for (const item of BLUE_UAS_PRODUCTS) {
    try {
      // Find or create company
      let company = await prisma.company.findUnique({
        where: { slug: item.company.toLowerCase().replace(/\s+/g, '-') }
      });

      if (!company) {
        company = await prisma.company.create({
          data: {
            name: item.company,
            slug: item.company.toLowerCase().replace(/\s+/g, '-'),
            website: item.website,
            verificationStatus: 'verified',
            verifiedAt: new Date(),
          }
        });
        console.log(`✅ Created company: ${item.company}`);
      }

      // Find category
      const category = await prisma.category.findFirst({
        where: { slug: item.category.toLowerCase().replace(/\s+/g, '-') }
      });

      // Find Blue UAS verification standard
      const blueUAS = await prisma.verificationStandard.findUnique({
        where: { slug: 'blue-uas' }
      });

      if (!blueUAS) {
        console.error('Blue UAS verification standard not found!');
        continue;
      }

      // Create or update product
      const productSlug = `${item.company.toLowerCase().replace(/\s+/g, '-')}-${item.product.toLowerCase().replace(/\s+/g, '-')}`;
      
      await prisma.product.upsert({
        where: { slug: productSlug },
        update: {
          verificationStatus: 'verified',
          verificationStandards: [blueUAS.id],
          verifiedAt: new Date(),
        },
        create: {
          name: `${item.company} ${item.product}`,
          slug: productSlug,
          description: item.description || `${item.product} by ${item.company}, approved for Blue UAS program`,
          shortDescription: item.description || `Blue UAS approved ${item.product}`,
          companyId: company.id,
          categoryId: category?.id,
          productType: 'Hardware',
          industryTags: ['Defense', 'Government'],
          verificationStatus: 'verified',
          verificationStandards: [blueUAS.id],
          verificationNotes: 'Listed on official Blue UAS approved list',
          externalProductUrl: item.website,
          isFeatured: true,
          verifiedAt: new Date(),
        }
      });

      console.log(`✅ Processed: ${item.company} ${item.product}`);
    } catch (error) {
      console.error(`❌ Error processing ${item.company} ${item.product}:`, error);
    }
  }

  console.log('✅ Blue UAS collection complete!');
}

// Run if called directly
if (require.main === module) {
  collectBlueUAS()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
}

