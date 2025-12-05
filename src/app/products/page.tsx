import ProductsTable from '../components/products/ProductsTable';
import { getAllProducts } from '@/api/products';

export default async function ProductsPage() {
  // Fetch products directly from database (server-side)
  const products = await getAllProducts();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">American Made Products</h1>
          <p className="text-lg text-gray-600">
            Verified products from trusted American manufacturers
          </p>
        </div>

        <ProductsTable products={products} />
      </div>
    </div>
  );
}

