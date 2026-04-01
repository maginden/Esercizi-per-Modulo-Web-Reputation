/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Heart, 
  MessageCircle, 
  Bookmark, 
  Send, 
  MoreHorizontal, 
  CheckCircle2, 
  Award, 
  MapPin, 
  LayoutGrid,
  PlaySquare,
  UserSquare2,
  Loader2,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

// --- Types ---

interface Comment {
  user: string;
  text: string;
  time: string;
}

interface Post {
  id: number;
  imageUrl: string;
  likes: number;
  comments: Comment[];
  caption: string;
  isProfessional?: boolean;
}

interface ProfileData {
  username: string;
  fullName: string;
  followers: string;
  following: string;
  postsCount: number;
  bio: string;
  avatarUrl: string;
  isVerified: boolean;
  posts: Post[];
  highlights: { title: string; icon: string }[];
  certifications?: string[];
  location?: string;
}

// --- Initial Data (Placeholders) ---

const INITIAL_PROFILE_A: ProfileData = {
  username: "fitlife.marta",
  fullName: "Marta | Fitness Coach",
  followers: "42K",
  following: "1.2K",
  postsCount: 482,
  bio: "Trasforma il tuo corpo in 30 giorni ⏳✨\nWellness • Lifestyle • Motivation\n📍 Milan",
  avatarUrl: "https://picsum.photos/seed/marta/200/200",
  isVerified: true,
  highlights: [
    { title: "Results 🌟", icon: "⭐" },
    { title: "Workouts 💪", icon: "💪" },
    { title: "Discounts 💸", icon: "💸" },
    { title: "Nutrition 🥗", icon: "🥗" },
    { title: "About Me", icon: "👤" }
  ],
  posts: Array.from({ length: 6 }).map((_, i) => ({
    id: i,
    imageUrl: `https://picsum.photos/seed/marta-post-${i}/600/600`,
    likes: 1200 + Math.floor(Math.random() * 100),
    caption: i === 0 ? "Focus on your goals! 🚀 #fitness #motivation #fitlife" : "New workout routine out now! Link in bio. 🔥",
    comments: [
      { user: "user1", text: "Top! 🔥", time: "2h" },
      { user: "user2", text: "Bellissima 😍", time: "3h" },
      { user: "user3", text: "🔥🔥🔥", time: "5h" },
      { user: "user4", text: "Adoro! 💖", time: "1d" }
    ]
  }))
};

const INITIAL_PROFILE_B: ProfileData = {
  username: "coach.luca_pt",
  fullName: "Coach Luca | Personal Trainer",
  followers: "6.8K",
  following: "542",
  postsCount: 836,
  bio: "Personal Trainer certificato | Laurea in Scienze Motororie 🎓 |\nCostruiamo basi solide 🏋️‍♂️",
  avatarUrl: "https://picsum.photos/seed/luca/200/200",
  isVerified: true,
  location: "Iron Gym, Milano",
  highlights: [
    { title: "Technique", icon: "🏋️" },
    { title: "Clients", icon: "👥" },
    { title: "My Degree", icon: "📜" },
    { title: "Workouts", icon: "💪" },
    { title: "Nutrition", icon: "🍱" }
  ],
  posts: Array.from({ length: 6 }).map((_, i) => ({
    id: i,
    imageUrl: `https://picsum.photos/seed/luca-post-${i}/600/600`,
    likes: 400 + Math.floor(Math.random() * 50),
    caption: i === 0 
      ? "Oggi parliamo di biomeccanica dello squat. Molti pensano che le ginocchia non debbano superare le punte, ma la realtà è più complessa..." 
      : "Risultato incredibile di Marco dopo 3 mesi di lavoro costante. Non solo estetica, ma salute!",
    comments: [
      { user: "mariorossi90", text: "Grande Luca! Consigli top sullo squat! 🙌", time: "5h" },
      { user: "fitjessica_", text: "Veramente utili questi video tecnica, grazie mille! 🙏", time: "7h" }
    ]
  }))
};

// --- Components ---

const ProfileHeader = ({ profile }: { profile: ProfileData }) => (
  <div className="px-4 pt-6 pb-4 md:px-0">
    <div className="flex items-start gap-6 md:gap-12">
      <div className="relative">
        <div className="w-20 h-20 md:w-36 md:h-36 rounded-full p-1 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600">
          <img 
            src={profile.avatarUrl} 
            alt={profile.username}
            className="w-full h-full rounded-full border-2 border-white object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>

      <div className="flex-1">
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-light">{profile.username}</h2>
            {profile.isVerified && <CheckCircle2 className="w-5 h-5 text-blue-500 fill-blue-500" />}
          </div>
          <div className="flex gap-2">
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-1.5 rounded-lg text-sm font-semibold transition-colors">
              Segui
            </button>
            <button className="bg-gray-100 hover:bg-gray-200 px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors">
              Messaggio
            </button>
          </div>
        </div>

        <div className="hidden md:flex gap-10 mb-4">
          <div><span className="font-semibold">{profile.postsCount}</span> post</div>
          <div><span className="font-semibold">{profile.followers}</span> follower</div>
          <div><span className="font-semibold">{profile.following}</span> seguiti</div>
        </div>

        <div className="hidden md:block">
          <h1 className="font-semibold mb-1">{profile.fullName}</h1>
          <p className="whitespace-pre-line text-sm">{profile.bio}</p>
          {profile.location && (
            <div className="flex items-center gap-1 text-blue-900 text-sm mt-2 font-medium">
              <MapPin className="w-3 h-3" />
              {profile.location}
            </div>
          )}
        </div>
      </div>
    </div>

    <div className="mt-6 md:hidden">
      <h1 className="font-semibold mb-1">{profile.fullName}</h1>
      <p className="whitespace-pre-line text-sm">{profile.bio}</p>
      {profile.location && (
        <div className="flex items-center gap-1 text-blue-900 text-sm mt-2 font-medium">
          <MapPin className="w-3 h-3" />
          {profile.location}
        </div>
      )}
    </div>

    <div className="flex justify-around py-3 border-t border-gray-100 mt-6 md:hidden">
      <div className="text-center">
        <div className="font-semibold">{profile.postsCount}</div>
        <div className="text-gray-500 text-sm">post</div>
      </div>
      <div className="text-center">
        <div className="font-semibold">{profile.followers}</div>
        <div className="text-gray-500 text-sm">follower</div>
      </div>
      <div className="text-center">
        <div className="font-semibold">{profile.following}</div>
        <div className="text-gray-500 text-sm">seguiti</div>
      </div>
    </div>
  </div>
);

const Highlights = ({ highlights }: { highlights: ProfileData['highlights'] }) => (
  <div className="flex gap-4 px-4 md:px-0 py-4 overflow-x-auto no-scrollbar">
    {highlights.map((h, i) => (
      <div key={i} className="flex flex-col items-center gap-1 flex-shrink-0">
        <div className="w-14 h-14 md:w-20 md:h-20 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-2xl">
          {h.icon}
        </div>
        <span className="text-[10px] md:text-xs font-medium uppercase tracking-wider text-center w-16 md:w-20 truncate">{h.title}</span>
      </div>
    ))}
  </div>
);

const PostGrid = ({ posts, onPostClick }: { posts: Post[], onPostClick: (post: Post) => void }) => (
  <div className="grid grid-cols-3 gap-1 md:gap-8 mt-4">
    {posts.map((post) => (
      <div 
        key={post.id} 
        className="aspect-square relative group cursor-pointer overflow-hidden bg-gray-200"
        onClick={() => onPostClick(post)}
      >
        <img 
          src={post.imageUrl} 
          alt="Post" 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6 text-white font-bold">
          <div className="flex items-center gap-1">
            <Heart className="w-6 h-6 fill-white" />
            {post.likes}
          </div>
          <div className="flex items-center gap-1">
            <MessageCircle className="w-6 h-6 fill-white" />
            {post.comments.length}
          </div>
        </div>
      </div>
    ))}
  </div>
);

const PostModal = ({ post, profile, onClose }: { post: Post, profile: ProfileData, onClose: () => void }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-10 bg-black/80 backdrop-blur-sm" onClick={onClose}>
    <div 
      className="bg-white w-full max-w-5xl h-full max-h-[800px] rounded-lg overflow-hidden flex flex-col md:flex-row"
      onClick={e => e.stopPropagation()}
    >
      <div className="flex-1 bg-black flex items-center justify-center">
        <img 
          src={post.imageUrl} 
          alt="Post" 
          className="max-w-full max-h-full object-contain"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="w-full md:w-[400px] flex flex-col bg-white border-l border-gray-200">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={profile.avatarUrl} className="w-8 h-8 rounded-full object-cover" alt="" referrerPolicy="no-referrer" />
            <span className="font-semibold text-sm">{profile.username}</span>
          </div>
          <MoreHorizontal className="w-5 h-5 cursor-pointer" />
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="flex gap-3">
            <img src={profile.avatarUrl} className="w-8 h-8 rounded-full object-cover flex-shrink-0" alt="" referrerPolicy="no-referrer" />
            <div>
              <span className="font-semibold text-sm mr-2">{profile.username}</span>
              <span className="text-sm whitespace-pre-line">{post.caption}</span>
            </div>
          </div>

          <div className="space-y-4 pt-4">
            {post.comments.map((c, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center text-xs font-bold">
                  {c.user[0].toUpperCase()}
                </div>
                <div>
                  <span className="font-semibold text-sm mr-2">{c.user}</span>
                  <span className="text-sm">{c.text}</span>
                  <div className="text-xs text-gray-400 mt-1">{c.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <div className="flex gap-4">
              <Heart className="w-6 h-6 cursor-pointer hover:text-gray-500" />
              <MessageCircle className="w-6 h-6 cursor-pointer hover:text-gray-500" />
              <Send className="w-6 h-6 cursor-pointer hover:text-gray-500" />
            </div>
            <Bookmark className="w-6 h-6 cursor-pointer hover:text-gray-500" />
          </div>
          <div className="font-semibold text-sm mb-1">{post.likes} piace</div>
          <div className="text-[10px] text-gray-400 uppercase tracking-wide">1 APRILE 2026</div>
        </div>
      </div>
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  const [activeProfile, setActiveProfile] = useState<'A' | 'B'>('A');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [profileA, setProfileA] = useState<ProfileData>(INITIAL_PROFILE_A);
  const [profileB, setProfileB] = useState<ProfileData>(INITIAL_PROFILE_B);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState("");

  const generateRealisticImages = useCallback(async () => {
    setIsGenerating(true);
    setGenProgress("Inizializzazione AI...");
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = "gemini-2.5-flash-image";

      const generateImage = async (prompt: string) => {
        const response = await ai.models.generateContent({
          model,
          contents: { parts: [{ text: prompt }] },
        });
        
        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
          }
        }
        return null;
      };

      // Marta's Images
      setGenProgress("Generazione profilo Marta...");
      const martaAvatar = await generateImage("A beautiful fitness coach woman with long brown hair, wearing a terracotta sports bra, smiling, sunset beach background, high quality photography, instagram style profile picture.");
      const martaPost1 = await generateImage("Fitness woman in a gym wearing black and white sportswear, standing next to dumbbells, professional lighting, high quality, instagram post, fitlife.marta style.");
      const martaPost2 = await generateImage("A colorful acai bowl with fruits and nuts on a wooden table, top view, bright lighting, aesthetic food photography, healthy lifestyle.");
      const martaPost3 = await generateImage("Woman doing yoga/stretching on a cliff overlooking the ocean at sunset, cinematic lighting, peaceful fitness vibe.");
      const martaPost4 = await generateImage("Close up of a luxury watch and fitness tracker on a woman's wrist, gym background, blurred dumbbells, professional fitness photography.");
      const martaPost5 = await generateImage("A professional studio portrait of a fitness coach in athletic gear, smiling, clean background, high end fitness marketing style.");
      const martaPost6 = await generateImage("Healthy green smoothie on a marble counter next to a gym bag, bright airy lighting, wellness aesthetic.");

      if (martaAvatar) {
        setProfileA(prev => ({
          ...prev,
          avatarUrl: martaAvatar,
          posts: prev.posts.map((p, i) => ({
            ...p,
            imageUrl: [martaPost1, martaPost2, martaPost3, martaPost4, martaPost5, martaPost6][i] || p.imageUrl
          }))
        }));
      }

      // Luca's Images
      setGenProgress("Generazione profilo Luca...");
      const lucaAvatar = await generateImage("A professional male personal trainer in his 30s, short hair, beard, wearing a grey gym t-shirt with a small logo 'GYMX', smiling in a gym setting, holding a stopwatch, profile picture.");
      const lucaPost1 = await generateImage("A man performing a perfect squat in a gym, side view, technical gym setting, realistic lighting, coaching style post.");
      const lucaPost2 = await generateImage("Before and after transformation photo of a man's torso, side by side, realistic gym lighting, professional fitness coaching result.");
      const lucaPost3 = await generateImage("Healthy meal prep containers with chicken, broccoli, and sweet potatoes, realistic food photography, fitness nutrition.");
      const lucaPost4 = await generateImage("A personal trainer explaining a movement to a client in a gym, professional coaching atmosphere, candid gym photography.");
      const lucaPost5 = await generateImage("Close up of heavy dumbbells on a gym floor, industrial gym aesthetic, raw fitness vibe.");
      const lucaPost6 = await generateImage("A degree certificate in 'Scienze Motorie' framed on a wall, professional setting, academic fitness background.");

      if (lucaAvatar) {
        setProfileB(prev => ({
          ...prev,
          avatarUrl: lucaAvatar,
          posts: prev.posts.map((p, i) => ({
            ...p,
            imageUrl: [lucaPost1, lucaPost2, lucaPost3, lucaPost4, lucaPost5, lucaPost6][i] || p.imageUrl
          }))
        }));
      }

      setGenProgress("Completato!");
    } catch (error) {
      console.error("Image generation failed:", error);
      setGenProgress("Errore durante la generazione.");
    } finally {
      setTimeout(() => setIsGenerating(false), 2000);
    }
  }, []);

  const profile = activeProfile === 'A' ? profileA : profileB;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 px-4 py-2">
        <div className="max-w-5xl mx-auto w-full flex items-center justify-between">
          <div className="text-xl font-bold tracking-tighter italic">Instagram</div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex gap-2">
              <button 
                onClick={() => setActiveProfile('A')}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  activeProfile === 'A' 
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                @fitlife.marta
              </button>
              <button 
                onClick={() => setActiveProfile('B')}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  activeProfile === 'B' 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                @coach.luca_pt
              </button>
            </div>

            <button 
              onClick={generateRealisticImages}
              disabled={isGenerating}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50"
            >
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {isGenerating ? "Generazione..." : "Rendi Realistico"}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Profile Switcher */}
      <div className="sm:hidden flex justify-center gap-4 py-3 bg-white border-b border-gray-100">
        <button 
          onClick={() => setActiveProfile('A')}
          className={`px-4 py-1 rounded-full text-xs font-bold ${activeProfile === 'A' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-500'}`}
        >
          Marta
        </button>
        <button 
          onClick={() => setActiveProfile('B')}
          className={`px-4 py-1 rounded-full text-xs font-bold ${activeProfile === 'B' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}
        >
          Luca
        </button>
      </div>

      <main className="max-w-5xl mx-auto pb-12 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProfile}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <ProfileHeader profile={profile} />
            <Highlights highlights={profile.highlights} />

            {/* Tabs */}
            <div className="border-t border-gray-200 mt-4 flex justify-center gap-12">
              <div className="flex items-center gap-1.5 py-4 border-t border-black -mt-[1px] cursor-pointer">
                <LayoutGrid className="w-3 h-3" />
                <span className="text-xs font-semibold uppercase tracking-widest">Post</span>
              </div>
              <div className="flex items-center gap-1.5 py-4 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors">
                <PlaySquare className="w-3 h-3" />
                <span className="text-xs font-semibold uppercase tracking-widest">Reels</span>
              </div>
              <div className="flex items-center gap-1.5 py-4 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors">
                <UserSquare2 className="w-3 h-3" />
                <span className="text-xs font-semibold uppercase tracking-widest">Tag</span>
              </div>
            </div>

            <PostGrid posts={profile.posts} onPostClick={setSelectedPost} />
          </motion.div>
        </AnimatePresence>

        {/* Generation Overlay */}
        <AnimatePresence>
          {isGenerating && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center"
            >
              <div className="bg-white p-8 rounded-3xl shadow-2xl border border-gray-100 flex flex-col items-center gap-4">
                <RefreshCw className="w-12 h-12 text-orange-500 animate-spin" />
                <p className="font-bold text-lg text-gray-800">{genProgress}</p>
                <p className="text-sm text-gray-500 text-center max-w-[200px]">
                  L'AI sta generando immagini realistiche basate sui profili...
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Comparison Insights Floating Card */}
      <div className="fixed bottom-6 right-6 z-30 max-w-xs bg-white rounded-2xl shadow-2xl border border-gray-100 p-5 hidden lg:block">
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-5 h-5 text-yellow-500" />
          <h3 className="font-bold text-sm">Analisi del Profilo</h3>
        </div>
        <div className="space-y-3 text-xs leading-relaxed text-gray-600">
          {activeProfile === 'A' ? (
            <>
              <p>• <span className="font-bold text-gray-900">Estetica:</span> Molto curata, foto professionali, colori coordinati (Sunset/Beach vibe).</p>
              <p>• <span className="font-bold text-gray-900">Engagement:</span> Alto numero di like ma commenti superficiali e ripetitivi.</p>
              <p>• <span className="font-bold text-gray-900">Focus:</span> Vendita rapida ("30 giorni") e promozioni costanti.</p>
            </>
          ) : (
            <>
              <p>• <span className="font-bold text-gray-900">Autenticità:</span> Foto spontanee in palestra, focus sul contenuto educativo.</p>
              <p>• <span className="font-bold text-gray-900">Engagement:</span> Community attiva, discussioni tecniche e testimonianze reali.</p>
              <p>• <span className="font-bold text-gray-900">Credibilità:</span> Laurea e certificazioni esplicite, legame con il territorio.</p>
            </>
          )}
        </div>
      </div>

      {selectedPost && (
        <PostModal 
          post={selectedPost} 
          profile={profile} 
          onClose={() => setSelectedPost(null)} 
        />
      )}

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-4 py-8 border-t border-gray-200 text-center text-gray-400 text-xs">
        <div className="flex flex-wrap justify-center gap-4 mb-4 uppercase font-semibold tracking-wider">
          <span>Meta</span>
          <span>Informazioni</span>
          <span>Blog</span>
          <span>Lavoro</span>
          <span>Aiuto</span>
          <span>API</span>
          <span>Privacy</span>
          <span>Condizioni</span>
        </div>
        <p className="mb-2">© 2026 Instagram Comparison Demo • Powered by Gemini AI</p>
        <p className="font-medium text-gray-500">by IndennitateDigital.it, per il Modulo Web e Personal Reputation, Garanzia Giovani</p>
      </footer>
    </div>
  );
}
