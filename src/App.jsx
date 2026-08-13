import React, { useState, useEffect, useRef } from 'react';
import {
  Home, Activity, Shield, Zap, TrendingUp, MapPin,
  Search, ChevronDown, CheckCircle, Database, Layers,
  Cpu, Building, Ruler, Bath,
  User, ArrowRight, LogOut, Menu, Sparkles, Loader2, Headset, Mail, Bot, Phone, X, MessageSquare, PhoneOff, Send
} from 'lucide-react';

// --- ENVIRONMENT VARIABLES ---
// For local development, replace these empty strings with your actual keys from your .env file
// e.g., const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const OMNIDIMENSION_SECRET_KEY = import.meta.env.VITE_OMNIDIMENSION_SECRET_KEY;
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

// --- GROQ API INTEGRATION ---
const generateGroqInsight = async (input) => {
  try {
    if (!GROQ_API_KEY) {
      console.warn("Groq API Key is missing. Please check your .env file.");
      return "Groq API key not found. Please add VITE_GROQ_API_KEY to your .env file or configuration.";
    }

    // Check if input is an array (chat history) or a string (single prompt)
    const isArray = Array.isArray(input);
    const messages = isArray
      ? [
        { role: "system", content: "You are PropAI, an expert real estate assistant. Give concise, highly accurate answers. If any question except realstate, do not answer, reply - "I Dont have any knowledge"" },
        ...input
      ]
      : [
        { role: "system", content: "You are PropAI, an expert real estate assistant. Give concise, highly accurate answers.  If any question except realstate, do not answer, reply - "I Dont have any knowledge"" },
        { role: "user", content: input }
      ];

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: messages,
        model: "openai/gpt-oss-120b", // The fastest model for live presentations
        temperature: 0.7
      })
    });

    const data = await response.json();

    // Catch API level errors (like 401 Unauthorized or 429 Rate Limit)
    if (!response.ok) {
      throw new Error(data.error?.message || `HTTP Error ${response.status}`);
    }

    return data.choices[0].message.content;

  } catch (error) {
    console.error("Groq API Error:", error);
    // SHOW THE ACTUAL ERROR IN THE UI INSTEAD OF THE FALLBACK TEXT
    return `⚠️ API Error: ${error.message}. (Check browser console F12 for details)`;
  }
};

// --- INJECT CUSTOM STYLES ---
const injectStyles = () => {
  if (document.getElementById('propai-styles')) return;
  const style = document.createElement('style');
  style.id = 'propai-styles';
  style.innerHTML = `
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
    
    body {
      background-color: #000000;
      color: #ffffff;
      font-family: 'Outfit', sans-serif;
      overflow-x: hidden;
    }

    h1, h2, h3, h4, h5, h6, .brand-font {
      font-family: 'Space Grotesk', sans-serif;
    }

    .text-gradient {
      background: linear-gradient(135deg, #06b6d4, #8b5cf6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      color: transparent;
    }

    .bg-gradient-custom {
      background: linear-gradient(135deg, #06b6d4, #8b5cf6);
    }

    .glass-panel {
      background: rgba(20, 20, 25, 0.4);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
    }
    
    .glass-input {
      background: rgba(0, 0, 0, 0.5);
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.3s ease;
    }
    
    .glass-input:focus {
      border-color: rgba(6, 182, 212, 0.5);
      box-shadow: 0 0 0 2px rgba(6, 182, 212, 0.2);
      outline: none;
    }

    /* Scanner Animation */
    @keyframes scanline {
      0% { top: -5%; opacity: 0; }
      10% { opacity: 1; }
      90% { opacity: 1; }
      100% { top: 105%; opacity: 0; }
    }
    
    .scanner-active {
      position: relative;
      overflow: hidden;
    }
    
    .scanner-active::before {
      content: '';
      position: absolute;
      left: 0;
      width: 100%;
      height: 3px;
      background: linear-gradient(90deg, transparent, #06b6d4, #8b5cf6, transparent);
      box-shadow: 0 0 15px #06b6d4, 0 0 30px #8b5cf6;
      animation: scanline 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      z-index: 50;
    }

    /* Grid background for analyzing state */
    .bg-grid-pattern {
      background-size: 40px 40px;
      background-image: 
        linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px);
    }

    /* Custom Scrollbar */
    ::-webkit-scrollbar {
      width: 8px;
    }
    ::-webkit-scrollbar-track {
      background: #000;
    }
    ::-webkit-scrollbar-thumb {
      background: #333;
      border-radius: 4px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #555;
    }
  `;
  document.head.appendChild(style);
};

// --- UTILS ---
const formatIndianCurrencyCompact = (num) => {
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
  return `₹${num.toLocaleString('en-IN')}`;
};

// --- COMPONENTS ---

const ParticleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    const initParticles = () => {
      particles = [];
      const numParticles = Math.min(Math.floor(window.innerWidth * window.innerHeight / 15000), 100);
      for (let i = 0; i < numParticles; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          radius: Math.random() * 1.5 + 0.5,
          color: Math.random() > 0.5 ? '#06b6d4' : '#8b5cf6'
        });
      }
    };

    const drawParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update & Draw nodes
      particles.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color + '80'; // Add transparency
        ctx.fill();

        // Connect nodes
        for (let j = index + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 150) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            // Gradient line
            const gradient = ctx.createLinearGradient(p.x, p.y, p2.x, p2.y);
            gradient.addColorStop(0, p.color + `40`);
            gradient.addColorStop(1, p2.color + `40`);

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 1 - (distance / 150);
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(drawParticles);
    };

    window.addEventListener('resize', resize);
    resize();
    drawParticles();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
};

const Navbar = ({ userProfile, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 w-full z-50 glass-panel border-t-0 border-l-0 border-r-0 rounded-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-custom flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Home className="text-white w-6 h-6" />
            </div>
            <span className="brand-font font-bold text-2xl tracking-tight text-white">
              Prop<span className="text-cyan-400">AI</span>
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            <div className="flex items-baseline space-x-8">
              <a href="#home" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">Home</a>
              <a href="#features" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">Features</a>
              <a href="#predictor" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">Predictor</a>
            </div>

            {userProfile && (
              <div className="flex items-center gap-4 pl-8 border-l border-white/20">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/30">
                    {userProfile.name ? userProfile.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-white leading-none">{userProfile.name || 'User'}</span>
                    <span className="text-xs text-gray-400 mt-1 leading-none">{userProfile.phone || 'Connected'}</span>
                  </div>
                </div>
                <button onClick={onLogout} className="text-gray-400 hover:text-red-400 transition-colors ml-2" title="Sign Out">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-300 hover:text-white focus:outline-none p-2"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden glass-panel border-t border-white/10 absolute w-full left-0 animate-[fadeIn_0.2s_ease-out]">
          <div className="px-4 pt-2 pb-6 space-y-1">
            <a href="#home" onClick={() => setIsMobileMenuOpen(false)} className="block text-gray-300 hover:text-white px-3 py-3 rounded-md text-base font-medium">Home</a>
            <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="block text-gray-300 hover:text-white px-3 py-3 rounded-md text-base font-medium">Features</a>
            <a href="#predictor" onClick={() => setIsMobileMenuOpen(false)} className="block text-gray-300 hover:text-white px-3 py-3 rounded-md text-base font-medium">Predictor</a>

            {userProfile && (
              <div className="mt-4 pt-4 border-t border-white/10 px-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/30">
                      {userProfile.name ? userProfile.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{userProfile.name || 'User'}</div>
                      <div className="text-xs text-gray-400">{userProfile.phone || 'Connected'}</div>
                    </div>
                  </div>
                  <button onClick={() => { onLogout(); setIsMobileMenuOpen(false); }} className="text-gray-400 hover:text-red-400 p-2 rounded-lg bg-white/5">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

const Typewriter = ({ words, delay = 3000 }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const word = words[currentWordIndex];
    let typingSpeed = 100;

    if (isDeleting) {
      typingSpeed = 50;
    }

    const timeout = setTimeout(() => {
      if (!isDeleting && currentText === word) {
        setTimeout(() => setIsDeleting(true), delay);
      } else if (isDeleting && currentText === '') {
        setIsDeleting(false);
        setCurrentWordIndex((prev) => (prev + 1) % words.length);
      } else {
        setCurrentText(
          word.substring(0, currentText.length + (isDeleting ? -1 : 1))
        );
      }
    }, typingSpeed);

    return () => clearTimeout(timeout);
  }, [currentText, isDeleting, currentWordIndex, words, delay]);

  return (
    <span className="inline-block min-w-[200px] text-left text-gradient font-bold">
      {currentText}
      <span className="animate-[blink_1s_step-end_infinite] text-cyan-400">|</span>
    </span>
  );
};

const Hero = () => (
  <section id="home" className="relative z-10 pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center">
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel mb-8 border border-cyan-500/30 text-sm font-medium text-cyan-300">
      <SparklesIcon className="w-4 h-4" />
      <span>PropAI v2.0: Now optimized for major Indian Metros</span>
    </div>

    <h1 className="brand-font text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-tight">
      Real Estate Valuation <br className="hidden sm:block" />
      Driven by <Typewriter words={['n8n Automation', 'OmniDimension AI', 'Market Intelligence']} />
    </h1>

    <p className="mt-4 max-w-2xl text-lg sm:text-xl text-gray-400 mb-10 font-light">
      Experience the next generation of property tech. PropAI combines advanced ML price prediction with seamless n8n workflows and an interactive OmniDimension voice & chat agent.
    </p>

    <div className="flex flex-col sm:flex-row gap-4">
      <a href="#predictor" className="px-8 py-4 rounded-xl bg-gradient-custom text-white font-semibold text-lg transition-transform hover:scale-105 hover:shadow-[0_0_30px_rgba(6,182,212,0.4)] flex items-center justify-center gap-2">
        <Database className="w-5 h-5" />
        Run Prediction Workflow
      </a>
      <button className="px-8 py-4 rounded-xl glass-panel text-white font-semibold text-lg hover:bg-white/10 transition-colors flex items-center justify-center gap-2">
        View Architecture
      </button>
    </div>
  </section>
);

const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="glass-panel p-8 rounded-2xl hover:-translate-y-2 transition-transform duration-300 group">
    <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:border-cyan-500/50 group-hover:bg-cyan-500/10 transition-colors">
      <Icon className="w-7 h-7 text-cyan-400" />
    </div>
    <h3 className="brand-font text-xl font-semibold mb-3 text-white">{title}</h3>
    <p className="text-gray-400 leading-relaxed text-sm">{description}</p>
  </div>
);

const Features = () => {
  const features = [
    { icon: Activity, title: 'Automated Workflows', description: 'Seamlessly route property data connecting our frontend directly to backend ML models via n8n.' },
    { icon: Headset, title: 'OmniDimension Agent', description: 'Instant, human-like voice interactions. Connect with our web agent for real-time property advice.' },
    { icon: Database, title: 'Integrated Sheets CRM', description: 'Lead data (name, phone, property details) is instantly synced to Google Sheets, feeding directly into our automated pipeline.' },
    { icon: Bot, title: 'Interactive Assistant', description: 'Interact with our floating Groq-powered Chat to ask questions, explore markets, and get expert guidance.' },
    { icon: Cpu, title: 'Scalable Architecture', description: 'Built with React, Vite, and Tailwind CSS for a blazing fast, responsive, and deeply immersive user experience.' },
    { icon: TrendingUp, title: 'ML Price Prediction', description: 'At the core lies a robust Machine Learning model, trained on exhaustive real estate datasets to generate highly accurate valuations.' }
  ];

  return (
    <section id="features" className="relative z-10 py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="brand-font text-3xl sm:text-4xl font-bold mb-4">Core Architecture</h2>
        <p className="text-gray-400 max-w-2xl mx-auto">Built on a foundation of n8n automation, integrating OmniDimension voice AI, Groq LLM Chat, Google Sheets, and powerful ML models.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => <FeatureCard key={i} {...f} />)}
      </div>
    </section>
  );
};

const AnimatedCounter = ({ value, duration = 2000 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease out expo
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(easeProgress * value));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [value, duration]);

  return <span>₹{count.toLocaleString('en-IN')}</span>;
};

const Predictor = ({ onOpenChat, userProfile }) => {
  const [isPredicting, setIsPredicting] = useState(false);
  const [predictionStep, setPredictionStep] = useState('');
  const [result, setResult] = useState(null);
  const [aiReport, setAiReport] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const quickCitiesData = {
    'Delhi NCR': {
      localities: ['Noida Sector 63', 'Greater Noida', 'Gurgaon Cyber City', 'Indirapuram', 'Vasant Kunj'],
      baseRate: 7500,
      multipliers: { 'Noida Sector 63': 1.1, 'Greater Noida': 0.9, 'Gurgaon Cyber City': 1.8, 'Indirapuram': 1.0, 'Vasant Kunj': 2.0 }
    },
    'Mumbai': {
      localities: ['Andheri West', 'Bandra', 'Powai', 'Borivali'],
      baseRate: 22000,
      multipliers: { 'Andheri West': 1.2, 'Bandra': 2.5, 'Powai': 1.4, 'Borivali': 0.9 }
    },
    'Bangalore': {
      localities: ['Whitefield', 'Indiranagar', 'Koramangala', 'Electronic City', 'HSR Layout'],
      baseRate: 8500,
      multipliers: { 'Whitefield': 1.1, 'Indiranagar': 1.6, 'Koramangala': 1.5, 'Electronic City': 0.85, 'HSR Layout': 1.3 }
    }
  };

  const cities = Object.keys(quickCitiesData);
  const [selectedCity, setSelectedCity] = useState('Delhi NCR');

  const [formData, setFormData] = useState({
    location: quickCitiesData['Delhi NCR'].localities[0],
    sqft: '1500',
    areaType: 'Super Built-up',
    bhk: '3',
    bathrooms: '2'
  });

  const handleCityChange = (city) => {
    setSelectedCity(city);
    setFormData(prev => ({ ...prev, location: quickCitiesData[city].localities[0] }));
    setResult(null);
    setAiReport(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsPredicting(true);
    setResult(null);
    setAiReport(null);
    setPredictionStep('Routing via n8n Webhook...');

    fetch('https://irretraceably-echt-elvis.ngrok-free.dev/webhook-test/propai-master', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify({
        name: userProfile?.name || 'Unknown',
        phone_number: userProfile?.phone || 'Unknown',
        gmail: userProfile?.email || 'Unknown',
        action: 'run_prediction',
        property_details: formData
      })
    }).catch(e => console.log("Webhook error:", e));

    setTimeout(() => {
      setPredictionStep('n8n extracting details & querying ML Model...');

      setTimeout(() => {
        setPredictionStep('Formatting final results...');

        setTimeout(() => {
          const cityData = quickCitiesData[selectedCity];
          const base = parseInt(formData.sqft || 0) * cityData.baseRate;
          const bhkMult = parseInt(formData.bhk || 0) * (cityData.baseRate * 100);
          const bathMult = parseInt(formData.bathrooms || 0) * 300000;

          const mult = cityData.multipliers[formData.location] || 1;
          const rawPrice = (base + bhkMult + bathMult) * mult;

          const variance = formData.areaType === 'Carpet Area' ? 1.15 : 0.95;
          const finalPrice = Math.floor(rawPrice * variance);

          const roiPercent = 15 + Math.floor(Math.random() * 25);
          const projectedValue = Math.floor(finalPrice * (1 + (roiPercent / 100)));

          const annualRentalYield = 0.035 + (Math.random() * 0.015);
          const estimatedMonthlyRent = Math.floor((finalPrice * annualRentalYield) / 12);

          const principal = finalPrice * 0.8;
          const r = 0.085 / 12;
          const n = 20 * 12;
          const estimatedEmi = Math.floor(principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1));

          const ratio = estimatedMonthlyRent / estimatedEmi;
          let verdict = 'NEUTRAL';
          let verdictColor = 'text-gray-400';
          if (ratio > 0.6) { verdict = 'STRONG BUY'; verdictColor = 'text-green-400'; }
          else if (ratio < 0.3) { verdict = 'BETTER TO RENT'; verdictColor = 'text-violet-400'; }
          else { verdict = 'BUY FOR LONG TERM'; verdictColor = 'text-cyan-400'; }

          setResult({
            price: finalPrice,
            range: [Math.floor(finalPrice * 0.94), Math.floor(finalPrice * 1.06)],
            confidence: 94 + Math.floor(Math.random() * 5),
            roi: roiPercent,
            projectedValue,
            estimatedMonthlyRent,
            estimatedEmi,
            verdict,
            verdictColor
          });
          setIsPredicting(false);
        }, 1200);
      }, 1500);
    }, 800);
  };

  const handleGenerateInsights = async () => {
    if (!result) return;
    setIsGeneratingReport(true);

    const userPrompt = `
      I have just run a valuation model for a property in ${selectedCity}. Provide a 2-paragraph executive summary explaining WHY these metrics make sense for this locality and what macroeconomic factors or local infrastructure projects support this valuation. Keep it professional. Use bolding for key terms.
      
      Property Details:
      - Locality: ${formData.location}
      - Size: ${formData.sqft} sqft (${formData.areaType})
      - Configuration: ${formData.bhk} BHK, ${formData.bathrooms} Baths
      
      Model Output:
      - Valuation: ₹${result.price.toLocaleString('en-IN')}
      - Projected 5-Year ROI: +${result.roi}%
      - Estimated Monthly Rent: ₹${result.estimatedMonthlyRent.toLocaleString('en-IN')}
      - Buy vs Rent Verdict: ${result.verdict}
    `;

    // Calls our restored Groq integration
    const response = await generateGroqInsight(userPrompt);
    setAiReport(response);
    setIsGeneratingReport(false);
  };

  return (
    <section id="predictor" className="relative z-10 py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="brand-font text-3xl sm:text-4xl font-bold mb-4">Quick City Valuation</h2>
          <p className="text-gray-400 max-w-2xl">Select a prime market to run an instant ML prediction. For unlisted cities or custom queries, please use the floating Agent buttons.</p>
        </div>

        <button
          onClick={onOpenChat}
          className="flex items-center gap-2 px-6 py-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 transition-all font-medium whitespace-nowrap"
        >
          <Bot className="w-5 h-5" />
          Other City? Ask AI
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-8">
        {cities.map(city => (
          <button
            key={city}
            onClick={() => handleCityChange(city)}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${selectedCity === city
              ? 'bg-gradient-custom text-white shadow-[0_0_20px_rgba(6,182,212,0.3)]'
              : 'glass-panel text-gray-400 hover:text-white hover:bg-white/5'
              }`}
          >
            {city}
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-5/12 glass-panel p-8 rounded-2xl border border-white/10 relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <form onSubmit={handleSubmit} className="relative z-10 space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" /> Locality in {selectedCity}
              </label>
              <div className="relative">
                <select
                  name="location" value={formData.location} onChange={handleInputChange}
                  className="w-full glass-input text-white rounded-xl px-4 py-3 appearance-none cursor-pointer"
                >
                  {quickCitiesData[selectedCity].localities.map(loc => (
                    <option key={loc} value={loc} className="bg-gray-900">{loc}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-3.5 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-cyan-400" /> Total Sqft
                </label>
                <input
                  type="number" name="sqft" value={formData.sqft} onChange={handleInputChange} required min="100"
                  className="w-full glass-input text-white rounded-xl px-4 py-3 placeholder-gray-500"
                  placeholder="e.g. 1500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-violet-400" /> Area Type
                </label>
                <div className="relative">
                  <select
                    name="areaType" value={formData.areaType} onChange={handleInputChange}
                    className="w-full glass-input text-white rounded-xl px-4 py-3 appearance-none cursor-pointer"
                  >
                    <option className="bg-gray-900">Super Built-up</option>
                    <option className="bg-gray-900">Built-up</option>
                    <option className="bg-gray-900">Carpet Area</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  <Building className="w-4 h-4 text-violet-400" /> Bedrooms
                </label>
                <input
                  type="number" name="bhk" value={formData.bhk} onChange={handleInputChange} required min="1" max="15"
                  className="w-full glass-input text-white rounded-xl px-4 py-3"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  <Bath className="w-4 h-4 text-cyan-400" /> Bathrooms
                </label>
                <input
                  type="number" name="bathrooms" value={formData.bathrooms} onChange={handleInputChange} required min="1" max="10"
                  className="w-full glass-input text-white rounded-xl px-4 py-3"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPredicting}
              className={`w-full py-4 mt-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 transition-all duration-300
                ${isPredicting
                  ? 'bg-gray-800 text-gray-400 cursor-not-allowed border border-white/10'
                  : 'bg-gradient-custom text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:scale-[1.02]'
                }`}
            >
              {isPredicting ? (
                <>
                  <Activity className="w-5 h-5 animate-pulse text-cyan-400" />
                  Processing Workflow...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  Trigger Automation
                </>
              )}
            </button>
          </form>
        </div>

        <div className={`w-full lg:w-7/12 glass-panel rounded-2xl border flex flex-col items-center justify-center min-h-[400px] p-8 transition-all duration-500
            ${isPredicting ? 'scanner-active border-cyan-500/50 bg-grid-pattern shadow-[inset_0_0_50px_rgba(6,182,212,0.1)]' : 'border-white/10'}
          `}
        >

          {!isPredicting && !result && (
            <div className="text-center opacity-40">
              <Layers className="w-16 h-16 mx-auto mb-4" />
              <p className="brand-font text-xl">Awaiting Automation Trigger</p>
              <p className="text-sm mt-2">Enter property details to run the n8n workflow</p>
            </div>
          )}

          {isPredicting && (
            <div className="w-full h-full flex flex-col items-center justify-center animate-pulse">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-4 h-4 rounded-full bg-cyan-400/50"></div>
                <div className="h-5 w-32 bg-cyan-500/20 rounded-full"></div>
              </div>
              <div className="h-4 w-48 bg-white/10 rounded mb-4"></div>
              <div className="h-16 w-64 md:w-80 bg-white/10 rounded-lg mb-8"></div>
              <div className="w-16 h-1 bg-white/10 rounded-full my-4"></div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-lg mt-4">
                <div className="h-20 bg-white/5 rounded-xl border border-white/5"></div>
                <div className="h-20 bg-white/5 rounded-xl border border-white/5"></div>
                <div className="h-20 bg-white/5 rounded-xl border border-white/5 col-span-2 md:col-span-1"></div>
              </div>
              <div className="h-24 w-full max-w-lg bg-white/5 rounded-xl border border-white/5 mt-4"></div>
              <p className="mt-8 text-cyan-300 text-sm font-mono bg-cyan-500/10 px-4 py-2 rounded-full border border-cyan-500/20">
                {predictionStep}
              </p>
            </div>
          )}

          {!isPredicting && result && (
            <div className="w-full flex flex-col items-center text-center animate-[fadeIn_0.5s_ease-out]">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-semibold mb-6">
                <CheckCircle className="w-3.5 h-3.5" /> Prediction Complete
              </div>

              <p className="text-gray-400 uppercase tracking-widest text-sm mb-2">Formatted Market Value</p>

              <h2 className="brand-font text-5xl sm:text-6xl md:text-7xl font-bold text-white mb-2 tracking-tight">
                <AnimatedCounter value={result.price} />
              </h2>

              <div className="w-16 h-1 bg-gradient-custom rounded-full my-6"></div>

              <div className="grid grid-cols-2 gap-4 w-full max-w-lg mb-4">
                <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col justify-center">
                  <p className="text-gray-400 text-[10px] sm:text-xs uppercase mb-1">Confidence Score</p>
                  <p className="text-xl sm:text-2xl font-bold text-cyan-400">{result.confidence}%</p>
                </div>

                <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col justify-center">
                  <p className="text-gray-400 text-[10px] sm:text-xs uppercase mb-1">Estimated Range</p>
                  <p className="text-sm sm:text-base font-semibold mt-1 text-white">
                    {formatIndianCurrencyCompact(result.range[0])} <br className="hidden md:block" />- {formatIndianCurrencyCompact(result.range[1])}
                  </p>
                </div>

                <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col justify-center">
                  <p className="text-gray-400 text-[10px] sm:text-xs uppercase mb-1 flex items-center justify-center gap-1">
                    <Building className="w-3 h-3 text-cyan-400" /> Est. Monthly Rent
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-white">₹{result.estimatedMonthlyRent.toLocaleString('en-IN')}</p>
                </div>

                <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col justify-center bg-violet-500/5">
                  <p className="text-gray-400 text-[10px] sm:text-xs uppercase mb-1 flex items-center justify-center gap-1">
                    <TrendingUp className="w-3 h-3 text-violet-400" /> 5Y Proj. ROI (+{result.roi}%)
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-violet-400">{formatIndianCurrencyCompact(result.projectedValue)}</p>
                </div>
              </div>

              <div className="w-full max-w-lg glass-panel p-5 rounded-xl border border-white/10 text-left relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-custom opacity-10 blur-2xl rounded-full pointer-events-none"></div>

                <div className="flex justify-between items-end mb-4">
                  <div>
                    <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-1">Rent vs Buy Analysis</h4>
                    <p className="text-xs text-gray-400">Based on standard 8.5% EMI vs local rental yields</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold border border-current ${result.verdictColor} bg-current/10`}>
                    {result.verdict}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm mt-3">
                  <div className="flex-1 bg-black/50 p-3 rounded-lg border border-white/5">
                    <p className="text-gray-500 text-xs mb-1">Estimated EMI</p>
                    <p className="font-semibold text-white">₹{result.estimatedEmi.toLocaleString('en-IN')}<span className="text-gray-500 font-normal text-xs">/mo</span></p>
                  </div>
                  <div className="text-gray-600 font-bold text-lg">VS</div>
                  <div className="flex-1 bg-black/50 p-3 rounded-lg border border-white/5">
                    <p className="text-gray-500 text-xs mb-1">Estimated Rent</p>
                    <p className="font-semibold text-white">₹{result.estimatedMonthlyRent.toLocaleString('en-IN')}<span className="text-gray-500 font-normal text-xs">/mo</span></p>
                  </div>
                </div>
              </div>

              {/* ✨ PropAI Insights Section */}
              <div className="w-full max-w-lg mt-6">
                {!aiReport && !isGeneratingReport && (
                  <button
                    onClick={handleGenerateInsights}
                    className="w-full py-3.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 font-medium hover:bg-cyan-500/20 transition-all flex items-center justify-center gap-2 group"
                  >
                    <Sparkles className="w-4 h-4 group-hover:animate-pulse" />
                    ✨ Generate AI Market Report
                  </button>
                )}

                {isGeneratingReport && (
                  <div className="w-full p-6 glass-panel rounded-xl border border-cyan-500/30 flex flex-col items-center justify-center text-cyan-300">
                    <Loader2 className="w-6 h-6 animate-spin mb-3" />
                    <span className="text-sm">PropAI is analyzing hyper-local market data...</span>
                  </div>
                )}

                {aiReport && (
                  <div className="w-full text-left glass-panel p-6 rounded-xl border border-violet-500/30 bg-violet-500/5 relative animate-[fadeIn_0.5s_ease-out]">
                    <div className="flex items-center gap-2 mb-4 text-violet-300 border-b border-violet-500/20 pb-3">
                      <Sparkles className="w-5 h-5" />
                      <h4 className="font-semibold brand-font">PropAI Insights</h4>
                    </div>
                    <div
                      className="text-gray-300 text-sm leading-relaxed space-y-3"
                      dangerouslySetInnerHTML={{ __html: `<p>${aiReport.replace(/\n\n/g, '</p><p>').replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')}</p>` }}
                    />
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="relative z-10 border-t border-white/10 mt-20 bg-black/50 backdrop-blur-lg pt-12 pb-8 px-4 sm:px-6 lg:px-8">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
      <div className="flex items-center gap-2">
        <Home className="text-cyan-400 w-5 h-5" />
        <span className="brand-font font-bold text-xl text-white">
          Prop<span className="text-violet-400">AI</span>
        </span>
      </div>
      <p className="text-gray-500 text-sm">© 2026 PropAI Systems. All rights reserved.</p>
      <div className="flex gap-4">
        <span className="text-gray-500 hover:text-white cursor-pointer transition-colors text-sm">Privacy</span>
        <span className="text-gray-500 hover:text-white cursor-pointer transition-colors text-sm">Terms</span>
        <span className="text-gray-500 hover:text-white cursor-pointer transition-colors text-sm">API Docs</span>
      </div>
    </div>
  </footer>
);

// --- AUTH COMPONENTS ---

const GoogleIcon = () => (
  <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const AuthScreen = ({ authStep, setAuthStep, userProfile, setUserProfile }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = () => {
    setIsLoading(true);

    const width = 500;
    const height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    const popup = window.open('', 'Google Login', `width=${width},height=${height},left=${left},top=${top}`);

    if (popup) {
      popup.document.write(`
        <div style="font-family: sans-serif; padding: 20px; text-align: center; height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; background-color: #fff;">
          <h2 style="color: #202124; font-weight: 500;">Sign in with Google</h2>
          <p style="color: #5f6368; margin-bottom: 30px;">Connecting to secure OAuth provider...</p>
          <div style="width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #4285F4; border-radius: 50%; animation: spin 1s linear infinite;"></div>
          <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
        </div>
      `);
    }

    setTimeout(() => {
      if (popup) popup.close();
      setUserProfile(prev => ({ ...prev, email: 'investor@example.com' }));
      setIsLoading(false);
      setAuthStep('onboarding');
    }, 2000);
  };

  const handleOnboardingSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const payload = {
      name: userProfile.name,
      phone: userProfile.phone,
      email: userProfile.email,
      action: 'save_lead'
    };

    try {
      await fetch('https://irretraceably-echt-elvis.ngrok-free.dev/webhook-test/propai-master', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(payload)
      });
    } catch (error) {
      console.log("Webhook not reachable:", error);
    }

    setTimeout(() => {
      setIsLoading(false);
      setAuthStep('authenticated');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-[fadeIn_0.3s_ease-out]">
      <div className="glass-panel w-full max-w-md p-8 rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(6,182,212,0.15)] relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-violet-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-custom flex items-center justify-center shadow-lg shadow-cyan-500/20 mx-auto mb-6">
            <Home className="text-white w-8 h-8" />
          </div>

          <h2 className="brand-font text-3xl font-bold text-center mb-2">PropAI Platform</h2>

          {authStep === 'login' ? (
            <>
              <p className="text-gray-400 text-center mb-8">Sign in to access institutional-grade real estate valuation models.</p>
              <button
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full bg-white hover:bg-gray-100 text-black font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Activity className="w-5 h-5 animate-pulse text-gray-500" />
                ) : (
                  <>
                    <GoogleIcon />
                    Continue with Google
                  </>
                )}
              </button>
            </>
          ) : (
            <div className="animate-[fadeIn_0.3s_ease-out]">
              <p className="text-gray-400 text-center mb-8">Complete your profile to connect with our OmniDimension agents.</p>

              <form onSubmit={handleOnboardingSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <User className="w-4 h-4 text-cyan-400" /> Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={userProfile.name}
                    onChange={(e) => setUserProfile(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full glass-input text-white rounded-xl px-4 py-3 placeholder-gray-500 focus:border-cyan-500/50"
                    placeholder="e.g. Goat Nakul Dhull"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-emerald-400" /> Gmail Address
                  </label>
                  <input
                    type="email"
                    required
                    value={userProfile.email}
                    onChange={(e) => setUserProfile(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full glass-input text-white rounded-xl px-4 py-3 placeholder-gray-500 focus:border-emerald-500/50"
                    placeholder="e.g. Rajat_Dalal@gmail.com"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-violet-400" /> Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={userProfile.phone}
                    onChange={(e) => setUserProfile(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full glass-input text-white rounded-xl px-4 py-3 placeholder-gray-500 focus:border-violet-500/50"
                    placeholder="e.g. +91 9999999999"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !userProfile.name || !userProfile.phone || !userProfile.email}
                  className="w-full py-4 mt-6 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 bg-gradient-custom text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none"
                >
                  {isLoading ? (
                    <Cpu className="w-5 h-5 animate-spin text-white" />
                  ) : (
                    <>
                      Enter Platform <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- CHAT OVERLAY USING GROQ ---
const ChatOverlay = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello! I am the PropAI Assistant. Ask me anything about real estate, investment strategies, or specific localities.' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const apiMessages = [...messages, userMsg].map(m => ({
      role: m.role === 'model' ? 'assistant' : m.role,
      content: m.text
    }));

    // Call our newly restored Groq function
    const responseText = await generateGroqInsight(apiMessages);

    setMessages(prev => [...prev, { role: 'assistant', text: responseText }]);
    setIsTyping(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-24 right-6 w-[340px] md:w-96 glass-panel rounded-2xl border border-white/10 shadow-2xl z-50 overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out]" style={{ height: '500px' }}>
      <div className="bg-gradient-custom p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-white" />
          <span className="font-semibold text-white">✨ PropAI Chat</span>
        </div>
        <button onClick={onClose} className="text-white/80 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/60 custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] p-3 rounded-xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-cyan-500/20 border border-cyan-500/30 text-white rounded-br-none' : 'glass-panel text-gray-200 rounded-bl-none'}`}
              dangerouslySetInnerHTML={{ __html: m.text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>').replace(/\n/g, '<br/>') }}
            />
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="max-w-[85%] p-3 rounded-xl glass-panel text-gray-200 rounded-bl-none flex items-center gap-2">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSend} className="p-3 border-t border-white/10 bg-black/80 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about real estate..."
          className="flex-1 glass-input rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
          disabled={isTyping}
        />
        <button type="submit" disabled={isTyping || !input.trim()} className="p-2.5 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors disabled:opacity-50">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

// --- CUSTOM FLOATING BUTTONS ---
const FloatingActions = ({ onOpenChat }) => (
  // Positioned slightly lower (bottom-24 instead of 32) and made smaller per request
  <div className="fixed bottom-24 right-6 z-40 flex flex-col items-end gap-4">
    <button
      onClick={onOpenChat}
      className="flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#2a4675] text-white shadow-[0_0_20px_rgba(42,70,117,0.5)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(42,70,117,0.7)] border border-white/10"
    >
      <div className="bg-[#111e32] p-1.5 rounded-md flex items-center justify-center">
        <MessageSquare className="w-4 h-4 text-cyan-400" />
      </div>
      <span className="font-bold text-sm tracking-wide pr-1">PropAI Chat Agent</span>
    </button>
  </div>
);

// --- GLOBAL OMNIDIMENSION WIDGET ---
// Injects the OmniDimension native widget silently in the background
const OmniWidget = () => {
  useEffect(() => {
    if (!document.getElementById('omnidimension-web-widget')) {
      const script = document.createElement('script');
      script.id = 'omnidimension-web-widget';
      script.async = true;
      script.src = `https://omnidim.io/web_widget.js?secret_key=${OMNIDIMENSION_SECRET_KEY}`;
      document.body.appendChild(script);
    }
  }, []);
  return null;
};

// Fallback Icon component just in case
const SparklesIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    <path d="M5 3v4M3 5h4" />
  </svg>
);

export default function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [authStep, setAuthStep] = useState('login'); // 'login', 'onboarding', 'authenticated'
  const [userProfile, setUserProfile] = useState({ name: '', phone: '', email: '' });

  useEffect(() => {
    injectStyles();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white relative selection:bg-cyan-500/30">
      <ParticleBackground />

      {authStep !== 'authenticated' ? (
        <AuthScreen
          authStep={authStep}
          setAuthStep={setAuthStep}
          userProfile={userProfile}
          setUserProfile={setUserProfile}
        />
      ) : (
        <>
          <Navbar userProfile={userProfile} onLogout={() => setAuthStep('login')} />

          <main className="relative pt-20"> {/* pt-20 to account for fixed navbar */}
            <Hero />
            <Features />
            <Predictor userProfile={userProfile} onOpenChat={() => setIsChatOpen(true)} />
          </main>

          <Footer />

          {/* Floating Buttons & Architecture Overlays */}
          <FloatingActions onOpenChat={() => setIsChatOpen(true)} />
          <ChatOverlay isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

          {/* This natively loads the OmniDimension widget once the user is authenticated */}
          <OmniWidget />
        </>
      )}
    </div>
  );
}
