// Populates the local MongoDB with realistic sample data for demoing the app.
// Run with: node seed.js  (make sure MONGODB_URI in .env points at a DB you're okay wiping)
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Club = require('./models/Club');
const Event = require('./models/Event');
const RSVP = require('./models/RSVP');

const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(17, 0, 0, 0);
  return d;
};

const run = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Club.deleteMany({}),
    Event.deleteMany({}),
    RSVP.deleteMany({}),
  ]);

  console.log('Creating users...');
  const siteAdmin = await User.create({
    name: 'Ananya Rao',
    email: 'admin@campusconnect.edu',
    password: 'password123',
    role: 'site_admin',
  });

  const codeClubAdmin = await User.create({
    name: 'Rohan Mehta',
    email: 'rohan.codeclub@campusconnect.edu',
    password: 'password123',
    role: 'club_admin',
  });

  const dramaClubAdmin = await User.create({
    name: 'Priya Nair',
    email: 'priya.drama@campusconnect.edu',
    password: 'password123',
    role: 'club_admin',
  });

  const students = await User.create([
    { name: 'Aditya Sharma', email: 'aditya@campusconnect.edu', password: 'password123' },
    { name: 'Sneha Iyer', email: 'sneha@campusconnect.edu', password: 'password123' },
    { name: 'Karan Verma', email: 'karan@campusconnect.edu', password: 'password123' },
    { name: 'Meera Joshi', email: 'meera@campusconnect.edu', password: 'password123' },
    { name: 'Vikram Singh', email: 'vikram@campusconnect.edu', password: 'password123' },
  ]);

  console.log('Creating clubs...');
  const codeClub = await Club.create({
    name: 'Code Craft Society',
    category: 'Technical',
    description:
      'A community for students who love building things - weekly coding sessions, hackathons, and workshops on web development, DSA and open source.',
    logoColor: '#4f46e5',
    createdBy: siteAdmin._id,
    admins: [codeClubAdmin._id],
  });

  const dramaClub = await Club.create({
    name: 'Dramatics Circle',
    category: 'Cultural',
    description:
      'The campus theatre club - we write, direct and perform original plays and skits, and host acting workshops every semester.',
    logoColor: '#db2777',
    createdBy: siteAdmin._id,
    admins: [dramaClubAdmin._id],
  });

  const sportsClub = await Club.create({
    name: 'Campus Sports League',
    category: 'Sports',
    description:
      'Organizing inter-department tournaments in cricket, football, badminton and table tennis throughout the year.',
    logoColor: '#16a34a',
    createdBy: siteAdmin._id,
  });

  const literaryClub = await Club.create({
    name: 'Literary & Debate Club',
    category: 'Literary',
    description:
      'For lovers of words - debates, poetry slams, creative writing circles and our annual literary fest, Verbatim.',
    logoColor: '#d97706',
    createdBy: siteAdmin._id,
  });

  codeClubAdmin.club = codeClub._id;
  await codeClubAdmin.save();
  dramaClubAdmin.club = dramaClub._id;
  await dramaClubAdmin.save();

  console.log('Creating events...');
  const events = await Event.create([
    {
      club: codeClub._id,
      title: 'Intro to Git & GitHub Workshop',
      description:
        'Hands-on workshop covering version control basics, branching, pull requests and resolving merge conflicts. Laptops required.',
      date: daysFromNow(5),
      location: 'Computer Lab 2, Block B',
      capacity: 40,
      createdBy: codeClubAdmin._id,
    },
    {
      club: codeClub._id,
      title: '24-Hour Hackathon: BuildIt',
      description:
        'Team up in groups of 3-4 and build a working prototype in 24 hours. Prizes for the top three teams, food and coffee provided.',
      date: daysFromNow(20),
      location: 'Main Auditorium',
      capacity: 100,
      createdBy: codeClubAdmin._id,
    },
    {
      club: codeClub._id,
      title: 'DSA Problem Solving Meetup',
      description:
        'Weekly meetup to solve data structures and algorithms problems together, followed by a discussion of approaches.',
      date: daysFromNow(-10),
      location: 'Room 214, Block A',
      capacity: 30,
      createdBy: codeClubAdmin._id,
    },
    {
      club: dramaClub._id,
      title: 'Auditions: Annual Play "The Last Letter"',
      description:
        'Open auditions for all roles in this year\'s annual production. No prior experience necessary, just enthusiasm.',
      date: daysFromNow(8),
      location: 'Seminar Hall, Block C',
      capacity: 0,
      createdBy: dramaClubAdmin._id,
    },
    {
      club: dramaClub._id,
      title: 'Improv Comedy Night',
      description:
        'An evening of unscripted comedy games and scenes performed by club members. Open to all students, free entry.',
      date: daysFromNow(14),
      location: 'Open Air Theatre',
      capacity: 150,
      createdBy: dramaClubAdmin._id,
    },
    {
      club: sportsClub._id,
      title: 'Inter-Department Cricket Tournament - Finals',
      description: 'The final match of this semester\'s cricket tournament. Come cheer for your department!',
      date: daysFromNow(12),
      location: 'Campus Sports Ground',
      capacity: 0,
      createdBy: siteAdmin._id,
    },
    {
      club: sportsClub._id,
      title: 'Badminton Doubles Tournament',
      description: 'Sign up in pairs for a knockout badminton tournament. Rackets provided if you don\'t have one.',
      date: daysFromNow(25),
      location: 'Indoor Sports Complex',
      capacity: 32,
      createdBy: siteAdmin._id,
    },
    {
      club: literaryClub._id,
      title: 'Verbatim: Annual Literary Fest',
      description:
        'A full day of poetry slams, debate competitions, quizzing and creative writing contests with cash prizes.',
      date: daysFromNow(30),
      location: 'Main Auditorium',
      capacity: 0,
      createdBy: siteAdmin._id,
    },
    {
      club: literaryClub._id,
      title: 'Open Mic Poetry Night',
      description: 'Share your original poetry or prose in a relaxed, supportive setting. Sign-ups at the door.',
      date: daysFromNow(-3),
      location: 'Campus Cafe',
      capacity: 50,
      createdBy: siteAdmin._id,
    },
  ]);

  console.log('Creating RSVPs...');
  const [gitWorkshop, hackathon, dsaMeetup, , improvNight, cricketFinal, , , openMic] = events;

  const rsvpPairs = [
    [gitWorkshop, students[0]],
    [gitWorkshop, students[1]],
    [gitWorkshop, students[2]],
    [hackathon, students[0]],
    [hackathon, students[3]],
    [hackathon, students[4]],
    [dsaMeetup, students[1]],
    [improvNight, students[2]],
    [improvNight, students[3]],
    [cricketFinal, students[0]],
    [cricketFinal, students[1]],
    [cricketFinal, students[4]],
    [openMic, students[2]],
  ];

  await RSVP.create(
    rsvpPairs.map(([event, user]) => ({ event: event._id, user: user._id, status: 'going' }))
  );

  console.log('\nSeed complete!\n');
  console.log('Sample login credentials (all passwords: password123):');
  console.log(`  site_admin  -> ${siteAdmin.email}`);
  console.log(`  club_admin  -> ${codeClubAdmin.email} (manages Code Craft Society)`);
  console.log(`  club_admin  -> ${dramaClubAdmin.email} (manages Dramatics Circle)`);
  console.log(`  student     -> ${students[0].email}`);

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
