// Backend logic for products
// This file contains business logic that API routes will call

import { prisma } from '@/lib/prisma';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  companyId: string;
  categoryId?: string;
  productType?: string;
  industryTags: string[];
  verificationStatus: string;
  verificationStandards: string[];
  verificationNotes?: string;
  specFileUrl?: string;
  specFileName?: string;
  externalProductUrl?: string;
  imageUrl?: string;
  useCases: string[];
  keyFeatures: string[];
  certifications: string[];
  isFeatured: boolean;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
  company?: {
    id: string;
    name: string;
    slug: string;
    website?: string;
  };
  category?: {
    id: string;
    name: string;
    slug: string;
  };
}

/**
 * Get all products from database
 */
export async function getAllProducts(): Promise<Product[]> {
  const products = await prisma.product.findMany({
    include: {
      company: {
        select: {
          id: true,
          name: true,
          slug: true,
          website: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: {
      isFeatured: 'desc',
    },
  });

  return products as Product[];
}

/**
 * Get featured products
 */
export async function getFeaturedProducts(): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: {
      isFeatured: true,
      verificationStatus: 'verified',
    },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          slug: true,
          website: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 10,
  });

  return products as Product[];
}

/**
 * Get a single product by ID
 */
export async function getProductById(id: string): Promise<Product | null> {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          slug: true,
          website: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  });

  return product as Product | null;
}

/**
 * Get products by category
 */
export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: {
      category: {
        slug: categorySlug,
      },
      verificationStatus: 'verified',
    },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          slug: true,
          website: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: {
      isFeatured: 'desc',
    },
  });

  return products as Product[];
}

/**
 * Search products
 */
export async function searchProducts(query: string): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { company: { name: { contains: query, mode: 'insensitive' } } },
      ],
      verificationStatus: 'verified',
    },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          slug: true,
          website: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: {
      isFeatured: 'desc',
    },
  });

  return products as Product[];
}
