import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion } from 'framer-motion';

const Metronome = () => {
  const [bpm, setBpm] = useState(100);
  const [isPlaying, setIsPlaying] = useState(false);
  const [beatIndex, setBeatIndex] = useState(0);
  const [beatsPerMeasure, setBeatsPerMeasure] = useState(4);
  const [soundType, setSoundType] = useState('beep');
  const [darkMode, setDarkMode] = useState(false);
  const [lastTapTime, setLastTapTime] = useState(null);


  const intervalRef = useRef(null);
  const activeSoundsRef = useRef([]);

  const sounds = useMemo(() => ({
    beep: new Audio('/sounds/beep.wav'),
    wood: new Audio('/sounds/wood.wav'),
    click: new Audio('/sounds/click.wav'),
  }), []);

  const playSound = () => {
    const sound = sounds[soundType];
    if (sound) {
      const clone = sound.cloneNode();
      clone.play().catch(() => {});
      activeSoundsRef.current.push(clone);

      clone.onended = () => {
        activeSoundsRef.current = activeSoundsRef.current.filter(s => s !== clone);
      };
    }
  };

  const startMetronome = () => {
    if (isPlaying) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      setIsPlaying(false);
      setBeatIndex(0);

      //توقف صدا بعد از زدن دکمه توقف
      activeSoundsRef.current.forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
      });
      activeSoundsRef.current = [];
    } else {
      playSound();
      setIsPlaying(true);
      let count = 1;
      intervalRef.current = setInterval(() => {
        playSound();
        setBeatIndex(count);
        count = (count + 1) % beatsPerMeasure;
      }, (60 / bpm) * 1000);
    }
  };

  const handleTapTempo = () => {
  const now = Date.now();

  if (lastTapTime) {
    const diffInSeconds = (now - lastTapTime) / 1000;
    const newBpm = Math.round(60 / diffInSeconds);

    if (newBpm >= 40 && newBpm <= 200) {
      setBpm(newBpm);

      // اگر مترونوم روشنه، با BPM جدید ریست کن
      if (isPlaying) {
        clearInterval(intervalRef.current);
        let count = 1;
        intervalRef.current = setInterval(() => {
          playSound();
          setBeatIndex(count);
          count = (count + 1) % beatsPerMeasure;
        }, (60 / newBpm) * 1000);
      }
    }
    setLastTapTime(null); // reset
  } else {
    setLastTapTime(now);
  }
};


 const handleBpmChange = (e) => {
  const value = e.target.value;
  setBpm(value);

  const numericValue = Number(value);
  if (numericValue >= 40 && numericValue <= 200) {
    if (isPlaying) {
      clearInterval(intervalRef.current);
      let count = 1;
      intervalRef.current = setInterval(() => {
        playSound();
        setBeatIndex(count);
        count = (count + 1) % beatsPerMeasure;
      }, (60 / numericValue) * 1000);
    }
  }
};


  const handleTimeSignatureChange = (e) => {
    setBeatsPerMeasure(Number(e.target.value));
  };

  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      activeSoundsRef.current.forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
      });
      activeSoundsRef.current = [];
    };
  }, []);

  useEffect(() => {
  if (darkMode) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}, [darkMode]);

  return (
    <div className="mt-12 max-w-md mx-auto p-6 space-y-4 text-center bg-white dark:bg-gray-800 text-black dark:text-white shadow-md rounded-xl">

    <button
  onClick={() => setDarkMode(!darkMode)}
  className="absolute top-4 right-4 px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 text-sm"
>
  {darkMode ? '☀️ روشن' : '🌙 تاریک'}
</button>
  
    
    <h2 className="text-2xl font-bold">🎵 مترونوم </h2>

      {/* تنظیم تمپو */}
      <div className="space-y-2">
        <label className="block text-gray-700 dark:text-gray-200 font-semibold">سرعت (BPM): {bpm}</label>

        <button
  onClick={handleTapTempo}
  className="w-full py-2 rounded bg-green-500 text-white font-bold"
>
  👆 محاسبه تنپو (Tap)
</button>


        <input type="range" min="40" max="200" value={bpm} onChange={handleBpmChange} className="w-full" />
        <input type="number" min="40" max="200" value={bpm} onChange={handleBpmChange} className="w-24 text-center border rounded bg-white dark:bg-gray-700 text-black dark:text-white" />
      </div>

      {/* انتخاب نوع صدا */}
      <div className="space-y-2">
        <label className="block text-gray-700 dark:text-gray-200 font-semibold">نوع صدا:</label>
        <select value={soundType} onChange={(e) => setSoundType(e.target.value)} className="w-full border rounded p-1 bg-white dark:bg-gray-700 text-black dark:text-white">
          <option value="beep">Beep</option>
          <option value="wood">Wood</option>
          <option value="click">Click</option>
        </select>
      </div>

      {/* انتخاب میزان */}
      <div className="space-y-2">
        <label className="block text-gray-700 dark:text-gray-200 font-semibold">میزان:</label>
        <select value={beatsPerMeasure} onChange={handleTimeSignatureChange} className="w-full border rounded p-1 bg-white dark:bg-gray-700 text-black dark:text-white">
          <option value="4">4/4</option>
          <option value="3">3/4</option>
          <option value="6">6/8</option>
        </select>
      </div>

      {/* دکمه کنترل پخش */}
      <button
        onClick={startMetronome}
        className={`w-full py-2 rounded text-white font-bold ${isPlaying ? 'bg-red-600' : 'bg-green-600'}`}
      >
        {isPlaying ? 'توقف' : 'شروع'}
      </button>

      {/* نمایش ضرب */}
     <div className="flex justify-center gap-2 mt-4">
  {[...Array(beatsPerMeasure)].map((_, i) => (
    <motion.div
      key={i}
      animate={i === beatIndex ? { scale: [1, 1.4, 1] } : { scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`w-6 h-6 rounded-full transition ${
        i === beatIndex ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
      }`}
    />
  ))}
</div>
</div>
  );
};

export default Metronome;
