import React, { useState, useEffect } from 'react';
import {
  MapPin, Calendar, Clock, DollarSign, Heart, Sparkles,
  Download, AlertCircle, Loader2, CheckCircle, X, Plus, Minus,
  Star, Coffee, Camera, Users, Plane, Map, ArrowRight, Compass,
  Palmtree, Waves, Mountain, Landmark, UtensilsCrossed, Music, ShoppingBag, BookOpen
} from 'lucide-react';

const TripGenie = () => {
  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    numberOfDays: 3,
    budget: 75000,
    interests: [],
    travelStyle: 'balanced'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [itinerary, setItinerary] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', type: 'error' });
  const [animateIn, setAnimateIn] = useState(false);

  const interestOptions = [
    { value: 'beaches', label: 'Beach Vibes', Icon: Waves, color: 'from-blue-400 to-blue-600' },
    { value: 'food', label: 'Foodie Tour', Icon: UtensilsCrossed, color: 'from-orange-400 to-orange-600' },
    { value: 'adventure', label: 'Adventure', Icon: Mountain, color: 'from-emerald-400 to-emerald-600' },
    { value: 'culture', label: 'Cultural', Icon: Landmark, color: 'from-purple-400 to-purple-600' },
    { value: 'nightlife', label: 'Nightlife', Icon: Music, color: 'from-indigo-400 to-indigo-600' },
    { value: 'shopping', label: 'Shopping', Icon: ShoppingBag, color: 'from-pink-400 to-pink-600' },
    { value: 'nature', label: 'Nature', Icon: Palmtree, color: 'from-green-400 to-green-600' },
    { value: 'history', label: 'History', Icon: BookOpen, color: 'from-amber-400 to-amber-600' }
  ];

  const travelStyles = [
    { value: 'budget', label: 'Budget Explorer', desc: 'Maximum value, local experiences' },
    { value: 'balanced', label: 'Balanced Traveler', desc: 'Mix of comfort and adventure' },
    { value: 'luxury', label: 'Luxury Seeker', desc: 'Premium experiences and comfort' }
  ];

  const popularDestinations = [
    'Goa', 'Kerala', 'Rajasthan', 'Manali', 'Leh Ladakh', 'Munnar',
    'Andaman', 'Sikkim', 'Coorg', 'Rishikesh'
  ];

  useEffect(() => {
    setTimeout(() => setAnimateIn(true), 100);
  }, []);

  const showToast = (message, type = 'error') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleInterest = (value) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(value)
        ? prev.interests.filter(i => i !== value)
        : [...prev.interests, value]
    }));
  };

  const adjustDays = (increment) => {
    setFormData(prev => ({
      ...prev,
      numberOfDays: Math.max(1, Math.min(30, prev.numberOfDays + increment))
    }));
  };

  const parseLLMResponse = (rawText) => {
    const lines = rawText.split('\n').map(line => line.trim()).filter(Boolean);
    const days = [];
    let currentDay = null;
    const dayRegex = /^Day\s*(\d+):\s*(.+)$/i;
    const activityRegex = /^(\d{1,2}:\d{2}\s*(AM|PM)?)(\s*[-–—]\s*)(.+)$/i;
    const tips = [];
    let inTips = false;

    for (const line of lines) {
      if (line.toLowerCase().includes('pro tips')) {
        inTips = true;
        continue;
      }
      if (inTips) {
        tips.push(line.replace(/^[-•*]\s*/, ''));
      } else {
        const dayMatch = line.match(dayRegex);
        const activityMatch = line.match(activityRegex);
        if (dayMatch) {
          if (currentDay) days.push(currentDay);
          currentDay = { day: parseInt(dayMatch[1]), title: dayMatch[2], activities: [] };
        } else if (activityMatch && currentDay) {
          currentDay.activities.push({ time: activityMatch[1], description: activityMatch[4] });
        }
      }
    }
    if (currentDay) days.push(currentDay);
    return { destination: formData.destination, totalBudget: formData.budget, days, tips };
  };

  const handleSubmit = async () => {
    setError('');
    setIsLoading(true);
    const { destination, startDate, interests, numberOfDays, budget, travelStyle } = formData;

    if (!destination.trim()) { showToast('Where would you like to go?'); setIsLoading(false); return; }
    if (!startDate) { showToast('When are you planning to travel?'); setIsLoading(false); return; }
    if (interests.length === 0) { showToast('Tell us what you love doing!'); setIsLoading(false); return; }

    try {
      const response = await fetch('http://localhost:5000/generate-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination, startDate, interests, numberOfDays, budget, travelStyle })
      });
      if (!response.ok) throw new Error('Failed to fetch itinerary');
      const data = await response.json();
      const parsed = parseLLMResponse(data.itinerary);
      setItinerary(parsed);
      showToast('Your journey is ready! ✈️', 'success');
      // Scroll to itinerary
      setTimeout(() => {
        document.getElementById('itinerary-view')?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    } catch (err) {
      setError('Connection failed. Please check if the server is running.');
      showToast('Something went wrong. Let\'s try again!');
    } finally {
      setIsLoading(false);
    }
  };

  const exportToPDF = () => {
    const win = window.open('', '_blank');
    const html = `<!DOCTYPE html><html><head><title>${formData.destination} Itinerary</title><style>
      body { font-family: 'Outfit', sans-serif; margin: 40px; color: #1e293b; line-height: 1.6; background: #f8fafc; }
      .container { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 20px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
      h1 { color: #4F46E5; text-align: center; font-size: 32px; margin-bottom: 10px; }
      .trip-meta { background: #f1f5f9; padding: 20px; border-radius: 12px; margin: 20px 0; display: grid; grid-template-cols: 1fr 1fr; gap: 10px; }
      .day-card { margin-top: 30px; border-left: 4px solid #4F46E5; padding-left: 20px; }
      .activity { padding: 10px; border-bottom: 1px solid #e2e8f0; }
      .time { color: #4F46E5; font-weight: bold; font-size: 14px; }
    </style></head><body><div class="container">
      <h1>${formData.destination} Adventure</h1>
      <p style="text-align:center; color:#64748b">Generated by TripGenie AI</p>
      <div class="trip-meta">
        <div>📅 <strong>Start:</strong> ${new Date(formData.startDate).toLocaleDateString()}</div>
        <div>⏰ <strong>Duration:</strong> ${formData.numberOfDays} Days</div>
        <div>💰 <strong>Budget:</strong> ₹${formData.budget.toLocaleString()}</div>
        <div>🎯 <strong>Style:</strong> ${formData.travelStyle}</div>
      </div>
      ${itinerary?.days?.map(day => `
        <div class="day-card">
          <h3 style="margin-top:0">Day ${day.day}: ${day.title}</h3>
          ${day.activities.map(a => `
            <div class="activity"><span class="time">${a.time}</span><br/>${a.description}</div>
          `).join('')}
        </div>
      `).join('')}
    </div></body></html>`;
    win.document.write(html);
    win.document.close();
    win.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Dynamic Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none ring-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-200/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-200/40 rounded-full blur-[140px]" />
      </div>

      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 text-white transition-all transform animate-float ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          {toast.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span className="font-semibold">{toast.message}</span>
          <button onClick={() => setToast({ ...toast, show: false })} className="hover:bg-white/20 p-1 rounded-lg">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Hero Header */}
      <header className={`relative pt-12 pb-24 px-6 text-center transition-all duration-1000 transform ${animateIn ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 text-sm font-bold mb-6 animate-float">
            <Sparkles size={16} />
            <span>AI-POWERED TRAVEL PLANNING</span>
          </div>
          <h1 className="text-6xl md:text-7xl font-black text-slate-900 mb-6 tracking-tight">
            Plan your next <span className="text-gradient">adventure</span> instantly.
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            TripGenie uses advanced AI to craft personalized travel itineraries based on your interests, budget, and style. No more hours of research.
          </p>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-6 pb-24">
        <div className="grid lg:grid-cols-[1.2fr,1fr] gap-12 items-start">
          
          {/* Form Card */}
          <section className={`glass rounded-[32px] p-8 md:p-12 transition-all duration-700 stagger-1 ${animateIn ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
            <div className="flex items-center gap-3 mb-10">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                <Compass size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Trip Designer</h2>
                <p className="text-sm text-slate-500">Customize your perfect getaway</p>
              </div>
            </div>

            <div className="space-y-8">
              {/* Destination Input */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-slate-700 ml-1">WHERE ARE YOU GOING?</label>
                <div className="relative group">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                  <input
                    name="destination"
                    value={formData.destination}
                    onChange={handleChange}
                    placeholder="e.g. Kyoto, Bali, or Paris"
                    className="w-full pl-12 pr-4 py-4 bg-slate-100/50 border-2 border-transparent focus:bg-white focus:border-indigo-600 rounded-2xl transition-all font-medium text-slate-900 outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-2 pt-2 ml-1">
                  {popularDestinations.slice(0, 4).map(dest => (
                    <button
                      key={dest}
                      onClick={() => setFormData(prev => ({ ...prev, destination: dest }))}
                      className="px-4 py-2 text-xs font-bold bg-white text-slate-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm border border-slate-100"
                    >
                      {dest}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date & Duration */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                    <Calendar size={14} /> WHEN?
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    className="w-full px-5 py-4 bg-slate-100/50 border-2 border-transparent focus:bg-white focus:border-indigo-600 rounded-2xl transition-all font-medium text-slate-900 outline-none"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 ml-1 flex items-center gap-2">
                    <Clock size={14} /> HOW LONG?
                  </label>
                  <div className="flex items-center gap-4 bg-slate-100/50 p-2 rounded-2xl border-2 border-transparent focus-within:bg-white focus-within:border-indigo-600 transition-all">
                    <button onClick={() => adjustDays(-1)} className="p-3 bg-white rounded-xl shadow-sm hover:text-indigo-600 transition-colors"><Minus size={18} /></button>
                    <div className="flex-1 text-center text-xl font-bold text-slate-900">{formData.numberOfDays} <span className="text-sm text-slate-500">Days</span></div>
                    <button onClick={() => adjustDays(1)} className="p-3 bg-white rounded-xl shadow-sm hover:text-indigo-600 transition-colors"><Plus size={18} /></button>
                  </div>
                </div>
              </div>

              {/* Budget Slider */}
              <div className="space-y-3 bg-slate-50/50 p-6 rounded-[24px] border border-slate-100">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-bold text-slate-700">YOUR BUDGET</label>
                  <span className="text-xl font-black text-indigo-700">₹{formData.budget.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  name="budget"
                  min="5000"
                  max="500000"
                  step="5000"
                  value={formData.budget}
                  onChange={handleChange}
                  className="w-full h-2 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-2 tracking-widest uppercase">
                  <span>ECONOMY</span>
                  <span>PREMIUM</span>
                  <span>LUXURY</span>
                </div>
              </div>

              {/* Interests Grid */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-700 ml-1">WHAT'S YOUR VIBE?</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {interestOptions.map(({ value, label, Icon, color }) => (
                    <button
                      key={value}
                      onClick={() => toggleInterest(value)}
                      className={`group relative overflow-hidden p-4 rounded-2xl transition-all aspect-square flex flex-col items-center justify-center gap-3 border-2 ${
                        formData.interests.includes(value)
                          ? 'border-indigo-600 bg-indigo-50 shadow-lg shadow-indigo-100 scale-105'
                          : 'border-transparent bg-white shadow-sm hover:border-indigo-200'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white transition-transform group-hover:scale-110`}>
                        <Icon size={20} />
                      </div>
                      <span className={`text-[11px] font-black uppercase tracking-tight text-center leading-none ${formData.interests.includes(value) ? 'text-indigo-900' : 'text-slate-500'}`}>
                        {label}
                      </span>
                      {formData.interests.includes(value) && (
                        <div className="absolute top-2 right-2 text-indigo-600 animate-pulse">
                          <CheckCircle size={14} fill="currentColor" className="text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="group relative w-full py-5 bg-slate-900 text-white font-black text-lg rounded-[24px] overflow-hidden shadow-2xl hover:bg-slate-800 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                <div className="relative z-10 flex items-center justify-center gap-3">
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin text-indigo-400" size={24} />
                      <span className="tracking-widest uppercase">GENERATING...</span>
                    </>
                  ) : (
                    <>
                      <span className="tracking-widest uppercase">GENERATE MY ADVENTURE</span>
                      <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>
          </section>

          {/* Result Area */}
          <section id="itinerary-view" className={`transition-all duration-700 stagger-2 ${animateIn ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
            {isLoading ? (
              <div className="glass rounded-[32px] p-12 h-full flex flex-col items-center justify-center text-center space-y-6">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 border-4 border-indigo-100 rounded-full" />
                  <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Plane className="text-indigo-600 animate-float" size={40} />
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 mb-2">Crafting your story...</h3>
                  <p className="text-slate-500">Mapping out routes, finding hidden gems, and balancing your budget.</p>
                </div>
              </div>
            ) : itinerary ? (
              <div className="space-y-8">
                {/* PDF & Action Header */}
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-black text-slate-900">Your Journey</h2>
                  <button
                    onClick={exportToPDF}
                    className="flex items-center gap-2 px-6 py-3 bg-emerald-50 text-emerald-700 font-bold rounded-2xl border-2 border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                  >
                    <Download size={18} />
                    <span>EXPORT PDF</span>
                  </button>
                </div>

                {/* Trip Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass p-5 rounded-3xl border-indigo-50">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">DESTINATION</p>
                    <p className="text-lg font-black text-slate-900">{itinerary.destination}</p>
                  </div>
                  <div className="glass p-5 rounded-3xl border-indigo-50">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">ESTIMATED COST</p>
                    <p className="text-lg font-black text-indigo-600">₹{itinerary.totalBudget.toLocaleString()}</p>
                  </div>
                </div>

                {/* Itinerary Timeline */}
                <div className="space-y-6 border-l-2 border-indigo-50 ml-4 pl-8 py-2">
                  {itinerary.days.map((day, idx) => (
                    <div key={idx} className="relative group">
                      <div className="absolute -left-[45px] top-0 w-8 h-8 rounded-full bg-white border-4 border-indigo-600 shadow-md transition-transform group-hover:scale-125 z-10 flex items-center justify-center">
                         <span className="text-[10px] font-black text-indigo-600">{day.day}</span>
                      </div>
                      <div className="glass rounded-[24px] p-6 hover:shadow-2xl transition-all border-white/40">
                        <h3 className="text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-3">
                          <span className="text-indigo-600">Day {day.day}</span>
                          <span className="text-slate-400">|</span>
                          {day.title}
                        </h3>
                        <div className="space-y-4">
                          {day.activities.map((act, j) => (
                            <div key={j} className="flex gap-4 p-4 rounded-xl hover:bg-slate-50/50 transition-colors">
                              <div className="text-xs font-black text-indigo-500 bg-indigo-50 w-20 h-8 flex items-center justify-center rounded-lg shadow-sm border border-indigo-100 shrink-0">
                                {act.time}
                              </div>
                              <p className="text-sm font-medium text-slate-700 leading-relaxed pt-1">{act.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pro Tips */}
                {itinerary.tips.length > 0 && (
                  <div className="bg-slate-900 rounded-[32px] p-8 text-white shadow-2xl overflow-hidden relative">
                    <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
                    <h3 className="text-xl font-black mb-6 flex items-center gap-3">
                      <Star className="text-brand-accent fill-brand-accent" size={24} />
                      PRO TRAVELER SECRETS
                    </h3>
                    <ul className="space-y-4">
                      {itinerary.tips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-4 group">
                          <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0 group-hover:scale-150 transition-transform" />
                          <p className="text-sm text-slate-300 leading-relaxed font-medium">{tip}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : error ? (
              <div className="glass border-rose-100 rounded-[32px] p-12 text-center">
                <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <AlertCircle size={32} />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">Oops! Something went wrong</h3>
                <p className="text-slate-500 mb-8">{error}</p>
                <button
                  onClick={() => setError('')}
                  className="px-8 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all shadow-lg"
                >
                  TRY AGAIN
                </button>
              </div>
            ) : (
              <div className="glass rounded-[32px] p-12 h-full flex flex-col items-center justify-center text-center space-y-8 bg-white/40">
                <div className="relative">
                  <div className="w-40 h-40 bg-indigo-50 rounded-full flex items-center justify-center animate-pulse">
                     <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center">
                        <Map className="text-indigo-400 hover:text-indigo-600 transition-colors" size={48} />
                     </div>
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-white rounded-2xl shadow-xl flex items-center justify-center text-indigo-600">
                    <Heart size={24} fill="currentColor" />
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 mb-4">Your story starts here</h3>
                  <p className="text-slate-600 max-w-sm">Every great journey begins with a single click. Fill out the form and let our AI craft your next memory.</p>
                </div>
              </div>
            )}
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-slate-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white">
              <Compass size={16} />
            </div>
            <span className="text-xl font-black text-slate-900 tracking-tighter">TRIPGENIE</span>
          </div>
          <p className="text-sm text-slate-400 font-bold tracking-widest uppercase">MADE FOR THE MODERN TRAVELER</p>
          <div className="flex gap-4">
            <button className="text-slate-400 hover:text-indigo-600 transition-colors text-xs font-bold">TERMS</button>
            <button className="text-slate-400 hover:text-indigo-600 transition-colors text-xs font-bold">PRIVACY</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default TripGenie;
