/**
 * Main Product Agent
 * Orchestrates web scraping, AI analysis, and data storage
 */

import { WebScraper } from './web-scraper';
import { ReportWriter } from './report-writer';
import { ProductData, ProductReport, AgentConfig } from './types';
import { prisma } from '@/lib/prisma';

export class ProductAgent {
  private scraper: WebScraper;
  private reportWriter: ReportWriter;
  private config: AgentConfig;

  constructor(config: AgentConfig) {
    this.config = config;
    this.scraper = new WebScraper();
    this.reportWriter = new ReportWriter(config);
  }

  /**
   * Analyze a product from a URL
   */
  async analyzeProduct(url: string): Promise<ProductReport> {
    console.log(`🔍 Analyzing product: ${url}`);

    // Step 1: Scrape the website
    let productData: ProductData;
    
    if (this.config.enableScraping !== false) {
      console.log('📡 Scraping product page...');
      const scraped = await this.scraper.scrapeProductPage(url);
      productData = {
        name: scraped.name || 'Unknown Product',
        description: scraped.description || '',
        productUrl: url,
        company: scraped.company || this.extractCompanyFromUrl(url),
        companyWebsite: scraped.companyWebsite,
        images: scraped.images,
      };
    } else {
      // Manual data entry
      productData = {
        name: 'Unknown Product',
        description: '',
        productUrl: url,
        company: this.extractCompanyFromUrl(url),
      };
    }

    // Step 2: Generate AI report
    console.log('🤖 Generating AI analysis...');
    const report = await this.reportWriter.generateReport(
      productData,
      productData.description
    );

    // Step 3: Save to database (optional)
    if (this.config.enableScraping !== false) {
      await this.saveToDatabase(report);
    }

    return report;
  }

  /**
   * Save product report to database
   */
  private async saveToDatabase(report: ProductReport) {
    try {
      const { productData, analysis } = report;

      // Find or create company
      const companySlug = (productData.company || 'unknown')
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');

      let company = await prisma.company.findUnique({
        where: { slug: companySlug },
      });

      if (!company && productData.company) {
        company = await prisma.company.create({
          data: {
            name: productData.company,
            slug: companySlug,
            website: productData.companyWebsite,
            verificationStatus: 'pending',
          },
        });
        console.log(`✅ Created company: ${productData.company}`);
      }

      // Find category if provided
      let category = null;
      if (productData.category) {
        category = await prisma.category.findFirst({
          where: { slug: productData.category.toLowerCase().replace(/\s+/g, '-') },
        });
      }

      // Find verification standards
      const standards = [];
      if (analysis.recommendedStandards) {
        for (const standardName of analysis.recommendedStandards) {
          const standard = await prisma.verificationStandard.findFirst({
            where: {
              OR: [
                { name: { contains: standardName, mode: 'insensitive' } },
                { slug: { contains: standardName.toLowerCase().replace(/\s+/g, '-') } },
              ],
            },
          });
          if (standard) {
            standards.push(standard.id);
          }
        }
      }

      // Create product
      const productSlug = `${companySlug}-${(productData.name || 'product')
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')}`;

      await prisma.product.upsert({
        where: { slug: productSlug },
        update: {
          description: productData.description || analysis.summary,
          shortDescription: productData.shortDescription || analysis.summary.substring(0, 500),
          verificationNotes: analysis.verificationNotes || report.fullReport,
          verificationStandards: standards,
          externalProductUrl: productData.productUrl,
          imageUrl: productData.images?.[0],
          useCases: productData.useCases || analysis.keyHighlights,
          keyFeatures: productData.keyFeatures || analysis.keyHighlights,
          certifications: productData.certifications || [],
          industryTags: productData.industryTags || [],
        },
        create: {
          name: productData.name,
          slug: productSlug,
          description: productData.description || analysis.summary,
          shortDescription: productData.shortDescription || analysis.summary.substring(0, 500),
          companyId: company?.id || '',
          categoryId: category?.id,
          productType: productData.productType,
          industryTags: productData.industryTags || [],
          verificationStatus: 'pending', // Requires manual review
          verificationStandards: standards,
          verificationNotes: analysis.verificationNotes || report.fullReport,
          externalProductUrl: productData.productUrl,
          imageUrl: productData.images?.[0],
          useCases: productData.useCases || analysis.keyHighlights,
          keyFeatures: productData.keyFeatures || analysis.keyHighlights,
          certifications: productData.certifications || [],
        },
      });

      console.log(`✅ Saved product: ${productData.name}`);
    } catch (error) {
      console.error('Error saving to database:', error);
      // Don't throw - report generation succeeded even if save failed
    }
  }

  private extractCompanyFromUrl(url: string): string {
    try {
      const domain = new URL(url).hostname;
      // Remove www. and extract company name
      return domain.replace(/^www\./, '').split('.')[0];
    } catch {
      return 'Unknown';
    }
  }

  async cleanup() {
    await this.scraper.close();
  }
}

