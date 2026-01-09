
import React from 'react';
import { ServiceCategory, ServiceProvider } from './types';

export const CATEGORIES = [
  { id: ServiceCategory.CLEANING, name: 'Cleaning', icon: <i className="fa-solid fa-broom text-blue-500"></i>, color: 'bg-blue-50' },
  { id: ServiceCategory.ELECTRICAL, name: 'Electrical', icon: <i className="fa-solid fa-bolt text-yellow-500"></i>, color: 'bg-yellow-50' },
  { id: ServiceCategory.PLUMBING, name: 'Plumbing', icon: <i className="fa-solid fa-faucet text-indigo-500"></i>, color: 'bg-indigo-50' },
  { id: ServiceCategory.AC_REPAIR, name: 'AC Repair', icon: <i className="fa-solid fa-snowflake text-cyan-500"></i>, color: 'bg-cyan-50' },
  { id: ServiceCategory.PAINTING, name: 'Painting', icon: <i className="fa-solid fa-paint-roller text-pink-500"></i>, color: 'bg-pink-50' },
  { id: ServiceCategory.CARPENTRY, name: 'Carpentry', icon: <i className="fa-solid fa-hammer text-orange-500"></i>, color: 'bg-orange-50' },
  { id: ServiceCategory.ELECTRONICS, name: 'Gadgets', icon: <i className="fa-solid fa-tv text-purple-500"></i>, color: 'bg-purple-50' },
  { id: ServiceCategory.GARDENING, name: 'Gardening', icon: <i className="fa-solid fa-seedling text-green-500"></i>, color: 'bg-green-50' },
];

export const MOCK_PROVIDERS: ServiceProvider[] = [
  {
    id: '1',
    name: 'Kyaw Zayar',
    category: ServiceCategory.ELECTRICAL,
    rating: 4.8,
    reviewsCount: 124,
    pricePerHour: 15000,
    imageUrl: 'https://picsum.photos/seed/elec1/400/400',
    description: 'Expert electrician with 10 years experience in residential wiring and industrial appliance repair. Specializes in modern smart home integrations.',
    verified: true,
    location: 'Kamayut, Yangon',
    coords: { lat: 16.8294, lng: 96.1343 },
    offeredServices: ['Full House Wiring', 'MCB Box Installation', 'Ceiling Fan Repair', 'Socket Replacement', 'Light Fixture Install'],
    portfolio: [
      'https://picsum.photos/seed/job1/400/300',
      'https://picsum.photos/seed/job2/400/300',
      'https://picsum.photos/seed/job3/400/300',
      'https://picsum.photos/seed/job4/400/300'
    ],
    certifications: ['Advanced Electrical Safety', 'Smart Home System Expert']
  },
  {
    id: '2',
    name: 'Ma Thida',
    category: ServiceCategory.CLEANING,
    rating: 4.9,
    reviewsCount: 89,
    pricePerHour: 8000,
    imageUrl: 'https://picsum.photos/seed/clean1/400/400',
    description: 'Professional deep cleaning services for high-end apartments and corporate offices. We use eco-friendly products that are safe for pets and children.',
    verified: true,
    location: 'Hlaing, Yangon',
    coords: { lat: 16.8524, lng: 96.1264 },
    offeredServices: ['Deep House Cleaning', 'Sofa & Carpet Shampoo', 'Kitchen Sanitization', 'Window Cleaning', 'Move-in/Move-out Clean'],
    portfolio: [
      'https://picsum.photos/seed/cleanjob1/400/300',
      'https://picsum.photos/seed/cleanjob2/400/300',
      'https://picsum.photos/seed/cleanjob3/400/300'
    ],
    certifications: ['Certified Eco-Cleaner', 'Industrial Sanitation Specialist']
  },
  {
    id: '3',
    name: 'U Aung Ko',
    category: ServiceCategory.PLUMBING,
    rating: 4.7,
    reviewsCount: 56,
    pricePerHour: 12000,
    imageUrl: 'https://picsum.photos/seed/plumb1/400/400',
    description: 'Specialized in high-pressure pipe repairs and complex water heater installations. Reliable emergency services available in Pabedan area.',
    verified: true,
    location: 'Pabedan, Yangon',
    coords: { lat: 16.7794, lng: 96.1554 },
    offeredServices: ['Pipe Leak Repair', 'Water Heater Install', 'Toilet Clog Removal', 'Sink Installation', 'Water Pump Maintenance'],
    portfolio: [
      'https://picsum.photos/seed/plumbjob1/400/300',
      'https://picsum.photos/seed/plumbjob2/400/300'
    ],
    certifications: ['Licensed Master Plumber', 'Advanced Leak Detection']
  },
  {
    id: '4',
    name: 'Technician Soe',
    category: ServiceCategory.AC_REPAIR,
    rating: 4.6,
    reviewsCount: 210,
    pricePerHour: 20000,
    imageUrl: 'https://picsum.photos/seed/ac1/400/400',
    description: 'Experienced HVAC technician specializing in split systems and VRF maintenance. Known for quick diagnostics and genuine spare parts.',
    verified: true,
    location: 'Sanchaung, Yangon',
    coords: { lat: 16.8044, lng: 96.1354 },
    offeredServices: ['Standard AC Cleaning', 'Gas Refill (R22/R410)', 'Circuit Repair', 'AC Installation', 'Inverter System Check'],
    portfolio: [
      'https://picsum.photos/seed/acjob1/400/300',
      'https://picsum.photos/seed/acjob2/400/300',
      'https://picsum.photos/seed/acjob3/400/300',
      'https://picsum.photos/seed/acjob4/400/300'
    ],
    certifications: ['Refrigerant Handling Certified', 'HVAC System Designer']
  }
];
