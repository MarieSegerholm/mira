import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Zap, TrendingUp, Heart, Star } from "lucide-react";
import { getCurrentEntitlements, getRemainingChats, type Plan } from '@/lib/entitlements';
import { updateEntitlements } from '@/lib/entitlements';

interface SmartProgressBarProps {
  className?: string;
}

export function SmartProgressBar({ className = "" }: SmartProgressBarProps) {
  const [chatsRemaining, setChatsRemaining] = useState<number>(-1);
  const [plan, setPlan] = useState<Plan>('freemium');

  useEffect(() => {
    const loadData = async () => {
      const remaining = await getRemainingChats();
      const entitlements = await getCurrentEntitlements();
      setChatsRemaining(remaining);
      setPlan(entitlements.plan);
    };
    loadData();
  }, []);

  if (plan !== 'freemium' || chatsRemaining === -1) {
    return null;
  }

  const progressValue = ((3 - chatsRemaining) / 3) * 100;
  const isLow = chatsRemaining <= 1;

  return (
    <Card className={`border-l-4 ${isLow ? 'border-l-orange-400' : 'border-l-green-400'} ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Zap className={`w-4 h-4 ${isLow ? 'text-orange-500' : 'text-green-500'}`} />
            <span className="text-sm font-medium">
              {chatsRemaining} chattar kvar idag
            </span>
          </div>
          {isLow && (
            <Badge variant="outline" className="text-xs bg-orange-50 text-orange-700 border-orange-200">
              Nästan slut!
            </Badge>
          )}
        </div>
        <Progress value={progressValue} className="h-2 mb-3" />
        {isLow && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-600">
              💡 Premium: obegränsade chattar
            </span>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => window.location.href = '/subscribe?from=progress_bar'}
              className="text-xs h-7 px-2"
            >
              Se Premium ✨
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface FeatureTeaserProps {
  feature: 'voice_chat' | 'pdf_export' | 'advanced_tools' | 'cycle_insights';
  onDismiss?: () => void;
}

export function FeatureTeaser({ feature, onDismiss }: FeatureTeaserProps) {
  const [dismissed, setDismissed] = useState(false);

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  const getFeatureContent = () => {
    switch (feature) {
      case 'voice_chat':
        return {
          icon: <Sparkles className="w-5 h-5 text-purple-500" />,
          title: "Prova röstchatt! 🎤",
          description: "Chatta med Mira med din röst - perfekt när du har fullt upp med händerna",
          ctaText: "Upplev röstchatt",
          benefit: "Multitaska utan att tappa fokus"
        };
      case 'pdf_export':
        return {
          icon: <TrendingUp className="w-5 h-5 text-blue-500" />,
          title: "Ta med dig dina planer! 📄",
          description: "Skriv ut dina scheman och ha dem med dig offline",
          ctaText: "Få PDF-export",
          benefit: "Alltid tillgång till dina verktyg"
        };
      case 'advanced_tools':
        return {
          icon: <Star className="w-5 h-5 text-yellow-500" />,
          title: "6 kraftfulla ADHD-verktyg! 🛠️",
          description: "Avancerade planeringsverktyg designade specifikt för ADHD-hjärnan",
          ctaText: "Utforska alla verktyg",
          benefit: "Optimal ADHD-stöd"
        };
      case 'cycle_insights':
        return {
          icon: <Heart className="w-5 h-5 text-pink-500" />,
          title: "Förstå din hormoncykel! 🌙",
          description: "Få insikter i hur dina hormoner påverkar ditt ADHD och energi",
          ctaText: "Upptäck cykelstöd",
          benefit: "Planera efter din kropp"
        };
    }
  };

  if (dismissed) return null;

  const content = getFeatureContent();

  return (
    <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200 dark:border-purple-700">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {content.icon}
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
              {content.title}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
              {content.description}
            </p>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700 dark:bg-purple-800 dark:text-purple-200">
                {content.benefit}
              </Badge>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <Button 
                size="sm"
                onClick={() => window.location.href = '/subscribe?from=feature_teaser&feature=' + feature}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-xs h-8"
              >
                {content.ctaText} ✨
              </Button>
              <Button 
                size="sm" 
                variant="ghost"
                onClick={handleDismiss}
                className="text-xs h-8 text-gray-500 hover:text-gray-700"
              >
                Senare
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface MilestoneUpgradeCelebrationProps {
  milestone: 'first_week' | 'consistent_user' | 'feature_explorer' | 'streak_achiever';
  userStats: {
    daysActive: number;
    totalChats: number;
    featuresUsed: number;
    streakDays?: number;
  };
  onClose: () => void;
}

export function MilestoneUpgradeCelebration({ milestone, userStats, onClose }: MilestoneUpgradeCelebrationProps) {
  const getMilestoneContent = () => {
    switch (milestone) {
      case 'first_week':
        return {
          icon: '🎉',
          title: 'Fantastiskt! En hel vecka med Mira!',
          message: `Du har varit aktiv i ${userStats.daysActive} dagar och haft ${userStats.totalChats} samtal. Du visar verkligt engagemang för din utveckling!`,
          reward: 'Som tack för din dedikation - få 50% rabatt på Premium din första månad',
          ctaText: '🎊 Ta min belöning - Premium för 75 kr'
        };
      case 'consistent_user':
        return {
          icon: '⭐',
          title: 'Du är en stjärna i konstant utveckling!',
          message: `${userStats.daysActive} dagar och ${userStats.totalChats} meningsfulla samtal. Du investerar verkligen i dig själv!`,
          reward: 'Redo att ta nästa steg? Premium hjälper dig nå ännu högre',
          ctaText: '🌟 Fortsätt växa med Premium'
        };
      case 'feature_explorer':
        return {
          icon: '🔍',
          title: 'Wow! Du utforskar verkligen allt!',
          message: `Du har provat ${userStats.featuresUsed} olika funktioner. Din nyfikenhet och vilja att lära är inspirerande!`,
          reward: 'Med Premium får du tillgång till ALLA funktioner utan begränsningar',
          ctaText: '🚀 Utforska allt med Premium'
        };
      case 'streak_achiever':
        return {
          icon: '🔥',
          title: 'Incredible streak! Du är unstoppable!',
          message: `${userStats.streakDays} dagar i rad! Din konsistens är det som bygger verklig förändring.`,
          reward: 'Streak-mästare förtjänar bästa verktygen - Premium väntar på dig',
          ctaText: '🔥 Förläng din streak med Premium'
        };
    }
  };

  const content = getMilestoneContent();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-lg w-full shadow-2xl">
        <div className="text-center">
          <div className="text-6xl mb-4">{content.icon}</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">
            {content.title}
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            {content.message}
          </p>
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 p-4 rounded-xl mb-6">
            <p className="text-sm font-medium text-purple-800 dark:text-purple-200">
              {content.reward}
            </p>
          </div>
          <div className="space-y-3">
            <Button 
              onClick={() => window.location.href = `/subscribe?from=milestone&type=${milestone}`}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-3 text-lg font-semibold"
            >
              {content.ctaText}
            </Button>
            <Button 
              variant="ghost"
              onClick={onClose}
              className="w-full text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              Fortsätt med Freemium
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Smart trigger that appears contextually based on user behavior
export function ContextualUpgradeSuggestion({ context }: { context: string }) {
  const [show, setShow] = useState(false);
  
  useEffect(() => {
    // Show suggestion after user has been active for a few moments
    const timer = setTimeout(() => setShow(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm">
      <Card className="bg-white dark:bg-gray-800 shadow-lg border border-purple-200 dark:border-purple-700">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                💡 Gillar du det du ser?
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Få tillgång till allt med Premium - designat för ADHD-hjärnan
              </p>
              <div className="flex gap-2">
                <Button 
                  size="sm"
                  onClick={() => window.location.href = `/subscribe?from=contextual&context=${context}`}
                  className="text-xs h-7 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                >
                  Se Premium ✨
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={() => setShow(false)}
                  className="text-xs h-7 text-gray-500"
                >
                  ×
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}