-- American Made Products Database Schema
-- Run this in your Supabase SQL Editor

-- Categories table
CREATE TABLE categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50), -- For UI icons
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Verification Standards (Blue UAS, Aerospace certs, etc.)
CREATE TABLE verification_standards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE, -- e.g., "Blue UAS", "ITAR Compliant", "DFARS Compliant"
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  authority VARCHAR(200), -- Who issues this standard (e.g., "Department of Defense")
  website_url TEXT,
  guidelines TEXT, -- Detailed guidelines/requirements
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Companies table
CREATE TABLE companies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  description TEXT,
  website TEXT,
  logo_url TEXT,
  contact_email TEXT,
  contact_phone VARCHAR(50),
  headquarters_location VARCHAR(200),
  verification_status VARCHAR(50) DEFAULT 'pending', -- 'verified', 'pending', 'rejected'
  verified_at TIMESTAMP WITH TIME ZONE,
  verified_by UUID, -- Admin user ID (if you add auth later)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products table
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  short_description VARCHAR(500), -- For cards/previews
  
  -- Relationships
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  
  -- Product details
  product_type VARCHAR(100), -- Hardware, Software, Mechanical, etc.
  industry_tags TEXT[], -- Array: ['Defense', 'Aerospace', 'Healthcare']
  
  -- Verification
  verification_status VARCHAR(50) DEFAULT 'pending', -- 'verified', 'pending', 'rejected'
  verification_standards UUID[], -- Array of verification_standards IDs
  verification_notes TEXT, -- Admin notes on verification
  
  -- Files and links
  spec_file_url TEXT, -- URL to PDF/doc (stored in Supabase Storage)
  spec_file_name VARCHAR(255),
  external_product_url TEXT, -- Link to company's product page
  image_url TEXT,
  
  -- Additional info
  use_cases TEXT[], -- Array of use cases
  key_features TEXT[], -- Array of features
  certifications TEXT[], -- Array of certifications
  
  -- Metadata
  is_featured BOOLEAN DEFAULT FALSE,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID, -- Admin user ID
  verified_at TIMESTAMP WITH TIME ZONE,
  verified_by UUID -- Admin user ID
);

-- Guidelines/Standards page content (for public viewing)
CREATE TABLE guidelines (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  content TEXT NOT NULL, -- Markdown or HTML
  category VARCHAR(100), -- 'verification', 'trust', 'standards', etc.
  order_index INTEGER DEFAULT 0, -- For ordering on guidelines page
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_products_company ON products(company_id);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_status ON products(verification_status);
CREATE INDEX idx_products_featured ON products(is_featured);
CREATE INDEX idx_companies_status ON companies(verification_status);

-- Full-text search indexes (PostgreSQL)
CREATE INDEX idx_products_search ON products USING gin(to_tsvector('english', name || ' ' || description));
CREATE INDEX idx_companies_search ON companies USING gin(to_tsvector('english', name || ' ' || description));

-- Insert initial categories
INSERT INTO categories (name, slug, description) VALUES
  ('Electronics', 'electronics', 'Electronic components and devices'),
  ('Hardware', 'hardware', 'Hardware components and equipment'),
  ('Software', 'software', 'Software solutions and applications'),
  ('Mechanical', 'mechanical', 'Mechanical components and systems'),
  ('Aerospace', 'aerospace', 'Aerospace products and components'),
  ('Unmanned Systems', 'unmanned-systems', 'Drones, UAS, and autonomous systems'),
  ('Defense', 'defense', 'Defense and military products'),
  ('Communications', 'communications', 'Communication equipment and systems');

-- Insert initial verification standards
INSERT INTO verification_standards (name, slug, description, authority, guidelines) VALUES
  ('Blue UAS', 'blue-uas', 'Department of Defense approved Unmanned Aircraft Systems that meet security and reliability standards', 'Department of Defense', 'Blue UAS products are approved by the DoD for use in government operations. They meet strict security, reliability, and supply chain requirements.'),
  ('ITAR Compliant', 'itar-compliant', 'International Traffic in Arms Regulations compliance for defense-related products', 'Department of State', 'ITAR regulates the export and import of defense-related articles and services. ITAR-compliant products can be legally exported for defense purposes.'),
  ('DFARS Compliant', 'dfars-compliant', 'Defense Federal Acquisition Regulation Supplement compliance', 'Department of Defense', 'DFARS compliance ensures products meet cybersecurity and supply chain security requirements for defense contracts.');

-- Insert initial guidelines content
INSERT INTO guidelines (title, slug, content, category, is_published, order_index) VALUES
  ('Why Trust American-Made Products', 'why-trust', 'American-made products offer superior supply chain security, reduced risk of foreign interference, and support for domestic manufacturing. This directory helps you find verified products that meet strict security and reliability standards.', 'trust', TRUE, 1),
  ('Verification Standards', 'verification-standards', 'Products in this directory are verified against established standards like Blue UAS, ITAR compliance, and DFARS requirements. Each product listing shows its verification status and applicable standards.', 'verification', TRUE, 2),
  ('How We Verify Products', 'how-we-verify', 'Our verification process includes: 1) Company verification (location, ownership, manufacturing), 2) Product verification (specifications, certifications), 3) Standard compliance (Blue UAS, ITAR, DFARS, etc.), 4) Ongoing monitoring for changes.', 'verification', TRUE, 3);


