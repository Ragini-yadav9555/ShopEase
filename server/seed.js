/**
 * seed.js — Populate the database with 40+ sample products.
 * Usage:
 *   node seed.js           — insert new products (skip existing)
 *   node seed.js --fresh   — wipe all products then re-seed
 *   node seed.js --destroy — wipe products only, no re-seed
 */
require("dotenv").config();
const mongoose = require("mongoose");
const Product  = require("./models/Product");
const User     = require("./models/User");

/* eslint-disable */
const PRODUCTS = [
  // ── ELECTRONICS (6) ─────────────────────────────────────────────────────
  { title:"Apple iPhone 15 Pro Max 256GB – Natural Titanium", description:"The most advanced iPhone ever made. A17 Pro chip, 48MP camera system with 5× optical zoom, titanium body, USB-C with USB 3 speeds, and ProMotion display. Best mobile smartphone with all-day battery life.", price:159900, discountPrice:149900, category:"Electronics", stock:25, rating:4.8, numReviews:312, featured:true, images:[{public_id:"seed_iphone15", url:"https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=85"}] },
  { title:"Samsung Galaxy S24 Ultra – 512GB Titanium Black", description:"Galaxy AI smartphone, 200MP quad-rear camera, built-in S Pen, Snapdragon 8 Gen 3, 5000mAh battery with 45W fast charging. Ultimate Android mobile phone flagship.", price:134999, discountPrice:124999, category:"Electronics", stock:20, rating:4.7, numReviews:245, featured:true, images:[{public_id:"seed_s24ultra", url:"https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=85"}] },
  { title:"Sony WH-1000XM5 Wireless Noise Cancelling Headphones", description:"Industry-leading noise cancellation headphones with 30-hour battery, multipoint connection for two devices, crystal-clear call quality. The benchmark in premium wireless earphones and audio.", price:29990, discountPrice:24990, category:"Electronics", stock:42, rating:4.9, numReviews:528, featured:true, images:[{public_id:"seed_sony_wh1000xm5", url:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=85"}] },
  { title:"Apple MacBook Air 15\" M3 – 16GB RAM, 512GB SSD", description:"Supercharged laptop by M3 chip with 15-core GPU. Strikingly thin 15.3-inch Liquid Retina display, 18-hour battery life, and MagSafe charging. The thinnest notebook computer with no fan, all power.", price:149900, discountPrice:139900, category:"Electronics", stock:15, rating:4.9, numReviews:189, featured:false, images:[{public_id:"seed_macbook_m3", url:"https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=85"}] },
  { title:"Samsung Galaxy Tab S9 Ultra – 14.6\" AMOLED, 12GB RAM", description:"Massive 14.6-inch Dynamic AMOLED tablet display, Snapdragon 8 Gen 2, DeX desktop mode, included S Pen. Perfect productivity tablet for creativity on the go.", price:108999, discountPrice:94999, category:"Electronics", stock:18, rating:4.6, numReviews:145, featured:false, images:[{public_id:"seed_tab_s9", url:"https://images.unsplash.com/photo-1561154464-82e9adf32764?w=600&q=85"}] },
  { title:"boAt Rockerz 450 Bluetooth Headphone – Hazel Green", description:"Wireless headphones with 40-hour playback on a single charge, 40mm dynamic drivers, foldable design, and built-in mic. One of India's best-selling earphone headphones under ₹2000.", price:1999, discountPrice:1299, category:"Electronics", stock:200, rating:4.2, numReviews:8921, featured:false, images:[{public_id:"seed_boat_rockerz", url:"https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&q=85"}] },
  // ── CLOTHING (6) ────────────────────────────────────────────────────────
  { title:"Levi's 511 Slim Fit Jeans – Dark Stonewash Blue", description:"Classic clothing jeans that sit below waist with a slim leg. Stretch denim fabric with just enough flex for comfort. A timeless clothes wardrobe essential for any occasion.", price:4999, discountPrice:3499, category:"Clothing", stock:95, rating:4.5, numReviews:892, featured:true, images:[{public_id:"seed_levis511", url:"https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=85"}] },
  { title:"Nike Dri-FIT Running T-Shirt – Men's", description:"Sports clothing with Dri-FIT technology wicks sweat away. Lightweight fabric and regular fit give freedom of movement. Ideal for workouts, runs, or casual fashion wear.", price:2499, discountPrice:1799, category:"Clothing", stock:130, rating:4.4, numReviews:421, featured:false, images:[{public_id:"seed_nike_tshirt", url:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=85"}] },
  { title:"Women's Floral Wrap Midi Dress – Summer Collection", description:"Flattering wrap-style midi dress women's clothing in vibrant floral print. Lightweight breathable viscose fabric for fashion lovers. V-neckline, adjustable waist ties, flowing skirt.", price:1999, discountPrice:1499, category:"Clothing", stock:60, rating:4.3, numReviews:267, featured:false, images:[{public_id:"seed_wrap_dress", url:"https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=600&q=85"}] },
  { title:"Allen Solly Men's Slim Fit Casual Shirt – Sky Blue", description:"Men's clothing in 100% premium cotton fabric with a smart slim fit shirt. Perfect for office and casual fashion outings. Spread collar, full sleeves, available in sizes S–3XL.", price:1499, discountPrice:999, category:"Clothing", stock:85, rating:4.1, numReviews:634, featured:false, images:[{public_id:"seed_allen_solly", url:"https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=85"}] },
  { title:"Zara Women's High-Waist Wide Leg Trousers – Black", description:"Women's fashion clothing tailored high-waist wide-leg trousers in flowing crepe fabric. Elasticated waistband for comfort. Versatile clothes for smart-casual and formal wear.", price:3990, discountPrice:2990, category:"Clothing", stock:45, rating:4.4, numReviews:312, featured:false, images:[{public_id:"seed_zara_trousers", url:"https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=85"}] },
  { title:"Uniqlo Ultra Light Down Jacket – Women's", description:"Women's clothing packable ultra-light down jacket offering exceptional warmth. Folds into its own pocket for easy portability. Perfect travel fashion wear for outdoor activities.", price:6990, discountPrice:5490, category:"Clothing", stock:55, rating:4.7, numReviews:489, featured:true, images:[{public_id:"seed_uniqlo_down", url:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=85"}] },
  // ── BOOKS (5) ────────────────────────────────────────────────────────────
  { title:"Atomic Habits – James Clear", description:"The #1 NYT bestseller. Tiny changes lead to remarkable results. Practical strategies for building good habits and breaking bad ones. Changed millions of lives.", price:599, discountPrice:399, category:"Books", stock:200, rating:4.9, numReviews:2145, featured:true, images:[{public_id:"seed_atomic_habits", url:"https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=85"}] },
  { title:"The Psychology of Money – Morgan Housel", description:"19 stories exploring the weird ways people think about money. Timeless lessons on wealth, greed, and happiness from one of the most respected financial writers.", price:499, discountPrice:329, category:"Books", stock:180, rating:4.8, numReviews:1632, featured:false, images:[{public_id:"seed_psych_money", url:"https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=600&q=85"}] },
  { title:"Rich Dad Poor Dad – Robert Kiyosaki", description:"The bestselling personal finance book of all time. Learn why schools don't teach financial literacy and how to make money work for you instead of the other way around.", price:399, discountPrice:249, category:"Books", stock:250, rating:4.7, numReviews:3421, featured:false, images:[{public_id:"seed_rich_dad", url:"https://images.unsplash.com/photo-1554672408-730436b60dde?w=600&q=85"}] },
  { title:"Deep Work – Cal Newport", description:"Rules for focused success in a distracted world. Newport argues that the ability to focus without distraction on a cognitively demanding task is becoming increasingly rare and increasingly valuable.", price:549, discountPrice:379, category:"Books", stock:160, rating:4.7, numReviews:987, featured:false, images:[{public_id:"seed_deep_work", url:"https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=85"}] },
  { title:"Think and Grow Rich – Napoleon Hill", description:"The original self-help bestseller that has helped millions of readers to achieve their goals. 13 success principles derived from interviews with 500 of the most successful people of the 20th century.", price:299, discountPrice:199, category:"Books", stock:300, rating:4.6, numReviews:5213, featured:false, images:[{public_id:"seed_think_grow", url:"https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&q=85"}] },
  // ── HOME & KITCHEN (5) ───────────────────────────────────────────────────
  { title:"Instant Pot Duo 7-in-1 Electric Pressure Cooker – 5.7L", description:"Replaces 7 appliances: pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker, warmer. Cook 70% faster. Dishwasher-safe inner pot.", price:7999, discountPrice:5999, category:"Home & Kitchen", stock:35, rating:4.7, numReviews:743, featured:true, images:[{public_id:"seed_instant_pot", url:"https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&q=85"}] },
  { title:"Dyson V15 Detect – Cordless Vacuum Cleaner", description:"Laser Detect reveals hidden dust. Most powerful Dyson cordless with HEPA filtration capturing 99.97% of particles. 60-minute run time.", price:52900, discountPrice:44900, category:"Home & Kitchen", stock:20, rating:4.8, numReviews:389, featured:false, images:[{public_id:"seed_dyson_v15", url:"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=85"}] },
  { title:"Prestige Iris 750W Mixer Grinder – 3 Jars", description:"Powerful 750W motor with 3 stainless steel jars for wet/dry grinding and juicing. Overload protector, anti-skid feet, 5-year warranty on motor.", price:3299, discountPrice:2499, category:"Home & Kitchen", stock:80, rating:4.3, numReviews:2134, featured:false, images:[{public_id:"seed_prestige_mixer", url:"https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=600&q=85"}] },
  { title:"Wooden Serving Board & Cheese Set – Rustic Acacia", description:"Handcrafted premium acacia hardwood with natural grain. Includes 4-piece stainless steel cheese knife set. Perfect for charcuterie boards and entertaining.", price:1599, discountPrice:1199, category:"Home & Kitchen", stock:75, rating:4.5, numReviews:234, featured:false, images:[{public_id:"seed_cheese_board", url:"https://images.unsplash.com/photo-1452195100486-9cc805987862?w=600&q=85"}] },
  { title:"IKEA KALLAX Shelf Unit – White, 77×77 cm", description:"Versatile cube storage unit perfect for books, boxes, or baskets. Can be used horizontally or vertically. Easy to assemble and endlessly customisable.", price:4999, discountPrice:4499, category:"Home & Kitchen", stock:30, rating:4.5, numReviews:1543, featured:false, images:[{public_id:"seed_ikea_kallax", url:"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=85"}] },
  // ── SPORTS (5) ──────────────────────────────────────────────────────────
  { title:"Nike Air Zoom Pegasus 40 – Men's Running Shoes", description:"React foam + full-length Zoom Air unit for a responsive cushioned ride. Engineered mesh upper for targeted breathability. Perfect for everyday training.", price:11995, discountPrice:9595, category:"Sports", stock:48, rating:4.7, numReviews:615, featured:true, images:[{public_id:"seed_pegasus40", url:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=85"}] },
  { title:"Yoga Mat Pro – Non-Slip, 6mm, with Carry Strap", description:"TPE eco-friendly mat with superior grip on both sides. 6mm thickness for excellent joint cushioning. Free carry strap. Available in 5 colours.", price:2499, discountPrice:1799, category:"Sports", stock:110, rating:4.6, numReviews:478, featured:false, images:[{public_id:"seed_yoga_mat", url:"https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&q=85"}] },
  { title:"Decathlon Domyos 20kg Adjustable Dumbbell Set", description:"Compact rubber-coated dumbbell set adjustable from 2–20kg. Space-saving design, easy weight adjustment mechanism, anti-roll base. Perfect for home gyms.", price:8999, discountPrice:6999, category:"Sports", stock:40, rating:4.5, numReviews:312, featured:false, images:[{public_id:"seed_dumbbells", url:"https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=85"}] },
  { title:"Adidas Tiro 23 League Training Tracksuit", description:"Lightweight moisture-absorbing material with a slim fit. Zip pockets, ribbed cuffs and hem. Iconic 3-stripe design. Available in multiple colorways.", price:3999, discountPrice:2999, category:"Sports", stock:70, rating:4.3, numReviews:267, featured:false, images:[{public_id:"seed_adidas_tracksuit", url:"https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=600&q=85"}] },
  { title:"Spalding NBA Official Game Basketball – Size 7", description:"Official NBA game ball. Genuine full-grain leather cover, optimal grip and feel. Traditional 8-panel configuration, deep channel design.", price:8999, discountPrice:7499, category:"Sports", stock:35, rating:4.8, numReviews:189, featured:false, images:[{public_id:"seed_basketball", url:"https://images.unsplash.com/photo-1546519638-68e109498ffc?w=600&q=85"}] },
  // ── BEAUTY (5) ──────────────────────────────────────────────────────────
  { title:"The Ordinary Hyaluronic Acid 2% + B5 – 30ml", description:"Multi-depth hydration serum combining multiple forms of hyaluronic acid with vitamin B5. Instantly plumps skin, reduces fine lines, improves texture. All skin types.", price:799, discountPrice:599, category:"Beauty", stock:150, rating:4.8, numReviews:1821, featured:true, images:[{public_id:"seed_ordinary_ha", url:"https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=85"}] },
  { title:"Maybelline Fit Me Matte + Poreless Foundation – 30ml", description:"Blurs pores and controls shine for a natural matte finish. Lightweight, SPF 22, 40+ shades. Lasts up to 24 hours. India's #1 selling foundation.", price:699, discountPrice:529, category:"Beauty", stock:200, rating:4.5, numReviews:1234, featured:false, images:[{public_id:"seed_maybelline_fm", url:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=85"}] },
  { title:"Lakme 9 to 5 Weightless Mousse Lip & Cheek Color", description:"Weightless, highly pigmented mousse that works as both a lip and cheek colour. Long-lasting, transfer-proof formula. Available in 12 vibrant shades.", price:349, discountPrice:279, category:"Beauty", stock:250, rating:4.3, numReviews:3456, featured:false, images:[{public_id:"seed_lakme_mousse", url:"https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&q=85"}] },
  { title:"Forest Essentials Facial Cleanser – Mashobra Honey & Cream", description:"Luxurious Ayurvedic facial cleanser with wild Himalayan honey and fresh cream. Gently removes impurities while deeply nourishing the skin.", price:1495, discountPrice:1195, category:"Beauty", stock:90, rating:4.6, numReviews:412, featured:false, images:[{public_id:"seed_forest_essentials", url:"https://images.unsplash.com/photo-1619451334792-150fd785ee74?w=600&q=85"}] },
  { title:"Biotique Bio Papaya Tan Removal Scrub – 235g", description:"Exotic papaya with plant enzymes that exfoliate dead skin cells. Leaves skin fresh and glowing. Suitable for all skin types. 100% botanical formulation.", price:249, discountPrice:199, category:"Beauty", stock:300, rating:4.2, numReviews:2876, featured:false, images:[{public_id:"seed_biotique_scrub", url:"https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=600&q=85"}] },
  // ── TOYS (5) ────────────────────────────────────────────────────────────
  { title:"LEGO Technic Bugatti Chiron – 3599 Pieces", description:"Build the iconic Bugatti Chiron with working W16 engine, 8 pistons, active rear spoiler, gearbox, and steering. Premium display model for ages 16+.", price:29999, discountPrice:24999, category:"Toys", stock:15, rating:4.9, numReviews:387, featured:true, images:[{public_id:"seed_lego_bugatti", url:"https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&q=85"}] },
  { title:"Melissa & Doug Wooden Building Blocks – 60 Pieces", description:"60 wooden blocks in 4 shapes and 5 vibrant colours. Promotes creative play, motor skills, and early STEM learning. Sustainably sourced wood, non-toxic paint.", price:1299, discountPrice:999, category:"Toys", stock:80, rating:4.7, numReviews:312, featured:false, images:[{public_id:"seed_wooden_blocks", url:"https://images.unsplash.com/photo-1558877385-81a1c7e67d72?w=600&q=85"}] },
  { title:"Funskool Monopoly – Classic Board Game", description:"The world's most popular board game. Buy, sell, and trade your way to fortune in this classic real estate trading game. For 2–8 players, ages 8+.", price:799, discountPrice:599, category:"Toys", stock:120, rating:4.5, numReviews:876, featured:false, images:[{public_id:"seed_monopoly", url:"https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=600&q=85"}] },
  { title:"Hot Wheels Ultimate Garage Playset – 140cm Multi-Level", description:"5-level garage with working elevator, helicopter landing pad, speed booster, and parking for 50+ cars. Includes 2 exclusive die-cast vehicles.", price:5999, discountPrice:4499, category:"Toys", stock:25, rating:4.6, numReviews:234, featured:false, images:[{public_id:"seed_hot_wheels", url:"https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=600&q=85"}] },
  { title:"Rubik's Cube 3×3 – Speed Cube Competition Edition", description:"Official Rubik's Cube with corner-cutting technology for faster, smoother solving. Perfect for beginners and speed cubers. Classic 3×3 configuration.", price:499, discountPrice:349, category:"Toys", stock:200, rating:4.4, numReviews:1543, featured:false, images:[{public_id:"seed_rubiks_cube", url:"https://images.unsplash.com/photo-1575503802870-45de6a6217c8?w=600&q=85"}] },
  // ── AUTOMOTIVE (4) ──────────────────────────────────────────────────────
  { title:"Michelin Pilot Sport 4S – 225/45 R17 Performance Tyre", description:"Ultra-high-performance summer tyre with outstanding wet and dry grip. Dynamic Response Technology for precise handling. For sports and performance cars.", price:12500, discountPrice:10999, category:"Automotive", stock:30, rating:4.8, numReviews:198, featured:false, images:[{public_id:"seed_michelin", url:"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=85"}] },
  { title:"Meguiar's Ultimate Car Wax – 298g Paste", description:"Top-tier synthetic paste wax with ThinFilm Technology. Brilliant long-lasting shine with water-beading protection. Safe on all paint finishes including clearcoats.", price:1999, discountPrice:1499, category:"Automotive", stock:65, rating:4.6, numReviews:456, featured:false, images:[{public_id:"seed_meguiars", url:"https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600&q=85"}] },
  { title:"Garmin DriveSmart 65 GPS Navigator – 6.95\" Display", description:"6.95-inch edge-to-edge display with bright, high resolution. Preloaded maps of India, Alexa built-in, live traffic, and weather updates.", price:17990, discountPrice:14990, category:"Automotive", stock:22, rating:4.5, numReviews:178, featured:false, images:[{public_id:"seed_garmin_gps", url:"https://images.unsplash.com/photo-1461354464878-ad92f492a5a0?w=600&q=85"}] },
  { title:"3M Auto Care Headlight Restoration Kit", description:"Restores clarity to cloudy, oxidised headlights in under 30 minutes. Includes surface activator, restoration compound, UV clear coat. Works on plastic lenses.", price:1299, discountPrice:999, category:"Automotive", stock:90, rating:4.4, numReviews:623, featured:false, images:[{public_id:"seed_3m_headlight", url:"https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600&q=85"}] },
];
/* eslint-enable */

// ─── Seed runner ─────────────────────────────────────────────────────────────
const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅  MongoDB connected");

    const args = process.argv.slice(2);

    if (args.includes("--destroy")) {
      await Product.deleteMany({});
      console.log("🗑️   All products deleted");
      return process.exit(0);
    }

    if (args.includes("--fresh")) {
      await Product.deleteMany({});
      console.log("🗑️   All products wiped — re-seeding...\n");
    }

    // Find or create admin
    let admin = await User.findOne({ role: "admin" });
    if (!admin) {
      admin = await User.create({
        name: "ShopEase Admin",
        email: "admin@shopease.com",
        password: "Admin@123",
        role: "admin",
      });
      console.log("👤  Admin created: admin@shopease.com / Admin@123");
    }

    let inserted = 0;
    let skipped  = 0;
    for (const p of PRODUCTS) {
      const exists = await Product.findOne({ title: p.title });
      if (!exists) {
        await Product.create({ ...p, createdBy: admin._id });
        inserted++;
        process.stdout.write(`  ✓ ${p.title.substring(0, 60)}\n`);
      } else {
        skipped++;
      }
    }

    const featuredCount = await Product.countDocuments({ featured: true });
    const totalCount    = await Product.countDocuments({});
    console.log(`\n✅  Seed complete`);
    console.log(`   Inserted : ${inserted}`);
    console.log(`   Skipped  : ${skipped} (already existed)`);
    console.log(`   Total    : ${totalCount} products`);
    console.log(`   Featured : ${featuredCount} products`);
    process.exit(0);
  } catch (err) {
    console.error("❌  Seed error:", err.message);
    process.exit(1);
  }
};

seedDB();
