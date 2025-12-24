import { useEffect, useState } from 'react';
import { topicsApi, sessionsApi } from '../lib/api';
import { useStore } from '../store/useStore';

interface Topic {
  _id: string;
  name: string;
  description: string;
  difficulty: number;
  domain: string;
}

export function TopicSelector({ onTopicSelected }: { onTopicSelected: () => void }) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const { setSession, setMessages } = useStore();

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const response = await topicsApi.getAll();
      setTopics(response.data.data.topics);
    } catch (error) {
      console.error('Failed to load topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTopicSelect = async (topic: Topic) => {
    try {
      setLoading(true);
      const response = await sessionsApi.start(topic._id);
      const { sessionId, welcomeMessage } = response.data.data;
      
      setSession(sessionId, topic._id, topic.name);
      setMessages([{
        id: Date.now().toString(),
        role: 'assistant',
        content: welcomeMessage,
        timestamp: new Date(),
      }]);
      
      onTopicSelected();
    } catch (error) {
      console.error('Failed to start session:', error);
      alert('Failed to start session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 3) return 'from-emerald-400 to-teal-500';
    if (difficulty <= 6) return 'from-amber-400 to-orange-500';
    return 'from-rose-400 to-pink-500';
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 3) return 'Beginner';
    if (difficulty <= 6) return 'Intermediate';
    return 'Advanced';
  };

  const domains = ['all', ...Array.from(new Set(topics.map(t => t.domain)))];
  const filteredTopics = selectedDomain === 'all' 
    ? topics 
    : topics.filter(t => t.domain === selectedDomain);

  if (loading && topics.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-8">
            <div className="absolute inset-0 rounded-full border-4 border-purple-500/30"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-purple-500 animate-spin"></div>
          </div>
          <p className="text-xl text-white/80 font-medium">Loading your learning journey...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 relative overflow-hidden">
      {/* Enhanced animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-600/20 via-transparent to-transparent"></div>
        <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-pink-600/20 via-transparent to-transparent"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-float-delayed"></div>
        <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-float-slow"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12 md:py-16">
        {/* Enhanced Hero Section */}
        <div className="text-center mb-12 space-y-6">
          <div className="inline-block mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 blur-3xl opacity-40 animate-pulse-slow"></div>
              <h1 className="relative text-6xl md:text-8xl lg:text-9xl font-black bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent mb-2 tracking-tight">
                AdaptiLearn
              </h1>
            </div>
          </div>
          
          <div className="space-y-3">
            <p className="text-2xl md:text-3xl text-white/95 font-bold tracking-wide">
              AI-Powered Adaptive Tutoring
            </p>
            
            <p className="text-base md:text-lg text-white/50 max-w-2xl mx-auto leading-relaxed px-4">
              Experience personalized learning that adapts to your knowledge level in real-time
            </p>
          </div>

          {/* Enhanced Domain Filter */}
          <div className="flex flex-wrap justify-center gap-2.5 pt-6">
            {domains.map((domain) => (
              <button
                key={domain}
                onClick={() => setSelectedDomain(domain)}
                className={`group relative px-5 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 ${
                  selectedDomain === domain
                    ? 'bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 text-white shadow-lg shadow-purple-500/50 scale-105'
                    : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white/90 hover:scale-105'
                }`}
              >
                {selectedDomain === domain && (
                  <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 blur-md opacity-50 animate-pulse"></div>
                )}
                <span className="relative flex items-center gap-2">
                  {domain === 'all' ? '✨ All Topics' : domain}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Enhanced Topics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {filteredTopics.map((topic, index) => (
            <button
              key={topic._id}
              onClick={() => handleTopicSelect(topic)}
              disabled={loading}
              style={{ animationDelay: `${index * 80}ms` }}
              className="group relative bg-gradient-to-br from-white/8 to-white/3 backdrop-blur-2xl rounded-2xl p-6 text-left border border-white/10 hover:border-purple-400/40 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/25 animate-slide-up disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
            >
              {/* Animated gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 via-pink-500/0 to-blue-500/0 group-hover:from-purple-500/10 group-hover:via-pink-500/5 group-hover:to-blue-500/10 transition-all duration-700"></div>
              
              {/* Shine effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
              </div>
              
              <div className="relative z-10">
                {/* Header with icon */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                        {topic.domain === 'Physics' ? '⚛️' : topic.domain === 'Finance' ? '💰' : '🤖'}
                      </div>
                      <h3 className="text-xl font-bold text-white group-hover:text-purple-200 transition-colors leading-tight">
                        {topic.name}
                      </h3>
                    </div>
                  </div>
                  <div className={`ml-2 px-2.5 py-1 rounded-lg bg-gradient-to-r ${getDifficultyColor(topic.difficulty)} text-white text-xs font-bold shadow-lg flex-shrink-0`}>
                    {getDifficultyLabel(topic.difficulty)}
                  </div>
                </div>

                {/* Description */}
                <p className="text-white/60 text-sm mb-5 line-clamp-2 leading-relaxed group-hover:text-white/80 transition-colors">
                  {topic.description}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-purple-300 bg-purple-500/15 px-2.5 py-1 rounded-lg backdrop-blur-sm">
                      {topic.domain}
                    </span>
                    <div className="flex items-center gap-1">
                      <div className="flex gap-0.5">
                        {[...Array(10)].map((_, i) => (
                          <div
                            key={i}
                            className={`w-1 h-3 rounded-full ${
                              i < topic.difficulty
                                ? 'bg-gradient-to-t from-purple-500 to-pink-400'
                                : 'bg-white/10'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-purple-300 group-hover:translate-x-1 transition-transform">
                    <span className="text-sm font-semibold">Start</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Enhanced Footer */}
        <div className="text-center space-y-6 mt-8">
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/5 backdrop-blur-xl border border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="text-xs text-white/40 font-medium">Powered by</p>
                <p className="text-sm text-white/70 font-semibold">Google Gemini AI</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
