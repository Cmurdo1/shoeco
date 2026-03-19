import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Listing, Design } from '../types';
import DesignCard from './DesignCard';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, ShoppingBag } from 'lucide-react';

export default function Marketplace() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [designs, setDesigns] = useState<Record<string, Design>>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'listings'), where('status', '==', 'active'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newListings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing));
      setListings(newListings);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (listings.length === 0) return;
    
    const designIds = [...new Set(listings.map(l => l.designId))];
    const q = query(collection(db, 'designs'), where('id', 'in', designIds));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newDesigns: Record<string, Design> = {};
      snapshot.docs.forEach(doc => {
        newDesigns[doc.id] = { id: doc.id, ...doc.data() } as Design;
      });
      setDesigns(newDesigns);
    });

    return () => unsubscribe();
  }, [listings]);

  const filteredListings = listings.filter(l => {
    const design = designs[l.designId];
    return design?.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleBuy = async (listing: Listing) => {
    if (!auth.currentUser) {
      alert('Please sign in to acquire this silhouette.');
      return;
    }

    try {
      await addDoc(collection(db, 'orders'), {
        buyerId: auth.currentUser.uid,
        sellerId: listing.sellerId,
        designId: listing.designId,
        listingId: listing.id,
        price: listing.price,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      alert('Acquisition request submitted. Check your profile for status.');
    } catch (error) {
      console.error('Purchase failed:', error);
      alert('Failed to initiate acquisition.');
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-[#FDFCF9] dark:bg-[#0A0A0A] text-black dark:text-white transition-colors">
      {/* Editorial Header */}
      <header className="py-20 px-4 sm:px-6 lg:px-12 border-b border-black/5 dark:border-white/5">
        <div className="max-w-screen-2xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-black dark:bg-white rounded-full" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Current Collection</span>
              </div>
              <h1 className="text-7xl md:text-9xl font-black tracking-tighter uppercase leading-[0.8]">
                The<br />Market
              </h1>
            </div>
            <div className="max-w-md w-full">
              <div className="relative group">
                <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-300 dark:text-zinc-600 group-focus-within:text-black dark:group-focus-within:text-white transition-colors" />
                <input
                  type="text"
                  placeholder="SEARCH_ARCHIVE..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent border-b border-black/10 dark:border-white/10 py-4 pl-8 text-sm font-black uppercase tracking-widest focus:border-black dark:focus:border-white outline-none transition-all text-black dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Catalog Grid */}
      <main className="px-4 sm:px-6 lg:px-12 py-12">
        <div className="max-w-screen-2xl mx-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-40 space-y-4">
              <div className="w-12 h-12 border-4 border-black dark:border-white border-t-transparent dark:border-t-transparent rounded-full animate-spin" />
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Synchronizing Archive...</span>
            </div>
          ) : filteredListings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
              <AnimatePresence mode="popLayout">
                {filteredListings.map((listing) => (
                  <DesignCard
                    key={listing.id}
                    design={designs[listing.designId]}
                    listing={listing}
                    showPrice
                    onBuy={() => handleBuy(listing)}
                  />
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-40">
              <p className="text-2xl font-serif italic text-zinc-400">No silhouettes found in current archive.</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer Meta */}
      <footer className="py-12 px-4 sm:px-6 lg:px-12 border-t border-black/5 dark:border-white/5">
        <div className="max-w-screen-2xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center space-x-8">
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
              Total Items: <span className="text-black dark:text-white">{listings.length}</span>
            </div>
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
              Status: <span className="text-emerald-600">Live</span>
            </div>
          </div>
          <div className="text-[10px] font-mono text-zinc-300">
            © 2026 SOLECRAFT_SYSTEMS_GLOBAL
          </div>
        </div>
      </footer>
    </div>
  );
}
