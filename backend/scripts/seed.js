import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Opportunity from '../models/Opportunity.js';
import HoursLog from '../models/HoursLog.js';

dotenv.config();

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/volunteer');
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Opportunity.deleteMany();
    await HoursLog.deleteMany();
    console.log('Existing data cleared.');

    // 1. Create Users (passwords will be hashed via pre-save hook)
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@volunteer.com',
      password: 'adminpassword',
      role: 'admin',
    });

    const volunteer1 = await User.create({
      name: 'John Doe',
      email: 'john@volunteer.com',
      password: 'password123',
      role: 'volunteer',
      skills: ['Teaching', 'Mentoring', 'First Aid', 'Physical Labor'],
      interests: ['Education', 'Health', 'Disaster Relief'],
      availability: ['Weekends'],
    });

    const volunteer2 = await User.create({
      name: 'Jane Smith',
      email: 'jane@volunteer.com',
      password: 'password123',
      role: 'volunteer',
      skills: ['Social Media', 'Graphic Design', 'Event Planning', 'Gardening'],
      interests: ['Community', 'Environment'],
      availability: ['Evenings', 'Weekdays'],
    });

    console.log('Users created successfully.');

    // 2. Create Opportunities
    const today = new Date();

    const opp1 = await Opportunity.create({
      title: 'Community Park Cleanup',
      description: 'Help us clean up and beautify our local community park. We will be planting trees, picking up litter, and painting benches. Lunch and tools will be provided!',
      category: 'Environment',
      date: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days in future
      time: '09:00 AM - 01:00 PM',
      location: 'Oakwood Central Park, Sector 5',
      requiredSkills: ['Physical Labor', 'Gardening'],
      organizer: 'Green Earth Initiative',
      spots: 15,
      registeredVolunteers: [volunteer2._id], // Jane is registered
    });

    const opp2 = await Opportunity.create({
      title: 'Youth Math Tutoring',
      description: 'Volunteer to tutor middle school students in basic algebra and geometry. Help them build confidence and prepare for their upcoming examinations.',
      category: 'Education',
      date: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days in future
      time: '04:00 PM - 06:00 PM',
      location: 'Community Learning Center (Remote)',
      requiredSkills: ['Teaching', 'Mentoring'],
      organizer: 'Bright Minds Academy',
      spots: 5,
      registeredVolunteers: [],
    });

    const opp3 = await Opportunity.create({
      title: 'Food Drive Distribution',
      description: 'Assist in organizing and distributing food packages to families in need. Volunteers will help with packing, sorting, and loading food boxes.',
      category: 'Community',
      date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days in future
      time: '10:00 AM - 02:00 PM',
      location: 'Downtown Food Bank',
      requiredSkills: ['Event Planning', 'Physical Labor'],
      organizer: 'Hope Soup Kitchen',
      spots: 10,
      registeredVolunteers: [volunteer1._id, volunteer2._id], // both registered
    });

    // Past Opportunity (so they can log hours)
    const oppPast = await Opportunity.create({
      title: 'Disaster Relief First-Aid Training',
      description: 'Learn basic first aid and emergency response procedures to help coordinate local community response during natural disasters.',
      category: 'Disaster Relief',
      date: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000), // 10 days in past
      time: '09:00 AM - 03:00 PM',
      location: 'Red Cross Local Headquarters',
      requiredSkills: ['First Aid'],
      organizer: 'Emergency Response Group',
      spots: 20,
      registeredVolunteers: [volunteer1._id, volunteer2._id],
    });

    console.log('Opportunities created successfully.');

    // 3. Create Hours Logs (for the past event)
    // John's hours: Approved
    const log1 = await HoursLog.create({
      volunteer: volunteer1._id,
      opportunity: oppPast._id,
      hours: 6,
      date: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000),
      status: 'approved',
      adminNotes: 'Excellent participation and leadership during the practical exercises.',
    });

    // Jane's hours: Pending
    const log2 = await HoursLog.create({
      volunteer: volunteer2._id,
      opportunity: oppPast._id,
      hours: 6,
      date: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000),
      status: 'pending',
      adminNotes: '',
    });

    // Add some older approved hours for different months to populate charts nicely
    // 2 months ago
    const twoMonthsAgo = new Date();
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
    await HoursLog.create({
      volunteer: volunteer1._id,
      opportunity: oppPast._id,
      hours: 8,
      date: twoMonthsAgo,
      status: 'approved',
      adminNotes: 'Retroactive log for community service.',
    });

    // 3 months ago
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    await HoursLog.create({
      volunteer: volunteer2._id,
      opportunity: oppPast._id,
      hours: 12,
      date: threeMonthsAgo,
      status: 'approved',
      adminNotes: 'Retroactive log for design support.',
    });

    // 4 months ago
    const fourMonthsAgo = new Date();
    fourMonthsAgo.setMonth(fourMonthsAgo.getMonth() - 4);
    await HoursLog.create({
      volunteer: volunteer1._id,
      opportunity: oppPast._id,
      hours: 4,
      date: fourMonthsAgo,
      status: 'approved',
      adminNotes: 'Retroactive log.',
    });

    console.log('Hours logs created successfully.');
    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
    process.exit(1);
  }
};

seedData();
