'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CalendarHeart, Volume2, ArrowLeft, CheckCircle2, Circle, Clock, Sparkles } from 'lucide-react';
import { Card } from '@/components/design-system/Card';
import { Disclaimer } from '@/components/design-system/Disclaimer';
import { useApp } from '@/context/AppContext';
import { speakText } from '@/lib/speech';
import { getMemoryItems, MemoryItem } from '@/lib/api';

interface DayTask {
  id: string;
  time: string;
  title: string;
  subtitle: string;
  voiceText: string;
  done: boolean;
}

const INITIAL_TASKS: DayTask[] = [
  {
    id: 't1',
    time: '07:30 AM',
    title: 'Warm Herbal Tulsi Tea (ঔষধি চাহ)',
    subtitle: 'Warm cup of Tulsi and ginger tea on the veranda.',
    voiceText: 'ৰাতিপুৱা ৭:৩০ বজাত তুলসী আৰু আদাৰ গৰম চাহ খোৱাৰ সময়।',
    done: true,
  },
  {
    id: 't2',
    time: '08:30 AM',
    title: 'Veranda Morning Walk (পুৱাৰ খোজ কঢ়া)',
    subtitle: '15 minutes of gentle walking and fresh morning air.',
    voiceText: 'পুৱাৰ সতেজ বতাহত বাৰাণ্ডাত ১৫ মিনিট শান্তভাৱে খোজ কাঢ়ক।',
    done: false,
  },
  {
    id: 't3',
    time: '11:30 AM',
    title: 'Neuro-Play Cognitive Games (মনৰ খেল)',
    subtitle: 'Relaxing 10-minute pair matching and target tap games.',
    voiceText: 'মন সতেজ ৰাখিবলৈ নিউৰো-প্লেৰ সহজ মনৰ খেল খেলাৰ সময়।',
    done: false,
  },
  {
    id: 't4',
    time: '01:00 PM',
    title: 'Nourishing Midday Meal (দুপৰীয়াৰ আহাৰ)',
    subtitle: 'Fresh seasonal vegetables, lentils, and a glass of warm water.',
    voiceText: 'দুপৰীয়াৰ পুষ্টিকৰ খাদ্য আৰু এগিলাচ কুহুমীয়া পানী খোৱাৰ সময়।',
    done: false,
  },
  {
    id: 't5',
    time: '06:00 PM',
    title: 'Family Call with Ananya (মাজনীৰ লগত কথা)',
    subtitle: 'Your daughter Ananya will call on the phone.',
    voiceText: 'সন্ধিয়া ৬ বজাত জীয়ৰী অনন্যাৰ ফোন আহিব। তাইৰ লগত মনৰ কথা পাতক।',
    done: false,
  },
];

export default function MyDayPage() {
  const { t, language } = useApp();
  const [tasks, setTasks] = useState<DayTask[]>(INITIAL_TASKS);

  useEffect(() => {
    getMemoryItems('elder-borun-gogoi-001').then((items: MemoryItem[]) => {
      const customTasks = items
        .filter((item) => item.kind === 'task' || item.kind === 'event')
        .map((item, idx) => ({
          id: item.id || `custom-task-${idx}`,
          time: item.remind_at || 'Today',
          title: item.title,
          subtitle: item.body,
          voiceText: `${item.title}. ${item.body}`,
          done: false,
        }));
      if (customTasks.length > 0) {
        setTasks([...customTasks, ...INITIAL_TASKS]);
      }
    });
  }, []);

  const toggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === taskId ? { ...item, done: !item.done } : item
      )
    );
  };

  const handleSpeak = (text: string) => {
    speakText(text, language);
  };

  const completedCount = tasks.filter((t) => t.done).length;

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-4xl mx-auto w-full py-2">
      {/* Header */}
      <div className="flex items-center justify-between p-6 rounded-elder bg-white border-2 border-elder-border shadow-sm">
        <div className="flex items-center gap-4">
          <Link
            href="/elder"
            className="w-14 h-14 rounded-2xl bg-elder-card hover:bg-amber-100 flex items-center justify-center text-elder-text border-2 border-elder-border focus:ring-4 focus:ring-emerald-700/30 transition-all flex-shrink-0"
            aria-label={t.nav.back}
          >
            <ArrowLeft className="w-7 h-7" />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-elder-secondary font-bold text-xs uppercase tracking-wider">
              <CalendarHeart className="w-4 h-4" />
              <span>Daily Routine</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-elder-text mt-0.5">
              {t.elder_home.tile_day_title} (মোৰ দিনটো)
            </h1>
            <p className="text-sm text-elder-muted font-medium mt-1">
              Gentle schedule, peaceful moments, and caring family reminders.
            </p>
          </div>
        </div>

        <div className="hidden sm:flex px-4 py-2 rounded-full bg-emerald-50 border border-emerald-300 text-elder-primary text-sm font-bold items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-600" />
          <span>{completedCount} of {tasks.length} Done</span>
        </div>
      </div>

      {/* Routine Cards */}
      <div className="flex flex-col gap-4">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`p-5 rounded-elder border-2 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm ${
              task.done
                ? 'bg-emerald-50/70 border-emerald-300'
                : 'bg-white border-elder-border hover:border-elder-primary'
            }`}
          >
            {/* Left Content */}
            <div className="flex items-start gap-4 flex-1">
              <button
                type="button"
                onClick={() => toggleTask(task.id)}
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 cursor-pointer focus:outline-none focus:ring-4 focus:ring-emerald-700/30 mt-0.5"
                aria-label={`Toggle task: ${task.title}`}
              >
                {task.done ? (
                  <CheckCircle2 className="w-10 h-10 text-emerald-700" />
                ) : (
                  <Circle className="w-10 h-10 text-gray-400 hover:text-elder-primary" />
                )}
              </button>

              <div className="flex flex-col">
                <div className="flex items-center gap-2 text-xs font-bold text-elder-secondary">
                  <Clock className="w-4 h-4" />
                  <span>{task.time}</span>
                </div>
                <h2
                  className={`text-lg md:text-xl font-bold mt-0.5 ${
                    task.done ? 'line-through text-gray-500' : 'text-elder-text'
                  }`}
                >
                  {task.title}
                </h2>
                <p className="text-sm text-elder-muted mt-0.5">
                  {task.subtitle}
                </p>
              </div>
            </div>

            {/* Listen button */}
            <button
              type="button"
              onClick={() => handleSpeak(task.voiceText)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-elder-card hover:bg-amber-100 text-elder-text font-bold text-sm border border-elder-border transition-all min-h-[48px] cursor-pointer self-end sm:self-center focus:ring-4 focus:ring-emerald-700/30"
              aria-label={`Listen to ${task.title}`}
            >
              <Volume2 className="w-5 h-5 text-elder-primary" />
              <span>Listen</span>
            </button>
          </div>
        ))}
      </div>

      <Disclaimer compact />
    </div>
  );
}
