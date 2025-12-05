-- Seed Data: Companies and Products
-- Run this AFTER running database-schema.sql
-- This adds sample companies and products to your database

-- Insert Companies
-- Note: IDs will be auto-generated, we'll reference them by slug in products

INSERT INTO companies (name, slug, description, website, headquarters_location, verification_status, verified_at) VALUES
  ('Skydio', 'skydio', 'Leading American drone manufacturer specializing in autonomous flight technology', 'https://www.skydio.com', 'Redwood City, California, USA', 'verified', NOW()),
  ('Parrot', 'parrot', 'French-American drone manufacturer with US operations', 'https://www.parrot.com', 'Paris, France / San Francisco, USA', 'verified', NOW()),
  ('Lockheed Martin', 'lockheed-martin', 'American aerospace, defense, arms, security, and advanced technologies company', 'https://www.lockheedmartin.com', 'Bethesda, Maryland, USA', 'verified', NOW()),
  ('Boeing', 'boeing', 'American multinational corporation that designs, manufactures, and sells airplanes, rotorcraft, rockets, satellites, and missiles', 'https://www.boeing.com', 'Arlington, Virginia, USA', 'verified', NOW()),
  ('Northrop Grumman', 'northrop-grumman', 'American multinational aerospace and defense technology company', 'https://www.northropgrumman.com', 'Falls Church, Virginia, USA', 'verified', NOW()),
  ('Teal Drones', 'teal-drones', 'American drone manufacturer specializing in defense and security applications', 'https://www.tealdrones.com', 'Salt Lake City, Utah, USA', 'verified', NOW())
ON CONFLICT (slug) DO NOTHING;

-- Insert Products
-- Using subqueries to get category and company IDs

-- Blue UAS Products
INSERT INTO products (
  name, slug, description, short_description,
  company_id, category_id,
  product_type, industry_tags,
  verification_status, verification_standards, verification_notes,
  external_product_url,
  use_cases, key_features, certifications,
  is_featured, verified_at
) VALUES
  (
    'Skydio X2D',
    'skydio-x2d',
    'Professional-grade autonomous drone approved for Blue UAS program. Features advanced AI-powered obstacle avoidance and high-resolution imaging capabilities.',
    'Blue UAS approved autonomous drone with AI obstacle avoidance',
    (SELECT id FROM companies WHERE slug = 'skydio'),
    (SELECT id FROM categories WHERE slug = 'unmanned-systems'),
    'Hardware',
    ARRAY['Defense', 'Government', 'Security'],
    'verified',
    ARRAY[(SELECT id FROM verification_standards WHERE slug = 'blue-uas')],
    'Officially listed on DoD Blue UAS approved list',
    'https://www.skydio.com/skydio-x2d',
    ARRAY['Defense operations', 'Infrastructure inspection', 'Search and rescue', 'Public safety'],
    ARRAY['AI-powered obstacle avoidance', '4K video', '30+ minute flight time', 'Weather resistant'],
    ARRAY['Blue UAS', 'ITAR Compliant'],
    true,
    NOW()
  ),
  (
    'Parrot Anafi USA',
    'parrot-anafi-usa',
    'Blue UAS approved drone designed for American defense and government use. Features secure data transmission and NDAA compliant components.',
    'Blue UAS approved secure drone for government use',
    (SELECT id FROM companies WHERE slug = 'parrot'),
    (SELECT id FROM categories WHERE slug = 'unmanned-systems'),
    'Hardware',
    ARRAY['Defense', 'Government'],
    'verified',
    ARRAY[(SELECT id FROM verification_standards WHERE slug = 'blue-uas')],
    'Officially listed on DoD Blue UAS approved list',
    'https://www.parrot.com/us/drones/anafi-usa',
    ARRAY['Military operations', 'Government surveillance', 'Infrastructure monitoring'],
    ARRAY['Secure data transmission', 'NDAA compliant', '32x zoom camera', '25 minute flight time'],
    ARRAY['Blue UAS', 'NDAA Compliant'],
    true,
    NOW()
  ),
  (
    'Teal Golden Eagle',
    'teal-golden-eagle',
    'Blue UAS approved tactical drone designed for defense applications. Features night vision capabilities and encrypted communications.',
    'Blue UAS approved tactical defense drone',
    (SELECT id FROM companies WHERE slug = 'teal-drones'),
    (SELECT id FROM categories WHERE slug = 'unmanned-systems'),
    'Hardware',
    ARRAY['Defense', 'Military'],
    'verified',
    ARRAY[(SELECT id FROM verification_standards WHERE slug = 'blue-uas')],
    'Officially listed on DoD Blue UAS approved list',
    'https://www.tealdrones.com/golden-eagle',
    ARRAY['Tactical operations', 'Reconnaissance', 'Border security'],
    ARRAY['Night vision', 'Encrypted communications', 'Rugged design', '30+ minute flight time'],
    ARRAY['Blue UAS', 'ITAR Compliant'],
    true,
    NOW()
  ),
  -- Aerospace Products
  (
    'F-35 Lightning II',
    'f-35-lightning-ii',
    'Fifth-generation multirole fighter aircraft manufactured by Lockheed Martin. Designed for air superiority, ground attack, and electronic warfare missions.',
    'Advanced multirole fighter aircraft',
    (SELECT id FROM companies WHERE slug = 'lockheed-martin'),
    (SELECT id FROM categories WHERE slug = 'aerospace'),
    'Hardware',
    ARRAY['Defense', 'Aerospace', 'Military'],
    'verified',
    ARRAY[
      (SELECT id FROM verification_standards WHERE slug = 'itar-compliant'),
      (SELECT id FROM verification_standards WHERE slug = 'dfars-compliant')
    ],
    'Manufactured in US with ITAR and DFARS compliance',
    'https://www.lockheedmartin.com/en-us/products/f-35.html',
    ARRAY['Air superiority', 'Ground attack', 'Electronic warfare', 'Reconnaissance'],
    ARRAY['Stealth technology', 'Advanced avionics', 'Multi-role capability', 'Network-centric warfare'],
    ARRAY['ITAR Compliant', 'DFARS Compliant'],
    true,
    NOW()
  ),
  (
    'F-15EX Eagle II',
    'f-15ex-eagle-ii',
    'Advanced multirole fighter aircraft manufactured by Boeing. Features modern avionics and enhanced capabilities for air superiority missions.',
    'Advanced multirole fighter with modern avionics',
    (SELECT id FROM companies WHERE slug = 'boeing'),
    (SELECT id FROM categories WHERE slug = 'aerospace'),
    'Hardware',
    ARRAY['Defense', 'Aerospace', 'Military'],
    'verified',
    ARRAY[
      (SELECT id FROM verification_standards WHERE slug = 'itar-compliant'),
      (SELECT id FROM verification_standards WHERE slug = 'dfars-compliant')
    ],
    'Manufactured in US facilities with full ITAR and DFARS compliance',
    'https://www.boeing.com/defense/f-15ex/',
    ARRAY['Air superiority', 'Strike missions', 'Defense operations'],
    ARRAY['Advanced radar', 'Weapons systems', 'Long range', 'High payload capacity'],
    ARRAY['ITAR Compliant', 'DFARS Compliant'],
    true,
    NOW()
  ),
  (
    'B-21 Raider',
    'b-21-raider',
    'Next-generation stealth bomber developed by Northrop Grumman for the US Air Force. Designed for long-range strike missions.',
    'Next-generation stealth bomber',
    (SELECT id FROM companies WHERE slug = 'northrop-grumman'),
    (SELECT id FROM categories WHERE slug = 'aerospace'),
    'Hardware',
    ARRAY['Defense', 'Aerospace', 'Military'],
    'verified',
    ARRAY[
      (SELECT id FROM verification_standards WHERE slug = 'itar-compliant'),
      (SELECT id FROM verification_standards WHERE slug = 'dfars-compliant')
    ],
    'Developed and manufactured in US with full compliance',
    'https://www.northropgrumman.com/what-we-do/air/b-21-raider/',
    ARRAY['Long-range strike', 'Strategic bombing', 'Nuclear deterrence'],
    ARRAY['Stealth technology', 'Long range', 'Advanced sensors', 'Network connectivity'],
    ARRAY['ITAR Compliant', 'DFARS Compliant'],
    true,
    NOW()
  )
ON CONFLICT (slug) DO NOTHING;

