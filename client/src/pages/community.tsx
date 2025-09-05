import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Heart, MessageCircle, Send, Plus } from 'lucide-react';
import { Link } from 'wouter';

interface CommunityPost {
  id: string;
  title: string;
  content: string;
  category: string;
  authorName: string;
  authorId: string;
  createdAt: string;
  upvotes: number;
  downvotes: number;
  replyCount: number;
  userVote?: 'up' | 'down';
  // Mira AI fields
  crisisLevel?: 'low' | 'medium' | 'high';
  miraResponded?: boolean;
  miraResponseId?: string;
  needsSupport?: boolean;
  suggestedTools?: any[];
  hormoneContext?: any;
}

interface CommunityReply {
  id: string;
  content: string;
  authorName: string;
  authorId: string;
  createdAt: string;
  upvotes: number;
  downvotes: number;
  userVote?: 'up' | 'down';
  // Mira AI fields
  isMiraResponse?: boolean;
  crisisLevel?: 'low' | 'medium' | 'high';
  suggestedTools?: any[];
}

const categories = ['Alla', 'Tips', 'Stöd', 'Fira framsteg', 'Frågor'];

export default function CommunityPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState('Alla');
  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [newPost, setNewPost] = useState({ title: '', content: '', category: 'Tips' });
  const [newReply, setNewReply] = useState('');

  // Fetch community posts
  const { data: posts = [], isLoading } = useQuery<CommunityPost[]>({
    queryKey: ['/api/community/posts', selectedCategory],
    enabled: !!user,
  });

  // Fetch replies for selected post
  const { data: replies = [] } = useQuery<CommunityReply[]>({
    queryKey: ['/api/community/posts', selectedPost?.id, 'replies'],
    enabled: !!selectedPost,
  });

  // Create new post mutation
  const createPostMutation = useMutation({
    mutationFn: async (postData: typeof newPost) => {
      const response = await fetch('/api/community/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postData),
      });
      if (!response.ok) throw new Error('Failed to create post');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/community/posts'] });
      setNewPost({ title: '', content: '', category: 'Tips' });
      setShowNewPostForm(false);
      toast({
        title: "Inlägg skapat!",
        description: "Ditt inlägg har publicerats i communityn.",
      });
    },
    onError: () => {
      toast({
        title: "Fel",
        description: "Kunde inte skapa inlägg. Försök igen.",
        variant: "destructive",
      });
    },
  });

  // Create reply mutation
  const createReplyMutation = useMutation({
    mutationFn: async (replyData: { postId: string; content: string }) => {
      const response = await fetch('/api/community/replies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(replyData),
      });
      if (!response.ok) throw new Error('Failed to create reply');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/community/posts', selectedPost?.id, 'replies'] });
      queryClient.invalidateQueries({ queryKey: ['/api/community/posts'] });
      setNewReply('');
      toast({
        title: "Svar skickat!",
        description: "Ditt svar har publicerats.",
      });
    },
    onError: () => {
      toast({
        title: "Fel",
        description: "Kunde inte skicka svar. Försök igen.",
        variant: "destructive",
      });
    },
  });

  // Vote mutation
  const voteMutation = useMutation({
    mutationFn: async ({ targetId, targetType, voteType }: { 
      targetId: string; 
      targetType: 'post' | 'reply'; 
      voteType: 'up' | 'down' 
    }) => {
      const response = await fetch('/api/community/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetId, targetType, voteType }),
      });
      if (!response.ok) throw new Error('Failed to vote');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/community/posts'] });
      if (selectedPost) {
        queryClient.invalidateQueries({ queryKey: ['/api/community/posts', selectedPost.id, 'replies'] });
      }
    },
    onError: () => {
      toast({
        title: "Fel",
        description: "Kunde inte registrera röst. Försök igen.",
        variant: "destructive",
      });
    },
  });

  const handleCreatePost = () => {
    if (!newPost.title.trim() || !newPost.content.trim()) {
      toast({
        title: "Obligatoriska fält",
        description: "Titel och innehåll måste fyllas i.",
        variant: "destructive",
      });
      return;
    }
    createPostMutation.mutate(newPost);
  };

  const handleCreateReply = () => {
    if (!newReply.trim() || !selectedPost) return;
    createReplyMutation.mutate({
      postId: selectedPost.id,
      content: newReply,
    });
  };

  const handleVote = (targetId: string, targetType: 'post' | 'reply', voteType: 'up' | 'down') => {
    voteMutation.mutate({ targetId, targetType, voteType });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Nu';
    if (diffInHours < 24) return `${diffInHours}h sedan`;
    if (diffInHours < 48) return 'Igår';
    return `${Math.floor(diffInHours / 24)} dagar sedan`;
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold">💕 Systerhood</h2>
              <p className="text-gray-600">Du måste vara inloggad för att delta i communityn.</p>
              <Link href="/login">
                <Button className="w-full">Logga in</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (selectedPost) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-6 max-w-4xl">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setSelectedPost(null)}
              className="bg-white hover:bg-gray-50 border-gray-300"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka till community
            </Button>
            <h1 className="text-2xl font-bold text-gray-800">💕 Systerhood</h1>
          </div>

          {/* Selected Post */}
          <Card className={`mb-6 ${
            selectedPost.authorId === 'mira-ai' ? 'border-l-4 border-gradient-to-r from-purple-500 to-pink-500 bg-gradient-to-r from-purple-50 to-pink-50' : ''
          }`}>
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                  selectedPost.authorId === 'mira-ai' ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 'bg-purple-500'
                }`}>
                  {selectedPost.authorId === 'mira-ai' ? '✨' : selectedPost.authorName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`font-semibold ${
                      selectedPost.authorId === 'mira-ai' ? 'text-purple-700' : ''
                    }`}>
                      {selectedPost.authorId === 'mira-ai' ? 'Mira' : selectedPost.authorName}
                    </span>
                    {selectedPost.authorId === 'mira-ai' && (
                      <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                        ✨ ADHD-Coach
                      </span>
                    )}
                    <span className="text-sm text-gray-500">{formatDate(selectedPost.createdAt)}</span>
                    <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                      {selectedPost.category}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold mb-3">{selectedPost.title}</h2>
                  <p className="text-gray-700 mb-4 whitespace-pre-wrap">{selectedPost.content}</p>
                  
                  {/* Vote buttons */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleVote(selectedPost.id, 'post', 'up')}
                        className={`p-1 ${selectedPost.userVote === 'up' ? 'text-green-600' : 'text-gray-500'}`}
                      >
                        <Heart className="w-4 h-4" />
                      </Button>
                      <span className="text-sm font-medium">{selectedPost.upvotes}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-500">{selectedPost.replyCount} svar</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* New Reply Form */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <h3 className="font-semibold">Skriv ett svar</h3>
                <textarea
                  value={newReply}
                  onChange={(e) => setNewReply(e.target.value)}
                  placeholder="Dela dina tankar..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  rows={3}
                />
                <div className="flex justify-end">
                  <Button 
                    onClick={handleCreateReply}
                    disabled={!newReply.trim() || createReplyMutation.isPending}
                    className="bg-purple-500 hover:bg-purple-600"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Skicka svar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Replies */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Svar ({replies.length})</h3>
            {replies.map((reply) => (
              <Card key={reply.id} className={reply.isMiraResponse ? 'border-l-4 border-purple-500 bg-purple-50' : ''}>
                <CardContent className="pt-4">
                  <div className="flex items-start gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-sm ${
                      reply.isMiraResponse ? 'bg-purple-500' : 'bg-gray-400'
                    }`}>
                      {reply.isMiraResponse ? '🤖' : reply.authorName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium">
                          {reply.isMiraResponse ? 'Mira (AI-coach)' : reply.authorName}
                        </span>
                        <span className="text-sm text-gray-500">{formatDate(reply.createdAt)}</span>
                        {reply.isMiraResponse && (
                          <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                            AI-stöd
                          </span>
                        )}
                        {reply.crisisLevel && (
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            reply.crisisLevel === 'high' ? 'bg-red-100 text-red-800' :
                            reply.crisisLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {reply.crisisLevel === 'high' ? 'Akut stöd' :
                             reply.crisisLevel === 'medium' ? 'Behöver stöd' :
                             'Litet stöd'}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-700 mb-3 whitespace-pre-wrap">{reply.content}</p>
                      
                      {/* Tool suggestions */}
                      {reply.suggestedTools && reply.suggestedTools.length > 0 && (
                        <div className="mb-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <h4 className="font-semibold text-blue-800 mb-2">🛠️ Föreslagna verktyg</h4>
                          <div className="space-y-2">
                            {reply.suggestedTools.map((tool: any, index: number) => (
                              <div key={index} className="flex items-center justify-between">
                                <div>
                                  <strong className="text-blue-700">{tool.name}</strong>
                                  <p className="text-sm text-blue-600">{tool.description}</p>
                                </div>
                                <Link href={tool.url}>
                                  <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white">
                                    Prova
                                  </Button>
                                </Link>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Vote buttons for reply */}
                      {!reply.isMiraResponse && (
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleVote(reply.id, 'reply', 'up')}
                            className={`p-1 ${reply.userVote === 'up' ? 'text-green-600' : 'text-gray-500'}`}
                          >
                            <Heart className="w-4 h-4" />
                          </Button>
                          <span className="text-sm font-medium">{reply.upvotes}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {replies.length === 0 && (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-gray-500 py-8">
                    <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Inga svar än. Var den första att svara!</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button 
                variant="outline" 
                size="sm"
                className="bg-white hover:bg-gray-50 border-gray-300"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center text-white">
                💕
              </div>
              <h1 className="text-2xl font-bold text-gray-800">Systerhood</h1>
            </div>
          </div>
          
          <Button 
            onClick={() => setShowNewPostForm(true)}
            className="bg-purple-500 hover:bg-purple-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nytt inlägg
          </Button>
        </div>

        {/* Community Description */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="text-center py-4">
              <h2 className="text-xl font-bold mb-2">💕 Vi kvinnor tillsammans</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Dela erfarenheter, hitta stöd och fira framsteg tillsammans med andra som förstår. 
                Här skapar vi en trygg plats för ADHD-kvinnor att växa tillsammans.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* New Post Form */}
        {showNewPostForm && (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Skapa nytt inlägg</h3>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowNewPostForm(false)}
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Kategori</label>
                  <select
                    value={newPost.category}
                    onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    {categories.filter(cat => cat !== 'Alla').map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Titel</label>
                  <input
                    type="text"
                    value={newPost.title}
                    onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                    placeholder="Vad handlar ditt inlägg om?"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Innehåll</label>
                  <textarea
                    value={newPost.content}
                    onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                    placeholder="Dela dina tankar, tips eller frågor..."
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                    rows={4}
                  />
                </div>
                
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="outline"
                    onClick={() => setShowNewPostForm(false)}
                  >
                    Avbryt
                  </Button>
                  <Button 
                    onClick={handleCreatePost}
                    disabled={createPostMutation.isPending}
                    className="bg-purple-500 hover:bg-purple-600"
                  >
                    Publicera
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "secondary" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className={selectedCategory === category 
                ? "bg-purple-500 hover:bg-purple-600" 
                : "bg-white hover:bg-gray-50 border-gray-300"
              }
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Posts */}
        <div className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-500">Laddar inlägg...</p>
                </div>
              </CardContent>
            </Card>
          ) : posts.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <MessageCircle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-semibold mb-2">Inga inlägg än</h3>
                  <p className="text-gray-500 mb-4">
                    Var den första att dela något i {selectedCategory === 'Alla' ? 'communityn' : `kategorin "${selectedCategory}"`}!
                  </p>
                  <Button 
                    onClick={() => setShowNewPostForm(true)}
                    className="bg-purple-500 hover:bg-purple-600"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Skapa första inlägget
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            posts.map((post) => (
              <Card key={post.id} className={`cursor-pointer hover:shadow-lg transition-shadow ${
                post.authorId === 'mira-ai' ? 'border-l-4 border-gradient-to-r from-purple-500 to-pink-500 bg-gradient-to-r from-purple-50 to-pink-50' : ''
              }`}>
                <CardContent className="pt-6" onClick={() => setSelectedPost(post)}>
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                      post.authorId === 'mira-ai' ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 'bg-purple-500'
                    }`}>
                      {post.authorId === 'mira-ai' ? '✨' : post.authorName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className={`font-semibold ${
                          post.authorId === 'mira-ai' ? 'text-purple-700' : ''
                        }`}>
                          {post.authorId === 'mira-ai' ? 'Mira' : post.authorName}
                        </span>
                        {post.authorId === 'mira-ai' && (
                          <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                            ✨ ADHD-Coach
                          </span>
                        )}
                        <span className="text-sm text-gray-500">{formatDate(post.createdAt)}</span>
                        <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                          {post.category}
                        </span>
                        {post.miraResponded && (
                          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                            🤖 Mira svarade
                          </span>
                        )}
                        {post.crisisLevel && (
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            post.crisisLevel === 'high' ? 'bg-red-100 text-red-800' :
                            post.crisisLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {post.crisisLevel === 'high' ? 'Akut stöd' :
                             post.crisisLevel === 'medium' ? 'Behöver stöd' :
                             'Litet stöd'}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold mb-2 hover:text-purple-600 transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-gray-700 mb-3 line-clamp-2">
                        {post.content.substring(0, 150)}{post.content.length > 150 ? '...' : ''}
                      </p>
                      
                      {/* Tool suggestions preview */}
                      {post.suggestedTools && post.suggestedTools.length > 0 && (
                        <div className="mb-3 p-2 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="text-sm text-blue-700">
                            🛠️ Mira föreslår: {post.suggestedTools.map(t => t.name).join(', ')}
                          </p>
                        </div>
                      )}
                      
                      {/* Post stats */}
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Heart className="w-4 h-4" />
                          <span>{post.upvotes}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" />
                          <span>{post.replyCount} svar</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}