const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const Doctor = require('./models/Doctor');
const FAQ = require('./models/FAQ');
const Journal = require('./models/Journal');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB Connected for Seeding'))
    .catch(err => console.log(err));

const seedData = async () => {
    try {
        await User.deleteMany();
        await Product.deleteMany();
        await Doctor.deleteMany();
        await FAQ.deleteMany();
        await Journal.deleteMany();

        // Create Admin - Let the User model handle password hashing
        const admin = await User.create({
            name: 'Rohan',
            email: 'ranakotirohan@gmail.com',
            password: '123456', // Plain password - will be hashed by User model
            role: 'Admin'
        });

        // Create test user
        const testUser = await User.create({
            name: 'Test User',
            email: 'user@test.com',
            password: '123456', // Plain password - will be hashed by User model
            role: 'User'
        });

        // Create Doctors - Create individually to trigger password hashing middleware
        const doctorData = [
            {
                name: 'Dr. Sarah Johnson',
                email: 'sarah@haneura.com',
                password: '123456', // Plain password - will be hashed by Doctor model
                role: 'Doctor',
                specialization: 'Cosmetic Dermatology',
                experience: 12,
                clinicAddress: 'Haneura Wellness, BKC, Mumbai',
                profileImage: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&auto=format&fit=crop&q=80',
                consultationFee: 150
            },
            {
                name: 'Dr. Michael Chen',
                email: 'michael@haneura.com',
                password: '123456', // Plain password - will be hashed by Doctor model
                role: 'Doctor',
                specialization: 'Medical Dermatology',
                experience: 15,
                clinicAddress: 'Skin Science Center, Indiranagar, Bangalore',
                profileImage: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&auto=format&fit=crop&q=80',
                consultationFee: 200
            },
            {
                name: 'Dr. Priya Sharma',
                email: 'priya@haneura.com',
                password: '123456', // Plain password - will be hashed by Doctor model
                role: 'Doctor',
                specialization: 'Clinical Trichology',
                experience: 10,
                clinicAddress: 'Haneura Clinic, Jubilee Hills, Hyderabad',
                profileImage: 'https://plus.unsplash.com/premium_photo-1661580574627-9211124e5c3f?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8ZG9jdG9yfGVufDB8fDB8fHww',
                consultationFee: 175
            }
        ];

        // Create doctors individually to trigger password hashing middleware
        const seededDoctors = [];
        for (const doctorInfo of doctorData) {
            const doctor = await Doctor.create(doctorInfo);
            seededDoctors.push(doctor);
        }

        // Create Products - HIGH QUALITY RELEVANT SKINCARE IMAGES
        const dummyProducts = [
            // Featured Products from Home Page (must match exactly)
            {
                productName: 'Haneura Elixir',
                price: 7500,
                description: '15% Vitamin C + Polypeptide Complex',
                skinType: 'Normal',
                image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80'
            },
            {
                productName: 'Midnight Restore',
                price: 10200,
                description: 'Plant-derived Retinol + Ceramide III',
                skinType: 'Dry',
                image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=800&auto=format&fit=crop&q=80'
            },
            {
                productName: 'Purified Essence',
                price: 5800,
                description: 'Clinical Microbiome Balancing Cleanser',
                skinType: 'Sensitive',
                image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80'
            },
            // Additional Products - Each with unique skincare images matching product type
            {
                productName: 'Haneura Hydrating Elixir',
                price: 2499,
                description: 'Pure Hyaluronic acid + B5 for clinical-grade moisture retention.',
                skinType: 'Dry',
                image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=800&auto=format&fit=crop&q=80' // Toner bottle
            },
            {
                productName: 'Radiance C-Complex',
                price: 4500,
                description: 'Potent 15% L-Ascorbic Acid for significant clinical brightening.',
                skinType: 'Normal',
                image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80' // Different skincare cream
            },
            {
                productName: 'Sebum Control Concentrate',
                price: 1800,
                description: 'Niacinamide + Zinc PCA to regulate oil and refine clinical pores.',
                skinType: 'Oily',
                image: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=800&auto=format&fit=crop&q=80' // Oil control serum
            },
            {
                productName: 'Clinical Mineral SPF 50',
                price: 2100,
                description: 'Non-nano Zinc Oxide for broad-spectrum clinical protection.',
                skinType: 'Sensitive',
                image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80' // Different skincare product
            },
            {
                productName: 'Retinol Renewal System',
                price: 5400,
                description: '0.5% Pure Retinol for medical-grade cellular turnover.',
                skinType: 'Normal',
                image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800&auto=format&fit=crop&q=80' // Retinol serum bottle
            },
            {
                productName: 'ClearSkin BHA Serum',
                price: 2800,
                description: '2% Salicylic Acid + Tea Tree to unclog pores and reduce breakouts.',
                skinType: 'Acne',
                image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80' // BHA/Acne treatment serum
            },
            {
                productName: 'Even Tone Brightening Serum',
                price: 3600,
                description: 'Alpha Arbutin + Tranexamic Acid to fade dark spots and even skin tone.',
                skinType: 'Pigmentation',
                image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&auto=format&fit=crop&q=80' // Brightening serum
            },
            // NEW AESTHETIC SKINCARE PRODUCTS
            {
                productName: 'Peptide Recovery Complex',
                price: 6800,
                description: 'Advanced Copper Peptides + Growth Factors for clinical anti-aging and skin repair.',
                skinType: 'Mature',
                image: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&auto=format&fit=crop&q=80' // Different skincare serum
            },
            {
                productName: 'Barrier Defense Moisturizer',
                price: 4200,
                description: 'Ceramide Complex + Squalane for intensive barrier repair and long-lasting hydration.',
                skinType: 'Sensitive',
                image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&auto=format&fit=crop&q=80' // Different skincare product
            }
        ];
        await Product.insertMany(dummyProducts);

        // Create FAQs
        const dummyFAQs = [
            {
                question: 'How do I book a clinical consultation?',
                answer: 'Access the Specialists directory and select your preferred dermatologist to book an online or clinic visit.'
            },
            {
                question: 'Are Haneura products medical-grade?',
                answer: 'Yes, all our formulations use clinical concentrations of active ingredients, vetted by our resident dermatologists.'
            }
        ];
        await FAQ.insertMany(dummyFAQs);

        // Create Journals
        const dummyJournals = [
            {
                title: 'The Future of Barrier Repair',
                content: 'Advanced clinical insights into lipid layer restoration. Our dermatologists discuss the pivotal role of ceramides in modern skincare protocols...',
                author: seededDoctors[0]._id,
                category: 'Sensitivity',
                isApproved: true
            },
            {
                title: 'Managing Adult Acne: A Clinical Guide',
                content: 'Busting myths about adult-onset acne. Dr. Michael Chen explains the hormonal and environmental factors and the medical treatments that actually work.',
                author: seededDoctors[1]._id,
                category: 'Acne',
                isApproved: true
            },
            {
                title: 'Tackling Hyperpigmentation: Evidence-Based Approaches',
                content: 'Dr. Priya Sharma breaks down the science behind dark spots, melasma, and post-inflammatory hyperpigmentation, and the clinical actives proven to address them.',
                author: seededDoctors[2]._id,
                category: 'Pigmentation',
                isApproved: true
            },
            {
                title: 'Hydration vs. Moisturisation: What Your Skin Really Needs',
                content: 'Understanding the difference between humectants and occlusives is key to building an effective routine for dehydrated skin. Our clinical team explains.',
                author: seededDoctors[0]._id,
                category: 'Dehydration',
                isApproved: true
            }
        ];
        await Journal.insertMany(dummyJournals);

        console.log('Haneura Database Vetted & Seeded Successfully.');
        console.log('Login Credentials:');
        console.log('Admin: ranakotirohan@gmail.com / 123456');
        console.log('User: user@test.com / 123456');
        console.log('Doctor: sarah@haneura.com / 123456');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedData();
