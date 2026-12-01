/**
 * Replace CANDIDATE_PHOTO_URL with a real photo path (e.g. '/sanskar.jpg' in /public)
 * or a hosted URL whenever ready. Leave empty ('') to display the built-in vector crest.
 */
export const CANDIDATE_PHOTO_URL = '/images/sanskar-mehrotra.jpg';

export const CAMPAIGN_AUDIO = {
  src: '/audio/campaign-anthem.m4a',
  title: 'Campaign Anthem',
  subtitle: 'Paisa Hai Toh • Clip',
};

export const NAV_ITEMS = [
  { id: 'home', path: '/', label: 'Home' },
  { id: 'faqs', path: '/faqs', label: 'FAQs' },
  { id: 'ideas', path: '/ideas', label: 'Idea Wall' },
];

export const KINETIC_PHRASES = [
  'SOT Builder.',
  'Business Thinker.',
  'Ready to Execute.',
];

export const IMPACT_METRICS = [
  {
    id: 'ideas',
    value: 5,
    suffix: '',
    label: 'Core Club Goals',
    detail: 'Focused on ideas, skills, events, connections & teamwork',
    accent: 'blue',
  },
  {
    id: 'events',
    value: 6,
    suffix: '+',
    label: 'Club Events / Sem',
    detail: 'Pitch competitions, case studies & founder sessions',
    accent: 'gold',
  },
  {
    id: 'access',
    value: 100,
    suffix: '%',
    label: 'Open Club Access',
    detail: 'Every student welcome to join, learn & work in teams',
    accent: 'blue',
  },
  {
    id: 'teams',
    value: 10,
    suffix: '+',
    label: 'Student Teams',
    detail: 'Students working together on startup ideas',
    accent: 'gold',
  },
];

export const MANIFESTO_PILLARS = [
  {
    id: 'ideas',
    number: '01',
    tag: 'Ideas',
    title: 'Encourage Startup Ideas',
    summary: 'Help students turn creative ideas into real business opportunities.',
    iconName: 'Lightbulb',
    accent: 'blue',
    gap: 'Many students have creative ideas, but do not know how to turn them into real business opportunities.',
    actionPlan:
      'Create an open space in the Business Club to share ideas, discuss them openly, and help students turn creative ideas into real business opportunities.',
    outcome: 'Students feel confident turning raw ideas into practical business plans.',
  },
  {
    id: 'skills',
    number: '02',
    tag: 'Skills',
    title: 'Teach Key Skills',
    summary: 'Explain what investors look for, how to pitch ideas, attract customers, and sell products.',
    iconName: 'Target',
    accent: 'gold',
    gap: 'Students rarely get simple, practical guidance on pitching, customers, and selling.',
    actionPlan:
      'Run simple sessions that explain what investors look for, how to pitch ideas clearly, how to attract customers, and how to sell products.',
    outcome: 'Every member learns real pitching, customer, and selling basics.',
  },
  {
    id: 'events',
    number: '03',
    tag: 'Events',
    title: 'Organise Events',
    summary: 'Conduct pitch competitions, business case studies, and sessions with startup founders and investors.',
    iconName: 'Flame',
    accent: 'blue',
    gap: 'Without regular hands-on events, students miss out on stage practice and real founder insights.',
    actionPlan:
      'Conduct pitch competitions, business case studies, and interactive sessions with startup founders and investors.',
    outcome: 'Active, engaging events throughout the semester for all students.',
  },
  {
    id: 'connections',
    number: '04',
    tag: 'Connections',
    title: 'Build Connections',
    summary: 'Collaborate with college clubs, startup incubators, entrepreneurs, and investors.',
    iconName: 'Compass',
    accent: 'gold',
    gap: 'Working in isolation limits opportunities for students on campus.',
    actionPlan:
      'Collaborate with college clubs, startup incubators, entrepreneurs, and investors to open real doors for students.',
    outcome: 'Stronger partnerships across campus and with the wider startup community.',
  },
  {
    id: 'support',
    number: '05',
    tag: 'Teamwork',
    title: 'Support Young Entrepreneurs',
    summary: 'Motivate students to develop their ideas, work in teams, and take their first steps towards building a startup.',
    iconName: 'ShieldCheck',
    accent: 'blue',
    gap: 'Taking the first step alone feels hard, especially in 1st and 2nd year.',
    actionPlan:
      'Motivate students to develop their ideas, work in teams, and take their first steps towards building a startup.',
    outcome: 'A friendly, supportive team culture where young entrepreneurs start building.',
  },
];

export const FAQ_ITEMS = [
  {
    id: 'why-first-year',
    question: 'Why a 1st-year SOT student for Business Club VP?',
    answer:
      'I bring fresh energy, the time to show up consistently, and a clear focus on action—helping students turn creative ideas into real business opportunities and supporting young entrepreneurs from Day 1.',
  },
  {
    id: 'non-tech-benefit',
    question: 'How will this help students from any background?',
    answer:
      'Everyone can contribute—whether you want to pitch ideas, solve business case studies, learn how to attract customers and sell products, or work in a team to build something new.',
  },
  {
    id: 'get-involved',
    question: 'How can I get involved after elections?',
    answer:
      'Every student is welcome. You can join pitch competitions, attend founder and investor sessions, work in teams on startup ideas, or drop your own event idea on the Idea Wall.',
  },
  {
    id: 'business-background',
    question: 'Do I need a business background to join?',
    answer:
      'No—whether you code, design, or strategize, every club event is open to all skill sets.',
  },
  {
    id: 'official-vote',
    question: 'Does pre-voting here count as my official vote?',
    answer:
      'No, it’s just an unofficial pledge of support—make sure you still cast your official ballot on Election Day!',
  },
];

export const SEED_IDEAS = [
  {
    id: 'seed-1',
    author: 'Aarav • SOT 1st Yr',
    category: 'Events',
    idea: 'Host a beginner-friendly pitch competition where students get feedback from founders.',
    votes: 14,
    timestamp: 'Pinned Seed',
  },
  {
    id: 'seed-2',
    author: 'Ishita • SOM 1st Yr',
    category: 'Key Skills',
    idea: 'A simple workshop on how to attract first customers and sell a product on campus.',
    votes: 19,
    timestamp: 'Pinned Seed',
  },
  {
    id: 'seed-3',
    author: 'Rohan • SOT 2nd Yr',
    category: 'Connections',
    idea: 'Interactive Q&A session with startup founders and investors from Noida.',
    votes: 11,
    timestamp: 'Pinned Seed',
  },
];
