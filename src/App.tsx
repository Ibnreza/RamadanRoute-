/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Moon, 
  Sun, 
  MapPin, 
  Home, 
  Calendar as CalendarIcon, 
  Fingerprint, 
  RotateCcw,
  Clock,
  Languages,
  Search,
  X,
  Loader2,
  Settings,
  Activity,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Components ---
const TasbihIcon = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <circle cx="12" cy="4" r="2" />
    <circle cx="18" cy="7" r="2" />
    <circle cx="20" cy="12" r="2" />
    <circle cx="18" cy="17" r="2" />
    <circle cx="12" cy="20" r="2" />
    <circle cx="6" cy="17" r="2" />
    <circle cx="4" cy="12" r="2" />
    <circle cx="6" cy="7" r="2" />
    <path d="M12 20v3" />
  </svg>
);

// --- Types ---
interface RamadanDay {
  ramadan: number;
  date: Date;
  isoDate: string;
  sahari: Date;
  iftar: Date;
  fajr: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  dateStr: string;
  dayName: string;
}

type View = 'dashboard' | 'calendar' | 'prayers' | 'tasbih';
type Language = 'en' | 'bn';

// --- Constants ---
const DEFAULT_CITY = "Chandpur";
const DEFAULT_COUNTRY = "Bangladesh";
const DEFAULT_LAT = "23.233";
const DEFAULT_LON = "90.70";
const RAMADAN_START_DATE_FALLBACK = new Date(2026, 1, 19); // Feb 19, 2026

const COMMON_LOCATIONS = [
  { city: "Dhaka", country: "Bangladesh", flag: "🇧🇩" },
  { city: "Chittagong", country: "Bangladesh", flag: "🇧🇩" },
  { city: "Kachua", country: "Bangladesh", flag: "🇧🇩" },
  { city: "London", country: "UK", flag: "🇬🇧" },
  { city: "New York", country: "USA", flag: "🇺🇸" },
  { city: "Dubai", country: "UAE", flag: "🇦🇪" },
  { city: "Riyadh", country: "Saudi Arabia", flag: "🇸🇦" },
  { city: "Mecca", country: "Saudi Arabia", flag: "🇸🇦" },
  { city: "Medina", country: "Saudi Arabia", flag: "🇸🇦" },
  { city: "Istanbul", country: "Turkey", flag: "🇹🇷" },
  { city: "Jakarta", country: "Indonesia", flag: "🇮🇩" },
  { city: "Kuala Lumpur", country: "Malaysia", flag: "🇲🇾" },
  { city: "Toronto", country: "Canada", flag: "🇨🇦" },
  { city: "Sydney", country: "Australia", flag: "🇦🇺" },
  { city: "Singapore", country: "Singapore", flag: "🇸🇬" },
  { city: "Mumbai", country: "India", flag: "🇮🇳" },
  { city: "Karachi", country: "Pakistan", flag: "🇵🇰" },
  { city: "Cairo", country: "Egypt", flag: "🇪🇬" },
  { city: "Doha", country: "Qatar", flag: "🇶🇦" },
  { city: "Kuwait City", country: "Kuwait", flag: "🇰🇼" }
];

const TASBIH_OPTIONS = [
  { id: 'allah', arabic: 'الله', name: 'Allah', meaning: 'God' },
  { id: 'subhanallah', arabic: 'سُبْحَانَ ٱللَّٰهِ', name: 'SubhanAllah', meaning: 'Glory be to Allah' },
  { id: 'alhamdulillah', arabic: 'ٱلْحَمْدُ لِلَّٰهِ', name: 'Alhamdulillah', meaning: 'Praise be to Allah' },
  { id: 'allahuakbar', arabic: 'ٱللَّٰهُ أَكْبَرُ', name: 'Allahu Akbar', meaning: 'Allah is Greatest' },
  { id: 'astaghfirullah', arabic: 'أَسْتَغْفِرُ ٱللَّٰهَ', name: 'Astaghfirullah', meaning: 'I seek forgiveness from Allah' },
  { id: 'darud', arabic: 'اللهم صل على محمد', name: 'Darud Sharif', meaning: 'Blessings on Muhammad' }
];

const TRANSLATIONS = {
  en: {
    location: "Location",
    changeLocation: "Change Location",
    loading: "Fetching times...",
    error: "Failed to fetch times. Using fallback.",
    ramadanDay: "Ramadan Day",
    sahariEnds: "Sahari Ends",
    iftarStarts: "Iftar Starts",
    dailyIntention: "Daily Intention",
    sahariDua: "Sahari Dua",
    sahariDuaText: "I intend to fast tomorrow for the month of Ramadan for the sake of Allah.",
    sahariDuaArabic: "نَوَيْتُ اَنْ اَصُوْمَ غَدًا مِّনْ شَهْرِ রَمْضَانَ الْمُبَارَكِ فَرْضًا لَكَ يَا اللهُ",
    nextSahari: "Next Sahari",
    timeUntilSahari: "Time until Sahari",
    timeUntilIftar: "Time until Iftar",
    day: "Day",
    date: "Date",
    sahari: "Sahari",
    iftar: "Iftar",
    home: "Home",
    calendar: "Calendar",
    prayers: "Prayers",
    tasbih: "Tasbih",
    reset: "RESET",
    resetConfirm: "Reset counter?",
    subhanallah: "SubhanAllah",
    searchPlaceholder: "Enter city name...",
    fajr: "Fajr",
    dhuhr: "Dhuhr",
    asr: "Asr",
    maghrib: "Maghrib",
    isha: "Isha",
    prayerTimes: "Prayer Times"
  },
  bn: {
    location: "অবস্থান",
    changeLocation: "অবস্থান পরিবর্তন",
    loading: "সময় লোড হচ্ছে...",
    error: "সময় লোড করতে ব্যর্থ। ডিফল্ট সময় ব্যবহৃত হচ্ছে।",
    ramadanDay: "রমজান দিন",
    sahariEnds: "সাহরি শেষ",
    iftarStarts: "ইফতার শুরু",
    dailyIntention: "প্রতিদিনের দোয়া",
    sahariDua: "রোজা রাখার দোয়া",
    sahariDuaText: "আমি আগামীকাল আল্লাহর সন্তুষ্টির জন্য রমজান মাসের রোজা রাখার নিয়ত করলাম।",
    sahariDuaArabic: "نَوَيْتُ اَنْ اَصُوْمَ غَدًا مِّনْ شَهْرِ রَمْضَانَ الْمُবَارَكِ فَرْضًا لَكَ يَا اللهُ",
    nextSahari: "আগামী সাহরি",
    timeUntilSahari: "সাহরি পর্যন্ত সময়",
    timeUntilIftar: "ইফতার পর্যন্ত সময়",
    day: "দিন",
    date: "তারিখ",
    sahari: "সাহরি",
    iftar: "ইফতার",
    home: "হোম",
    calendar: "ক্যালেন্ডার",
    prayers: "নামাজ",
    tasbih: "তাসবিহ",
    reset: "রিসেট",
    resetConfirm: "কাউন্টার রিসেট করবেন?",
    subhanallah: "সুবহানাল্লাহ",
    searchPlaceholder: "শহরের নাম লিখুন...",
    fajr: "ফজর",
    dhuhr: "যোহর",
    asr: "আসর",
    maghrib: "মাগরিব",
    isha: "এশা",
    prayerTimes: "নামাজের সময়"
  }
};

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [lang, setLang] = useState<Language>('bn');
  const [tasbihCount, setTasbihCount] = useState(0);
  const [selectedTasbih, setSelectedTasbih] = useState<typeof TASBIH_OPTIONS[0] | null>(null);
  const [now, setNow] = useState(new Date());
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Location State
  const [city, setCity] = useState(DEFAULT_CITY);
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [lat, setLat] = useState<string | undefined>(DEFAULT_LAT);
  const [lon, setLon] = useState<string | undefined>(DEFAULT_LON);
  const [timezone, setTimezone] = useState("Asia/Dhaka");
  const [method, setMethod] = useState(1); // Default to Karachi (1)
  const [school, setSchool] = useState(1); // Default to Hanafi (1)
  const [sahariType, setSahariType] = useState<'fajr' | 'imsak'>('fajr');
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);

  // Real-time Search Logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length > 2) {
        setIsSearching(true);
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${searchQuery}&addressdetails=1&limit=5`);
          const data = await res.json();
          const formatted = data.map((item: any) => ({
            city: item.address.city || item.address.town || item.address.village || item.display_name.split(',')[0],
            country: item.address.country,
            lat: item.lat,
            lon: item.lon,
            flag: "📍" // Fallback flag
          }));
          setSuggestions(formatted);
        } catch (err) {
          console.error("Search error:", err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSuggestions([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Schedule State
  const [schedule, setSchedule] = useState<RamadanDay[]>([]);

  // --- Fallback Schedule Generation ---
  const generateFallbackSchedule = useCallback(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const date = new Date(RAMADAN_START_DATE_FALLBACK);
      date.setDate(RAMADAN_START_DATE_FALLBACK.getDate() + i);
      
      const sahari = new Date(date);
      sahari.setHours(5, 11 - Math.floor(i / 2), 0);
      
      const iftar = new Date(date);
      iftar.setHours(17, 55 + Math.floor(i / 2), 0);

      const fajr = new Date(sahari);
      const dhuhr = new Date(date); dhuhr.setHours(12, 15, 0);
      const asr = new Date(date); asr.setHours(15, 45, 0);
      const maghrib = new Date(iftar);
      const isha = new Date(date); isha.setHours(19, 15, 0);

      const isoDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;

      return {
        ramadan: i + 1,
        date,
        isoDate,
        sahari,
        iftar,
        fajr,
        dhuhr,
        asr,
        maghrib,
        isha,
        dateStr: date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        dayName: date.toLocaleDateString('en-GB', { weekday: 'short' })
      };
    });
  }, []);

  // --- Fetch Real Schedule ---
  const fetchSchedule = useCallback(async (targetCity: string, targetCountry: string, targetLat?: string, targetLon?: string, targetMethod?: number, targetSchool?: number) => {
    setIsLoading(true);
    setFetchError(null);
    const activeMethod = targetMethod || method;
    const activeSchool = targetSchool !== undefined ? targetSchool : school;
    try {
      // Prioritize lat/lon if available
      const useCoords = targetLat && targetLon;
      const baseUrl = useCoords 
        ? `https://api.aladhan.com/v1/calendar/2026/`
        : `https://api.aladhan.com/v1/calendarByCity/2026/`;
      
      const queryParams = useCoords
        ? `?latitude=${targetLat}&longitude=${targetLon}&method=${activeMethod}&school=${activeSchool}`
        : `?city=${targetCity}&country=${targetCountry}&method=${activeMethod}&school=${activeSchool}`;

      const [resFeb, resMar] = await Promise.all([
        fetch(`${baseUrl}2${queryParams}`),
        fetch(`${baseUrl}3${queryParams}`)
      ]);

      if (!resFeb.ok || !resMar.ok) throw new Error("API Error");

      const [dataFeb, dataMar] = await Promise.all([resFeb.json(), resMar.json()]);
      const allDays = [...dataFeb.data, ...dataMar.data];
      
      // Set Timezone and Coords
      if (allDays.length > 0) {
        setTimezone(allDays[0].meta.timezone);
      }

      // Filter for Ramadan (Month 9 in Hijri)
      const ramadanDays = allDays.filter(day => day.date.hijri.month.number === 9);

      if (ramadanDays.length === 0) throw new Error("No Ramadan days found");

      const newSchedule = ramadanDays.map((day, i) => {
        const dateParts = day.date.gregorian.date.split('-'); // DD-MM-YYYY
        const date = new Date(parseInt(dateParts[2]), parseInt(dateParts[1]) - 1, parseInt(dateParts[0]));
        const isoDate = `${dateParts[2]}-${dateParts[1].padStart(2, '0')}-${dateParts[0].padStart(2, '0')}`;
        
        const parseTime = (timeStr: string, baseDate: Date) => {
          const [time] = timeStr.split(' ');
          const [hours, minutes] = time.split(':');
          const d = new Date(baseDate);
          d.setHours(parseInt(hours), parseInt(minutes), 0, 0);
          return d;
        };

        return {
          ramadan: i + 1,
          date,
          isoDate,
          sahari: parseTime(sahariType === 'fajr' ? day.timings.Fajr : day.timings.Imsak, date),
          iftar: parseTime(day.timings.Maghrib, date),
          fajr: parseTime(day.timings.Fajr, date),
          dhuhr: parseTime(day.timings.Dhuhr, date),
          asr: parseTime(day.timings.Asr, date),
          maghrib: parseTime(day.timings.Maghrib, date),
          isha: parseTime(day.timings.Isha, date),
          dateStr: date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
          dayName: date.toLocaleDateString('en-GB', { weekday: 'short' })
        };
      });

      setSchedule(newSchedule);
      setCity(targetCity);
      setCountry(targetCountry);
      setLat(targetLat);
      setLon(targetLon);
      setMethod(activeMethod);
      setSchool(activeSchool);
    } catch (err) {
      console.error(err);
      setFetchError("Could not load times for this location.");
      if (schedule.length === 0) setSchedule(generateFallbackSchedule());
    } finally {
      setIsLoading(false);
    }
  }, [generateFallbackSchedule, schedule.length]);

  // Initial Load
  useEffect(() => {
    fetchSchedule(DEFAULT_CITY, DEFAULT_COUNTRY, DEFAULT_LAT, DEFAULT_LON, 1, 1);
  }, []);

  // Re-fetch when method, school or sahariType changes
  useEffect(() => {
    if (city && country) {
      fetchSchedule(city, country, lat, lon, method, school);
    }
  }, [method, school, sahariType]);

  // --- Timer logic ---
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- Theme Sync ---
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const t = TRANSLATIONS[lang];

  // --- Derived Data ---
  const localTimeStr = useMemo(() => {
    try {
      return now.toLocaleTimeString('en-GB', { 
        hour12: false, 
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch (e) {
      return now.toLocaleTimeString('en-GB', { hour12: false });
    }
  }, [now, timezone]);

  const todayIdx = useMemo(() => {
    if (schedule.length === 0) return -1;
    try {
      const targetDateStr = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(now); // YYYY-MM-DD
      
      return schedule.findIndex(d => d.isoDate === targetDateStr);
    } catch (e) {
      return schedule.findIndex(d => d.date.toDateString() === now.toDateString());
    }
  }, [schedule, now, timezone]);

  const effectiveDay = useMemo(() => {
    if (schedule.length === 0) return null;
    return todayIdx !== -1 ? schedule[todayIdx] : schedule[0];
  }, [schedule, todayIdx]);

  const countdownData = useMemo(() => {
    if (!effectiveDay || schedule.length === 0) return null;

    // Robust timezone-aware time calculation
    const getSecondsInTimezone = (date: Date, tz: string) => {
      try {
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric',
          hour12: false
        }).formatToParts(date);
        
        const h = parseInt(parts.find(p => p.type === 'hour')?.value || '0');
        const m = parseInt(parts.find(p => p.type === 'minute')?.value || '0');
        const s = parseInt(parts.find(p => p.type === 'second')?.value || '0');
        
        return h * 3600 + m * 60 + s;
      } catch (e) {
        return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
      }
    };

    const currentSeconds = getSecondsInTimezone(now, timezone);
    
    const getTargetSeconds = (targetDate: Date) => {
      return targetDate.getHours() * 3600 + targetDate.getMinutes() * 60;
    };

    let targetSec: number;
    let label: string;
    let progress = 0;

    const sTimeSec = getTargetSeconds(effectiveDay.sahari);
    const iTimeSec = getTargetSeconds(effectiveDay.iftar);

    if (currentSeconds < sTimeSec) {
      targetSec = sTimeSec;
      label = t.timeUntilSahari;
      progress = 0;
    } else if (currentSeconds < iTimeSec) {
      targetSec = iTimeSec;
      label = t.timeUntilIftar;
      const totalFastSec = iTimeSec - sTimeSec;
      const elapsedSec = currentSeconds - sTimeSec;
      progress = (elapsedSec / totalFastSec) * 100;
    } else {
      const nextDay = schedule[todayIdx + 1] || schedule[0];
      targetSec = getTargetSeconds(nextDay.sahari);
      label = t.nextSahari;
      progress = 0;
    }

    let diffSec = targetSec - currentSeconds;
    if (diffSec < 0) diffSec += 86400; // Handle next day wrap around

    const h = Math.floor(diffSec / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    const s = Math.floor(diffSec % 60);

    return {
      label,
      timeStr: `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`,
      progress
    };
  }, [now, effectiveDay, schedule, todayIdx, t, timezone]);

  const nextPrayerData = useMemo(() => {
    if (!effectiveDay || schedule.length === 0) return null;

    const getSecondsInTimezone = (date: Date, tz: string) => {
      try {
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric',
          hour12: false
        }).formatToParts(date);
        const h = parseInt(parts.find(p => p.type === 'hour')?.value || '0');
        const m = parseInt(parts.find(p => p.type === 'minute')?.value || '0');
        const s = parseInt(parts.find(p => p.type === 'second')?.value || '0');
        return h * 3600 + m * 60 + s;
      } catch (e) {
        return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
      }
    };

    const currentSeconds = getSecondsInTimezone(now, timezone);
    const getTargetSeconds = (targetDate: Date) => targetDate.getHours() * 3600 + targetDate.getMinutes() * 60;

    const prayers = [
      { name: t.fajr, time: getTargetSeconds(effectiveDay.fajr) },
      { name: t.dhuhr, time: getTargetSeconds(effectiveDay.dhuhr) },
      { name: t.asr, time: getTargetSeconds(effectiveDay.asr) },
      { name: t.maghrib, time: getTargetSeconds(effectiveDay.maghrib) },
      { name: t.isha, time: getTargetSeconds(effectiveDay.isha) },
    ];

    let next = prayers.find(p => p.time > currentSeconds);
    let diffSec: number;

    if (!next) {
      const nextDay = schedule[todayIdx + 1] || schedule[0];
      next = { name: t.fajr, time: getTargetSeconds(nextDay.fajr) };
      diffSec = (86400 - currentSeconds) + next.time;
    } else {
      diffSec = next.time - currentSeconds;
    }

    const h = Math.floor(diffSec / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    const s = Math.floor(diffSec % 60);

    return {
      name: next.name,
      timeStr: `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
    };
  }, [now, effectiveDay, schedule, todayIdx, t, timezone]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          const detectedCity = data.address.city || data.address.town || data.address.village || "Detected Location";
          const detectedCountry = data.address.country || "Unknown";
          fetchSchedule(detectedCity, detectedCountry, latitude.toString(), longitude.toString());
          setIsLocationModalOpen(false);
        } catch (err) {
          fetchSchedule("Detected Location", "Unknown", latitude.toString(), longitude.toString());
          setIsLocationModalOpen(false);
        }
      },
      (error) => {
        setIsLoading(false);
        alert("Could not detect location: " + error.message);
      }
    );
  };
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const incrementTasbih = () => {
    setTasbihCount(prev => prev + 1);
    if (typeof window !== 'undefined' && window.navigator.vibrate) {
      // Subtle haptic feedback
      window.navigator.vibrate(15);
    }
  };

  const resetTasbih = () => {
    if (confirm(t.resetConfirm)) {
      setTasbihCount(0);
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-300 shadow-2xl relative overflow-hidden">
      {/* Header */}
      <header className="p-5 flex justify-between items-center sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 transition-colors">
        <div className="flex flex-col">
          <h1 className="text-xl font-extrabold text-emerald-600 dark:text-emerald-500 tracking-tight">RAMADAN 2026</h1>
          <button 
            onClick={() => setIsLocationModalOpen(true)}
            className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors group"
          >
            <MapPin size={10} className="text-emerald-500 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-widest">{city}, {country}</span>
            <Settings size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsSettingsModalOpen(true)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all active:scale-90"
            aria-label="Settings"
          >
            <Settings size={18} />
          </button>
          <button 
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all active:scale-90"
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button 
            onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
            className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all active:scale-90"
          >
            <Languages size={14} />
            {lang === 'en' ? 'বাংলা' : 'EN'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 pb-24 overflow-y-auto">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-10 space-y-3">
            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.loading}</p>
          </div>
        )}

        {fetchError && !isLoading && (
          <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-2xl border border-red-100 dark:border-red-800 mb-5">
            <p className="text-xs font-bold text-red-600 dark:text-red-400 text-center">{fetchError}</p>
          </div>
        )}

        <AnimatePresence mode="wait">
          {view === 'dashboard' && effectiveDay && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5"
            >
              {/* Hero Card */}
              <div className="bg-emerald-600 dark:bg-emerald-700 p-8 rounded-[2.5rem] text-white shadow-xl shadow-emerald-200/50 dark:shadow-none relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <p className="text-emerald-100 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{t.ramadanDay}</p>
                      <h2 className="text-4xl font-black tracking-tighter">{effectiveDay.ramadan}</h2>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 justify-end text-emerald-100 mb-1">
                        <Clock size={12} />
                        <span className="text-[10px] font-black uppercase tracking-widest">{timezone}</span>
                      </div>
                      <p className="text-2xl font-black tracking-tighter tabular-nums">{localTimeStr}</p>
                    </div>
                  </div>
                  
                  {countdownData && (
                    <>
                      <div className="mb-8">
                        <p className="text-emerald-100 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{countdownData.label}</p>
                        <h2 className="text-6xl font-black tracking-tighter tabular-nums">{countdownData.timeStr}</h2>
                      </div>
                      
                      {nextPrayerData && (
                        <div className="mb-8 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-emerald-100 text-[9px] font-black uppercase tracking-widest mb-0.5">Next Prayer</p>
                              <p className="text-lg font-black">{nextPrayerData.name}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-emerald-100 text-[9px] font-black uppercase tracking-widest mb-0.5">Countdown</p>
                              <p className="text-lg font-black tabular-nums">{nextPrayerData.timeStr}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="w-full bg-emerald-800/40 h-3 rounded-full overflow-hidden relative border border-white/5">
                        <motion.div 
                          className="bg-white h-full relative"
                          initial={{ width: 0 }}
                          animate={{ width: `${countdownData.progress}%` }}
                          transition={{ 
                            duration: 1.5, 
                            ease: [0.34, 1.56, 0.64, 1]
                          }}
                        >
                          <motion.div 
                            className="absolute inset-0 bg-white blur-md opacity-40"
                            animate={{ opacity: [0.2, 0.5, 0.2] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                          />
                          <motion.div 
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent w-1/2"
                            animate={{ x: ['-100%', '250%'] }}
                            transition={{ duration: 2.5, repeat: Infinity, ease: "linear", repeatDelay: 0.5 }}
                          />
                        </motion.div>
                      </div>
                    </>
                  )}
                </div>
                <Moon className="absolute -bottom-10 -right-10 text-white/10 w-48 h-48 -rotate-12" />
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4 transition-colors">
                  <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center shrink-0">
                    <Sun size={18} />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t.sahariEnds}</p>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{formatTime(effectiveDay.sahari)}</p>
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4 transition-colors">
                  <div className="w-10 h-10 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-2xl flex items-center justify-center shrink-0">
                    <Moon size={18} />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t.iftarStarts}</p>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{formatTime(effectiveDay.iftar)}</p>
                  </div>
                </div>
              </div>

              {/* Dua Section */}
              <div className="bg-slate-900 dark:bg-slate-900 p-6 rounded-[2rem] text-white border border-slate-800">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                  <h3 className="font-bold text-xs uppercase tracking-widest">{t.dailyIntention}</h3>
                </div>
                <div className="space-y-6">
                  <div className="text-right">
                    <p className="text-xs text-emerald-400 font-bold mb-2 uppercase tracking-widest">{t.sahariDua}</p>
                    <p className="text-2xl leading-loose mb-2 font-serif" dir="rtl">
                      {t.sahariDuaArabic}
                    </p>
                    <p className="text-slate-400 text-[11px] italic text-left">
                      {t.sahariDuaText}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'calendar' && (
            <motion.div 
              key="calendar"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm transition-colors">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="p-4 text-left text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t.day}</th>
                      <th className="p-4 text-left text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t.date}</th>
                      <th className="p-4 text-center text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t.sahari}</th>
                      <th className="p-4 text-center text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t.iftar}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {schedule.map(day => (
                      <tr key={day.ramadan} className={`${day.date.toDateString() === now.toDateString() ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : ''} transition-colors`}>
                        <td className="p-4 font-black text-slate-400 dark:text-slate-600">{day.ramadan}</td>
                        <td className="p-4">
                          <div className="font-bold text-slate-800 dark:text-slate-200">{day.dateStr}</div>
                          <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold">{day.dayName}</div>
                        </td>
                        <td className="p-4 text-center text-emerald-600 dark:text-emerald-400 font-bold">
                          {formatTime(day.sahari).replace(' AM', '')}
                        </td>
                        <td className="p-4 text-center text-orange-600 dark:text-orange-400 font-bold">
                          {formatTime(day.iftar).replace(' PM', '')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {view === 'prayers' && effectiveDay && (
            <motion.div 
              key="prayers"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm transition-colors p-6">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                  <h3 className="font-bold text-xs uppercase tracking-widest text-slate-800 dark:text-slate-100">{t.prayerTimes}</h3>
                </div>
                
                <div className="space-y-3">
                  {[
                    { name: t.fajr, time: effectiveDay.fajr, icon: Sun },
                    { name: t.dhuhr, time: effectiveDay.dhuhr, icon: Sun },
                    { name: t.asr, time: effectiveDay.asr, icon: Sun },
                    { name: t.maghrib, time: effectiveDay.maghrib, icon: Moon },
                    { name: t.isha, time: effectiveDay.isha, icon: Moon },
                  ].map((prayer, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm">
                          <prayer.icon size={16} />
                        </div>
                        <span className="font-bold text-slate-700 dark:text-slate-200">{prayer.name}</span>
                      </div>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatTime(prayer.time)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {view === 'tasbih' && (
            <motion.div 
              key="tasbih"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col h-full"
            >
              {!selectedTasbih ? (
                <div className="space-y-6 py-4">
                  <div className="text-center space-y-2">
                    <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">Select Tasbih</h2>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Choose a dhikr to start</p>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4">
                    {TASBIH_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => setSelectedTasbih(option)}
                        className="p-6 bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:border-emerald-500 dark:hover:border-emerald-500 transition-all group text-left flex justify-between items-center"
                      >
                        <div>
                          <p className="text-2xl font-serif mb-1 text-emerald-600 dark:text-emerald-400" dir="rtl">{option.arabic}</p>
                          <p className="font-bold text-slate-800 dark:text-slate-100">{option.name}</p>
                          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{option.meaning}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-300 group-hover:text-emerald-500 transition-colors">
                          <Sparkles size={20} />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 space-y-8 flex-grow">
                  <div className="text-center space-y-4 w-full">
                    <button 
                      onClick={() => setSelectedTasbih(null)}
                      className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest bg-emerald-50 dark:bg-emerald-900/20 px-4 py-2 rounded-full hover:bg-emerald-100 transition-colors"
                    >
                      Change Tasbih
                    </button>
                    
                    <div className="py-4">
                      <p className="text-4xl font-serif text-slate-800 dark:text-slate-100 mb-2" dir="rtl">{selectedTasbih.arabic}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedTasbih.name}</p>
                    </div>

                    <div className="relative h-24 flex items-center justify-center overflow-hidden">
                      <AnimatePresence mode="popLayout">
                        <motion.div 
                          key={tasbihCount}
                          initial={{ y: 40, opacity: 0, scale: 0.5 }}
                          animate={{ y: 0, opacity: 1, scale: 1 }}
                          exit={{ y: -40, opacity: 0, scale: 0.5 }}
                          transition={{ type: "spring", stiffness: 300, damping: 20 }}
                          className="text-7xl font-black text-slate-800 dark:text-slate-100 tracking-tighter"
                        >
                          {tasbihCount}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                  
                  {/* Real Tasbih Style Counter */}
                  <div className="relative">
                    {/* Decorative beads chain */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-full opacity-20 rotate-45"></div>
                    
                    <button 
                      onClick={incrementTasbih}
                      className="relative w-56 h-56 bg-white dark:bg-slate-900 rounded-full border-[12px] border-emerald-50 dark:border-emerald-900/20 shadow-2xl shadow-emerald-200/50 dark:shadow-none flex items-center justify-center active:scale-90 transition-all group z-10"
                    >
                      <div className="w-44 h-44 bg-emerald-600 dark:bg-emerald-700 rounded-full flex items-center justify-center text-white shadow-inner group-hover:bg-emerald-500 transition-colors relative overflow-hidden">
                        <TasbihIcon size={64} className="relative z-10" />
                        
                        {/* Ripple effect on click */}
                        <motion.div 
                          key={tasbihCount}
                          initial={{ scale: 0, opacity: 0.5 }}
                          animate={{ scale: 2, opacity: 0 }}
                          className="absolute inset-0 bg-white rounded-full"
                        />
                      </div>
                    </button>

                    {/* Animated beads around the button */}
                    {[...Array(8)].map((_, i) => (
                      <motion.div
                        key={i}
                        animate={{ 
                          rotate: tasbihCount * 10 + (i * 45),
                        }}
                        transition={{ type: "spring", stiffness: 100 }}
                        className="absolute top-1/2 left-1/2 w-64 h-64 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                      >
                        <div 
                          className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-emerald-200 dark:bg-emerald-800 rounded-full shadow-sm"
                          style={{ opacity: 0.3 + (i * 0.1) }}
                        />
                      </motion.div>
                    ))}
                  </div>

                  <button 
                    onClick={resetTasbih}
                    className="text-slate-400 dark:text-slate-500 text-xs font-bold hover:text-red-500 dark:hover:text-red-400 transition-colors flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-6 py-3 rounded-2xl"
                  >
                    <RotateCcw size={14} /> {t.reset}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Location Modal */}
      <AnimatePresence>
        {isLocationModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-end justify-center">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsLocationModalOpen(false);
                setSearchQuery("");
              }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-t-[2.5rem] p-8 shadow-2xl border-t border-slate-100 dark:border-slate-800 flex flex-col max-h-[90vh]"
            >
              <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto mb-8 shrink-0" />
              
              <div className="flex justify-between items-center mb-6 shrink-0">
                <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">{t.changeLocation}</h3>
                <button 
                  onClick={() => {
                    setIsLocationModalOpen(false);
                    setSearchQuery("");
                  }}
                  className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex flex-col-reverse gap-6 overflow-hidden">
                <div className="space-y-4 shrink-0">
                  <button 
                    onClick={detectLocation}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition-all active:scale-[0.98] shadow-lg shadow-emerald-200 dark:shadow-none"
                  >
                    <MapPin size={18} />
                    Detect My Location
                  </button>
                  
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl pl-11 pr-4 py-4 text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    />
                  </div>
                </div>

                <div className="flex-grow overflow-y-auto pr-1 custom-scrollbar min-h-0">
                  <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ml-1">
                    {searchQuery ? (isSearching ? "Searching..." : "Search Results") : "Popular Cities"}
                  </p>
                  <div className="space-y-2">
                    {(searchQuery ? suggestions : COMMON_LOCATIONS.slice(0, 8)).map((loc, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          fetchSchedule(loc.city, loc.country, loc.lat, loc.lon);
                          setIsLocationModalOpen(false);
                          setSearchQuery("");
                        }}
                        className="w-full text-left px-5 py-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 transition-all group active:scale-[0.98]"
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-4">
                            <div className="text-2xl">{loc.flag || "📍"}</div>
                            <div>
                              <div className="font-extrabold text-base text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{loc.city}</div>
                              <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                                {loc.country}
                              </div>
                            </div>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 dark:group-hover:bg-emerald-900/30 transition-all shadow-sm">
                            <MapPin size={14} />
                          </div>
                        </div>
                      </button>
                    ))}
                    
                    {searchQuery && suggestions.length === 0 && !isSearching && (
                      <div className="text-center py-6">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No cities found</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-end justify-center">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-t-[2.5rem] p-8 shadow-2xl border-t border-slate-100 dark:border-slate-800 flex flex-col max-h-[90vh]"
            >
              <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto mb-8 shrink-0" />
              
              <div className="flex justify-between items-center mb-8 shrink-0">
                <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">Settings</h3>
                <button 
                  onClick={() => setIsSettingsModalOpen(false)}
                  className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-8 overflow-y-auto pr-1 custom-scrollbar pb-10">
                {/* Sahari Cutoff */}
                <div className="space-y-4">
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Sahari End Time</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'fajr', label: 'Fajr Time', desc: 'Standard' },
                      { id: 'imsak', label: 'Imsak Time', desc: '10m Before' }
                    ].map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setSahariType(type.id as any)}
                        className={`p-4 rounded-2xl border transition-all text-left ${
                          sahariType === type.id 
                            ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 text-emerald-700 dark:text-emerald-400' 
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <p className="font-bold text-sm">{type.label}</p>
                        <p className="text-[10px] opacity-60 font-bold uppercase tracking-tighter">{type.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Juristic School */}
                <div className="space-y-4">
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Juristic School (Asr)</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 0, label: 'Standard', desc: 'Shafi, Maliki, Hanbali' },
                      { id: 1, label: 'Hanafi', desc: 'Later Asr' }
                    ].map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setSchool(s.id)}
                        className={`p-4 rounded-2xl border transition-all text-left ${
                          school === s.id 
                            ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 text-emerald-700 dark:text-emerald-400' 
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <p className="font-bold text-sm">{s.label}</p>
                        <p className="text-[10px] opacity-60 font-bold uppercase tracking-tighter">{s.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Calculation Method */}
                <div className="space-y-4">
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Calculation Method</p>
                  <div className="space-y-2">
                    {[
                      { id: 1, name: 'University of Islamic Sciences, Karachi' },
                      { id: 2, name: 'Islamic Society of North America (ISNA)' },
                      { id: 3, name: 'Muslim World League' },
                      { id: 4, name: 'Umm Al-Qura University, Makkah' },
                      { id: 5, name: 'Egyptian General Authority of Survey' },
                      { id: 13, name: 'Diyanet İşleri Başkanlığı (Turkey)' },
                      { id: 12, name: 'Union des Organisations Islamiques de France' }
                    ].map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setMethod(m.id)}
                        className={`w-full p-4 rounded-2xl border transition-all text-left flex items-center justify-between ${
                          method === m.id 
                            ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 text-emerald-700 dark:text-emerald-400' 
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span className="font-bold text-xs">{m.name}</span>
                        {method === m.id && <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 px-6 py-4 flex justify-between items-center z-[100] transition-colors">
        <button 
          onClick={() => setView('dashboard')}
          className={`flex flex-col items-center gap-1.5 transition-all ${view === 'dashboard' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400 dark:text-slate-600'}`}
        >
          <Home size={20} className={view === 'dashboard' ? '-translate-y-1 transition-transform' : ''} />
          <span className="text-[9px] font-bold uppercase tracking-widest">{t.home}</span>
        </button>
        <button 
          onClick={() => setView('calendar')}
          className={`flex flex-col items-center gap-1.5 transition-all ${view === 'calendar' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400 dark:text-slate-600'}`}
        >
          <CalendarIcon size={20} className={view === 'calendar' ? '-translate-y-1 transition-transform' : ''} />
          <span className="text-[9px] font-bold uppercase tracking-widest">{t.calendar}</span>
        </button>
        <button 
          onClick={() => setView('prayers')}
          className={`flex flex-col items-center gap-1.5 transition-all ${view === 'prayers' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400 dark:text-slate-600'}`}
        >
          <Activity size={20} className={view === 'prayers' ? '-translate-y-1 transition-transform' : ''} />
          <span className="text-[9px] font-bold uppercase tracking-widest">{t.prayers}</span>
        </button>
        <button 
          onClick={() => setView('tasbih')}
          className={`flex flex-col items-center gap-1.5 transition-all ${view === 'tasbih' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400 dark:text-slate-600'}`}
        >
          <TasbihIcon size={20} className={view === 'tasbih' ? '-translate-y-1 transition-transform' : ''} />
          <span className="text-[9px] font-bold uppercase tracking-widest">{t.tasbih}</span>
        </button>
      </nav>
    </div>
  );
}
