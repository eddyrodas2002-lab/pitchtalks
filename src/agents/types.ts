/**
 * Types for AI Agent
 */

export interface ProductData {
  name: string;
  description: string;
  shortDescription?: string;
  company: string;
  companyWebsite?: string;
  productUrl: string;
  category?: string;
  productType?: string;
  industryTags?: string[];
  useCases?: string[];
  keyFeatures?: string[];
  certifications?: string[];
  specifications?: Record<string, string>;
  images?: string[];
  price?: string;
  availability?: string;
}

export interface ProductReport {
  productData: ProductData;
  analysis: {
    summary: string;
    keyHighlights: string[];
    verificationNotes?: string;
    recommendedStandards?: string[];
    confidence: number; // 0-1
  };
  fullReport: string; // Comprehensive AI-generated report
  sources: string[];
  collectedAt: Date;
}

export interface AgentConfig {
  geminiApiKey: string;
  model?: string; // 'gemini-1.5-flash', 'gemini-1.5-pro', etc.
  maxTokens?: number;
  temperature?: number;
  enableScraping?: boolean;
  rateLimit?: number; // requests per minute
}

