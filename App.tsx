
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { HashRouter as Router, Routes, Route, useNavigate, useParams, Link } from 'react-router-dom';
import Layout from './components/Layout';
import CategoryGrid from './components/CategoryGrid';
import ServiceCard from './components/ServiceCard';
import { ServiceCategory, ServiceProvider, Booking, Review, PaymentMethod, ChatMessage, Address, DiagnosisEntry, WorkerStats } from './types';
import { MOCK_PROVIDERS, CATEGORIES } from './constants';
import { diagnoseProblem } from './services/geminiService';

// --- Shared State Hook for Bookings ---
const useBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('proservice_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  const addBooking = (booking: Booking) => {
    const newBookings = [booking, ...bookings];
    setBookings(newBookings);
    localStorage.setItem('proservice_bookings', JSON.stringify(newBookings));
  };

  const updateBookingStatus = (id: string, status: Booking['status']) => {
    const updated = bookings.map(b => b.id === id ? { ...b, status } : b);
    setBookings(updated);
    localStorage.setItem('proservice_bookings', JSON.stringify(updated));
  };

  return { bookings, addBooking, updateBookingStatus };
};

// --- Shared State Hook for Worker Profile ---
const useWorkerProfile = () => {
  const [isWorkerMode, setIsWorkerMode] = useState(() => localStorage.getItem('proservice_is_worker') === 'true');
  const [workerProfile, setWorkerProfile] = useState<ServiceProvider | null>(() => {
    const saved = localStorage.getItem('proservice_worker_profile');
    return saved ? JSON.parse(saved) : null;
  });

  const toggleWorkerMode = () => {
    const newValue = !isWorkerMode;
    setIsWorkerMode(newValue);
    localStorage.setItem('proservice_is_worker', String(newValue));
  };

  const saveWorkerProfile = (profile: ServiceProvider) => {
    setWorkerProfile(profile);
    localStorage.setItem('proservice_worker_profile', JSON.stringify(profile));
    localStorage.setItem('proservice_is_worker', 'true');
    setIsWorkerMode(true);
  };

  const updatePortfolio = (imageUrl: string) => {
    if (!workerProfile) return;
    const updatedPortfolio = [...(workerProfile.portfolio || []), imageUrl];
    const updatedProfile = { ...workerProfile, portfolio: updatedPortfolio };
    saveWorkerProfile(updatedProfile);
  };

  const removePortfolioItem = (index: number) => {
    if (!workerProfile || !workerProfile.portfolio) return;
    const updatedPortfolio = workerProfile.portfolio.filter((_, i) => i !== index);
    const updatedProfile = { ...workerProfile, portfolio: updatedPortfolio };
    saveWorkerProfile(updatedProfile);
  };

  return { isWorkerMode, toggleWorkerMode, workerProfile, saveWorkerProfile, updatePortfolio, removePortfolioItem };
};

// --- Shared State Hook for Favorites ---
const useFavorites = () => {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('proservice_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  const toggleFavorite = (id: string) => {
    const newFavorites = favoriteIds.includes(id) ? favoriteIds.filter(fid => fid !== id) : [...favoriteIds, id];
    setFavoriteIds(newFavorites);
    localStorage.setItem('proservice_favorites', JSON.stringify(newFavorites));
  };

  return { favoriteIds, toggleFavorite, isFavorite: (id: string) => favoriteIds.includes(id) };
};

// --- Shared State Hook for Addresses ---
const useAddresses = () => {
  const [addresses, setAddresses] = useState<Address[]>(() => {
    const saved = localStorage.getItem('proservice_addresses');
    return saved ? JSON.parse(saved) : [{ id: 'addr-1', label: 'Home', details: 'No. 123, Pyay Road, Yangon', isPrimary: true }];
  });

  const updateAddresses = (newAddrs: Address[]) => {
    setAddresses(newAddrs);
    localStorage.setItem('proservice_addresses', JSON.stringify(newAddrs));
  };

  return { addresses, updateAddresses, primaryAddress: addresses.find(a => a.isPrimary) };
};

// --- Shared State Hook for Diagnosis History ---
const useDiagnosisHistory = () => {
  const [diagnosisHistory, setDiagnosisHistory] = useState<DiagnosisEntry[]>(() => {
    const saved = localStorage.getItem('proservice_diagnosis_history');
    return saved ? JSON.parse(saved) : [];
  });

  const addDiagnosisToHistory = (entry: Omit<DiagnosisEntry, 'id' | 'date'>) => {
    const newEntry: DiagnosisEntry = {
      ...entry,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    };
    const updated = [newEntry, ...diagnosisHistory];
    setDiagnosisHistory(updated);
    localStorage.setItem('proservice_diagnosis_history', JSON.stringify(updated));
  };

  return { diagnosisHistory, addDiagnosisToHistory, clearHistory: () => { setDiagnosisHistory([]); localStorage.removeItem('proservice_diagnosis_history'); } };
};

// --- Components ---

// --- Worker Mode: Dashboard ---
const WorkerDashboard: React.FC = () => {
  const { workerProfile } = useWorkerProfile();
  const { bookings, updateBookingStatus } = useBookings();
  const navigate = useNavigate();

  const myBookings = useMemo(() => 
    bookings.filter(b => b.providerId === workerProfile?.id), 
    [bookings, workerProfile]
  );

  const stats = useMemo<WorkerStats>(() => {
    const completed = myBookings.filter(b => b.status === 'completed');
    return {
      totalEarnings: completed.reduce((sum, b) => sum + b.totalPrice, 0),
      completedJobs: completed.length,
      avgRating: workerProfile?.rating || 0
    };
  }, [myBookings, workerProfile]);

  const pendingRequests = myBookings.filter(b => b.status === 'pending');
  const activeJobs = myBookings.filter(b => b.status === 'confirmed');

  if (!workerProfile) return (
    <div className="p-10 text-center flex flex-col items-center justify-center min-h-[60vh]">
      <div className="bg-slate-50 p-8 rounded-full mb-6">
        <i className="fa-solid fa-store-slash text-5xl text-slate-200"></i>
      </div>
      <h3 className="text-xl font-bold text-slate-800 mb-2">No Worker Profile</h3>
      <p className="text-sm text-slate-400 mb-6 max-w-xs mx-auto">Start your professional journey today and connect with clients nearby.</p>
      <button onClick={() => navigate('/worker/onboarding')} className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-blue-100 active:scale-95 transition-all">Start Your Business</button>
    </div>
  );

  return (
    <div className="p-4 space-y-6 animate-fadeIn pb-32 bg-slate-50/50 min-h-screen">
      <div className="flex justify-between items-center px-2 py-2">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg">
             <i className="fa-solid fa-chart-pie"></i>
           </div>
           <div>
             <h2 className="text-xl font-black text-slate-800">Pro Dashboard</h2>
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Managing: {workerProfile.name}</p>
           </div>
        </div>
        <button onClick={() => navigate('/worker/profile')} className="w-10 h-10 rounded-full border-2 border-white overflow-hidden shadow-md">
          <img src={workerProfile.imageUrl} className="w-full h-full object-cover" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm text-center">
          <p className="text-[9px] font-black text-slate-400 uppercase mb-1 tracking-tighter">Earnings</p>
          <p className="text-sm font-black text-green-600">{stats.totalEarnings.toLocaleString()}K</p>
        </div>
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm text-center">
          <p className="text-[9px] font-black text-slate-400 uppercase mb-1 tracking-tighter">Jobs Done</p>
          <p className="text-sm font-black text-blue-600">{stats.completedJobs}</p>
        </div>
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm text-center">
          <p className="text-[9px] font-black text-slate-400 uppercase mb-1 tracking-tighter">Avg Rating</p>
          <p className="text-sm font-black text-yellow-600">{stats.avgRating}</p>
        </div>
      </div>

      {pendingRequests.length > 0 && (
        <section className="animate-slideUp">
          <h3 className="font-bold text-slate-800 mb-4 px-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            New Requests ({pendingRequests.length})
          </h3>
          <div className="space-y-4">
            {pendingRequests.map(job => (
              <div key={job.id} className="bg-white border-2 border-blue-500/10 rounded-3xl p-5 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-3">
                  <span className="text-[8px] font-black text-white bg-blue-600 px-2 py-0.5 rounded shadow-sm uppercase tracking-widest">New</span>
                </div>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Customer Request</h4>
                    <p className="text-[10px] text-slate-500 font-medium">{job.date} • {job.timeSlot}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 mb-4 bg-slate-50 p-2 rounded-xl">
                  <i className="fa-solid fa-location-dot text-blue-500 text-[10px] mt-0.5"></i>
                  <p className="text-[10px] text-slate-600 leading-relaxed font-medium">{job.deliveryAddress}</p>
                </div>
                <div className="flex gap-2 pt-2">
                  <button onClick={() => updateBookingStatus(job.id, 'confirmed')} className="flex-1 bg-blue-600 text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider shadow-lg shadow-blue-100 active:scale-95 transition-all">Accept</button>
                  <button onClick={() => updateBookingStatus(job.id, 'cancelled')} className="flex-1 bg-slate-100 text-slate-400 py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider active:scale-95 transition-all">Decline</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex justify-between items-center mb-4 px-2">
          <h3 className="font-bold text-slate-800">Confirmed Jobs</h3>
          <span className="text-[10px] font-bold text-slate-400 uppercase">Active: {activeJobs.length}</span>
        </div>
        <div className="space-y-4">
          {activeJobs.map(job => (
            <div key={job.id} className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all">
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-800 mb-1">{job.date} at {job.timeSlot}</p>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                  <i className="fa-solid fa-map-marker-alt text-blue-400"></i>
                  <span className="truncate max-w-[150px]">{job.deliveryAddress}</span>
                </div>
              </div>
              <button onClick={() => updateBookingStatus(job.id, 'completed')} className="bg-green-50 text-green-600 text-[10px] font-black px-4 py-2.5 rounded-2xl hover:bg-green-100 transition-all uppercase tracking-wider">Mark Completed</button>
            </div>
          ))}
          {activeJobs.length === 0 && (
            <div className="bg-white p-12 rounded-3xl text-center border border-dashed border-slate-200">
              <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fa-solid fa-calendar-day text-slate-200 text-xl"></i>
              </div>
              <p className="text-xs text-slate-400 font-medium">No active jobs scheduled.</p>
              <p className="text-[10px] text-slate-300 mt-1">Pending requests will appear above.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

// --- Worker Mode: Onboarding ---
const WorkerOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const { saveWorkerProfile } = useWorkerProfile();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    category: ServiceCategory.CLEANING,
    price: 10000,
    bio: '',
    location: 'Yangon'
  });

  const handleFinish = () => {
    if (!formData.name.trim()) return;
    const newProfile: ServiceProvider = {
      id: 'worker-' + Math.random().toString(36).substr(2, 9),
      name: formData.name,
      category: formData.category,
      rating: 5.0,
      reviewsCount: 0,
      pricePerHour: formData.price,
      imageUrl: `https://picsum.photos/seed/${formData.name}/400/400`,
      description: formData.bio || `Experienced ${formData.category} professional based in ${formData.location}.`,
      verified: true,
      location: formData.location + ', Yangon',
      coords: { lat: 16.8, lng: 96.1 },
      offeredServices: ['Standard Consultation', 'Maintenance Check', 'Full Service'],
      portfolio: []
    };
    saveWorkerProfile(newProfile);
    navigate('/worker/dashboard');
  };

  return (
    <div className="p-8 min-h-screen flex flex-col animate-fadeIn bg-white relative z-[100]">
      {/* Progress Bar */}
      <div className="flex gap-2 mb-12">
        {[1, 2, 3, 4].map(s => (
          <div key={s} className={`h-1.5 flex-1 rounded-full transition-all ${step >= s ? 'bg-blue-600' : 'bg-slate-100'}`}></div>
        ))}
      </div>

      {step === 1 && (
        <div className="flex-1 flex flex-col justify-center animate-slideUp">
          <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-[2.5rem] flex items-center justify-center text-4xl mb-8 shadow-xl shadow-blue-50/50">
            <i className="fa-solid fa-rocket"></i>
          </div>
          <h2 className="text-3xl font-black text-slate-800 mb-4 leading-tight">Start earning <br />with your skills.</h2>
          <p className="text-slate-500 mb-10 leading-relaxed">Join the most trusted professional network in Myanmar. Set your own hours and get paid directly.</p>
          <div className="space-y-4">
            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-3xl">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-blue-600 shadow-sm"><i className="fa-solid fa-check text-xs"></i></div>
              <p className="text-xs font-bold text-slate-700">Set your own pricing</p>
            </div>
            <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-3xl">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-blue-600 shadow-sm"><i className="fa-solid fa-check text-xs"></i></div>
              <p className="text-xs font-bold text-slate-700">Direct KPay payments</p>
            </div>
          </div>
          <button onClick={() => setStep(2)} className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-2xl shadow-blue-100 active:scale-95 transition-all mt-10">Get Started</button>
        </div>
      )}

      {step === 2 && (
        <div className="flex-1 flex flex-col animate-slideUp">
          <h2 className="text-2xl font-black text-slate-800 mb-2">What is your specialty?</h2>
          <p className="text-sm text-slate-400 mb-8">Select the category that best describes your skills.</p>
          <div className="grid grid-cols-2 gap-4">
            {Object.values(ServiceCategory).map(cat => (
              <button key={cat} onClick={() => { setFormData({ ...formData, category: cat }); setStep(3); }} className={`p-5 rounded-3xl border-2 transition-all flex flex-col gap-3 group ${formData.category === cat ? 'border-blue-600 bg-blue-50' : 'border-slate-100 hover:border-slate-200'}`}>
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl transition-all ${formData.category === cat ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-400 group-hover:bg-slate-100'}`}>
                  <i className={`fa-solid ${cat === ServiceCategory.ELECTRICAL ? 'fa-bolt' : cat === ServiceCategory.PLUMBING ? 'fa-faucet' : 'fa-wrench'}`}></i>
                </div>
                <span className={`text-xs font-black uppercase tracking-wider ${formData.category === cat ? 'text-blue-600' : 'text-slate-400'}`}>{cat}</span>
              </button>
            ))}
          </div>
          <button onClick={() => setStep(1)} className="mt-8 text-slate-400 font-bold text-xs uppercase tracking-widest text-center">Back</button>
        </div>
      )}

      {step === 3 && (
        <div className="flex-1 flex flex-col animate-slideUp">
          <h2 className="text-2xl font-black text-slate-800 mb-2">Profile Details</h2>
          <p className="text-sm text-slate-400 mb-8">Tell us your name and describe what you do.</p>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Enter your business name" className="w-full bg-slate-50 border-none rounded-3xl p-5 text-sm font-bold focus:ring-2 focus:ring-blue-600 outline-none transition-all" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">About your work</label>
              <textarea value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })} placeholder="Briefly describe your experience and skills..." className="w-full h-32 bg-slate-50 border-none rounded-3xl p-5 text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none transition-all resize-none" />
            </div>
          </div>
          <button onClick={() => formData.name.trim() && setStep(4)} disabled={!formData.name.trim()} className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-2xl shadow-blue-100 active:scale-95 transition-all mt-10 disabled:opacity-50">Continue</button>
          <button onClick={() => setStep(2)} className="mt-4 text-slate-400 font-bold text-xs uppercase tracking-widest text-center">Back</button>
        </div>
      )}

      {step === 4 && (
        <div className="flex-1 flex flex-col animate-slideUp">
          <h2 className="text-2xl font-black text-slate-800 mb-2">Set your hourly rate</h2>
          <p className="text-sm text-slate-400 mb-10">How much do you charge per hour of service?</p>
          
          <div className="bg-slate-900 rounded-[3rem] p-10 text-center text-white mb-10 shadow-2xl shadow-slate-200">
            <div className="flex justify-center items-end gap-1 mb-2">
               <span className="text-4xl font-black tracking-tighter">{formData.price.toLocaleString()}</span>
               <span className="text-sm font-bold text-slate-400 mb-1">Ks/hr</span>
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Recommended: 8,000 - 15,000 Ks</p>
          </div>

          <div className="space-y-6">
            <input 
              type="range" 
              min="3000" 
              max="50000" 
              step="500" 
              value={formData.price} 
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} 
              className="w-full h-2 bg-slate-100 rounded-full appearance-none cursor-pointer accent-blue-600" 
            />
            <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase px-2">
              <span>3,000 Ks</span>
              <span>50,000 Ks</span>
            </div>
          </div>

          <button onClick={handleFinish} className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-2xl shadow-blue-100 active:scale-95 transition-all mt-auto">Finish Setup</button>
          <button onClick={() => setStep(3)} className="mt-6 text-slate-400 font-bold text-xs uppercase tracking-widest text-center">Back</button>
        </div>
      )}
    </div>
  );
};

// --- Main Components (Customer Side) ---
const Home: React.FC = () => {
  const navigate = useNavigate();
  const { favoriteIds, toggleFavorite, isFavorite } = useFavorites();
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProviders = useMemo(() => {
    return MOCK_PROVIDERS.filter(p => 
      (!selectedCategory || p.category === selectedCategory) &&
      (!searchQuery.trim() || p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [selectedCategory, searchQuery]);

  return (
    <div className="animate-fadeIn">
      <div className="px-4 pt-6 pb-2">
        <h2 className="text-2xl font-extrabold text-slate-800 leading-tight">Find the best <br /><span className="text-blue-600">home services</span> for you.</h2>
        <div className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <i className="fa-solid fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input type="text" placeholder="Search pros..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-slate-100 border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none" />
          </div>
        </div>
      </div>
      <section className="mt-2"><CategoryGrid onSelect={setSelectedCategory} /></section>
      <section className="px-4 mt-6"><h3 className="font-bold text-slate-800 mb-4 px-1">{selectedCategory || 'Top Professionals'}</h3><div className="space-y-4">{filteredProviders.map(p => (<ServiceCard key={p.id} provider={p} onClick={() => navigate(`/provider/${p.id}`)} onBookNow={() => navigate(`/book/${p.id}`)} isFavorite={isFavorite(p.id)} onToggleFavorite={(e) => { e.stopPropagation(); toggleFavorite(p.id); }} />))}</div></section>
    </div>
  );
};

const Bookings: React.FC = () => {
  const { bookings } = useBookings();
  const navigate = useNavigate();
  const activeBookings = bookings.filter(b => b.status === 'confirmed' || b.status === 'pending');
  if (activeBookings.length === 0) return <div className="p-10 text-center flex flex-col items-center justify-center min-h-[60vh]"><div className="bg-slate-50 p-8 rounded-full mb-6"><i className="fa-solid fa-calendar-xmark text-4xl text-slate-200"></i></div><h3 className="font-bold text-slate-800">No active bookings</h3><button onClick={() => navigate('/')} className="mt-4 text-blue-600 font-bold uppercase text-xs tracking-widest">Find pros now</button></div>;
  return (
    <div className="p-4 space-y-4 animate-fadeIn">
      <div className="flex justify-between items-center px-2 mb-4"><h2 className="text-xl font-bold text-slate-800">My Bookings</h2><button onClick={() => navigate('/booking-history')} className="text-[10px] font-black text-blue-600 bg-blue-50 px-4 py-2 rounded-2xl uppercase tracking-widest">History</button></div>
      {activeBookings.map(b => (
        <div key={b.id} className="bg-white border border-slate-100 rounded-[2.5rem] p-6 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="font-black text-slate-800 text-lg">{b.providerName}</h4>
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{b.serviceCategory}</p>
            </div>
            <span className={`text-[8px] px-3 py-1 rounded-full font-black uppercase tracking-widest ${b.status === 'confirmed' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>{b.status}</span>
          </div>
          <div className="bg-slate-50 rounded-2xl p-4 mb-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-white rounded-xl flex flex-col items-center justify-center text-blue-600 shadow-sm">
              <i className="fa-solid fa-clock text-sm"></i>
            </div>
            <div>
              <p className="text-xs font-black text-slate-700">{b.date}</p>
              <p className="text-[10px] font-bold text-slate-400">{b.timeSlot}</p>
            </div>
          </div>
          <div className="flex justify-between items-center pt-4 border-t border-slate-50">
            <p className="text-base font-black text-slate-800">{b.totalPrice.toLocaleString()} Ks</p>
            <div className="flex gap-2">
              <button onClick={() => navigate(`/chat/${b.providerId}`)} className="bg-slate-100 text-slate-600 p-3 rounded-2xl active:scale-95 transition-all"><i className="fa-solid fa-comment-dots"></i></button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const Favorites: React.FC = () => {
  const navigate = useNavigate();
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites();
  const favorites = MOCK_PROVIDERS.filter(p => favoriteIds.includes(p.id));

  return (
    <div className="p-4 animate-fadeIn">
      <div className="flex items-center gap-4 mb-8">
         <button onClick={() => navigate(-1)} className="text-slate-400"><i className="fa-solid fa-arrow-left"></i></button>
         <h2 className="text-xl font-bold text-slate-800">Your Favorites</h2>
      </div>
      {favorites.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <i className="fa-solid fa-heart text-4xl mb-4 opacity-10"></i>
          <p className="font-bold text-sm">No favorites yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {favorites.map(p => (
            <ServiceCard 
              key={p.id} 
              provider={p} 
              onClick={() => navigate(`/provider/${p.id}`)} 
              isFavorite={isFavorite(p.id)} 
              onToggleFavorite={(e) => { e.stopPropagation(); toggleFavorite(p.id); }} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

const DiagnosisHistory: React.FC = () => {
  const { diagnosisHistory, clearHistory } = useDiagnosisHistory();
  const navigate = useNavigate();
  return (
    <div className="p-4 animate-fadeIn">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-slate-400"><i className="fa-solid fa-arrow-left"></i></button>
          <h2 className="text-xl font-bold text-slate-800">AI History</h2>
        </div>
        {diagnosisHistory.length > 0 && (
          <button onClick={clearHistory} className="text-[10px] font-black text-red-500 uppercase tracking-widest">Clear</button>
        )}
      </div>
      {diagnosisHistory.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <i className="fa-solid fa-clock-rotate-left text-4xl mb-4 opacity-10"></i>
          <p className="font-bold text-sm">History is empty.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {diagnosisHistory.map(entry => (
            <div key={entry.id} className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-widest">{entry.suggestedCategory}</span>
                <span className="text-[10px] font-bold text-slate-400">{entry.date}</span>
              </div>
              <p className="text-sm font-black text-slate-800 mb-2 leading-relaxed">"{entry.userInput}"</p>
              <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2 font-medium">{entry.explanation}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const BookingHistory: React.FC = () => {
  const { bookings } = useBookings();
  const navigate = useNavigate();
  const history = bookings.filter(b => b.status === 'completed' || b.status === 'cancelled');

  return (
    <div className="p-4 animate-fadeIn">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="text-slate-400"><i className="fa-solid fa-arrow-left"></i></button>
        <h2 className="text-xl font-bold text-slate-800">Booking History</h2>
      </div>
      {history.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <i className="fa-solid fa-history text-4xl mb-4 opacity-10"></i>
          <p className="font-bold text-sm">No past bookings.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map(b => (
            <div key={b.id} className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm opacity-70">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-black text-slate-800 text-sm">{b.providerName}</h4>
                  <p className="text-[10px] font-bold text-slate-400 mt-1">{b.date} • {b.serviceCategory}</p>
                </div>
                <span className={`text-[8px] px-3 py-1 rounded-full font-black uppercase tracking-widest ${b.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                  {b.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const AIHelp: React.FC = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { addDiagnosisToHistory } = useDiagnosisHistory();
  const navigate = useNavigate();

  const handleDiagnose = async () => {
    if (!input.trim()) return;
    setLoading(true);
    const diagnosis = await diagnoseProblem(input);
    if (diagnosis) {
      setResult(diagnosis);
      addDiagnosisToHistory({
        userInput: input,
        suggestedCategory: diagnosis.suggestedCategory,
        explanation: diagnosis.explanation
      });
    }
    setLoading(false);
  };

  return (
    <div className="p-4 animate-fadeIn pb-32">
      <div className="bg-indigo-600 rounded-[2.5rem] p-8 text-white mb-8 shadow-2xl shadow-indigo-100 relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-black mb-2">AI Home Helper</h2>
          <p className="text-xs text-indigo-100 font-medium">Describe your problem and Gemini will suggest solutions and experts.</p>
        </div>
        <i className="fa-solid fa-wand-magic-sparkles absolute -bottom-4 -right-4 text-7xl opacity-20 rotate-12"></i>
      </div>

      {!result ? (
        <div className="space-y-6 animate-slideUp">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="E.g. My AC is making a loud buzzing noise and not cooling..."
            className="w-full h-48 bg-slate-50 border-none rounded-[2.5rem] p-6 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none shadow-inner transition-all resize-none"
          />
          <button 
            onClick={handleDiagnose}
            disabled={loading || !input.trim()}
            className="w-full bg-indigo-600 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-2xl shadow-indigo-100 disabled:opacity-50 active:scale-95 transition-all"
          >
            {loading ? <i className="fa-solid fa-spinner fa-spin mr-3"></i> : <i className="fa-solid fa-wand-magic-sparkles mr-3"></i>}
            {loading ? 'Analyzing...' : 'Diagnose Problem'}
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-slideUp">
          <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-sm">
            <h3 className="text-indigo-600 font-black text-[10px] uppercase mb-1 tracking-widest">Recommended Expert</h3>
            <p className="text-2xl font-black text-slate-800 mb-6">{result.suggestedCategory}</p>
            
            <div className="space-y-8">
               <section>
                 <h3 className="text-slate-400 font-black text-[10px] uppercase mb-2 tracking-widest">The Breakdown</h3>
                 <p className="text-sm text-slate-600 leading-relaxed font-medium">{result.explanation}</p>
               </section>

               <section>
                 <h3 className="text-slate-400 font-black text-[10px] uppercase mb-3 tracking-widest">Safety Steps</h3>
                 <ul className="space-y-3">
                   {result.troubleshootingSteps.map((s: string, i: number) => (
                     <li key={i} className="flex gap-3 text-[11px] text-slate-600 font-medium"><i className="fa-solid fa-circle-check text-green-500 mt-0.5"></i> {s}</li>
                   ))}
                 </ul>
               </section>

               <section>
                 <h3 className="text-slate-400 font-black text-[10px] uppercase mb-3 tracking-widest">Ask your technician</h3>
                 <div className="space-y-2">
                   {result.expertQuestions.map((q: string, i: number) => (
                     <div key={i} className="bg-slate-50 p-3 rounded-2xl text-[10px] text-slate-500 font-bold italic">
                       "{q}"
                     </div>
                   ))}
                 </div>
               </section>
            </div>
          </div>
          <div className="flex gap-4">
            <button onClick={() => setResult(null)} className="flex-1 bg-slate-100 text-slate-500 py-4 rounded-3xl font-black uppercase tracking-widest text-xs active:scale-95 transition-all">New Scan</button>
            <button onClick={() => navigate('/')} className="flex-1 bg-indigo-600 text-white py-4 rounded-3xl font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-100 active:scale-95 transition-all">Find Pros</button>
          </div>
        </div>
      )}
    </div>
  );
};

const BookingScheduler: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addBooking } = useBookings();
  const { primaryAddress } = useAddresses();
  const provider = MOCK_PROVIDERS.find(p => p.id === id);

  const [date, setDate] = useState('Today, 24 May');
  const [time, setTime] = useState('10:00 AM');
  const [payment, setPayment] = useState<PaymentMethod>('KPay');

  if (!provider) return <div className="p-10 text-center">Provider not found</div>;

  const handleConfirm = () => {
    addBooking({
      id: 'b-' + Date.now(),
      providerId: provider.id,
      userId: 'current-user',
      date,
      timeSlot: time,
      status: 'pending',
      totalPrice: provider.pricePerHour,
      duration: 1,
      serviceCategory: provider.category,
      providerName: provider.name,
      paymentMethod: payment,
      paymentStatus: 'pending',
      deliveryAddress: primaryAddress?.details || 'No address provided'
    });
    navigate('/booking-success');
  };

  return (
    <div className="p-6 animate-fadeIn pb-48">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="text-slate-400"><i className="fa-solid fa-arrow-left"></i></button>
        <h2 className="text-xl font-bold text-slate-800">Schedule Service</h2>
      </div>
      
      <section className="mb-10">
        <h3 className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest">1. Choose Date</h3>
        <div className="flex gap-3 overflow-x-auto pb-4 -mx-2 px-2 scrollbar-hide">
          {['Today, 24 May', 'Tomorrow, 25 May', 'Sun, 26 May', 'Mon, 27 May'].map(d => (
            <button key={d} onClick={() => setDate(d)} className={`flex-shrink-0 px-6 py-4 rounded-[1.5rem] border-2 text-xs font-black transition-all ${date === d ? 'border-blue-600 bg-blue-50 text-blue-600 shadow-lg shadow-blue-50' : 'border-slate-50 text-slate-400 hover:border-slate-100'}`}>
              {d}
            </button>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h3 className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest">2. Preferred Time</h3>
        <div className="grid grid-cols-3 gap-3">
          {['09:00 AM', '10:00 AM', '11:00 AM', '01:00 PM', '02:00 PM', '03:00 PM'].map(t => (
            <button key={t} onClick={() => setTime(t)} className={`py-4 rounded-2xl border-2 text-[10px] font-black transition-all uppercase tracking-wider ${time === t ? 'border-blue-600 bg-blue-50 text-blue-600 shadow-md' : 'border-slate-50 text-slate-400'}`}>
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h3 className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest">3. Payment</h3>
        <div className="grid grid-cols-2 gap-3">
          {(['KPay', 'WaveMoney', 'Cash', 'CBPay'] as PaymentMethod[]).map(p => (
            <button key={p} onClick={() => setPayment(p)} className={`py-4 rounded-2xl border-2 text-xs font-black transition-all ${payment === p ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-slate-50 text-slate-400'}`}>
              {p}
            </button>
          ))}
        </div>
      </section>

      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-slate-50 p-6 z-50">
        <div className="flex justify-between items-center mb-6">
          <div className="flex flex-col">
            <span className="text-slate-400 text-[9px] font-black uppercase tracking-widest">Est. Total</span>
            <span className="text-2xl font-black text-slate-800 tracking-tighter">{provider.pricePerHour.toLocaleString()} Ks</span>
          </div>
          <p className="text-[10px] text-slate-400 font-bold">Incl. taxes</p>
        </div>
        <button onClick={handleConfirm} className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-2xl shadow-blue-100 active:scale-95 transition-all">
          Confirm Booking
        </button>
      </div>
    </div>
  );
};

const Chat: React.FC = () => {
  const { providerId } = useParams();
  // Fixed: use providerId instead of undefined id
  const provider = MOCK_PROVIDERS.find(p => p.id === providerId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const navigate = useNavigate();

  const handleSend = () => {
    if (!input.trim()) return;
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      providerId: providerId || 'unknown',
      sender: 'user',
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([...messages, newMessage]);
    setInput('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px-72px)] bg-slate-50 animate-fadeIn">
      <div className="bg-white border-b p-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-slate-400 mr-2"><i className="fa-solid fa-chevron-left"></i></button>
          <img src={provider?.imageUrl} className="w-10 h-10 rounded-full object-cover shadow-sm" />
          <div>
            <h3 className="font-black text-slate-800 text-sm">{provider?.name}</h3>
            <p className="text-[9px] text-green-500 font-black uppercase tracking-widest">Active Now</p>
          </div>
        </div>
        <button className="text-slate-300 hover:text-blue-600"><i className="fa-solid fa-phone"></i></button>
      </div>
      
      <div className="flex-1 p-6 space-y-6 overflow-y-auto scrollbar-hide">
        {messages.length === 0 && (
          <div className="text-center mt-12 px-10">
            <div className="bg-slate-100 p-6 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <i className="fa-solid fa-comments text-slate-300"></i>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Start a conversation with {provider?.name}</p>
            <p className="text-[9px] text-slate-300 mt-2 italic">Messages are secure and private.</p>
          </div>
        )}
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'} animate-slideUp`}>
            <div className={`max-w-[80%] px-5 py-3 rounded-3xl text-xs font-medium shadow-sm ${m.sender === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-slate-800 border-none rounded-tl-none'}`}>
              {m.text}
              <p className={`text-[8px] mt-1.5 font-bold ${m.sender === 'user' ? 'text-blue-200' : 'text-slate-400'}`}>{m.timestamp}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-white border-t border-slate-50 flex gap-3 sticky bottom-0">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          className="flex-1 bg-slate-50 border-none rounded-2xl px-5 text-xs font-medium focus:ring-1 focus:ring-blue-100 outline-none transition-all"
        />
        <button onClick={handleSend} className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-100 active:scale-90 transition-transform">
          <i className="fa-solid fa-paper-plane text-sm"></i>
        </button>
      </div>
    </div>
  );
};

const BookingSuccess: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="h-full flex flex-col items-center justify-center p-10 text-center animate-fadeIn bg-white relative z-[100]">
      <div className="w-32 h-32 bg-green-50 text-green-500 rounded-[3rem] flex items-center justify-center text-5xl mb-10 shadow-xl shadow-green-50 animate-bounce">
        <i className="fa-solid fa-check-circle"></i>
      </div>
      <h2 className="text-3xl font-black text-slate-800 mb-4 leading-tight">Job <br />Confirmed!</h2>
      <p className="text-sm text-slate-400 mb-12 font-medium">Your pro has been notified and will be arriving at the scheduled time. Track progress in Bookings.</p>
      <div className="w-full space-y-4">
        <button onClick={() => navigate('/bookings')} className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-2xl shadow-blue-100 active:scale-95 transition-all">View Bookings</button>
        <button onClick={() => navigate('/')} className="w-full bg-slate-50 text-slate-400 py-5 rounded-3xl font-black uppercase tracking-widest text-xs active:scale-95 transition-all">Back to Home</button>
      </div>
    </div>
  );
};

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { isWorkerMode, toggleWorkerMode, workerProfile } = useWorkerProfile();
  return (
    <div className="animate-fadeIn pb-32">
      <div className="p-12 bg-white flex flex-col items-center">
        <div className="relative mb-6">
          <div className="w-28 h-28 rounded-[2.5rem] p-1 bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-xl">
            <img src={`https://picsum.photos/seed/user/200/200`} className="w-full h-full rounded-[2.2rem] border-4 border-white object-cover" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 border-4 border-white rounded-full shadow-lg flex items-center justify-center">
            <i className="fa-solid fa-check text-white text-[10px]"></i>
          </div>
        </div>
        <h3 className="font-black text-2xl text-slate-800 mb-1">Kyaw Min</h3>
        <p className="text-xs font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-widest">+95 9 123 456 789</p>
      </div>

      <div className="px-6 space-y-6">
        {workerProfile ? (
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-2xl shadow-lg"><i className="fa-solid fa-briefcase"></i></div>
                <div>
                  <h4 className="font-black text-lg">Worker Mode</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Managed your active jobs</p>
                </div>
              </div>
              <button onClick={toggleWorkerMode} className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black uppercase text-xs tracking-widest active:scale-95 transition-all">
                {isWorkerMode ? 'Switch to Customer View' : 'Go to Pro Dashboard'}
              </button>
            </div>
            <i className="fa-solid fa-shield-halved absolute -bottom-6 -right-6 text-8xl opacity-10 -rotate-12"></i>
          </div>
        ) : (
          <button onClick={() => navigate('/worker/onboarding')} className="w-full bg-blue-600 p-8 rounded-[2.5rem] text-white flex items-center justify-between shadow-2xl shadow-blue-100 group">
            <div className="text-left">
              <h4 className="font-black text-xl mb-1">Become a Pro</h4>
              <p className="text-[10px] text-blue-100 font-black uppercase tracking-widest opacity-80">Join our worker network today</p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-blue-600 transition-all">
               <i className="fa-solid fa-chevron-right"></i>
            </div>
          </button>
        )}

        <section className="space-y-3 pt-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4 mb-4">Settings & History</h3>
          <button onClick={() => navigate('/booking-history')} className="w-full flex items-center justify-between p-5 bg-white rounded-3xl border border-slate-50 shadow-sm hover:border-blue-100 active:scale-[0.98] transition-all">
            <div className="flex items-center gap-4"><div className="w-10 h-10 bg-slate-50 text-blue-500 rounded-xl flex items-center justify-center shadow-inner"><i className="fa-solid fa-history"></i></div><span className="font-bold text-slate-700 text-sm">Booking History</span></div>
            <i className="fa-solid fa-chevron-right text-slate-200 text-xs"></i>
          </button>
          <button onClick={() => navigate('/favorites')} className="w-full flex items-center justify-between p-5 bg-white rounded-3xl border border-slate-50 shadow-sm hover:border-red-100 active:scale-[0.98] transition-all">
            <div className="flex items-center gap-4"><div className="w-10 h-10 bg-slate-50 text-red-500 rounded-xl flex items-center justify-center shadow-inner"><i className="fa-solid fa-heart"></i></div><span className="font-bold text-slate-700 text-sm">Saved Favorites</span></div>
            <i className="fa-solid fa-chevron-right text-slate-200 text-xs"></i>
          </button>
          <button onClick={() => navigate('/diagnosis-history')} className="w-full flex items-center justify-between p-5 bg-white rounded-3xl border border-slate-50 shadow-sm hover:border-indigo-100 active:scale-[0.98] transition-all">
            <div className="flex items-center gap-4"><div className="w-10 h-10 bg-slate-50 text-indigo-500 rounded-xl flex items-center justify-center shadow-inner"><i className="fa-solid fa-brain"></i></div><span className="font-bold text-slate-700 text-sm">Diagnosis History</span></div>
            <i className="fa-solid fa-chevron-right text-slate-200 text-xs"></i>
          </button>
        </section>
      </div>
    </div>
  );
};

// --- Main App Component ---
const App: React.FC = () => {
  const { isWorkerMode } = useWorkerProfile();

  return (
    <Router>
      <Layout>
        <Routes>
          {/* Shared Routes */}
          <Route path="/profile" element={<Profile />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/diagnosis-history" element={<DiagnosisHistory />} />
          
          {/* Contextual Routes */}
          {isWorkerMode ? (
            <>
              <Route path="/" element={<WorkerDashboard />} />
              <Route path="/worker/dashboard" element={<WorkerDashboard />} />
              <Route path="/worker/onboarding" element={<WorkerOnboarding />} />
              <Route path="/worker/profile" element={<ProviderDetail isOwner={true} />} />
              {/* Fallback for worker */}
              <Route path="*" element={<WorkerDashboard />} />
            </>
          ) : (
            <>
              {/* Customer Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/booking-history" element={<BookingHistory />} />
              <Route path="/ai-help" element={<AIHelp />} />
              <Route path="/provider/:id" element={<ProviderDetail />} />
              <Route path="/book/:id" element={<BookingScheduler />} />
              <Route path="/chat/:providerId" element={<Chat />} />
              <Route path="/booking-success" element={<BookingSuccess />} />
              <Route path="/worker/onboarding" element={<WorkerOnboarding />} />
              {/* Fallback for customer */}
              <Route path="*" element={<Home />} />
            </>
          )}
        </Routes>
      </Layout>
    </Router>
  );
};

// --- Re-using existing detail screen but adding Owner Context ---
const ProviderDetail: React.FC<{ isOwner?: boolean }> = ({ isOwner }) => {
  const { id } = useParams();
  const { workerProfile, updatePortfolio, removePortfolioItem } = useWorkerProfile();
  const navigate = useNavigate();
  const provider = isOwner ? workerProfile : MOCK_PROVIDERS.find(p => p.id === id);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!provider) return (
    <div className="p-10 text-center animate-fadeIn">
      <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
        <i className="fa-solid fa-user-secret text-slate-200 text-3xl"></i>
      </div>
      <h3 className="font-bold text-slate-800">Profile Not Found</h3>
      <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 font-bold uppercase text-xs tracking-widest">Go Back</button>
    </div>
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        updatePortfolio(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="animate-fadeIn pb-32">
      <div className="relative h-80">
        <img src={provider.imageUrl} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent"></div>
        <button onClick={() => navigate(-1)} className="absolute top-6 left-6 w-10 h-10 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center text-white border border-white/20"><i className="fa-solid fa-chevron-left"></i></button>
        <div className="absolute bottom-8 left-8 right-8 text-white">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[9px] font-black text-white bg-blue-600 px-2 py-0.5 rounded uppercase tracking-widest">{provider.category}</span>
            {provider.verified && <span className="text-[9px] font-black text-white bg-green-500 px-2 py-0.5 rounded uppercase tracking-widest">Verified</span>}
          </div>
          <h2 className="text-3xl font-black tracking-tight">{provider.name}</h2>
          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-300 mt-2">
            <span><i className="fa-solid fa-star text-yellow-400 mr-1"></i> {provider.rating} Rating</span>
            <span><i className="fa-solid fa-briefcase mr-1 text-blue-400"></i> {provider.reviewsCount}+ Jobs</span>
          </div>
        </div>
      </div>
      <div className="p-8 space-y-8 bg-white rounded-t-[3rem] -mt-10 relative z-10">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 shadow-inner">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pricing</p>
             <p className="text-lg font-black text-slate-800">{provider.pricePerHour.toLocaleString()} Ks<span className="text-[10px] font-medium text-slate-400 ml-1">/hr</span></p>
          </div>
          <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 shadow-inner">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Location</p>
             <p className="text-sm font-black text-slate-800 truncate">{provider.location.split(',')[0]}</p>
          </div>
        </div>
        
        <section>
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Professional Bio</h3>
          <p className="text-sm text-slate-600 leading-relaxed font-medium">{provider.description}</p>
        </section>

        <section>
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Core Services</h3>
          <div className="flex flex-wrap gap-2">
            {provider.offeredServices.map(s => (
              <span key={s} className="bg-blue-50 text-blue-600 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest">{s}</span>
            ))}
          </div>
        </section>

        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Portfolio & Past Work</h3>
            {isOwner && (
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-xl hover:bg-blue-100 transition-colors"
              >
                + Add Photo
              </button>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {provider.portfolio && provider.portfolio.length > 0 ? (
              provider.portfolio.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden group shadow-sm bg-slate-100">
                  <img src={img} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt={`Work ${idx}`} />
                  {isOwner && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); removePortfolioItem(idx); }}
                      className="absolute top-2 right-2 w-6 h-6 bg-red-600 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <i className="fa-solid fa-trash-can text-[10px]"></i>
                    </button>
                  )}
                </div>
              )) : (
              <div className="col-span-full py-10 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-100">
                <i className="fa-solid fa-images text-slate-200 text-3xl mb-2"></i>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No work samples added yet</p>
              </div>
            )}
          </div>
        </section>

        {isOwner && (
          <div className="space-y-4 pt-4">
             <button onClick={() => alert('Profile details editing coming soon!')} className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">Edit My Profile</button>
             <p className="text-center text-[10px] font-bold text-slate-300 uppercase tracking-widest">Keep your portfolio updated to attract more customers</p>
          </div>
        )}
      </div>
      {!isOwner && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md px-6 py-6 bg-white/90 backdrop-blur-xl border-t border-slate-50 flex gap-4 z-50">
          <button onClick={() => navigate(`/chat/${provider.id}`)} className="w-16 h-16 bg-slate-100 text-slate-600 rounded-3xl flex items-center justify-center active:scale-95 transition-all shadow-inner"><i className="fa-solid fa-comment-dots text-xl"></i></button>
          <button onClick={() => navigate(`/book/${provider.id}`)} className="flex-1 bg-blue-600 text-white py-4 rounded-3xl font-black uppercase tracking-widest shadow-2xl shadow-blue-100 active:scale-95 transition-all">Hire Now</button>
        </div>
      )}
    </div>
  );
};

export default App;
