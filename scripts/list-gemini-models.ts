/**
 * Script to list available Gemini models
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

const geminiApiKey = process.env.GEMINI_API_KEY;
if (!geminiApiKey) {
  console.error('ERROR: GEMINI_API_KEY environment variable not set');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(geminiApiKey);

async function listModels() {
  try {
    // Try to get available models
    console.log('Fetching available models...\n');
    
    // The SDK might have a method to list models, but if not, we'll try common names
    const commonModelNames = [
      'gemini-1.5-flash-001',
      'gemini-1.5-pro-001',
      'gemini-1.5-flash',
      'gemini-1.5-pro',
      'gemini-pro',
      'models/gemini-1.5-flash-001',
      'models/gemini-1.5-pro-001',
      'models/gemini-1.5-flash',
      'models/gemini-1.5-pro',
      'models/gemini-pro',
    ];

    console.log('Testing common model names:\n');
    
    for (const modelName of commonModelNames) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent('Say "test"');
        const response = result.response;
        const text = response.text();
        console.log(`✅ ${modelName} - WORKS! Response: ${text.substring(0, 50)}...\n`);
      } catch (error: any) {
        const errorMsg = error.message || String(error);
        if (errorMsg.includes('404') || errorMsg.includes('not found')) {
          console.log(`❌ ${modelName} - Not found (404)\n`);
        } else if (errorMsg.includes('API key')) {
          console.log(`⚠️  ${modelName} - API key issue: ${errorMsg}\n`);
          break; // Don't continue if API key is invalid
        } else {
          console.log(`❌ ${modelName} - Error: ${errorMsg.substring(0, 100)}...\n`);
        }
      }
    }
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

listModels();

