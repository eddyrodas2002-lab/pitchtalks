// Next.js API route handler for products
// This is the actual HTTP endpoint: /api/products

import { NextRequest, NextResponse } from 'next/server';
import { getAllProducts, getFeaturedProducts, searchProducts } from '@/api/products';

/**
 * GET /api/products
 * Get all products (with optional query params)
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const featured = searchParams.get('featured');
    const search = searchParams.get('search');
    const category = searchParams.get('category');

    let products;

    if (featured === 'true') {
      products = await getFeaturedProducts();
    } else if (search) {
      products = await searchProducts(search);
    } else if (category) {
      // This would need getProductsByCategory - we can add it
      products = await getAllProducts();
    } else {
      products = await getAllProducts();
    }

    return NextResponse.json({ products }, { status: 200 });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

