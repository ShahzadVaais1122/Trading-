import React, { useState } from 'react';
import JournalView from './JournalView';
import { useAuth, signOut } from '../hooks/useAuth';
import RiskRewardCalculator from './RiskRewardCalculator';
import RuleBook from './RuleBook';
import AnalyticsView from './AnalyticsView';
import AiChartAnalysisView from './AiChartAnalysisView';
import ChartPatternFinder from './ChartPatternFinder';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [page, setPage] = useState('journal');

  const navButtonBase = "px-4 py-2 rounded-t-md transition-colors text-sm sm:text-base font-medium focus:outline-none";
  const navButtonActive = "bg-gray-800 text-green-400";
  const navButtonInactive = "bg-transparent text-gray-400 hover:text-white";

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <header className="mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
                <h1 className="text-4xl font-bold text-green-400">
                Trading Journal
                </h1>
                <p className="text-gray-400 mt-2">Track your trades, analyze your performance, and improve your strategy.</p>
            </div>
            {user && (
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-300 hidden sm:inline">{user.email}</span>
                <button 
                  onClick={signOut}
                  className="px-4 py-2 text-sm bg-gray-700 hover:bg-red-600 rounded-md transition-colors"
                >
                  Sign Out
                </button>
              </div>
            )}
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b border-gray-700 mb-8">
          <div className="flex flex-wrap space-x-2">
              <button 
                  onClick={() => setPage('journal')}
                  className={`${navButtonBase} ${page === 'journal' ? navButtonActive : navButtonInactive}`}
              >
                  Journal
              </button>
              <button 
                  onClick={() => setPage('analytics')}
                  className={`${navButtonBase} ${page === 'analytics' ? navButtonActive : navButtonInactive}`}
              >
                  Analytics
              </button>
              <button 
                  onClick={() => setPage('ai-analysis')}
                  className={`${navButtonBase} ${page === 'ai-analysis' ? navButtonActive : navButtonInactive}`}
              >
                  AI Analysis
              </button>
               <button 
                  onClick={() => setPage('pattern-finder')}
                  className={`${navButtonBase} ${page === 'pattern-finder' ? navButtonActive : navButtonInactive}`}
              >
                  Pattern Finder
              </button>
              <button 
                  onClick={() => setPage('calculator')}
                  className={`${navButtonBase} ${page === 'calculator' ? navButtonActive : navButtonInactive}`}
              >
                  Calculator
              </button>
              <button 
                  onClick={() => setPage('rulebook')}
                  className={`${navButtonBase} ${page === 'rulebook' ? navButtonActive : navButtonInactive}`}
              >
                  Rule Book
              </button>
          </div>
      </nav>

      <main>
        {page === 'journal' && <JournalView />}
        {page === 'analytics' && <AnalyticsView />}
        {page === 'ai-analysis' && <AiChartAnalysisView />}
        {page === 'pattern-finder' && <ChartPatternFinder />}
        {page === 'calculator' && <RiskRewardCalculator />}
        {page === 'rulebook' && <RuleBook />}
      </main>
    </div>
  );
};

export default Dashboard;