/**
 * Script to list available Gemini models using REST API
 */

const geminiApiKey = process.env.GEMINI_API_KEY;
if (!geminiApiKey) {
  console.error('ERROR: GEMINI_API_KEY environment variable not set');
  process.exit(1);
}

async function listModels() {
  try {
    console.log('Fetching available models from Google AI API...\n');
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${geminiApiKey}`
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Error: ${response.status} ${response.statusText}`);
      console.error(errorText);
      return;
    }
    
    const data = await response.json();
    
    if (data.models && Array.isArray(data.models)) {
      console.log(`Found ${data.models.length} available models:\n`);
      
      // Filter models that support generateContent
      const generateContentModels = data.models.filter((model: any) => 
        model.supportedGenerationMethods?.includes('generateContent')
      );
      
      console.log('Models that support generateContent:');
      generateContentModels.forEach((model: any) => {
        console.log(`  ✅ ${model.name}`);
        if (model.displayName) {
          console.log(`     Display: ${model.displayName}`);
        }
      });
      
      if (generateContentModels.length > 0) {
        console.log(`\n🎯 Recommended model: ${generateContentModels[0].name}`);
      }
    } else {
      console.log('Unexpected response format:');
      console.log(JSON.stringify(data, null, 2));
    }
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

listModels();

