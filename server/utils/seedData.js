const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Doctor = require('../models/Doctor');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/drappointment';

const doctors = [
  { name: 'Dr. Rajesh Sharma', email: 'rajesh@doc.com', password: 'doctor123', phone: '9876543210', specialization: 'Cardiologist', experience: 15, fees: 800, location: 'New Delhi', hospital: 'Apollo Hospital', bio: 'Senior cardiologist with 15+ years of experience in treating heart diseases, hypertension, and cardiac surgeries.', availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday'], rating: 4.8, reviewCount: 125, totalAppointments: 340, isVerified: true },
  { name: 'Dr. Priya Nair', email: 'priya@doc.com', password: 'doctor123', phone: '9876543211', specialization: 'Dermatologist', experience: 10, fees: 600, location: 'Mumbai', hospital: 'Fortis Hospital', bio: 'Expert dermatologist specializing in skin disorders, cosmetic treatments, and hair restoration.', availableDays: ['Monday','Wednesday','Friday','Saturday'], rating: 4.7, reviewCount: 98, totalAppointments: 210, isVerified: true },
  { name: 'Dr. Anil Kumar', email: 'anil@doc.com', password: 'doctor123', phone: '9876543212', specialization: 'Neurologist', experience: 20, fees: 1000, location: 'Bangalore', hospital: 'Manipal Hospital', bio: 'Renowned neurologist with expertise in treating epilepsy, migraines, stroke, and neurodegenerative diseases.', availableDays: ['Tuesday','Thursday','Friday'], rating: 4.9, reviewCount: 200, totalAppointments: 500, isVerified: true },
  { name: 'Dr. Sunita Patel', email: 'sunita@doc.com', password: 'doctor123', phone: '9876543213', specialization: 'Pediatrician', experience: 12, fees: 500, location: 'Ahmedabad', hospital: 'Sterling Hospital', bio: 'Dedicated pediatrician caring for newborns to teenagers. Expert in child development and vaccinations.', availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], rating: 4.6, reviewCount: 178, totalAppointments: 420, isVerified: true },
  { name: 'Dr. Mohammed Ali', email: 'ali@doc.com', password: 'doctor123', phone: '9876543214', specialization: 'Orthopedist', experience: 18, fees: 900, location: 'Hyderabad', hospital: 'KIMS Hospital', bio: 'Experienced orthopedic surgeon specializing in joint replacements, sports injuries, and spine surgery.', availableDays: ['Monday','Wednesday','Friday'], rating: 4.7, reviewCount: 142, totalAppointments: 280, isVerified: true },
  { name: 'Dr. Kavya Reddy', email: 'kavya@doc.com', password: 'doctor123', phone: '9876543215', specialization: 'Gynecologist', experience: 14, fees: 700, location: 'Chennai', hospital: 'Sri Ramachandra Hospital', bio: 'Compassionate gynecologist specializing in women\'s health, PCOS, fertility treatment, and obstetrics.', availableDays: ['Monday','Tuesday','Thursday','Saturday'], rating: 4.8, reviewCount: 165, totalAppointments: 350, isVerified: true },
  { name: 'Dr. Ravi Shankar', email: 'ravi@doc.com', password: 'doctor123', phone: '9876543216', specialization: 'Psychiatrist', experience: 11, fees: 750, location: 'Pune', hospital: 'Ruby Hall Clinic', bio: 'Empathetic psychiatrist specializing in anxiety, depression, OCD, and behavioral disorders.', availableDays: ['Tuesday','Wednesday','Thursday','Friday'], rating: 4.5, reviewCount: 89, totalAppointments: 195, isVerified: true },
  { name: 'Dr. Geeta Singh', email: 'geeta@doc.com', password: 'doctor123', phone: '9876543217', specialization: 'General Physician', experience: 8, fees: 400, location: 'Jaipur', hospital: 'Santokba Durlabhji Hospital', bio: 'General physician providing comprehensive primary care for all ages. Specializes in preventive medicine.', availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], rating: 4.4, reviewCount: 220, totalAppointments: 580, isVerified: true },
  { name: 'Dr. Vikram Malhotra', email: 'vikram@doc.com', password: 'doctor123', phone: '9876543218', specialization: 'Gastroenterologist', experience: 16, fees: 850, location: 'New Delhi', hospital: 'Max Hospital', bio: 'Leading gastroenterologist with expertise in liver diseases, endoscopy, and digestive disorders.', availableDays: ['Monday','Wednesday','Thursday','Friday'], rating: 4.6, reviewCount: 110, totalAppointments: 260, isVerified: true },
  { name: 'Dr. Anjali Mehta', email: 'anjali@doc.com', password: 'doctor123', phone: '9876543219', specialization: 'Ophthalmologist', experience: 9, fees: 550, location: 'Mumbai', hospital: 'Bombay Hospital', bio: 'Skilled ophthalmologist specializing in cataract surgery, LASIK, and retinal disorders.', availableDays: ['Tuesday','Thursday','Saturday'], rating: 4.7, reviewCount: 134, totalAppointments: 290, isVerified: true },
  { name: 'Dr. Suresh Babu', email: 'suresh@doc.com', password: 'doctor123', phone: '9876543220', specialization: 'ENT Specialist', experience: 13, fees: 600, location: 'Kolkata', hospital: 'AMRI Hospital', bio: 'Expert ENT surgeon treating ear, nose, and throat conditions including sinusitis, tonsillitis, and hearing loss.', availableDays: ['Monday','Tuesday','Wednesday','Friday'], rating: 4.5, reviewCount: 95, totalAppointments: 210, isVerified: true },
  { name: 'Dr. Pooja Iyer', email: 'pooja@doc.com', password: 'doctor123', phone: '9876543221', specialization: 'Dentist', experience: 7, fees: 450, location: 'Bangalore', hospital: 'Columbia Asia Hospital', bio: 'Professional dentist offering cosmetic dentistry, root canals, braces, and dental implants.', availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], rating: 4.6, reviewCount: 156, totalAppointments: 380, isVerified: true },
];

const adminUser = {
  name: 'Admin User',
  email: 'admin@drappointment.com',
  password: 'admin123',
  role: 'admin'
};

const patientUser = {
  name: 'John Patient',
  email: 'patient@test.com',
  password: 'patient123',
  phone: '9999999999',
  gender: 'male',
  role: 'patient'
};

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Doctor.deleteMany({});
    await User.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin
    await User.create(adminUser);
    console.log('👑 Admin user created: admin@drappointment.com / admin123');

    // Create test patient
    await User.create(patientUser);
    console.log('🧑 Patient created: patient@test.com / patient123');

    // Create doctors
    for (const doc of doctors) {
      await Doctor.create(doc);
    }
    console.log(`👨‍⚕️ Created ${doctors.length} doctors`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('👑 Admin:   admin@drappointment.com / admin123');
    console.log('🧑 Patient: patient@test.com / patient123');
    console.log('👨‍⚕️ Doctor:  rajesh@doc.com / doctor123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
}

seedDatabase();
