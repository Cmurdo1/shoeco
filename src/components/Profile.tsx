import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Design, Listing, Order, UserProfile } from '../types';
import DesignCard from './DesignCard';
import { motion, AnimatePresence } from 'motion/react';
import { Palette, ShoppingBag, Plus, Settings, LogOut, Package, Store, User as UserIcon, CheckCircle2, Truck, Clock, XCircle } from 'lucide-react';
import { signOut } from 'firebase/auth';

type Tab = 'designs' | 'listings' | 'orders' | 'settings';

export default function Profile() {
  const [user] = useAuthState(auth);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('designs');
  const [isListing, setIsListing] = useState<string | null>(null);
  const [price, setPrice] = useState('99');
  
  // Settings form state
  const [sellerName, setSellerName] = useState('');
  const [sellerBio, setSellerBio] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  useEffect(() => {
    if (!user) return;

    // Fetch/Create Profile
    const profileRef = doc(db, 'users', user.uid);
    const unsubProfile = onSnapshot(profileRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        setProfile(data);
        setSellerName(data.sellerName || '');
        setSellerBio(data.sellerBio || '');
      } else {
        // Initialize profile if it doesn't exist
        const newProfile: UserProfile = {
          uid: user.uid,
          displayName: user.displayName || 'Anonymous',
          email: user.email || '',
          photoURL: user.photoURL || '',
          createdAt: new Date().toISOString(),
        };
        setDoc(profileRef, newProfile);
      }
    });

    // Fetch Designs
    const qDesigns = query(collection(db, 'designs'), where('ownerId', '==', user.uid));
    const unsubDesigns = onSnapshot(qDesigns, (snapshot) => {
      setDesigns(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Design)));
      setLoading(false);
    });

    // Fetch Listings
    const qListings = query(collection(db, 'listings'), where('sellerId', '==', user.uid));
    const unsubListings = onSnapshot(qListings, (snapshot) => {
      setListings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing)));
    });

    // Fetch Orders (where user is buyer OR seller)
    const qOrders = query(collection(db, 'orders'), where('buyerId', '==', user.uid));
    const unsubOrders = onSnapshot(qOrders, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
    });

    return () => {
      unsubProfile();
      unsubDesigns();
      unsubListings();
      unsubOrders();
    };
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsUpdatingProfile(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        sellerName,
        sellerBio,
      });
      alert('Profile updated!');
    } catch (error) {
      console.error('Update failed:', error);
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleListForSale = async (designId: string) => {
    if (!user || !profile) return;
    const design = designs.find(d => d.id === designId);
    if (!design) return;

    try {
      await addDoc(collection(db, 'listings'), {
        designId,
        sellerId: user.uid,
        sellerName: profile.sellerName || user.displayName || 'Anonymous',
        name: design.name,
        previewUrl: design.previewUrl,
        price: parseFloat(price),
        status: 'active',
        createdAt: serverTimestamp(),
      });
      setIsListing(null);
      alert('Design listed for sale!');
    } catch (error) {
      console.error('Listing failed:', error);
    }
  };

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'pending': return <Clock className="w-5 h-5 text-amber-500" />;
      case 'processing': return <Settings className="w-5 h-5 text-blue-500 animate-spin-slow" />;
      case 'shipped': return <Truck className="w-5 h-5 text-indigo-500" />;
      case 'delivered': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'cancelled': return <XCircle className="w-5 h-5 text-red-500" />;
    }
  };

  if (!user) {
    return (
      <div className="pt-32 flex flex-col items-center justify-center min-h-screen bg-zinc-50 dark:bg-[#0A0A0A] px-4 transition-colors">
        <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-900 rounded-2xl flex items-center justify-center mb-4 transition-colors">
          <UserIcon className="w-8 h-8 text-zinc-400 dark:text-zinc-600" />
        </div>
        <h3 className="text-xl font-bold mb-2 dark:text-white">Please sign in to view your profile</h3>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'designs', label: 'Designs', icon: Palette },
    { id: 'listings', label: 'Listings', icon: Store },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="pt-20 min-h-screen bg-[#FDFCF9] dark:bg-[#0A0A0A] pb-20 text-black dark:text-white transition-colors">
      {/* Mobile Header */}
      <div className="bg-white dark:bg-[#141414] border-b border-black/5 dark:border-white/5 px-6 py-10 md:hidden transition-colors">
        <div className="flex items-center space-x-6">
          <img
            src={user.photoURL || ''}
            alt={user.displayName || ''}
            className="w-20 h-20 rounded-full border border-black/10 dark:border-white/10 shadow-xl"
            referrerPolicy="no-referrer"
          />
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tighter uppercase leading-none">{user.displayName}</h1>
            <p className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{user.email}</p>
          </div>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 mt-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar / Tab Navigation */}
          <div className="w-full lg:w-80 space-y-8">
            <div className="hidden lg:block bg-white dark:bg-[#141414] border border-black/5 dark:border-white/5 p-10 text-center space-y-6 transition-colors">
              <img
                src={user.photoURL || ''}
                alt={user.displayName || ''}
                className="w-32 h-32 rounded-full border border-black/10 dark:border-white/10 shadow-2xl mx-auto"
                referrerPolicy="no-referrer"
              />
              <div className="space-y-2">
                <h2 className="text-2xl font-black tracking-tighter uppercase leading-none">{user.displayName}</h2>
                <p className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{user.email}</p>
              </div>
              <div className="pt-6 border-t border-black/5 dark:border-white/5 grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <div className="text-xl font-serif italic">{designs.length}</div>
                  <div className="text-[8px] font-black uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Designs</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xl font-serif italic">{listings.length}</div>
                  <div className="text-[8px] font-black uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Listings</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xl font-serif italic">{orders.length}</div>
                  <div className="text-[8px] font-black uppercase tracking-widest text-zinc-400 dark:text-zinc-500">Orders</div>
                </div>
              </div>
            </div>

            <div className="flex lg:flex-col overflow-x-auto lg:overflow-visible pb-4 lg:pb-0 gap-px bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 no-scrollbar transition-colors">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-4 px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap flex-1 lg:flex-none ${
                    activeTab === tab.id
                      ? 'bg-black dark:bg-white text-white dark:text-black'
                      : 'bg-white dark:bg-[#141414] text-zinc-400 dark:text-zinc-500 hover:text-black dark:hover:text-white'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
              <button
                onClick={() => signOut(auth)}
                className="flex items-center space-x-4 px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-red-500 bg-white dark:bg-[#141414] hover:bg-red-50 dark:hover:bg-red-900/20 transition-all whitespace-nowrap flex-1 lg:flex-none"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                {activeTab === 'designs' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-px bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 transition-colors">
                    {designs.map((design) => (
                      <div key={design.id} className="bg-[#FDFCF9] dark:bg-[#141414] flex flex-col transition-colors">
                        <DesignCard design={design} />
                        <div className="p-6 pt-0 mt-auto">
                          <button
                            onClick={() => setIsListing(design.id)}
                            disabled={listings.some(l => l.designId === design.id)}
                            className={`w-full py-5 text-[10px] font-black uppercase tracking-widest transition-all border ${
                              listings.some(l => l.designId === design.id)
                                ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50 cursor-default'
                                : 'bg-white dark:bg-[#141414] border-black/10 dark:border-white/10 hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black'
                            }`}
                          >
                            {listings.some(l => l.designId === design.id) ? 'Active Listing' : 'List for Sale'}
                          </button>
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={() => window.location.href = '/studio'}
                      className="aspect-[4/5] flex flex-col items-center justify-center bg-white dark:bg-[#141414] border border-black/5 dark:border-white/5 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all group"
                    >
                      <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <Plus className="w-8 h-8 text-zinc-400 dark:text-zinc-500" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:text-zinc-500">New Silhouette</span>
                    </button>
                  </div>
                )}

                {activeTab === 'listings' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-px bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 transition-colors">
                    {listings.map((listing) => {
                      const design = designs.find(d => d.id === listing.designId);
                      return design ? (
                        <DesignCard key={listing.id} design={design} listing={listing} showPrice />
                      ) : null;
                    })}
                    {listings.length === 0 && (
                      <div className="col-span-full py-40 text-center bg-white dark:bg-[#141414] border border-black/5 dark:border-white/5 transition-colors">
                        <Store className="w-16 h-16 text-zinc-200 dark:text-zinc-800 mx-auto mb-6" />
                        <p className="text-2xl font-serif italic text-zinc-400 dark:text-zinc-500">No active listings in archive.</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'orders' && (
                  <div className="space-y-px bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 transition-colors">
                    {orders.map((order) => (
                      <div key={order.id} className="bg-white dark:bg-[#141414] p-8 flex flex-col md:flex-row md:items-center justify-between gap-8 transition-colors">
                        <div className="flex items-center space-x-8">
                          <div className="w-24 h-24 bg-zinc-50 dark:bg-zinc-900 overflow-hidden border border-black/5 dark:border-white/5">
                            <img src={order.previewUrl} alt={order.designName} className="w-full h-full object-contain p-2" />
                          </div>
                          <div className="space-y-2">
                            <div className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Order #{order.id.slice(0, 8)}</div>
                            <h4 className="text-xl font-black tracking-tighter uppercase">{order.designName}</h4>
                            <div className="text-lg font-serif italic">${order.price}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4 px-6 py-3 bg-zinc-50 dark:bg-zinc-900 border border-black/5 dark:border-white/5">
                          {getStatusIcon(order.status)}
                          <span className="text-[10px] font-black uppercase tracking-widest">{order.status}</span>
                        </div>
                      </div>
                    ))}
                    {orders.length === 0 && (
                      <div className="py-40 text-center bg-white dark:bg-[#141414] border border-black/5 dark:border-white/5 transition-colors">
                        <Package className="w-16 h-16 text-zinc-200 dark:text-zinc-800 mx-auto mb-6" />
                        <p className="text-2xl font-serif italic text-zinc-400 dark:text-zinc-500">No acquisition history found.</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'settings' && (
                  <div className="bg-white dark:bg-[#141414] border border-black/5 dark:border-white/5 p-12 max-w-3xl transition-colors">
                    <div className="space-y-2 mb-12">
                      <h3 className="text-4xl font-black tracking-tighter uppercase">Curator Profile</h3>
                      <p className="text-zinc-400 dark:text-zinc-500 text-sm">Manage your public identity within the SoleCraft ecosystem.</p>
                    </div>
                    <form onSubmit={handleUpdateProfile} className="space-y-10">
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:text-zinc-500 block">Curator Name</label>
                        <input
                          type="text"
                          value={sellerName}
                          onChange={(e) => setSellerName(e.target.value)}
                          className="w-full bg-transparent border-b border-black/10 dark:border-white/10 py-4 text-xl font-black uppercase tracking-tighter focus:border-black dark:focus:border-white outline-none transition-all"
                          placeholder="ENTER_BRAND_NAME..."
                        />
                      </div>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:text-zinc-500 block">Curator Statement</label>
                        <textarea
                          value={sellerBio}
                          onChange={(e) => setSellerBio(e.target.value)}
                          rows={4}
                          className="w-full bg-transparent border-b border-black/10 dark:border-white/10 py-4 text-lg font-serif italic focus:border-black dark:focus:border-white outline-none transition-all resize-none"
                          placeholder="Define your aesthetic legacy..."
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isUpdatingProfile}
                        className="w-full py-6 bg-black dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-[0.3em] hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all disabled:opacity-50"
                      >
                        {isUpdatingProfile ? 'Synchronizing...' : 'Update Curator Record'}
                      </button>
                    </form>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Listing Modal */}
      <AnimatePresence>
        {isListing && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsListing(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-xl p-16 shadow-2xl border border-black/10"
            >
              <div className="space-y-2 mb-12">
                <h3 className="text-4xl font-black tracking-tighter uppercase dark:text-black">Market Entry</h3>
                <p className="text-zinc-400 text-sm">Define the acquisition value for this silhouette.</p>
              </div>
              
              <div className="space-y-12">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block">Acquisition Value (USD)</label>
                  <div className="relative">
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 text-4xl font-serif italic text-zinc-300">$</span>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full pl-10 py-6 bg-transparent border-b border-black/10 text-6xl font-black tracking-tighter focus:border-black outline-none dark:text-black"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={() => setIsListing(null)}
                    className="flex-1 py-6 border border-black/10 text-[10px] font-black uppercase tracking-widest hover:bg-zinc-50 transition-all dark:text-black"
                  >
                    Abort
                  </button>
                  <button
                    onClick={() => handleListForSale(isListing)}
                    className="flex-1 py-6 bg-black text-white text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all"
                  >
                    Confirm Entry
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
