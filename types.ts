
export enum ServiceCategory {
  CLEANING = 'Cleaning',
  ELECTRICAL = 'Electrical',
  PLUMBING = 'Plumbing',
  AC_REPAIR = 'AC Repair',
  PAINTING = 'Painting',
  CARPENTRY = 'Carpentry',
  ELECTRONICS = 'Electronics',
  GARDENING = 'Gardening'
}

export type PaymentMethod = 'KPay' | 'WaveMoney' | 'Cash' | 'CBPay';
export type PaymentStatus = 'paid' | 'pending';

export interface Address {
  id: string;
  label: string;
  details: string;
  isPrimary: boolean;
}

export interface ServiceProvider {
  id: string;
  name: string;
  category: ServiceCategory;
  rating: number;
  reviewsCount: number;
  pricePerHour: number;
  imageUrl: string;
  description: string;
  verified: boolean;
  location: string;
  coords: {
    lat: number;
    lng: number;
  };
  offeredServices: string[];
  portfolio?: string[];
  certifications?: string[];
}

export interface Review {
  id: string;
  providerId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Booking {
  id: string;
  providerId: string;
  userId: string;
  date: string;
  timeSlot: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  totalPrice: number;
  duration: number;
  serviceCategory: ServiceCategory;
  providerName: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  estimatedArrival?: string;
  distanceToUser?: number;
  deliveryAddress?: string;
}

export interface ChatMessage {
  id: string;
  providerId: string;
  sender: 'user' | 'provider';
  text: string;
  timestamp: string;
}

export interface DiagnosisEntry {
  id: string;
  userInput: string;
  suggestedCategory: string;
  explanation: string;
  date: string;
}

export interface WorkerStats {
  totalEarnings: number;
  completedJobs: number;
  avgRating: number;
}
