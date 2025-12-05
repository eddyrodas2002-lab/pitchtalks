/**
 * AI Report Writer
 * Uses Google Gemini to analyze product data and generate reports
 * FREE TIER AVAILABLE! 🎉
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { ProductData, ProductReport, AgentConfig } from './types';

export class ReportWriter {
  private genAI: GoogleGenerativeAI;
  private config: AgentConfig;
  private availableModels: string[] | null = null;

  constructor(config: AgentConfig) {
    this.config = config;
    
    // Validate API key format
    if (!config.geminiApiKey) {
      throw new Error('GEMINI_API_KEY is required but not provided');
    }
    
    if (config.geminiApiKey.startsWith('sk-')) {
      throw new Error(
        'Invalid API key format. This looks like an OpenAI key (starts with "sk-"). ' +
        'You need a Google Gemini API key from https://makersuite.google.com/app/apikey ' +
        '(should start with "AIza...")'
      );
    }
    
    this.genAI = new GoogleGenerativeAI(config.geminiApiKey);
  }

  /**
   * Fetch available models from the API
   */
  private async fetchAvailableModels(): Promise<string[]> {
    if (this.availableModels) {
      return this.availableModels;
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${this.config.geminiApiKey}`
      );
      
      if (!response.ok) {
        const errorText = await response.text();
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            `API key is invalid or lacks permissions (${response.status}). ` +
            `Please check your GEMINI_API_KEY. Get a key from: https://makersuite.google.com/app/apikey`
          );
        }
        throw new Error(`Failed to fetch models: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.models && Array.isArray(data.models)) {
        // Filter models that support generateContent and extract just the model name
        const allModels = data.models
          .filter((model: any) => model.supportedGenerationMethods?.includes('generateContent'))
          .map((model: any) => model.name.replace('models/', ''));
        
        // Prioritize free-tier friendly models (flash models, lite models, and non-preview models)
        const freeTierModels = allModels.filter((name: string) => 
          name.includes('flash') || 
          name.includes('lite') || 
          (!name.includes('preview') && !name.includes('exp') && !name.includes('pro'))
        );
        
        // Put free-tier models first, then others
        this.availableModels = [...freeTierModels, ...allModels.filter((m: string) => !freeTierModels.includes(m))];
        
        if (this.availableModels.length === 0) {
          throw new Error('No models found that support generateContent');
        }
        
        return this.availableModels;
      }
      
      throw new Error('Unexpected response format from API');
    } catch (error: any) {
      console.error('Error fetching available models:', error.message);
      // Return fallback models if API call fails
      return ['gemini-pro', 'gemini-1.5-flash', 'gemini-1.5-pro'];
    }
  }

  async generateReport(productData: ProductData, scrapedContent?: string): Promise<ProductReport> {
    const prompt = this.buildPrompt(productData, scrapedContent);

    // Fetch available models from the API
    const availableModels = await this.fetchAvailableModels();
    
    // Build list of models to try
    const modelNamesToTry = this.config.model 
      ? [this.config.model, ...availableModels]  // Try configured model first, then available models
      : availableModels;
    
    console.log(`🔍 Trying ${modelNamesToTry.length} model(s): ${modelNamesToTry.join(', ')}`);

    let lastError: Error | null = null;

    for (const modelName of modelNamesToTry) {
      try {
        const model = this.genAI.getGenerativeModel({ 
          model: modelName,
        });

        const systemInstruction = `You are an expert product analyst specializing in American-made defense, aerospace, and technology products. 
        Analyze product information and create comprehensive reports that highlight:
        - Key features and capabilities
        - Use cases and applications
        - Verification standards (Blue UAS, ITAR, DFARS, etc.)
        - Certifications and compliance
        - Technical specifications
        - Market positioning
        
        Be factual, detailed, and focus on verification and compliance aspects.`;

        const result = await model.generateContent({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemInstruction}\n\n${prompt}` }],
            },
          ],
          generationConfig: {
            temperature: this.config.temperature || 0.7,
            maxOutputTokens: this.config.maxTokens || 2000,
          },
        });

        const response = result.response;
        const aiResponse = response.text();

        const analysis = this.parseAIResponse(aiResponse);

        return {
          productData,
          analysis: {
            summary: analysis.summary,
            keyHighlights: analysis.highlights,
            verificationNotes: analysis.verificationNotes,
            recommendedStandards: analysis.standards,
            confidence: analysis.confidence,
          },
          fullReport: aiResponse,
          sources: [productData.productUrl],
          collectedAt: new Date(),
        };
      } catch (error: any) {
        // If this is a model not found error, try the next model
        if (error.message?.includes('not found') || error.message?.includes('404')) {
          console.log(`⚠️  Model "${modelName}" not available (404), trying next...`);
          lastError = error;
          continue;
        }
        
        // If this is a rate limit/quota error, wait and retry
        if (error.status === 429 || error.message?.includes('429') || error.message?.includes('quota') || error.message?.includes('rate limit')) {
          const retryDelay = error.errorDetails?.find((d: any) => d['@type']?.includes('RetryInfo'))?.retryDelay || '2s';
          const delayMs = parseFloat(retryDelay) * 1000 || 2000;
          
          console.log(`⏳ Rate limit hit for "${modelName}", waiting ${delayMs/1000}s before trying next model...`);
          await new Promise(resolve => setTimeout(resolve, delayMs));
          
          // Try the next model instead of retrying the same one
          lastError = error;
          continue;
        }
        
        // For API key errors, throw immediately
        if (error.message?.includes('API key') || error.message?.includes('401') || error.message?.includes('403')) {
          console.error(`❌ API key error with model "${modelName}":`, error.message);
          throw new Error(`API key issue: ${error.message}. Please check your GEMINI_API_KEY.`);
        }
        
        // For other errors, throw immediately
        throw error;
      }
    }

    // If we get here, all models failed
    if (lastError) {
      const triedModels = modelNamesToTry.join(', ');
      console.error(`❌ Error generating AI report - tried models: ${triedModels}`);
      console.error(`Last error: ${lastError.message}`);
      throw new Error(
        `Failed to generate report with any available model. Tried: ${triedModels}. ` +
        `Last error: ${lastError.message}. ` +
        `Please check: 1) Your API key is valid, 2) You have access to Gemini models, 3) Model names are correct.`
      );
    }
    
    throw new Error('No models available to try');
  }

  private buildPrompt(productData: ProductData, scrapedContent?: string): string {
    return `Analyze the following product information and create a comprehensive report:

Product Name: ${productData.name || 'Unknown'}
Company: ${productData.company || 'Unknown'}
Description: ${productData.description || 'No description provided'}
Product URL: ${productData.productUrl}

${scrapedContent ? `Additional Content from Website:\n${scrapedContent.substring(0, 3000)}\n` : ''}

Please provide:
1. A detailed summary of the product
2. Key highlights (5-7 bullet points)
3. Potential use cases
4. Key features and capabilities
5. Recommended verification standards (Blue UAS, ITAR, DFARS, etc.)
6. Any certifications mentioned
7. Verification notes for our directory

Format your response as a comprehensive product report suitable for a directory of verified American-made products.`;
  }

  private parseAIResponse(response: string): {
    summary: string;
    highlights: string[];
    verificationNotes?: string;
    standards?: string[];
    confidence: number;
  } {
    // Simple parsing - you can make this more sophisticated
    const lines = response.split('\n');
    const summary = lines[0] || response.substring(0, 200);
    
    const highlights: string[] = [];
    let inHighlights = false;
    
    for (const line of lines) {
      if (line.match(/^[-*•]\s/) || line.match(/^\d+\.\s/)) {
        highlights.push(line.replace(/^[-*•\d.\s]+/, '').trim());
        inHighlights = true;
      } else if (inHighlights && line.trim() === '') {
        break;
      }
    }

    // Extract verification standards
    const standards: string[] = [];
    const standardKeywords = ['Blue UAS', 'ITAR', 'DFARS', 'NDAA', 'certified', 'compliant'];
    for (const keyword of standardKeywords) {
      if (response.toLowerCase().includes(keyword.toLowerCase())) {
        standards.push(keyword);
      }
    }

    return {
      summary,
      highlights: highlights.slice(0, 7),
      verificationNotes: response,
      standards: [...new Set(standards)],
      confidence: 0.8, // Could be calculated based on data completeness
    };
  }
}
