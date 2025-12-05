/**
 * Standalone script to run the AI agent
 * Usage: tsx scripts/run-agent.ts <url>
 */

import { ProductAgent } from '../src/agents/product-agent';
import { AgentConfig } from '../src/agents/types';

const url = process.argv[2];

if (!url) {
  console.error('Usage: tsx scripts/run-agent.ts <product-url>');
  process.exit(1);
}

const geminiApiKey = process.env.GEMINI_API_KEY;
if (!geminiApiKey) {
  console.error('ERROR: GEMINI_API_KEY environment variable not set');
  console.error('Get your free API key at: https://makersuite.google.com/app/apikey');
  process.exit(1);
}

const config: AgentConfig = {
  geminiApiKey,
  model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
  temperature: 0.7,
  maxTokens: 2000,
  enableScraping: true,
};

async function main() {
  console.log('🤖 Starting AI Product Agent...\n');
  
  const agent = new ProductAgent(config);
  
  try {
    const report = await agent.analyzeProduct(url);
    
    console.log('\n✅ Analysis Complete!\n');
    console.log('📊 Report Summary:');
    console.log('─'.repeat(50));
    console.log(`Product: ${report.productData.name}`);
    console.log(`Company: ${report.productData.company}`);
    console.log(`\nSummary: ${report.analysis.summary}\n`);
    console.log('Key Highlights:');
    report.analysis.keyHighlights.forEach((h, i) => {
      console.log(`  ${i + 1}. ${h}`);
    });
    console.log(`\nConfidence: ${(report.analysis.confidence * 100).toFixed(0)}%`);
    console.log(`\nFull Report:\n${report.fullReport}`);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  } finally {
    await agent.cleanup();
  }
}

main();

