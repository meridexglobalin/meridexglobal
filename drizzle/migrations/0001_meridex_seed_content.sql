
insert into public.site_settings (key, value) values
('contact', jsonb_build_object(
  'company_name','MERIDEXGLOBAL',
  'phone','+91 9440115189',
  'whatsapp','',
  'public_email','',
  'public_email_pending','info.meridexglobal',
  'address','',
  'business_hours','',
  'linkedin_url','https://www.linkedin.com/in/meridex-global',
  'instagram_url','https://www.instagram.com/meridexglobal.in',
  'show_instagram', true,
  'other_links', '[]'::jsonb
)),
('brand', jsonb_build_object(
  'logo_url','/images/logo-mark.png',
  'favicon_url','/favicon.png',
  'tagline','Global Trade • Indian Origins',
  'footer_description','Meridexglobal connects international buyers with Indian agricultural products through thoughtful sourcing, transparent communication and professional trade coordination.'
)),
('cta', jsonb_build_object('label','Get a Quote','href','/quote')),
('announcement', jsonb_build_object('enabled', false, 'text','', 'href','')),
('seo', jsonb_build_object(
  'site_name','MERIDEXGLOBAL',
  'site_url','https://meridexglobal.in',
  'default_title','MERIDEXGLOBAL — Indian Coffee & Red Chilli Export–Import',
  'default_description','Meridexglobal connects global buyers with Indian coffee, red chilli and agricultural products through transparent sourcing and dependable trade coordination.',
  'og_image','',
  'robots_index', true
)),
('animation', jsonb_build_object('reduce_motion', false)),
('maintenance', jsonb_build_object('enabled', false, 'message','Our website is being updated. Please check back shortly.'));

insert into public.nav_items (location, label, href, sort_order) values
('header','Home','/',1),('header','About','/about',2),('header','Products','/products',3),
('header','Process','/process',4),('header','Quality','/quality',5),('header','FAQ','/faq',6),('header','Contact','/contact',7),
('footer','About Us','/about',1),('footer','Products','/products',2),('footer','Export Process','/process',3),
('footer','Sourcing & Quality','/quality',4),('footer','FAQ','/faq',5),('footer','Contact','/contact',6),('footer','Request a Quote','/quote',7);

insert into public.homepage_sections (key, label, eyebrow, title, description, primary_label, primary_href, secondary_label, secondary_href, image_url, sort_order) values
('hero','Hero slider',null,null,null,null,null,null,null,null,1),
('products','Signature products','Our Signature Products','Nature''s Finest. Beyond Borders.','Explore our initial range of Indian agricultural products for international trade.','View All Products','/products',null,null,null,2),
('certificates','Certificates & registrations','Certificates & Registrations','Verified credentials','Registrations and certifications held by Meridexglobal, published after verification.',null,null,null,null,null,3),
('explore','Explore','Explore','Discover Meridexglobal.','Discover our products, approach to international trade, and commitment to building lasting business relationships.',null,null,null,null,null,4),
('process','Export process','How It Works','Our Export Process','From initial enquiry to shipment — a clear, structured journey for international buyers.','See the full process','/process',null,null,null,5),
('about','About','About Meridexglobal','Connecting Indian Enterprise to Global Opportunity.','Meridexglobal is an emerging import–export business focused on connecting Indian agricultural products with international market opportunities. Beginning with coffee and red chilli, the company aims to expand its product portfolio while building relationships founded on transparency, professionalism, and long-term collaboration.','Read Our Story','/about',null,null,'/images/landscape.webp',6),
('features','Why choose us','Why Choose Us','Building Trade Relationships on Trust.','How we aim to work with every buyer — clearly, carefully and with a long-term view.',null,null,null,null,null,7),
('cta','Buyer enquiry banner','For International Buyers','Looking for Indian Products for Your Business?','Tell us what you need and connect with Meridexglobal for product and trade enquiries.','Request a Quote','/quote','Contact Us','/contact','/images/port-logistics.webp',8),
('faq','FAQ','FAQ','Questions buyers often ask','Answers to common questions about products, enquiries and quotations.','All FAQs','/faq',null,null,null,9),
('contact','Contact','Contact','Start a trade conversation','Share your requirements and our team will get back to you.',null,null,null,null,null,10);

insert into public.hero_slides (eyebrow, title, subtitle, image_url, mobile_image_url, image_alt, primary_label, primary_href, secondary_label, secondary_href, sort_order) values
('Global Trade • Indian Origins','Connecting India to the World.','Connecting global buyers with Indian products through thoughtful sourcing, transparent communication, and dependable trade partnerships.','/images/hero-ship.webp','/images/hero-ship-sm.webp','Conceptual image of a container ship bearing the MERIDEXGLOBAL name sailing across a deep-blue ocean at sunset','Get a Quote','/quote','Explore Our Products','/products',1),
('From Indian Farms to Global Markets','Discover the Richness of Indian Coffee.','Explore Indian coffee sourcing opportunities for international buyers.','/images/hero-coffee.webp','/images/hero-coffee-sm.webp','Ripe red coffee cherries on a plantation branch in misty morning light','Explore Coffee','/products/indian-coffee','Request a Quote','/quote?product=indian-coffee',2),
('Authentic Indian Agriculture','Bringing India''s Finest Flavours to the World.','Discover Indian red chilli products and sourcing opportunities for global markets.','/images/hero-chilli.webp','/images/hero-chilli-sm.webp','Red chillies sun-drying across a farm at golden hour','Explore Red Chilli','/products/indian-red-chilli','Request a Quote','/quote?product=indian-red-chilli',3);

insert into public.product_categories (name, slug, description, sort_order) values
('Coffee','coffee','Indian coffee for international buyers.',1),
('Spices','spices','Indian spices including red chilli.',2);

insert into public.products (name, slug, category_id, short_description, description, featured_image, image_alt, origin, is_featured, sort_order, status, seo_title, seo_description, tags) values
('Indian Coffee','indian-coffee',(select id from public.product_categories where slug='coffee'),
 'Discover coffee sourcing opportunities from India, with grades and specifications available on enquiry.',
 'India is home to well-known coffee-growing regions with a long cultivation tradition. Meridexglobal works with international buyers to understand their coffee requirements and coordinate sourcing accordingly.

Grades, processing styles, specifications and packaging options are shared on enquiry, based on your requirements and current availability.',
 '/images/product-coffee.webp','Green and roasted coffee beans spilling from a jute sack','India',true,1,'published',
 'Indian Coffee — Sourcing for International Buyers | MERIDEXGLOBAL',
 'Enquire about Indian coffee sourcing with Meridexglobal. Grades, specifications and packaging available on request.', array['coffee','india']),
('Indian Red Chilli','indian-red-chilli',(select id from public.product_categories where slug='spices'),
 'Explore Indian red chilli varieties for international buyers, with product specifications available on request.',
 'India is one of the world''s major growing regions for red chilli. Meridexglobal helps international buyers explore red chilli options and coordinates sourcing based on their requirements.

Varieties, specifications and packaging details are shared on request, based on your requirements and current availability.',
 '/images/product-chilli.webp','Glossy dried red chillies in a brass bowl','India',true,2,'published',
 'Indian Red Chilli — Sourcing for International Buyers | MERIDEXGLOBAL',
 'Enquire about Indian red chilli with Meridexglobal. Varieties, specifications and packaging available on request.', array['chilli','spices','india']);

insert into public.product_images (product_id, url, alt, sort_order) values
((select id from public.products where slug='indian-coffee'),'/images/hero-coffee.webp','Coffee cherries on the branch',1),
((select id from public.products where slug='indian-coffee'),'/images/quality.webp','Green coffee beans held for inspection',2),
((select id from public.products where slug='indian-red-chilli'),'/images/hero-chilli.webp','Red chillies drying at golden hour',1);

insert into public.certifications (title, issuing_authority, description, sort_order) values
('FSSAI','Food Safety and Standards Authority of India','Template — add licence details and verify before publishing.',1),
('APEDA','Agricultural and Processed Food Products Export Development Authority','Template — add registration details and verify before publishing.',2),
('Import Export Code (IEC)','Directorate General of Foreign Trade','Template — add IEC details and verify before publishing.',3),
('Spices Board of India','Spices Board, Ministry of Commerce & Industry','Template — add registration details and verify before publishing.',4),
('Coffee Board of India','Coffee Board, Ministry of Commerce & Industry','Template — add registration details and verify before publishing.',5),
('ISO Certification','Accredited certification body','Template — add certificate details and verify before publishing.',6);

insert into public.explore_cards (eyebrow, title, description, button_label, href, image_url, image_alt, sort_order) values
('About Us','Our Company','Discover Meridexglobal, our vision, and the people behind the business.','Read Our Story','/about','/images/landscape.webp','Misty green hills of an Indian plantation at sunrise',1),
('Export Process','Our Export Process','Understand the journey from buyer enquiry and quotation to packaging and shipment.','Explore Our Process','/process','/images/port-logistics.webp','Container port with cranes loading a cargo ship at dusk',2),
('Sourcing & Quality','Sourcing & Quality','Explore our approach to product requirements, quality checks, and trade coordination.','Discover More','/quality','/images/quality.webp','Hands holding green coffee beans over a jute sack',3);

insert into public.process_steps (title, description, icon, sort_order) values
('Inquiry','Share your product requirements, quantity, destination, preferred specifications, and packaging needs.','clipboard',1),
('Quotation','Receive a quotation based on your product requirements and agreed trade terms.','file-text',2),
('Order Confirmation','Confirm the order after agreement on specifications, commercial terms, and applicable conditions.','check-circle',3),
('Quality Check','Coordinate applicable product inspections and checks according to the agreed requirements.','search',4),
('Packing & Documentation','Arrange appropriate packaging and required export documentation based on the shipment.','package',5),
('Shipment','Coordinate shipment and share available dispatch and logistics information.','ship',6);

insert into public.directors (name, designation, sort_order) values
('H Gopika','Director',1),
('H R Dora','Director',2);

insert into public.features (title, description, icon, sort_order) values
('Clear Communication','We aim to keep every conversation clear and responsive, from first enquiry to final dispatch.','message-circle',1),
('Buyer-Focused Approach','Your specifications, quantities and destination shape how we approach each enquiry.','users',2),
('Product Sourcing','We work to identify suitable Indian sources that match your product requirements.','sprout',3),
('Quality Coordination','We coordinate applicable checks according to the requirements agreed with you.','shield-check',4),
('Export Documentation','We help arrange the documentation required for each shipment.','file-text',5),
('Long-Term Partnerships','We value lasting trade relationships built on transparency and trust.','handshake',6);

insert into public.faqs (question, answer, sort_order) values
('What products does Meridexglobal offer?','We are currently focused on Indian coffee and Indian red chilli. Our product range will grow over time — if you are looking for a specific Indian product, please send us an enquiry.',1),
('How can I request a quotation?','Use the Request a Quote form on this website and share your product, quantity, packaging preferences and destination. Our team will review your requirements and get back to you.',2),
('Can I enquire about bulk quantities?','Yes. Please mention the quantity you need in your enquiry, and we will respond based on your requirements and current availability.',3),
('Can I request specific product grades or packaging?','Yes. Share your preferred grades, specifications and packaging in your enquiry. We will let you know what can be arranged for your order.',4),
('What information should I provide for an export enquiry?','Helpful details include the product, required quantity, grade or specifications, packaging preference, destination country or port, and any certifications or documents you require.',5),
('Can Meridexglobal source additional products?','We are open to exploring additional Indian products. Send us your requirements and we will let you know whether we can assist.',6);

insert into public.pages (slug, title, eyebrow, intro, body, data, image_url, status) values
('about','About Meridexglobal','About Us','Connecting Indian Enterprise to Global Opportunity.',
 'Meridexglobal is an emerging import–export business focused on connecting Indian agricultural products with international market opportunities. Beginning with coffee and red chilli, the company aims to expand its product portfolio while building relationships founded on transparency, professionalism, and long-term collaboration.',
 jsonb_build_object(
   'mission','To connect buyers and suppliers through dependable communication, thoughtful sourcing, and professional international trade coordination.',
   'vision','To grow into a trusted global trading business representing quality Indian products across international markets.',
   'values', jsonb_build_array(
     jsonb_build_object('title','Transparency','text','Honest, clear information at every stage of a trade.'),
     jsonb_build_object('title','Professionalism','text','Careful coordination and respect for agreed terms.'),
     jsonb_build_object('title','Collaboration','text','Relationships that grow over the long term.')
   )
 ), '/images/landscape.webp','published'),
('quality','Sourcing & Quality','Sourcing & Quality','Our approach to product requirements, quality checks and trade coordination.',
 'Every enquiry begins with understanding exactly what the buyer needs — product, grade, specifications, packaging and destination requirements.

We then work to identify suitable sources and coordinate applicable inspections and checks according to the requirements agreed with the buyer.

Packaging and documentation are arranged to suit each shipment, and we aim to keep buyers informed throughout the process.',
 jsonb_build_object('pillars', jsonb_build_array(
   jsonb_build_object('title','Understand requirements','text','Product, grade, specifications, quantity, packaging and destination.'),
   jsonb_build_object('title','Source thoughtfully','text','Identify suitable Indian sources that match agreed requirements.'),
   jsonb_build_object('title','Coordinate checks','text','Arrange applicable inspections according to agreed terms.'),
   jsonb_build_object('title','Pack & document','text','Suitable packaging and the documentation each shipment needs.')
 )), '/images/quality.webp','published'),
('process','Our Export Process','How It Works','A clear, structured journey from first enquiry to shipment.',
 'Every trade is different. The steps below describe how we typically work with international buyers; specific terms are always agreed with you before an order is confirmed.',
 '{}'::jsonb, '/images/port-logistics.webp','published'),
('privacy-policy','Privacy Policy','Legal','How Meridexglobal handles information submitted through this website.',
 'This draft policy must be reviewed before publishing.

Information you submit through our enquiry forms (such as your name, company, email, phone number, country and requirements) is used only to respond to your enquiry and to communicate with you about potential trade.

We do not sell your personal information. Access to enquiry data is restricted to authorised Meridexglobal personnel.

To request access to or deletion of your information, please contact us using the details on our Contact page.',
 '{}'::jsonb, null, 'draft'),
('terms','Terms of Use','Legal','Terms governing the use of this website.',
 'This draft must be reviewed before publishing.

The content of this website is provided for general information about Meridexglobal and its products. Product information, availability and specifications are subject to confirmation in a formal quotation.

Nothing on this website constitutes a binding offer. All trade terms are agreed separately in writing.',
 '{}'::jsonb, null, 'draft');

insert into public.seo_metadata (path, title, description) values
('/','MERIDEXGLOBAL — Indian Coffee & Red Chilli Export–Import','Meridexglobal connects global buyers with Indian coffee, red chilli and agricultural products through transparent sourcing and dependable trade coordination.'),
('/about','About Meridexglobal — Company, Mission & Leadership','Learn about Meridexglobal, an emerging Indian import–export business, its mission, vision and directors.'),
('/products','Products — Indian Coffee, Red Chilli & More | MERIDEXGLOBAL','Browse Indian agricultural products available for international trade enquiries with Meridexglobal.'),
('/process','Our Export Process — From Enquiry to Shipment | MERIDEXGLOBAL','A clear six-step journey for international buyers: inquiry, quotation, confirmation, quality check, packing and shipment.'),
('/quality','Sourcing & Quality Approach | MERIDEXGLOBAL','How Meridexglobal approaches product requirements, quality coordination and export documentation.'),
('/faq','Frequently Asked Questions | MERIDEXGLOBAL','Answers to common buyer questions about Meridexglobal products, enquiries and quotations.'),
('/contact','Contact Meridexglobal — Trade Enquiries','Contact Meridexglobal for Indian coffee, red chilli and product sourcing enquiries.'),
('/quote','Request a Quote | MERIDEXGLOBAL','Request a quotation for Indian coffee, red chilli or other products from Meridexglobal.');
