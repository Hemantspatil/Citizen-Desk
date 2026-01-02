import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Home = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    { question: "What is Citizen Desk?", answer: "Citizen Desk is a platform for reporting civic issues like potholes and garbage to local authorities for quick resolution." },
    { question: "How do I report an issue?", answer: "Simply sign up, click 'Report Issue', upload a photo, and add the location. It takes less than a minute." },
    { question: "Is it free to use?", answer: "Yes! Citizen Desk is completely free for all citizens to helping improve their community." },
    { question: "Can I track my report?", answer: "Absolutely. You will receive real-time updates on your dashboard as the status changes from Pending to Resolved." },
  ];

  // Animation Variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  return (
    <div className="font-sans bg-slate-50 text-slate-600 min-h-screen selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      
      {/* --- HERO SECTION --- */}
      <section className="relative pt-32 pb-32 px-6 lg:px-8 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
        
        {/* Text Content */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="md:w-1/2 text-left z-10"
        >
          <div className="inline-block px-3 py-1 mb-6 text-xs font-semibold tracking-wider text-emerald-600 uppercase bg-emerald-100 rounded-full border border-emerald-200">
            v1.0 Live Beta
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 leading-tight mb-6">
            Report Local Issues. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-cyan-600">
              Make It Better.
            </span>
          </h1>
          <p className="text-lg text-slate-600 mb-8 max-w-lg leading-relaxed">
            Citizen Desk connects you directly to city services. Report potholes, broken lights, and garbage issues in seconds.
          </p>
          
          <div className="flex flex-wrap gap-4">
            {!user ? (
              <>
                <Link to="/register" className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30 flex items-center gap-2">
                  Get Started <span>→</span>
                </Link>
                <Link to="/login" className="px-8 py-4 rounded-xl font-bold text-slate-700 border border-slate-300 hover:bg-white hover:border-slate-400 transition-all bg-white shadow-sm">
                  Watch Demo
                </Link>
              </>
            ) : (
              <Link to="/dashboard" className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-emerald-600/20">
                Go to Dashboard
              </Link>
            )}
          </div>
        </motion.div>

        {/* Hero Image (Floating) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="md:w-1/2 relative"
        >
          <motion.div 
            animate={{ y: [0, -15, 0] }}
            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            className="relative z-10"
          >
            {/* Soft gradient glow behind image */}
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-300 to-cyan-300 rounded-2xl blur opacity-40"></div>
            <img 
              src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
              alt="Dashboard Preview" 
              className="relative rounded-2xl shadow-2xl border border-slate-200 w-full object-cover bg-white"
            />
          </motion.div>
          
          {/* Decorative Blob - Lightened */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-200/40 rounded-full blur-[100px] -z-0 pointer-events-none"></div>
        </motion.div>

      </section>

      {/* --- FEATURES SECTION --- */}
      <section className="py-24 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
          >
            <span className="text-emerald-600 font-bold tracking-wider uppercase text-xs bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">Features</span>
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mt-4 mb-6">Everything you need to <br/> improve your community</h2>
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-8 text-left mt-16"
          >
            {[
              { title: "Report Issues", icon: "📸", desc: "Easily report problems with photos and GPS location." },
              { title: "Track Progress", icon: "📊", desc: "Follow the status of your reports in real-time." },
              { title: "Civic Impact", icon: "🏙️", desc: "Prioritize issues that matter most to your area." }
            ].map((feature, idx) => (
              <motion.div 
                key={idx}
                variants={fadeInUp}
                className="bg-slate-50 p-8 rounded-3xl border border-slate-200 hover:border-emerald-300 transition-colors duration-300 group hover:shadow-lg"
              >
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-sm group-hover:scale-110 transition-transform border border-slate-100">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* --- HOW IT WORKS --- */}
      <section className="py-24 bg-slate-50 relative overflow-hidden border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900">How it works</h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-12 relative">
             {/* Line Connector */}
            <div className="hidden md:block absolute top-12 left-0 w-full h-0.5 bg-gradient-to-r from-slate-200 via-emerald-300 to-slate-200"></div>

            {[
              { step: "01", title: "Report", desc: "Take a photo & submit details." },
              { step: "02", title: "Review", desc: "City verifies & assigns tasks." },
              { step: "03", title: "Resolve", desc: "Get notified with proof of fix." }
            ].map((item, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="relative z-10 bg-white p-8 rounded-3xl border border-slate-200 text-center hover:-translate-y-2 transition-transform duration-500 shadow-lg shadow-slate-200/50"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center text-xl font-bold text-white mb-6 mx-auto shadow-lg shadow-emerald-500/30">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-slate-600">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FAQ SECTION --- */}
      <section className="py-24 bg-white border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-6">
          <motion.div 
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Common Questions</h2>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden"
              >
                <button 
                  onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                  className="w-full flex justify-between items-center p-6 text-left focus:outline-none hover:bg-slate-100 transition-colors"
                >
                  <span className="text-slate-900 font-medium">{faq.question}</span>
                  <span className={`text-emerald-500 transform transition-transform duration-300 ${openFaq === index ? 'rotate-180' : ''}`}>
                    ▼
                  </span>
                </button>
                <AnimatePresence>
                  {openFaq === index && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 text-slate-600 text-sm leading-relaxed border-t border-slate-200 pt-4 bg-white">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-slate-50 border-t border-slate-200 py-12 text-center relative z-10">
        <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">Citizen Desk</h2>
        <p className="text-slate-500 mb-8">Building better communities, together.</p>
        <p className="text-slate-400 text-xs mt-8">&copy; 2025 Citizen Desk. MERN Stack Project.</p>
      </footer>

    </div>
  );
};

export default Home;