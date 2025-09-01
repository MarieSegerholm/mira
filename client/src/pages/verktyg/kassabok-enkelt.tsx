import React, { useState, useEffect } from 'react';
import { InteractiveTemplate, useLocalStorage } from '@/components/InteractiveTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PlusCircle, MinusCircle, TrendingUp, TrendingDown, DollarSign, Calendar, Tag, Trash2, Edit, PieChart } from 'lucide-react';

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: Date;
  createdAt: Date;
}

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  budget?: number;
}

interface MonthlyStats {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  transactions: number;
  topCategory: string;
}

const DEFAULT_CATEGORIES: Category[] = [
  // Inkomster
  { id: 'salary', name: 'Lön', icon: '💰', color: 'bg-green-100 text-green-800', type: 'income' },
  { id: 'freelance', name: 'Frilans', icon: '💻', color: 'bg-blue-100 text-blue-800', type: 'income' },
  { id: 'other-income', name: 'Övrigt', icon: '💸', color: 'bg-purple-100 text-purple-800', type: 'income' },
  
  // Utgifter
  { id: 'food', name: 'Mat & Dryck', icon: '🍽️', color: 'bg-orange-100 text-orange-800', type: 'expense', budget: 3000 },
  { id: 'transport', name: 'Transport', icon: '🚗', color: 'bg-blue-100 text-blue-800', type: 'expense', budget: 1500 },
  { id: 'housing', name: 'Boende', icon: '🏠', color: 'bg-gray-100 text-gray-800', type: 'expense', budget: 8000 },
  { id: 'health', name: 'Hälsa', icon: '🏥', color: 'bg-red-100 text-red-800', type: 'expense', budget: 1000 },
  { id: 'entertainment', name: 'Nöjen', icon: '🎮', color: 'bg-purple-100 text-purple-800', type: 'expense', budget: 2000 },
  { id: 'shopping', name: 'Shopping', icon: '🛍️', color: 'bg-pink-100 text-pink-800', type: 'expense', budget: 2500 },
  { id: 'bills', name: 'Räkningar', icon: '📋', color: 'bg-yellow-100 text-yellow-800', type: 'expense', budget: 3000 },
  { id: 'other-expense', name: 'Övrigt', icon: '💳', color: 'bg-gray-100 text-gray-800', type: 'expense', budget: 1000 }
];

export default function KassakokEnkelt() {
  const [transactions, setTransactions] = useLocalStorage('mira-transactions', []);
  const [categories, setCategories] = useLocalStorage('mira-categories', DEFAULT_CATEGORIES);
  const [activeTab, setActiveTab] = useState('overview');
  const [newTransaction, setNewTransaction] = useState({
    type: 'expense' as 'income' | 'expense',
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  // Beräkna månadsstatistik
  const getMonthlyStats = (): MonthlyStats => {
    const monthTransactions = transactions.filter((t: Transaction) => {
      const transactionMonth = new Date(t.date).toISOString().slice(0, 7);
      return transactionMonth === selectedMonth;
    });

    const totalIncome = monthTransactions
      .filter((t: Transaction) => t.type === 'income')
      .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

    const totalExpenses = monthTransactions
      .filter((t: Transaction) => t.type === 'expense')
      .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

    // Hitta mest använda kategori
    const categoryCount: { [key: string]: number } = {};
    monthTransactions.forEach((t: Transaction) => {
      categoryCount[t.category] = (categoryCount[t.category] || 0) + 1;
    });
    
    const topCategory = Object.keys(categoryCount).reduce((a, b) => 
      categoryCount[a] > categoryCount[b] ? a : b, ''
    );

    return {
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      transactions: monthTransactions.length,
      topCategory
    };
  };

  const addTransaction = () => {
    if (!newTransaction.amount || !newTransaction.category) return;

    const transaction: Transaction = {
      id: Date.now().toString(),
      type: newTransaction.type,
      amount: parseFloat(newTransaction.amount),
      category: newTransaction.category,
      description: newTransaction.description,
      date: new Date(newTransaction.date),
      createdAt: new Date()
    };

    setTransactions((prev: Transaction[]) => [transaction, ...prev]);
    
    // Återställ formulär
    setNewTransaction({
      type: 'expense',
      amount: '',
      category: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev: Transaction[]) => prev.filter((t: Transaction) => t.id !== id));
  };

  const getCategoryBudgetStatus = (categoryId: string) => {
    const category = categories.find((c: Category) => c.id === categoryId);
    if (!category?.budget) return null;

    const monthTransactions = transactions.filter((t: Transaction) => {
      const transactionMonth = new Date(t.date).toISOString().slice(0, 7);
      return transactionMonth === selectedMonth && t.category === categoryId && t.type === 'expense';
    });

    const spent = monthTransactions.reduce((sum: number, t: Transaction) => sum + t.amount, 0);
    const percentage = (spent / category.budget) * 100;

    return { spent, budget: category.budget, percentage };
  };

  const getRecentTransactions = () => {
    return transactions
      .slice(0, 10)
      .sort((a: Transaction, b: Transaction) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  };

  const stats = getMonthlyStats();
  const recentTransactions = getRecentTransactions();

  return (
    <InteractiveTemplate
      title="💰 Kassabok Enkelt"
      subtitle="Enkel kassabok med kategorier och summering"
    >
      <div className="space-y-6">
        
        {/* Månadsstatistik */}
        <Card className="p-6 bg-gradient-to-r from-green-50 to-blue-50">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Månadsöversikt</h3>
            <Input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-auto"
            />
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {stats.totalIncome.toLocaleString('sv-SE')} kr
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                <TrendingUp className="w-4 h-4" />
                Inkomster
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {stats.totalExpenses.toLocaleString('sv-SE')} kr
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                <TrendingDown className="w-4 h-4" />
                Utgifter
              </div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${stats.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stats.balance.toLocaleString('sv-SE')} kr
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                <DollarSign className="w-4 h-4" />
                Balans
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.transactions}</div>
              <div className="text-sm text-gray-600">transaktioner</div>
            </div>
          </div>

          {/* Balans indikator */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Ekonomisk hälsa</span>
              <span>
                {stats.totalIncome > 0 ? 
                  `${Math.round((1 - stats.totalExpenses / stats.totalIncome) * 100)}% kvar` : 
                  'Inga inkomster'
                }
              </span>
            </div>
            <Progress 
              value={stats.totalIncome > 0 ? Math.max(0, (1 - stats.totalExpenses / stats.totalIncome) * 100) : 0}
              className="h-3"
            />
          </div>
        </Card>

        {/* Huvudinnehåll */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Översikt</TabsTrigger>
            <TabsTrigger value="add">Lägg till</TabsTrigger>
            <TabsTrigger value="categories">Kategorier</TabsTrigger>
            <TabsTrigger value="history">Historik</TabsTrigger>
          </TabsList>

          {/* Översikt */}
          <TabsContent value="overview" className="space-y-6">
            
            {/* Budget-status */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                Budget denna månad
              </h3>
              
              <div className="grid gap-4">
                {categories
                  .filter((c: Category) => c.type === 'expense' && c.budget)
                  .map((category: Category) => {
                    const budgetStatus = getCategoryBudgetStatus(category.id);
                    if (!budgetStatus) return null;

                    return (
                      <div key={category.id} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{category.icon}</span>
                            <span className="font-medium">{category.name}</span>
                          </div>
                          <div className="text-sm text-gray-600">
                            {budgetStatus.spent.toLocaleString('sv-SE')} / {budgetStatus.budget.toLocaleString('sv-SE')} kr
                          </div>
                        </div>
                        <Progress 
                          value={budgetStatus.percentage} 
                          className={`h-2 ${budgetStatus.percentage > 100 ? 'bg-red-100' : ''}`}
                        />
                        {budgetStatus.percentage > 90 && (
                          <div className="text-sm text-orange-600">
                            ⚠️ Nära budgetgräns
                          </div>
                        )}
                        {budgetStatus.percentage > 100 && (
                          <div className="text-sm text-red-600">
                            🚨 Över budget med {(budgetStatus.spent - budgetStatus.budget).toLocaleString('sv-SE')} kr
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </Card>

            {/* Senaste transaktioner */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Senaste transaktioner</h3>
              
              {recentTransactions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <DollarSign className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Inga transaktioner än</p>
                  <Button 
                    onClick={() => setActiveTab('add')}
                    className="mt-4"
                  >
                    Lägg till första transaktionen
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentTransactions.map((transaction: Transaction) => {
                    const category = categories.find((c: Category) => c.id === transaction.category);
                    return (
                      <div 
                        key={transaction.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-lg">{category?.icon || '💳'}</span>
                          <div>
                            <div className="font-medium">{transaction.description || category?.name}</div>
                            <div className="text-sm text-gray-600">
                              {new Date(transaction.date).toLocaleDateString('sv-SE')} • {category?.name}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`font-semibold ${
                            transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {transaction.type === 'income' ? '+' : '-'}
                            {transaction.amount.toLocaleString('sv-SE')} kr
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteTransaction(transaction.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Lägg till transaktion */}
          <TabsContent value="add" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Ny transaktion</h3>
              
              <div className="space-y-4">
                {/* Typ */}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={newTransaction.type === 'income' ? 'default' : 'outline'}
                    onClick={() => setNewTransaction(prev => ({ ...prev, type: 'income', category: '' }))}
                    className="flex items-center gap-2"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Inkomst
                  </Button>
                  <Button
                    variant={newTransaction.type === 'expense' ? 'default' : 'outline'}
                    onClick={() => setNewTransaction(prev => ({ ...prev, type: 'expense', category: '' }))}
                    className="flex items-center gap-2"
                  >
                    <MinusCircle className="w-4 h-4" />
                    Utgift
                  </Button>
                </div>

                {/* Belopp */}
                <div>
                  <label className="block text-sm font-medium mb-2">Belopp (kr)</label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={newTransaction.amount}
                    onChange={(e) => setNewTransaction(prev => ({ ...prev, amount: e.target.value }))}
                  />
                </div>

                {/* Kategori */}
                <div>
                  <label className="block text-sm font-medium mb-2">Kategori</label>
                  <Select 
                    value={newTransaction.category} 
                    onValueChange={(value) => setNewTransaction(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Välj kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories
                        .filter((c: Category) => c.type === newTransaction.type)
                        .map((category: Category) => (
                          <SelectItem key={category.id} value={category.id}>
                            <div className="flex items-center gap-2">
                              <span>{category.icon}</span>
                              <span>{category.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Beskrivning */}
                <div>
                  <label className="block text-sm font-medium mb-2">Beskrivning (valfritt)</label>
                  <Input
                    placeholder="Vad var det för?"
                    value={newTransaction.description}
                    onChange={(e) => setNewTransaction(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                {/* Datum */}
                <div>
                  <label className="block text-sm font-medium mb-2">Datum</label>
                  <Input
                    type="date"
                    value={newTransaction.date}
                    onChange={(e) => setNewTransaction(prev => ({ ...prev, date: e.target.value }))}
                  />
                </div>

                <Button 
                  onClick={addTransaction}
                  className="w-full"
                  disabled={!newTransaction.amount || !newTransaction.category}
                >
                  Lägg till transaktion
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Kategorier */}
          <TabsContent value="categories" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Kategorier</h3>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-green-700 mb-3">Inkomster</h4>
                  <div className="space-y-2">
                    {categories
                      .filter((c: Category) => c.type === 'income')
                      .map((category: Category) => (
                        <div key={category.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                          <span className="text-lg">{category.icon}</span>
                          <span className="flex-1">{category.name}</span>
                          <Badge className={category.color} variant="outline">
                            {category.type}
                          </Badge>
                        </div>
                      ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-red-700 mb-3">Utgifter</h4>
                  <div className="space-y-2">
                    {categories
                      .filter((c: Category) => c.type === 'expense')
                      .map((category: Category) => (
                        <div key={category.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                          <span className="text-lg">{category.icon}</span>
                          <span className="flex-1">{category.name}</span>
                          {category.budget && (
                            <span className="text-sm text-gray-600">
                              {category.budget.toLocaleString('sv-SE')} kr/mån
                            </span>
                          )}
                          <Badge className={category.color} variant="outline">
                            {category.type}
                          </Badge>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Historik */}
          <TabsContent value="history" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Alla transaktioner</h3>
              
              {transactions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Ingen historik än</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {transactions
                    .sort((a: Transaction, b: Transaction) => 
                      new Date(b.date).getTime() - new Date(a.date).getTime()
                    )
                    .map((transaction: Transaction) => {
                      const category = categories.find((c: Category) => c.id === transaction.category);
                      return (
                        <div 
                          key={transaction.id}
                          className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-lg">{category?.icon || '💳'}</span>
                            <div>
                              <div className="font-medium">{transaction.description || category?.name}</div>
                              <div className="text-sm text-gray-600">
                                {new Date(transaction.date).toLocaleDateString('sv-SE')} • {category?.name}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`font-semibold ${
                              transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {transaction.type === 'income' ? '+' : '-'}
                              {transaction.amount.toLocaleString('sv-SE')} kr
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteTransaction(transaction.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>

        {/* ADHD-tips */}
        <Card className="p-6 bg-gradient-to-r from-yellow-50 to-green-50 border-yellow-200">
          <h3 className="text-lg font-semibold text-yellow-800 mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            ADHD-tips för ekonomi
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-yellow-700 mb-2">📱 Registrera direkt</h4>
              <p className="text-yellow-600">
                Lägg in köp så fort du gjort dem. Vänta inte till senare - då glömmer du bort.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-yellow-700 mb-2">🎯 Enkla kategorier</h4>
              <p className="text-yellow-600">
                Använd få, tydliga kategorier. För många val gör det svårare att hålla koll.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-yellow-700 mb-2">⚠️ Budget-varningar</h4>
              <p className="text-yellow-600">
                Sätt realistiska budgetar och låt systemet varna dig innan du går över.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-yellow-700 mb-2">🔍 Visuell översikt</h4>
              <p className="text-yellow-600">
                Använd färger och diagram för att snabbt se hur din ekonomi mår.
              </p>
            </div>
          </div>
        </Card>

      </div>
    </InteractiveTemplate>
  );
}