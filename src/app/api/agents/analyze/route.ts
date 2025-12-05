/**
 * API endpoint for AI agent to analyze products
 * POST /api/agents/analyze
 */

import { NextRequest, NextResponse } from 'next/server';
import { ProductAgent } from '@/agents/product-agent';
import { AgentConfig } from '@/agents/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, config } = body;

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    // Get Google Gemini API key from environment
    const geminiApiKey = process.env.GEMINI_API_KEY;
    if (!geminiApiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY not configured' },
        { status: 500 }
      );
    }

    // Merge config
    const agentConfig: AgentConfig = {
      geminiApiKey,
      model: config?.model || 'gemini-1.5-flash',
      temperature: config?.temperature || 0.7,
      maxTokens: config?.maxTokens || 2000,
      enableScraping: config?.enableScraping !== false,
      ...config,
    };

    // Create agent and analyze
    const agent = new ProductAgent(agentConfig);
    const report = await agent.analyzeProduct(url);
    await agent.cleanup();

    return NextResponse.json({ report }, { status: 200 });
  } catch (error: any) {
    console.error('Error analyzing product:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to analyze product' },
      { status: 500 }
    );
  }
}

