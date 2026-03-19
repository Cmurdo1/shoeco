import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Footprints, Palette, ShoppingBag, Wand2, ArrowRight, Sparkles, Globe, ShieldCheck, History, ScrollText, BookOpen } from 'lucide-react';

export default function Home() {
  return (
    <div className="pt-16 min-h-screen bg-[#FDFCF9] dark:bg-[#0A0A0A] text-[#1A1A1A] dark:text-white selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black transition-colors">
      {/* Editorial Hero */}
      <section className="relative min-h-screen flex flex-col justify-center px-4 sm:px-6 lg:px-12 border-b border-black/10 dark:border-white/10">
        <div className="max-w-screen-2xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div className="mb-8 md:mb-0">
                <span className="font-serif italic text-xl mb-4 block text-zinc-400">Est. 2026 — The Future of Footwear</span>
                <h1 className="text-[12vw] md:text-[15vw] font-black leading-[0.8] tracking-tighter uppercase">
                  Sole<br />Craft
                </h1>
              </div>
              <div className="max-w-md text-right">
                <p className="text-xl font-medium leading-tight mb-8">
                  A digital atelier where sneaker culture meets generative intelligence. 
                  Design, archive, and trade the most exclusive silhouettes in the metaverse.
                </p>
                <div className="flex justify-end space-x-4">
                  <Link
                    to="/studio"
                    className="px-8 py-4 bg-black dark:bg-white text-white dark:text-black rounded-full font-bold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all active:scale-95 flex items-center space-x-2"
                  >
                    <span>Enter Studio</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scrolling Marquee */}
        <div className="absolute bottom-0 left-0 w-full overflow-hidden border-t border-black/10 dark:border-white/10 py-4 bg-white dark:bg-[#141414]">
          <div className="flex whitespace-nowrap animate-marquee">
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i} className="text-xs font-black uppercase tracking-[0.3em] mx-12 flex items-center">
                <Sparkles className="w-3 h-3 mr-2" />
                AI-Driven Design Studio • Global Sneaker Exchange • Digital Craftsmanship • Est. 2026
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* History of Soles Section */}
      <section className="py-32 border-b border-black/10 dark:border-white/10">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-6 block">The Archive</span>
              <h2 className="text-6xl md:text-8xl font-serif italic leading-tight mb-8">
                A History <br /> of Soles
              </h2>
              <p className="text-xl text-zinc-500 leading-relaxed mb-12">
                From the first vulcanized rubber soles of the 19th century to the 3D-printed lattices of today, 
                sneaker culture has always been at the intersection of performance and art. 
                SoleCraft honors this legacy by providing the tools to build the next chapter.
              </p>
              <div className="space-y-8">
                {[
                  { year: "1917", event: "The birth of the first mass-produced basketball shoe." },
                  { year: "1985", event: "The silhouette that changed the game forever." },
                  { year: "2026", event: "SoleCraft launches AI-assisted generative design." }
                ].map((item, i) => (
                  <div key={i} className="flex items-start space-x-6 group cursor-default">
                    <span className="text-3xl font-black tracking-tighter group-hover:text-indigo-600 transition-colors">{item.year}</span>
                    <p className="text-zinc-400 font-medium pt-1">{item.event}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="lg:col-span-7 grid grid-cols-2 gap-4">
              <div className="space-y-4 pt-12">
                <div className="aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-[40px] overflow-hidden group">
                  <img 
                    src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&q=80&w=800" 
                    alt="Vintage Sneaker" 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="aspect-square bg-black dark:bg-white rounded-[40px] p-12 flex flex-col justify-end">
                  <Footprints className="text-white dark:text-black w-12 h-12 mb-6" />
                  <h4 className="text-white dark:text-black text-2xl font-bold leading-tight">Crafting the <br /> Future.</h4>
                </div>
              </div>
              <div className="space-y-4">
                <div className="aspect-square bg-indigo-600 rounded-[40px] p-12 flex flex-col justify-between">
                  <span className="text-white/50 font-bold uppercase tracking-widest text-xs">Innovation</span>
                  <p className="text-white text-xl font-medium leading-tight">
                    "Design is not just what it looks like and feels like. Design is how it works."
                  </p>
                </div>
                <div className="aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-[40px] overflow-hidden group">
                  <img 
                    src="https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=800" 
                    alt="Modern Sneaker" 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Artsy Features Section */}
      <section className="py-32 bg-white dark:bg-[#141414]">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col md:flex-row justify-between items-end mb-20">
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-[0.85]">
              The New <br /> Standard
            </h2>
            <p className="max-w-md text-zinc-500 font-medium md:text-right mt-8 md:mt-0">
              We've combined the precision of industrial design with the fluidity of fine art. 
              Every sole is a canvas, every stitch a statement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-black/10 dark:border-white/10">
            {[
              {
                icon: Wand2,
                title: "Generative Art",
                desc: "Our AI doesn't just suggest colors; it understands the emotional resonance of palettes."
              },
              {
                icon: Globe,
                title: "Cultural Exchange",
                desc: "A marketplace built on the principles of curation, not just commerce."
              },
              {
                icon: ShieldCheck,
                title: "Verified Legacy",
                desc: "Every design is cryptographically signed, ensuring your creative legacy is preserved."
              }
            ].map((feature, i) => (
              <div key={i} className="p-12 border-r border-black/10 dark:border-white/10 last:border-r-0 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors group">
                <div className="w-12 h-12 bg-black dark:bg-white rounded-xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  <feature.icon className="text-white dark:text-black w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold mb-4 tracking-tight">{feature.title}</h3>
                <p className="text-zinc-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-4 sm:px-6 lg:px-12">
        <div className="max-w-screen-2xl mx-auto bg-black dark:bg-white rounded-[60px] p-16 md:p-32 text-center relative overflow-hidden group">
          <div className="absolute inset-0 opacity-20 dark:opacity-10 group-hover:opacity-30 dark:group-hover:opacity-20 transition-opacity">
            <div className="grid grid-cols-12 h-full w-full">
              {Array.from({ length: 144 }).map((_, i) => (
                <div key={i} className="border border-white/10 dark:border-black/10" />
              ))}
            </div>
          </div>
          
          <div className="relative z-10">
            <span className="font-serif italic text-white/50 dark:text-black/50 text-2xl mb-8 block">Join the movement</span>
            <h2 className="text-6xl md:text-9xl font-black text-white dark:text-black tracking-tighter mb-12 uppercase leading-[0.85]">
              Craft Your <br /> Legacy
            </h2>
            <Link
              to="/studio"
              className="inline-flex items-center space-x-3 px-12 py-6 bg-white dark:bg-black text-black dark:text-white rounded-full text-xl font-bold hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all active:scale-95"
            >
              <span>Launch Studio</span>
              <ArrowRight className="w-6 h-6" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-black/10 dark:border-white/10 bg-[#FDFCF9] dark:bg-[#0A0A0A] px-4 sm:px-6 lg:px-12">
        <div className="max-w-screen-2xl mx-auto flex flex-col md:flex-row justify-between items-center space-y-8 md:space-y-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center">
              <Footprints className="text-white dark:text-black w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight uppercase">SoleCraft</span>
          </div>
          <div className="flex space-x-12 text-xs font-bold uppercase tracking-widest text-zinc-400">
            <a href="#" className="hover:text-black dark:hover:text-white transition-colors">Archive</a>
            <a href="#" className="hover:text-black dark:hover:text-white transition-colors">Manifesto</a>
            <a href="#" className="hover:text-black dark:hover:text-white transition-colors">Contact</a>
          </div>
          <div className="text-xs font-bold uppercase tracking-widest text-zinc-300 dark:text-zinc-600">
            © 2026 SoleCraft Studio
          </div>
        </div>
      </footer>
    </div>
  );
}
