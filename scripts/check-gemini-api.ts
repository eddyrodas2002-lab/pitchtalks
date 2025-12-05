/**
 * Script to check Gemini API key and list available models
 */

const geminiApiKey = process.env.GEMINI_API_KEY;

if (!geminiApiKey) {
  console.error('❌ ERROR: GEMINI_API_KEY environment variable not set');
  process.exit(1);
}

console.log('🔑 API Key found (first 10 chars):', geminiApiKey.substring(0, 10) + '...');
console.log('🔑 API Key format check:');
if (geminiApiKey.startsWith('AIza')) {
  console.log('   ✅ Looks like a Google API key (starts with AIza)');
} else if (geminiApiKey.startsWith('sk-')) {
  console.log('   ⚠️  WARNING: This looks like an OpenAI key (starts with sk-), not a Google Gemini key!');
  console.log('   You need a Google Gemini API key from: https://makersuite.google.com/app/apikey');
} else {
  console.log('   ⚠️  Unknown key format');
}

console.log('\n📡 Fetching available models from Google AI API...\n');

async function checkAPI() {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${geminiApiKey}`
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ API Error: ${response.status} ${response.statusText}`);
      console.error('Response:', errorText);
      
      if (response.status === 401 || response.status === 403) {
        console.error('\n🔑 API Key appears to be invalid or lacks permissions.');
        console.error('Please check:');
        console.error('1. Get a new key from: https://makersuite.google.com/app/apikey');
        console.error('2. Make sure the key is a Google Gemini API key (starts with AIza...)');
        console.error('3. Ensure the API is enabled in your Google Cloud project');
      }
      return;
    }
    
    const data = await response.json();
    
    if (data.models && Array.isArray(data.models)) {
      console.log(`✅ Found ${data.models.length} available models:\n`);
      
      // Filter models that support generateContent
      const generateContentModels = data.models.filter((model: any) => 
        model.supportedGenerationMethods?.includes('generateContent')
      );
      
      if (generateContentModels.length > 0) {
        console.log('📋 Models that support generateContent:');
        generateContentModels.forEach((model: any) => {
          const name = model.name.replace('models/', '');
          console.log(`   ✅ ${name}`);
          if (model.displayName) {
            console.log(`      Display: ${model.displayName}`);
          }
        });
        
        console.log(`\n🎯 Recommended model to use: ${generateContentModels[0].name.replace('models/', '')}`);
        console.log(`\n💡 Add this to your .env file:`);
        console.log(`   GEMINI_MODEL=${generateContentModels[0].name.replace('models/', '')}`);
      } else {
        console.log('⚠️  No models found that support generateContent');
        console.log('All available models:');
        data.models.forEach((model: any) => {
          console.log(`   - ${model.name}`);
        });
      }
    } else {
      console.log('⚠️  Unexpected response format:');
      console.log(JSON.stringify(data, null, 2));
    }
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('fetch')) {
      console.error('   Network error - check your internet connection');
    }
  }
}

checkAPI();

