import React from 'react';
import { Design, Listing } from '../types';
import { motion } from 'motion/react';
import { ShoppingCart, Heart, Share2, User, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DesignCardProps {
  design: Design;
  listing?: Listing;
  showPrice?: boolean;
  onBuy?: () => void;
}

export default function DesignCard({ design, listing, showPrice, onBuy }: DesignCardProps) {
  if (!design) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-[#FDFCF9] dark:bg-[#141414] border border-black/5 dark:border-white/5 overflow-hidden flex flex-col transition-colors"
    >
      {/* Editorial Image Container */}
      <div className="aspect-[4/5] overflow-hidden bg-[#F5F5F0] dark:bg-[#0A0A0A] relative transition-colors">
        <img
          src={design.previewUrl}
          alt={design.name}
          className="w-full h-full object-contain p-8 group-hover:scale-110 transition-transform duration-700 ease-out"
          referrerPolicy="no-referrer"
        />
        
        {/* Status Badge */}
        <div className="absolute top-4 left-4">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-black dark:bg-white text-white dark:text-black px-3 py-1 transition-colors">
            {listing ? 'Available' : 'Archive'}
          </span>
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/0 dark:bg-white/0 group-hover:bg-black/5 dark:group-hover:bg-white/5 transition-colors duration-500" />
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <div className="space-y-1">
            <h3 className="text-xl font-black tracking-tighter uppercase leading-none dark:text-white">{design.name}</h3>
            <p className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
              ID: {design.id?.slice(0, 8) || 'ARCHIVE'}
            </p>
          </div>
          {showPrice && listing && (
            <div className="text-right">
              <span className="text-lg font-serif italic dark:text-white">${listing.price}</span>
            </div>
          )}
        </div>

        <div className="mt-auto pt-6 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden transition-colors">
              <div className="w-full h-full bg-black/10 dark:bg-white/10 flex items-center justify-center transition-colors">
                <User className="w-3 h-3 text-zinc-400 dark:text-zinc-500" />
              </div>
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {listing ? listing.sellerName : 'SoleCraft Original'}
            </span>
          </div>

          {onBuy ? (
            <button
              onClick={onBuy}
              className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors dark:text-white"
            >
              <span>{showPrice ? 'Acquire' : 'View'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          ) : (
            <Link
              to="/studio"
              className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors dark:text-white"
            >
              <span>Remix</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}
