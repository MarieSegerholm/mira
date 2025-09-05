import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';

export default function SysterhoodContent() {
  const { data: communityPosts = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/community/posts', 'Alla'],
    enabled: true,
  });

  // Visa endast topp 3 posts för preview
  const topPosts = communityPosts.slice(0, 3);

  return (
    <div className="space-y-8">
      <section className="text-center py-8">
        <h2 className="text-3xl font-bold mb-4">💕 Systerhood</h2>
        <p className="text-xl opacity-80 mb-6 max-w-2xl mx-auto">
          Upptäck vårt levande community med ADHD-expert Mira och hundratals stöttande kvinnor
        </p>
        
        {/* Community Stats */}
        <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-8">
          <div className="glass-card p-4 rounded-lg">
            <div className="text-2xl font-bold text-fokus-pink">24+</div>
            <div className="text-sm opacity-70">Aktiva medlemmar</div>
          </div>
          <div className="glass-card p-4 rounded-lg">
            <div className="text-2xl font-bold text-fokus-yellow">{communityPosts.length}</div>
            <div className="text-sm opacity-70">Värdefulla inlägg</div>
          </div>
          <div className="glass-card p-4 rounded-lg">
            <div className="text-2xl font-bold text-fokus-purple">∞</div>
            <div className="text-sm opacity-70">Stöd & tips</div>
          </div>
        </div>

        <Link href="/community">
          <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-4 text-lg font-semibold">
            Utforska Community 💕
          </Button>
        </Link>
      </section>

      {/* Featured Content from Mira */}
      <div className="glass-card rounded-xl p-6 bg-gradient-to-r from-purple-50 to-pink-50 bg-opacity-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white">
            ✨
          </div>
          <div>
            <h3 className="text-xl font-semibold text-purple-700">Mira, din ADHD-coach</h3>
            <p className="text-sm text-purple-600">Delar daglig värdefull insikt & stöd</p>
          </div>
        </div>
        <p className="text-gray-700 mb-4">
          "Jag delar strategier, svarar på frågor och stöttar er varje dag. Från praktiska tips till djup förståelse - 
          allt för att hjälpa er blomstra med ADHD! 💜"
        </p>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-green-500">✓</span>
            <span>Dagliga ADHD-tips</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-green-500">✓</span>
            <span>Personliga svar</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-green-500">✓</span>
            <span>Stöd & uppmuntran</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-green-500">✓</span>
            <span>Evidensbaserat</span>
          </div>
        </div>
      </div>
      
      {/* Live Community Posts Preview */}
      <div>
        <h3 className="text-xl font-semibold mb-4 text-center">🌟 Senaste från communityn</h3>
        
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="glass-card p-4 rounded-lg animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {topPosts.map((post, index) => (
              <div key={post.id || index} className="glass-card p-6 rounded-lg hover:bg-opacity-30 transition-all">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-medium">
                      {post.author?.charAt(0) || 'M'}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-800">{post.author || 'Mira'}</span>
                      <span className="text-sm text-gray-500">•</span>
                      <span className="text-sm text-gray-500">{post.timeAgo || 'Just nu'}</span>
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-2">{post.title}</h4>
                    <p className="text-gray-600 text-sm leading-relaxed">{post.content}</p>
                    <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
                      <span>❤️ {post.likes || 12}</span>
                      <span>💬 {post.replies || 3}</span>
                      <span>🏷️ {post.category || 'Allmänt'}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center mt-6">
          <Link href="/community">
            <Button variant="outline" className="border-purple-300 text-purple-600 hover:bg-purple-50">
              Se alla inlägg →
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}