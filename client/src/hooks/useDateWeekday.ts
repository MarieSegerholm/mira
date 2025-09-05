import { useState, useEffect } from 'react';

export interface DateWeekdayState {
  date: string;
  weekday: string;
}

export function useDateWeekday(initialDate?: string) {
  const [dateState, setDateState] = useState<DateWeekdayState>(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayString = `${year}-${month}-${day}`;
    
    const date = initialDate || todayString;
    const weekday = getWeekdayFromDate(date);
    
    return { date, weekday };
  });

  const updateDate = (newDate: string) => {
    const weekday = getWeekdayFromDate(newDate);
    setDateState({ date: newDate, weekday });
  };

  const getWeekdayFromDate = (dateString: string): string => {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      const weekdays = ['Söndag', 'Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lördag'];
      return weekdays[date.getDay()];
    } catch {
      return '';
    }
  };

  // Auto-update weekday when date changes
  useEffect(() => {
    if (dateState.date) {
      const weekday = getWeekdayFromDate(dateState.date);
      if (weekday !== dateState.weekday) {
        setDateState(prev => ({ ...prev, weekday }));
      }
    }
  }, [dateState.date]);

  return {
    date: dateState.date,
    weekday: dateState.weekday,
    updateDate,
    setDate: updateDate,
    setWeekday: (weekday: string) => setDateState(prev => ({ ...prev, weekday }))
  };
}