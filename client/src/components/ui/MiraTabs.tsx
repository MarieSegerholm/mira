"use client";

import { useState, useEffect, useRef } from "react";

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface MiraTabsProps {
  tabs: TabItem[];
  defaultTab?: string;
  onTabChange?: (tabId: string) => void;
  className?: string;
}

export default function MiraTabs({ tabs, defaultTab, onTabChange, className = "" }: MiraTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id || "");
  const tabListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (defaultTab && defaultTab !== activeTab) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab]);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    onTabChange?.(tabId);
  };

  const handleKeyDown = (e: React.KeyboardEvent, tabId: string) => {
    if (!tabListRef.current) return;

    const tabButtons = Array.from(tabListRef.current.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    const currentIndex = tabButtons.findIndex(button => button.getAttribute('data-tab-id') === tabId);
    
    let nextIndex = currentIndex;
    
    switch (e.key) {
      case "ArrowLeft":
        e.preventDefault();
        nextIndex = currentIndex > 0 ? currentIndex - 1 : tabButtons.length - 1;
        break;
      case "ArrowRight":
        e.preventDefault();
        nextIndex = currentIndex < tabButtons.length - 1 ? currentIndex + 1 : 0;
        break;
      case "Home":
        e.preventDefault();
        nextIndex = 0;
        break;
      case "End":
        e.preventDefault();
        nextIndex = tabButtons.length - 1;
        break;
      default:
        return;
    }

    const nextButton = tabButtons[nextIndex];
    if (nextButton) {
      nextButton.focus();
      const nextTabId = nextButton.getAttribute('data-tab-id');
      if (nextTabId) {
        handleTabChange(nextTabId);
      }
    }
  };

  const activeTabContent = tabs.find(tab => tab.id === activeTab)?.content;

  return (
    <div className={`mira-tabs ${className}`}>
      {/* Tab List */}
      <div
        ref={tabListRef}
        role="tablist"
        className="flex flex-wrap gap-2 mb-6 p-2 glass-card rounded-xl"
        data-testid="tab-list"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            data-tab-id={tab.id}
            tabIndex={activeTab === tab.id ? 0 : -1}
            className={`px-4 py-3 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-fokus-purple focus:ring-offset-2 focus:ring-offset-transparent border-b-2 ${
              activeTab === tab.id
                ? "bg-fokus-purple text-white border-white"
                : "text-gray-300 hover:text-white hover:bg-gray-800 hover:bg-opacity-50 border-transparent"
            }`}
            onClick={() => handleTabChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, tab.id)}
            data-testid={`tab-${tab.id}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="mira-tab-content">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`tabpanel-${tab.id}`}
            aria-labelledby={`tab-${tab.id}`}
            hidden={activeTab !== tab.id}
            tabIndex={0}
            data-testid={`tabpanel-${tab.id}`}
          >
            {activeTab === tab.id && tab.content}
          </div>
        ))}
      </div>
    </div>
  );
}