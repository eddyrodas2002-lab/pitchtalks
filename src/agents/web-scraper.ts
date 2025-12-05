/**
 * Web Scraper for Product Information
 * Uses Playwright to scrape public product pages
 */

import { chromium, Browser, Page } from 'playwright';
import { ProductData } from './types';

export class WebScraper {
  private browser: Browser | null = null;

  async initialize() {
    if (!this.browser) {
      // Use system chromium in Docker, or Playwright's bundled browser in local dev
      const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || 
        (process.platform === 'linux' ? '/usr/bin/chromium-browser' : undefined);
      
      this.browser = await chromium.launch({
        headless: true,
        executablePath: executablePath,
        args: ['--no-sandbox', '--disable-setuid-sandbox'], // Required for Docker
      });
    }
  }

  async scrapeProductPage(url: string): Promise<Partial<ProductData>> {
    await this.initialize();
    
    if (!this.browser) {
      throw new Error('Browser not initialized');
    }

    const page = await this.browser.newPage();
    
    try {
      // Set a reasonable timeout
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      
      // Wait a bit for dynamic content
      await page.waitForTimeout(2000);

      // Extract basic information
      const data: Partial<ProductData> = {
        productUrl: url,
      };

      // Try to extract product name (common selectors)
      const nameSelectors = [
        'h1',
        '[data-product-name]',
        '.product-title',
        '.product-name',
        'title',
      ];

      for (const selector of nameSelectors) {
        const element = await page.$(selector);
        if (element) {
          const text = await element.textContent();
          if (text && text.trim()) {
            data.name = text.trim();
            break;
          }
        }
      }

      // Try to extract description
      const descSelectors = [
        '[data-product-description]',
        '.product-description',
        '.product-details',
        'meta[name="description"]',
      ];

      for (const selector of descSelectors) {
        if (selector.startsWith('meta')) {
          const meta = await page.$('meta[name="description"]');
          if (meta) {
            data.description = await meta.getAttribute('content') || undefined;
            break;
          }
        } else {
          const element = await page.$(selector);
          if (element) {
            const text = await element.textContent();
            if (text && text.trim() && text.length > 50) {
              data.description = text.trim();
              break;
            }
          }
        }
      }

      // Extract images
      const images: string[] = [];
      const imgElements = await page.$$('img');
      for (const img of imgElements) {
        const src = await img.getAttribute('src');
        if (src && !src.startsWith('data:')) {
          const fullUrl = src.startsWith('http') ? src : new URL(src, url).toString();
          images.push(fullUrl);
        }
      }
      if (images.length > 0) {
        data.images = images.slice(0, 5); // Limit to 5 images
      }

      // Extract company name from URL or page
      const urlParts = new URL(url);
      const domain = urlParts.hostname;
      data.companyWebsite = `https://${domain}`;
      
      // Try to find company name
      const companySelectors = [
        '[data-company-name]',
        '.company-name',
        'meta[property="og:site_name"]',
      ];

      for (const selector of companySelectors) {
        if (selector.includes('meta')) {
          const meta = await page.$('meta[property="og:site_name"]');
          if (meta) {
            data.company = await meta.getAttribute('content') || undefined;
            break;
          }
        } else {
          const element = await page.$(selector);
          if (element) {
            const text = await element.textContent();
            if (text && text.trim()) {
              data.company = text.trim();
              break;
            }
          }
        }
      }

      // Extract all text content for AI analysis
      const bodyText = await page.textContent('body');
      data.description = data.description || bodyText?.substring(0, 2000); // Limit length

      return data;
    } catch (error) {
      console.error(`Error scraping ${url}:`, error);
      throw error;
    } finally {
      await page.close();
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

