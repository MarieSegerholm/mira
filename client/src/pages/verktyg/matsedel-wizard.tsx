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
import { CheckCircle2, ShoppingCart, ChefHat, Clock, Users, Trash2, Plus, Copy } from 'lucide-react';

interface Meal {
  id: string;
  name: string;
  type: 'frukost' | 'lunch' | 'middag' | 'mellanmål';
  servings: number;
  prepTime: number;
  difficulty: 'lätt' | 'medel' | 'svår';
  ingredients: Ingredient[];
  instructions: string;
  tags: string[];
}

interface Ingredient {
  id: string;
  name: string;
  amount: number;
  unit: string;
  category: string;
}

interface WeekPlan {
  id: string;
  name: string;
  week: Date;
  meals: { [day: string]: { [mealType: string]: Meal | null } };
}

interface ShoppingListItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  category: string;
  checked: boolean;
}

const DAYS = ['måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag', 'söndag'];
const MEAL_TYPES = [
  { id: 'frukost', name: 'Frukost', icon: '🥐', time: '07:00' },
  { id: 'lunch', name: 'Lunch', icon: '🥗', time: '12:00' },
  { id: 'middag', name: 'Middag', icon: '🍽️', time: '18:00' },
  { id: 'mellanmål', name: 'Mellanmål', icon: '🍎', time: '15:00' }
];

const INGREDIENT_CATEGORIES = [
  'Frukt & Grönt', 'Mejeri', 'Kött & Fisk', 'Torrvaror', 'Fryst', 'Bröd & Bakverk', 'Kryddor', 'Övrigt'
];

const DEFAULT_MEALS: Meal[] = [
  {
    id: '1',
    name: 'Overnight Oats',
    type: 'frukost',
    servings: 1,
    prepTime: 5,
    difficulty: 'lätt',
    tags: ['vegetarisk', 'snabbt', 'förbereda'],
    instructions: 'Blanda ingredienserna i en burk. Ställ i kylskåp över natten.',
    ingredients: [
      { id: '1', name: 'Havregryn', amount: 0.5, unit: 'dl', category: 'Torrvaror' },
      { id: '2', name: 'Mjölk', amount: 1, unit: 'dl', category: 'Mejeri' },
      { id: '3', name: 'Bär', amount: 0.5, unit: 'dl', category: 'Frukt & Grönt' }
    ]
  },
  {
    id: '2',
    name: 'Pasta Carbonara',
    type: 'middag',
    servings: 4,
    prepTime: 20,
    difficulty: 'medel',
    tags: ['pasta', 'snabbt'],
    instructions: 'Koka pasta. Stek bacon. Vispa ägg med ost. Blanda allt.',
    ingredients: [
      { id: '4', name: 'Pasta', amount: 400, unit: 'g', category: 'Torrvaror' },
      { id: '5', name: 'Bacon', amount: 200, unit: 'g', category: 'Kött & Fisk' },
      { id: '6', name: 'Ägg', amount: 3, unit: 'st', category: 'Mejeri' },
      { id: '7', name: 'Parmesan', amount: 100, unit: 'g', category: 'Mejeri' }
    ]
  },
  {
    id: '3',
    name: 'Chicken Wrap',
    type: 'lunch',
    servings: 2,
    prepTime: 15,
    difficulty: 'lätt',
    tags: ['protein', 'snabbt'],
    instructions: 'Stek kyckling. Värm tortilla. Lägg på fyllning och rulla ihop.',
    ingredients: [
      { id: '8', name: 'Kycklingfilé', amount: 300, unit: 'g', category: 'Kött & Fisk' },
      { id: '9', name: 'Tortillabröd', amount: 2, unit: 'st', category: 'Bröd & Bakverk' },
      { id: '10', name: 'Sallad', amount: 1, unit: 'påse', category: 'Frukt & Grönt' },
      { id: '11', name: 'Tomat', amount: 2, unit: 'st', category: 'Frukt & Grönt' }
    ]
  }
];

export default function MatsedelWizard() {
  const [meals, setMeals] = useLocalStorage<Meal[]>('mira-meals', DEFAULT_MEALS);
  const [weekPlan, setWeekPlan] = useLocalStorage<WeekPlan | null>('mira-week-plan', null);
  const [shoppingList, setShoppingList] = useLocalStorage<ShoppingListItem[]>('mira-shopping-list', []);
  const [activeTab, setActiveTab] = useState('planning');
  const [selectedDay, setSelectedDay] = useState('måndag');
  const [selectedMealType, setSelectedMealType] = useState('middag');

  // Skapa ny veckoplan om ingen finns
  useEffect(() => {
    if (!weekPlan) {
      const newPlan: WeekPlan = {
        id: Date.now().toString(),
        name: 'Min matsedel',
        week: new Date(),
        meals: {}
      };
      
      // Initiera tom plan
      DAYS.forEach(day => {
        newPlan.meals[day] = {};
        MEAL_TYPES.forEach(mealType => {
          newPlan.meals[day][mealType.id] = null;
        });
      });
      
      setWeekPlan(newPlan);
    }
  }, [weekPlan, setWeekPlan]);

  // Generera inköpslista baserat på veckoplan
  const generateShoppingList = () => {
    if (!weekPlan) return;

    const ingredientMap = new Map<string, { amount: number; unit: string; category: string }>();

    Object.values(weekPlan.meals).forEach(dayMeals => {
      Object.values(dayMeals).forEach(meal => {
        if (meal) {
          meal.ingredients.forEach(ingredient => {
            const key = `${ingredient.name}_${ingredient.unit}`;
            if (ingredientMap.has(key)) {
              const existing = ingredientMap.get(key)!;
              existing.amount += ingredient.amount;
            } else {
              ingredientMap.set(key, {
                amount: ingredient.amount,
                unit: ingredient.unit,
                category: ingredient.category
              });
            }
          });
        }
      });
    });

    const newShoppingList: ShoppingListItem[] = Array.from(ingredientMap.entries()).map(([key, data]) => {
      const name = key.split('_')[0];
      return {
        id: Date.now().toString() + Math.random(),
        name,
        amount: data.amount,
        unit: data.unit,
        category: data.category,
        checked: false
      };
    });

    setShoppingList(newShoppingList);
    setActiveTab('shopping');
  };

  const addMealToPlan = (day: string, mealType: string, meal: Meal) => {
    if (!weekPlan) return;

    setWeekPlan((prev: WeekPlan | null) => {
      if (!prev) return prev;
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [day]: {
            ...prev.meals[day],
            [mealType]: meal
          }
        }
      };
    });
  };

  const removeMealFromPlan = (day: string, mealType: string) => {
    if (!weekPlan) return;

    setWeekPlan((prev: WeekPlan | null) => {
      if (!prev) return prev;
      return {
        ...prev,
        meals: {
          ...prev.meals,
          [day]: {
            ...prev.meals[day],
            [mealType]: null
          }
        }
      };
    });
  };

  const toggleShoppingItem = (itemId: string) => {
    setShoppingList((prev: ShoppingListItem[]) => 
      prev.map((item: ShoppingListItem) => 
        item.id === itemId ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const getWeekStats = () => {
    if (!weekPlan) return { planned: 0, total: 0, completeness: 0 };

    let planned = 0;
    let total = 0;

    Object.values(weekPlan.meals).forEach(dayMeals => {
      Object.values(dayMeals).forEach(meal => {
        total++;
        if (meal) planned++;
      });
    });

    return { planned, total, completeness: total > 0 ? (planned / total) * 100 : 0 };
  };

  const stats = getWeekStats();

  return (
    <InteractiveTemplate
      title="🍽️ Matsedel Wizard"
      subtitle="7-dagars plan med auto-inköpslista"
    >
      <div className="space-y-6">
        
        {/* Veckostatistik */}
        <Card className="p-6 bg-gradient-to-r from-green-50 to-blue-50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.planned}</div>
              <div className="text-sm text-gray-600">av {stats.total} måltider</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{shoppingList.length}</div>
              <div className="text-sm text-gray-600">inköpsvaror</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {shoppingList.filter(item => item.checked).length}
              </div>
              <div className="text-sm text-gray-600">inhandlat</div>
            </div>
            <div className="text-center">
              <div className="text-2xl">
                {stats.completeness >= 80 ? '🌟' : stats.completeness >= 50 ? '👍' : '📋'}
              </div>
              <div className="text-sm text-gray-600">status</div>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Veckoplanering</span>
              <span>{Math.round(stats.completeness)}%</span>
            </div>
            <Progress value={stats.completeness} className="h-3" />
          </div>
        </Card>

        {/* Huvudinnehåll */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="planning" className="flex items-center gap-2">
              <ChefHat className="w-4 h-4" />
              Planering
            </TabsTrigger>
            <TabsTrigger value="shopping" className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              Inköpslista
            </TabsTrigger>
            <TabsTrigger value="meals" className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Recept
            </TabsTrigger>
          </TabsList>

          {/* Planering */}
          <TabsContent value="planning" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold">Veckoplanering</h3>
              <Button onClick={generateShoppingList} className="bg-green-600 hover:bg-green-700">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Skapa inköpslista
              </Button>
            </div>

            {/* Veckoöversikt */}
            <div className="grid gap-4">
              {DAYS.map(day => (
                <Card key={day} className="p-4">
                  <h4 className="font-medium text-lg mb-3 capitalize">{day}</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {MEAL_TYPES.map(mealType => {
                      const meal = weekPlan?.meals[day]?.[mealType.id];
                      return (
                        <div 
                          key={mealType.id}
                          className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
                          onClick={() => {
                            setSelectedDay(day);
                            setSelectedMealType(mealType.id);
                          }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">{mealType.icon} {mealType.name}</span>
                            <span className="text-xs text-gray-500">{mealType.time}</span>
                          </div>
                          {meal ? (
                            <div>
                              <div className="text-sm font-medium text-gray-800">{meal.name}</div>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {meal.prepTime}min
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  <Users className="w-3 h-3 mr-1" />
                                  {meal.servings}
                                </Badge>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeMealFromPlan(day, mealType.id);
                                }}
                                className="mt-2 h-6 px-2 text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          ) : (
                            <div className="text-sm text-gray-400">Ingen måltid vald</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </Card>
              ))}
            </div>

            {/* Måltidsval */}
            {selectedDay && selectedMealType && (
              <Card className="p-6">
                <h4 className="font-medium text-lg mb-4">
                  Välj måltid för {selectedDay} - {MEAL_TYPES.find(m => m.id === selectedMealType)?.name}
                </h4>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {meals
                    .filter(meal => meal.type === selectedMealType)
                    .map(meal => (
                      <Card key={meal.id} className="p-4 hover:shadow-md cursor-pointer"
                            onClick={() => addMealToPlan(selectedDay, selectedMealType, meal)}>
                        <h5 className="font-medium mb-2">{meal.name}</h5>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="text-xs">
                            <Clock className="w-3 h-3 mr-1" />
                            {meal.prepTime}min
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            <Users className="w-3 h-3 mr-1" />
                            {meal.servings}
                          </Badge>
                          <Badge variant="outline" className={`text-xs ${
                            meal.difficulty === 'lätt' ? 'bg-green-50 text-green-700' :
                            meal.difficulty === 'medel' ? 'bg-yellow-50 text-yellow-700' :
                            'bg-red-50 text-red-700'
                          }`}>
                            {meal.difficulty}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {meal.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                          ))}
                        </div>
                      </Card>
                    ))}
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Inköpslista */}
          <TabsContent value="shopping" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold">Inköpslista</h3>
              <div className="text-sm text-gray-600">
                {shoppingList.filter(item => item.checked).length} av {shoppingList.length} inhandlat
              </div>
            </div>

            {shoppingList.length === 0 ? (
              <Card className="p-8 text-center">
                <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Ingen inköpslista än</h3>
                <p className="text-gray-600 mb-4">
                  Planera din vecka först, sedan kan du generera en inköpslista automatiskt.
                </p>
                <Button onClick={() => setActiveTab('planning')}>
                  Gå till planering
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {INGREDIENT_CATEGORIES.map(category => {
                  const categoryItems = shoppingList.filter(item => item.category === category);
                  if (categoryItems.length === 0) return null;

                  return (
                    <Card key={category} className="p-4">
                      <h4 className="font-medium text-lg mb-3">{category}</h4>
                      <div className="space-y-2">
                        {categoryItems.map(item => (
                          <div 
                            key={item.id}
                            className={`flex items-center gap-3 p-2 rounded hover:bg-gray-50 cursor-pointer ${
                              item.checked ? 'opacity-60' : ''
                            }`}
                            onClick={() => toggleShoppingItem(item.id)}
                          >
                            <CheckCircle2 className={`w-5 h-5 ${
                              item.checked ? 'text-green-600' : 'text-gray-300'
                            }`} />
                            <span className={`flex-1 ${item.checked ? 'line-through' : ''}`}>
                              {item.name}
                            </span>
                            <span className="text-sm text-gray-500">
                              {item.amount} {item.unit}
                            </span>
                          </div>
                        ))}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Recept */}
          <TabsContent value="meals" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold">Mina recept</h3>
              <Badge variant="outline">{meals.length} recept</Badge>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {meals.map(meal => (
                <Card key={meal.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-lg">{meal.name}</h4>
                      <p className="text-sm text-gray-600 capitalize">{meal.type}</p>
                    </div>
                    <Badge className={`${
                      meal.difficulty === 'lätt' ? 'bg-green-100 text-green-800' :
                      meal.difficulty === 'medel' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {meal.difficulty}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      {meal.prepTime} min
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Users className="w-4 h-4" />
                      {meal.servings} portioner
                    </div>
                  </div>

                  <div className="mb-4">
                    <h5 className="font-medium mb-2">Ingredienser:</h5>
                    <ul className="text-sm space-y-1">
                      {meal.ingredients.map(ingredient => (
                        <li key={ingredient.id} className="text-gray-600">
                          {ingredient.amount} {ingredient.unit} {ingredient.name}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mb-4">
                    <h5 className="font-medium mb-2">Instruktioner:</h5>
                    <p className="text-sm text-gray-600">{meal.instructions}</p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {meal.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* ADHD-tips */}
        <Card className="p-6 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center gap-2">
            <ChefHat className="w-5 h-5" />
            ADHD-tips för matplanering
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-green-700 mb-2">🗓️ Planera i förväg</h4>
              <p className="text-green-600">
                Färdig matsedel minskar stress och impulshandling i butiken.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-green-700 mb-2">📝 Använd listor</h4>
              <p className="text-green-600">
                Automatisk inköpslista hjälper dig komma ihåg allt du behöver.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-green-700 mb-2">🔄 Börja enkelt</h4>
              <p className="text-green-600">
                Välj lätta recept först. Du kan alltid lägga till mer komplexa senare.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-green-700 mb-2">⏰ Förbered på kvällen</h4>
              <p className="text-green-600">
                Fundera på nästa dags måltider redan kvällen innan.
              </p>
            </div>
          </div>
        </Card>

      </div>
    </InteractiveTemplate>
  );
}