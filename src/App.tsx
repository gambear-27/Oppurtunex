import { useState, useEffect } from 'react';
import { 
  Search, 
  Bell, 
  User, 
  Briefcase, 
  Trophy, 
  Calendar, 
  Bookmark, 
  LayoutDashboard, 
  MessageSquare, 
  TrendingUp, 
  Clock, 
  MapPin, 
  DollarSign,
  Plus,
  ChevronRight,
  LogOut,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { geminiService } from './services/geminiService';

// --- Types ---
interface Opportunity {
  id: string;
  title: string;
  company: string;
  description: string;
  eligibility: string;
  skills: string[];
  deadline: string;
  location: string;
  stipend: string;
  tags: string[];
  authorId: string;
  createdAt: string;
  matchScore?: number;
  matchReason?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'recruiter' | 'admin';
  skills: string[];
  points: number;
  streak: number;
}

// --- Components ---

const GlassCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-white/70 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className = "", disabled = false }: any) => {
  const variants: any = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200',
    secondary: 'bg-white text-indigo-600 border border-indigo-100 hover:bg-indigo-50',
    ghost: 'bg-transparent text-gray-600 hover:bg-gray-100',
    accent: 'bg-amber-400 text-amber-950 hover:bg-amber-500 shadow-amber-200'
  };
  return (
    <button 
      disabled={disabled}
      onClick={onClick}
      className={`px-5 py-2.5 rounded-xl font-medium transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Badge = ({ children, color = 'indigo' }: any) => (
  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold bg-${color}-100 text-${color}-700 border border-${color}-200`}>
    {children}
  </span>
);

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'home' | 'explore' | 'dashboard' | 'saved' | 'chat' | 'recruiter'>('home');
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'bot', text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');

  // Auth State (Mock Login for Demo)
  const mockLogin = (role: 'student' | 'recruiter') => {
    const mockUser: User = {
      id: role === 'student' ? 's1' : 'r1',
      name: role === 'student' ? 'Alex Student' : 'Sarah Recruiter',
      email: role === 'student' ? 'alex@edu.com' : 'sarah@tech.com',
      role,
      skills: role === 'student' ? ['React', 'JavaScript', 'Tailwind'] : [],
      points: 450,
      streak: 5
    };
    setUser(mockUser);
    setView(role === 'student' ? 'home' : 'recruiter');
    toast.success(`Welcome back, ${mockUser.name}!`);
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    try {
      const res = await fetch('/api/opportunities');
      const data = await res.json();
      setOpportunities(data);
    } catch (e) {
      toast.error("Failed to load opportunities");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (opId: string) => {
    if (!user) return toast.error("Please login to apply");
    toast.promise(
      fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, opportunityId: opId })
      }),
      {
        loading: 'Submitting application...',
        success: () => {
          setUser(prev => prev ? { ...prev, points: prev.points + 50 } : null);
          return 'Application submitted! +50 points';
        },
        error: 'Failed to apply'
      }
    );
  };

  const handleChat = async () => {
    if (!chatInput.trim()) return;
    const msg = chatInput;
    setChatMessages(prev => [...prev, { role: 'user', text: msg }]);
    setChatInput('');
    
    try {
      const response = await geminiService.chatMentor(msg, { user });
      setChatMessages(prev => [...prev, { role: 'bot', text: response || "I'm here to help!" }]);
    } catch (e) {
      setChatMessages(prev => [...prev, { role: 'bot', text: "Sorry, I'm having trouble connecting right now." }]);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 font-sans">
        <GlassCard className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-200">
            <Sparkles className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">OpportuneX</h1>
          <p className="text-gray-500 mb-8">The smart opportunity platform for the next generation of talent.</p>
          
          <div className="space-y-4">
            <Button onClick={() => mockLogin('student')} className="w-full py-4">
              Login as Student
            </Button>
            <Button onClick={() => mockLogin('recruiter')} variant="secondary" className="w-full py-4">
              Login as Recruiter
            </Button>
          </div>
          
          <p className="mt-8 text-xs text-gray-400 uppercase tracking-widest font-semibold">
            Powered by Gemini AI
          </p>
        </GlassCard>
        <Toaster position="top-center" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f2f5] text-gray-900 font-sans selection:bg-indigo-100">
      <Toaster position="top-right" />
      
      {/* Sidebar Navigation */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-200 p-6 flex flex-col z-50">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">OpportuneX</span>
        </div>

        <nav className="flex-1 space-y-2">
          {user.role === 'student' ? (
            <>
              <NavItem active={view === 'home'} icon={<LayoutDashboard size={20} />} label="Feed" onClick={() => setView('home')} />
              <NavItem active={view === 'explore'} icon={<Search size={20} />} label="Explore" onClick={() => setView('explore')} />
              <NavItem active={view === 'saved'} icon={<Bookmark size={20} />} label="Saved" onClick={() => setView('saved')} />
              <NavItem active={view === 'dashboard'} icon={<Trophy size={20} />} label="My Progress" onClick={() => setView('dashboard')} />
            </>
          ) : (
            <>
              <NavItem active={view === 'recruiter'} icon={<LayoutDashboard size={20} />} label="Dashboard" onClick={() => setView('recruiter')} />
              <NavItem active={view === 'explore'} icon={<Plus size={20} />} label="Post New" onClick={() => setView('recruiter')} />
            </>
          )}
        </nav>

        <div className="mt-auto pt-6 border-t border-gray-100">
          <div className="flex items-center gap-3 px-2 mb-6">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
              {user.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.role}</p>
            </div>
          </div>
          <NavItem icon={<LogOut size={20} />} label="Logout" onClick={() => setUser(null)} className="text-red-500 hover:bg-red-50" />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="pl-64 min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-gray-200 px-8 py-4 flex items-center justify-between z-40">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search opportunities, skills, companies..."
              className="w-full pl-10 pr-4 py-2 bg-gray-100 border-transparent focus:bg-white focus:border-indigo-500 rounded-xl text-sm transition-all outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg">
              <Trophy size={16} className="text-amber-500" />
              <span className="text-sm font-bold text-amber-700">{user.points} pts</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 border border-orange-100 rounded-lg">
              <Clock size={16} className="text-orange-500" />
              <span className="text-sm font-bold text-orange-700">{user.streak} day streak</span>
            </div>
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-xl relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        {/* Dynamic View Content */}
        <div className="p-8 max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {view === 'home' && (
                <div className="space-y-12">
                  <header className="flex items-center justify-between">
                    <div>
                      <h2 className="text-4xl font-bold text-gray-900 tracking-tight">For You</h2>
                      <p className="text-gray-500 mt-1">AI-curated opportunities matching your unique profile.</p>
                    </div>
                    <div className="flex items-center gap-2 text-indigo-600 font-semibold text-sm cursor-pointer hover:underline">
                      Refresh AI Feed <Sparkles size={16} />
                    </div>
                  </header>

                  <section>
                    <div className="flex items-center gap-2 mb-6">
                      <div className="w-1 h-6 bg-indigo-600 rounded-full"></div>
                      <h3 className="text-xl font-bold">Recommended Picks</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {opportunities.slice(0, 3).map(op => (
                        <OpportunityCard key={op.id} op={op} onApply={() => handleApply(op.id)} isRecommended />
                      ))}
                    </div>
                  </section>

                  <section>
                    <div className="flex items-center gap-2 mb-6">
                      <div className="w-1 h-6 bg-amber-500 rounded-full"></div>
                      <h3 className="text-xl font-bold">Trending Now</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {opportunities.slice(1, 4).map(op => (
                        <OpportunityCard key={op.id} op={op} onApply={() => handleApply(op.id)} />
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {view === 'explore' && (
                <div className="space-y-8">
                  <header>
                    <h2 className="text-3xl font-bold text-gray-900">Explore Opportunities</h2>
                    <p className="text-gray-500">Search through thousands of internships, hackathons, and more.</p>
                  </header>

                  <div className="flex flex-wrap gap-3">
                    {['All', 'Internships', 'Hackathons', 'Competitions', 'Full-time', 'Remote', 'On-site'].map(filter => (
                      <button key={filter} className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-sm font-medium hover:border-indigo-500 hover:text-indigo-600 transition-all">
                        {filter}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {opportunities.filter(op => 
                      op.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      op.company.toLowerCase().includes(searchQuery.toLowerCase())
                    ).map(op => (
                      <OpportunityCard key={op.id} op={op} onApply={() => handleApply(op.id)} />
                    ))}
                  </div>
                </div>
              )}

              {view === 'recruiter' && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl font-bold text-gray-900">Recruiter Dashboard</h2>
                      <p className="text-gray-500">Manage your postings and track applicant engagement.</p>
                    </div>
                    <Button variant="accent">
                      <Plus size={20} /> Post Opportunity
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <StatCard label="Total Postings" value="12" icon={<Briefcase />} color="indigo" />
                    <StatCard label="Total Applications" value="248" icon={<User />} color="emerald" />
                    <StatCard label="Avg. Match Score" value="84%" icon={<Sparkles />} color="amber" />
                  </div>

                  <GlassCard className="p-6">
                    <h3 className="text-lg font-bold mb-4">Active Postings</h3>
                    <div className="space-y-4">
                      {opportunities.slice(0, 3).map(op => (
                        <div key={op.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center border border-gray-200">
                              <Briefcase className="text-indigo-600" />
                            </div>
                            <div>
                              <p className="font-bold">{op.title}</p>
                              <p className="text-xs text-gray-500">{op.location} • {op.stipend}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-right">
                              <p className="text-sm font-bold">42</p>
                              <p className="text-[10px] text-gray-400 uppercase font-bold">Applicants</p>
                            </div>
                            <Button variant="ghost" className="p-2"><ChevronRight /></Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassCard>
                </div>
              )}

              {view === 'dashboard' && (
                <div className="space-y-8">
                  <h2 className="text-3xl font-bold">Your Progress</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <GlassCard className="p-8">
                      <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <Sparkles className="text-indigo-600" /> Skill Analysis
                      </h3>
                      <div className="space-y-6">
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium">Frontend Development</span>
                            <span className="text-sm font-bold">85%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-600 w-[85%]"></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium">UI Design</span>
                            <span className="text-sm font-bold">60%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-600 w-[60%]"></div>
                          </div>
                        </div>
                      </div>
                      <div className="mt-8 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                        <p className="text-sm text-indigo-700 font-medium">
                          💡 AI Suggestion: Learn "Next.js" to unlock 15+ more high-paying internships.
                        </p>
                      </div>
                    </GlassCard>

                    <GlassCard className="p-8">
                      <h3 className="text-xl font-bold mb-6">Recent Achievements</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <Achievement icon="🔥" label="5 Day Streak" />
                        <Achievement icon="🚀" label="Fast Applier" />
                        <Achievement icon="🎯" label="Skill Master" />
                        <Achievement icon="💎" label="Top 10%" />
                      </div>
                    </GlassCard>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Floating AI Chatbot */}
      <div className="fixed bottom-8 right-8 z-50">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="absolute bottom-20 right-0 w-96 h-[500px] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
            >
              <div className="p-4 bg-indigo-600 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles size={20} />
                  <span className="font-bold">OpportuneX Mentor</span>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="p-1 hover:bg-white/20 rounded-lg">
                  <ChevronRight className="rotate-90" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatMessages.length === 0 && (
                  <div className="text-center py-10 text-gray-400">
                    <MessageSquare className="mx-auto mb-2 opacity-20" size={48} />
                    <p className="text-sm">Ask me about career advice, resume tips, or finding opportunities!</p>
                  </div>
                )}
                {chatMessages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-gray-100 flex gap-2">
                <input 
                  type="text" 
                  placeholder="Type a message..."
                  className="flex-1 bg-gray-100 border-none rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                />
                <Button onClick={handleChat} className="p-2 aspect-square">
                  <ChevronRight />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="w-16 h-16 bg-indigo-600 text-white rounded-full shadow-xl shadow-indigo-200 flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
        >
          {isChatOpen ? <MessageSquare /> : <Sparkles />}
        </button>
      </div>
    </div>
  );
}

// --- Helper Components ---

const NavItem = ({ icon, label, active, onClick, className = "" }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${active ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'} ${className}`}
  >
    {icon}
    {label}
  </button>
);

const OpportunityCard = ({ op, onApply, isRecommended }: { op: Opportunity, onApply: () => void, isRecommended?: boolean }) => (
  <GlassCard className={`p-6 hover:shadow-2xl transition-all group cursor-pointer border-transparent hover:border-indigo-100 relative overflow-hidden ${isRecommended ? 'ring-2 ring-indigo-500/20' : ''}`}>
    {isRecommended && (
      <div className="absolute top-0 right-0 bg-indigo-600 text-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-bl-xl flex items-center gap-1">
        <Sparkles size={10} /> AI Match
      </div>
    )}
    
    <div className="flex justify-between items-start mb-4">
      <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
        <Briefcase size={24} />
      </div>
      <button className="text-gray-300 hover:text-amber-500 transition-colors">
        <Bookmark size={20} />
      </button>
    </div>

    <h3 className="text-lg font-bold mb-1 group-hover:text-indigo-600 transition-colors">{op.title}</h3>
    <p className="text-sm text-gray-500 mb-4 font-medium">{op.company}</p>

    <div className="space-y-2 mb-6">
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <MapPin size={14} /> {op.location}
      </div>
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <DollarSign size={14} /> {op.stipend}
      </div>
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <Clock size={14} /> Deadline: {new Date(op.deadline).toLocaleDateString()}
      </div>
    </div>

    <div className="flex flex-wrap gap-2 mb-6">
      {op.tags.map(tag => (
        <Badge key={tag}>{tag}</Badge>
      ))}
    </div>

    <Button onClick={onApply} className="w-full">Apply Now</Button>
  </GlassCard>
);

const StatCard = ({ label, value, icon, color }: any) => (
  <GlassCard className="p-6 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl bg-${color}-50 text-${color}-600 flex items-center justify-center`}>
      {icon}
    </div>
    <div>
      <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </GlassCard>
);

const Achievement = ({ icon, label }: any) => (
  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-center hover:bg-white hover:shadow-md transition-all">
    <div className="text-3xl mb-2">{icon}</div>
    <p className="text-xs font-bold text-gray-700">{label}</p>
  </div>
);
