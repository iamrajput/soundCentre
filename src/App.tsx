import React, { useState, useEffect, useRef } from 'react';
import YouTube from 'react-youtube';
import { Play, Pause, SkipBack, SkipForward, ExternalLink, ListMusic, X, Music2 } from 'lucide-react';
// @ts-ignore
import bgDay from './assets/images/scene-wide.png';
// @ts-ignore
import bgEvening from './assets/images/evening.png';
// @ts-ignore
import bgNight from './assets/images/night.png';

// @ts-ignore
import mobileDay from './assets/images/mobile-bg.png';
// @ts-ignore
import mobileEvening from './assets/images/mobile-evening.png';
// @ts-ignore
import mobileNight from './assets/images/mobile-night.png';





import getplayList from './Helper';

const YouTubeIcon = () => (
  // @ts-ignore
  <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);


const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

interface Track {
  id: string;
  title: string;
  artist: string;
  art: string;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export default function App() {
  const [currentTimeStr, setCurrentTimeStr] = useState('');
  const [greeting, setGreeting] = useState('');
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [currentBgImage, setCurrentBgImage] = useState(bgDay);
  const [onlineCount, setOnlineCount] = useState(0);




  const getGreeting = (date: Date) => {
    const hour = date.getHours();
    if (hour >= 5 && hour < 12) return 'सुप्रभात';
    if (hour >= 12 && hour < 17) return 'नमस्ते';
    if (hour >= 17 && hour < 21) return 'शुभ संध्या';
    return 'शुभ रात्रि';
  };



  const getBackgroundImage = (date: Date) => {
  const hour = date.getHours();
  const isMobile = window.matchMedia('(max-width: 767px)').matches;

  if (isMobile) {
    if (hour >= 17 && hour <= 20) return mobileEvening;
    if (hour >= 21 || hour < 3) return mobileNight;
    return mobileDay;
  }

  if (hour >= 17 && hour <= 20) return bgEvening;
  if (hour >= 21 || hour < 3) return bgNight;
  return bgDay;
};

  // Use refs so callbacks always see fresh values without stale closures
  const playerRef = useRef<any>(null);
  const currentTrackIndexRef = useRef(0);
  // Tracks the "intended" playing state so we can resync/resume Media Session
  // and playback after the app returns from being backgrounded/minimized.
  const isPlayingRef = useRef(false);

  const [playlist, setPlaylist] = useState<Track[]>([]);

  // Load playlist from YouTube playlist using API
  useEffect(() => {
    // const loadPlaylist = async () => {
    //   try {
    //     if (!YOUTUBE_API_KEY) {
    //       console.warn('YouTube API key not set');
    //       return;
    //     }

    //     // YouTube Playlist ID
    //     const PLAYLIST_ID = 'PLTJ1PnzCWyFw';
    //     const allTracks: Track[] = [];
    //     let nextPageToken = '';

    //     // Fetch all playlist items with snippet (with pagination)
    //     do {
    //       const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails,snippet&maxResults=50&playlistId=${PLAYLIST_ID}&pageToken=${nextPageToken}&key=${YOUTUBE_API_KEY}`;
    //       const response = await fetch(url);
          
    //       if (!response.ok) {
    //         throw new Error(`YouTube API error: ${response.status}`);
    //       }

    //       const data = await response.json();

    //       // Extract video data from playlist items
    //       if (data.items) {
    //         data.items.forEach((item: any) => {
    //           const videoId = item.contentDetails.videoId;
    //           const snippet = item.snippet;
    //           allTracks.push({
    //             id: videoId,
    //             title: snippet?.title || 'Unknown Title',
    //             artist: snippet?.videoOwnerChannelTitle || 'Unknown Artist',
    //             art: getThumbnail(videoId),
    //           });
    //         });
    //       }

    //       // Handle pagination
    //       nextPageToken = data.nextPageToken || '';
    //     } while (nextPageToken);

    //     setPlaylist(allTracks);
    //   } catch (error) {
    //     console.warn('Unable to load playlist from YouTube API:', error);
    //     // Fallback 1: Try JSON file
    //     try {
    //       const response = await fetch('/playlist.json');
    //       if (!response.ok) throw new Error('Failed to load fallback playlist');
    //       const data = await response.json();
    //       const playlistIds: Array<Pick<Track, 'id'>> = data.playlist || [];
    //       setPlaylist(
    //         playlistIds.map((track) => ({
    //           ...track,
    //           art: getThumbnail(track.id),
    //           title: '',
    //           artist: '',
    //         }))
    //       );
    //     } catch (fallbackError) {
    //       console.warn('Unable to load playlist from JSON:', fallbackError);
    //       // Fallback 2: Use hardcoded mock data from API response
    //       const mockPlaylistData: Track[] = [
    //         {
    //           id: 'N0jnLZxYwYc',
    //           title: 'Mujhse Mohabbat Ka Izhaar (HD)| Hum Hain Rahi Pyar Ke (1993)',
    //           artist: 'Shemaroo Filmi Gaane',
    //           art: getThumbnail('N0jnLZxYwYc'),
    //         },
    //         {
    //           id: '3NWMK2MRqIk',
    //           title: 'Tumsa Koi Pyaara | Khuddar | Govinda, Karisma Kapoor',
    //           artist: 'Tips Official',
    //           art: getThumbnail('3NWMK2MRqIk'),
    //         },
    //         {
    //           id: 'bga_0ziOOfQ',
    //           title: 'Woh Meri Neend Mera Chain Lyrical - Hum Hain Rahi Pyar Ke',
    //           artist: 'Tips Official',
    //           art: getThumbnail('bga_0ziOOfQ'),
    //         },
    //         {
    //           id: 'oFxbBeYhLqM',
    //           title: 'Saaton Janam Main Tere Full Lyrical |Video Song | Dilwale',
    //           artist: 'Ishtar Music',
    //           art: getThumbnail('oFxbBeYhLqM'),
    //         },
    //         {
    //           id: 'nNhv8A_rJTg',
    //           title: 'Oye Raju Pyar Na Kariyo Lyrical Video',
    //           artist: 'T-Series Bollywood Classics',
    //           art: getThumbnail('nNhv8A_rJTg'),
    //         },
    //         {
    //           id: 'd3lZvNexPL0',
    //           title: 'Bahut Pyar Karte Hain (Male) [Full Song] (HQ) W/ Lyrics',
    //           artist: 'thebollysongs8',
    //           art: getThumbnail('d3lZvNexPL0'),
    //         },
    //         {
    //           id: 'CTuvMubzXpU',
    //           title: 'Jeeta Tha Jiske Liye Full Lyrical Video Song | Dilwale',
    //           artist: 'Ishtar Music',
    //           art: getThumbnail('CTuvMubzXpU'),
    //         },
    //         {
    //           id: 'i1IsLVz6T9Q',
    //           title: 'Kumar Sanu & Sadhana Sargam Live Sydney - Teri umeed tera intezar',
    //           artist: 'Chintan Ramola',
    //           art: getThumbnail('i1IsLVz6T9Q'),
    //         },
    //         {
    //           id: '5y_TCKNzAMI',
    //           title: 'Tumse Milne Ko Dil Karta Hai ❤️🎶 | Phool Aur Kaante',
    //           artist: 'Zee Music Classic',
    //           art: getThumbnail('5y_TCKNzAMI'),
    //         },
    //         {
    //           id: 'fBylcT-TWZw',
    //           title: 'Bas Ek Sanam Chahiye Aashiqui Ke Liye" Lyrical Video | Aashiqui',
    //           artist: 'T-Series Bollywood Classics',
    //           art: getThumbnail('fBylcT-TWZw'),
    //         },
    //       ];
    //       setPlaylist(mockPlaylistData);
    //       console.warn('Using mock playlist data as fallback');
    //     }
    //   }
    // };

   // loadPlaylist();
    setPlaylist(getplayList);
  }, []);

  useEffect(() => {
    currentTrackIndexRef.current = currentTrackIndex;
  }, [currentTrackIndex]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };

    const handleAppInstalled = () => {
      setIsInstallable(false);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // useEffect(() => {
  //   if (!YOUTUBE_API_KEY || playlist.length === 0) return;

  //   const fetchMetadata = async () => {
  //     try {
  //       const ids = playlist.map((track) => track.id).join(',');
  //       const res = await fetch(
  //         `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${ids}&key=${YOUTUBE_API_KEY}`
  //       );
  //       if (!res.ok) return;
  //       const data = await res.json();

  //       setPlaylist((current) =>
  //         current.map((track) => {
  //           const snippet = data.items?.find((item: any) => item.id === track.id)?.snippet;
  //           return {
  //             ...track,
  //             title: snippet?.title ?? track.title,
  //             artist: snippet?.channelTitle ?? track.artist,
  //           };
  //         })
  //       );
  //     } catch (error) {
  //       console.warn('Unable to fetch YouTube metadata', error);
  //     }
  //   };

  //   fetchMetadata();
  // }, [playlist]);

  const currentTrack = playlist[currentTrackIndex] || { id: '', title: 'Loading...', artist: '', art: '' };

  // Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTimeStr(
        now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase()
      );
      setGreeting(getGreeting(now));
      setCurrentBgImage(getBackgroundImage(now));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Progress ticker — also keeps the Android/Chrome lock-screen & notification
  // scrubber (Media Session position state) in sync while playing, including
  // while minimized.
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      try {
        const t = playerRef.current?.getCurrentTime();
        if (typeof t === 'number') {
          setProgress(t);
          if ('mediaSession' in navigator && duration > 0) {
            navigator.mediaSession.setPositionState({
              duration,
              playbackRate: 1,
              position: Math.min(t, duration),
            });
          }
        }
      } catch (_) {}
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, duration]);

  // Online count - simulate with random number
  useEffect(() => {
    const initialCount = Math.floor(Math.random() * 50) + 10;
    setOnlineCount(initialCount);

    const interval = setInterval(() => {
      setOnlineCount((prev) => {
        const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
        return Math.max(prev + change, 5);
      });
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const onReady = (event: any) => {
    playerRef.current = event.target;
  };

  const onStateChange = (event: any) => {
    if (event.data === 1) {
      // playing
      setIsPlaying(true);
      setDuration(event.target.getDuration());
    } else if (event.data === 2) {
      // paused by user — only this state sets isPlaying false
      setIsPlaying(false);
    } else if (event.data === 0) {
      // ended — auto-advance
      const nextIndex = (currentTrackIndexRef.current + 1) % playlist.length;
      setCurrentTrackIndex(nextIndex);
      setProgress(0);
      setDuration(0);
      playerRef.current?.loadVideoById(playlist[nextIndex].id);
    }
    // states -1 (unstarted) and 3 (buffering) intentionally ignored
    // so the spinning UI stays consistent while a new track loads
  };

  const handlePlayPause = () => {
    if (!playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  };

  const handleNext = () => {
    const nextIndex = (currentTrackIndex + 1) % playlist.length;
    setCurrentTrackIndex(nextIndex);
    setProgress(0);
    setDuration(0);
    if (playerRef.current) {
      // loadVideoById plays immediately; cueVideoById loads without playing
      if (isPlaying) {
        playerRef.current.loadVideoById(playlist[nextIndex].id);
      } else {
        playerRef.current.cueVideoById(playlist[nextIndex].id);
      }
    }
  };

  const handlePrev = () => {
    const prevIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    setCurrentTrackIndex(prevIndex);
    setProgress(0);
    setDuration(0);
    if (playerRef.current) {
      if (isPlaying) {
        playerRef.current.loadVideoById(playlist[prevIndex].id);
      } else {
        playerRef.current.cueVideoById(playlist[prevIndex].id);
      }
    }
  };

  const handleSelectTrack = (index: number) => {
    setCurrentTrackIndex(index);
    setProgress(0);
    setDuration(0);
    setShowPlaylist(false);
    // Always starts playing when user taps a track in the playlist
    playerRef.current?.loadVideoById(playlist[index].id);
  };

  const handleInstallClick = async () => {
    if (!installPrompt) return;

    installPrompt.prompt();
    const choice = await installPrompt.userChoice;

    if (choice.outcome === 'accepted') {
      console.log('Sound Center installed successfully');
    }

    setInstallPrompt(null);
    setIsInstallable(false);
  };

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setProgress(newTime);
    playerRef.current?.seekTo(newTime, true);
  };

  // --- Background playback support (Android / installed PWA) ---
  // The Media Session API is what lets Chrome/Android keep this track
  // "alive" as the active media session when the app is minimized, and
  // is what puts the notification + lock-screen controls (play/pause/
  // next/prev) on screen. Without it, Chrome has no reason to treat this
  // tab as a music player once it's backgrounded.

  // 1. Metadata — update whenever the track changes.
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentTrack.id) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentTrack.title,
      artist: currentTrack.artist,
      album: 'Sound Center',
      artwork: [96, 128, 192, 256, 384, 512].map((size) => ({
        src: currentTrack.art,
        sizes: `${size}x${size}`,
        type: 'image/jpeg',
      })),
    });
  }, [currentTrack.id, currentTrack.title, currentTrack.artist, currentTrack.art]);

  // 2. Playback state — keeps the notification/lock-screen play-pause icon correct.
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
  }, [isPlaying]);

  // 3. Action handlers — wires the notification/lock-screen buttons to your
  // existing controls, so next/prev/play/pause work while minimized.
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    navigator.mediaSession.setActionHandler('play', () => {
      playerRef.current?.playVideo();
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      playerRef.current?.pauseVideo();
    });
    navigator.mediaSession.setActionHandler('previoustrack', handlePrev);
    navigator.mediaSession.setActionHandler('nexttrack', handleNext);
    navigator.mediaSession.setActionHandler('seekto', (details) => {
      if (typeof details.seekTime === 'number') {
        playerRef.current?.seekTo(details.seekTime, true);
        setProgress(details.seekTime);
      }
    });

    return () => {
      (['play', 'pause', 'previoustrack', 'nexttrack', 'seekto'] as const).forEach((action) => {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch (_) {}
      });
    };
  }, [currentTrackIndex, playlist.length, isPlaying]);

  // 4. Resync on returning to foreground — if Chrome/Android ever pauses the
  // hidden iframe while minimized (e.g. very aggressive battery savers),
  // this resumes it the moment the app is reopened instead of leaving the
  // UI stuck showing "playing" while nothing is actually playing.
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && playerRef.current && isPlayingRef.current) {
        const state = playerRef.current.getPlayerState?.();
        if (state !== 1) {
          playerRef.current.playVideo();
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  return (
    <div
      className="min-h-screen relative flex items-center justify-center font-sans overflow-hidden bg-zinc-900"
      style={{ backgroundImage: `url(${currentBgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      {/* Single persistent YouTube iframe — never remounts, we switch via loadVideoById */}
      <div className="absolute -left-[9999px] -top-[9999px] w-1 h-1 overflow-hidden pointer-events-none" aria-hidden="true">
        {playlist.length > 0 && (
          <YouTube
            videoId={playlist[0].id}
            onReady={onReady}
            onStateChange={onStateChange}
            opts={{ playerVars: { autoplay: 0, controls: 0, disablekb: 1 } }}
          />
        )}
      </div>

      {/* Top Nav */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start text-white/90 text-sm font-medium z-20">
        <span>{currentTimeStr || '6:00 am'}</span>
        
        {/* Online Count - Top Center */}
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-blink"></div>
          <span className="text-green-400">{onlineCount} online</span>
        </div>
        
        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4">
          {isInstallable && (
            <button
              onClick={handleInstallClick}
              className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-white hover:bg-white/15 transition-colors"
            >
              Install App
            </button>
          )}
          <button
            onClick={() => setShowPlaylist(true)}
            className="flex items-center gap-1 hover:text-white transition-colors"
          >
            <ListMusic size={16} />
            <span>Playlist ({playlist.length})</span>
          </button>
          {/* {currentTrack.id && (
            <a
              href={`https://music.youtube.com/watch?v=${currentTrack.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <YouTubeIcon />
              YT Music <ExternalLink size={12} className="ml-0.5" />
            </a>
          )} */}
        </div>
      </div>

      {/* Title — ~40% from top */}
      <div className="absolute w-full text-center z-10 drop-shadow-2xl px-4" style={{ top: '35%', transform: 'translateY(-50%)' }}>
        <h1
          className="text-6xl md:text-8xl lg:text-9xl font-bold text-white tracking-wider font-serif"
          style={{ textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}
        >
          {greeting}
        </h1>
      </div>

      {/* Player Bar */}
      <div className="absolute w-full flex flex-col items-center px-4" style={{ bottom: '8%' }}>
        <div className="w-full max-w-2xl bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2rem] p-4 flex items-center gap-4 sm:gap-6 shadow-2xl">

          {/* Album Art */}
          <div className="relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden shadow-lg border border-white/20">
            <img
              src={currentTrack.art}
              alt="Album Art"
              className={`w-full h-full object-cover scale-110 ${isPlaying ? 'animate-[spin_8s_linear_infinite]' : ''}`}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-4 h-4 bg-zinc-900 rounded-full border border-white/30" />
            </div>
          </div>

          {/* Track Info & Seek */}
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <h3 className="text-white font-semibold text-base sm:text-lg truncate">{currentTrack.title}</h3>
            <p className="text-white/60 text-sm truncate">{currentTrack.artist}</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="text-white/50 text-xs w-8 text-right tabular-nums">{formatTime(progress)}</span>
              <div className="flex-1 relative flex items-center h-4 cursor-pointer">
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  value={progress}
                  onChange={handleSeek}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white transition-all duration-300 ease-out"
                    style={{ width: `${duration ? (progress / duration) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <span className="text-white/50 text-xs w-8 tabular-nums">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0 px-2">
            <button onClick={handlePrev} className="text-white/70 hover:text-white transition-colors p-2">
              <SkipBack size={20} fill="currentColor" />
            </button>
            <button
              onClick={handlePlayPause}
              className="w-12 h-12 flex items-center justify-center bg-white text-zinc-900 rounded-full hover:scale-105 active:scale-95 transition-all shadow-lg"
            >
              {isPlaying
                ? <Pause size={24} fill="currentColor" />
                : <Play size={24} fill="currentColor" className="ml-1" />}
            </button>
            <button onClick={handleNext} className="text-white/70 hover:text-white transition-colors p-2">
              <SkipForward size={20} fill="currentColor" />
            </button>
          </div>
        </div>
      </div>

      {/* Credit Text */}
      <div className="absolute bottom-0 w-full p-4 text-center text-white/60 text-xs z-20">
        <p>Developed with ❤️ by Atul</p>
      </div>

      {/* Playlist Modal */}
      <div
        className={`absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity duration-300 ${
          showPlaylist ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="relative w-full max-w-lg max-h-[80vh] overflow-hidden rounded-2xl bg-zinc-900 border border-white/10 shadow-2xl flex flex-col">
          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-zinc-800">
            <h2 className="text-white font-semibold flex items-center gap-2">
              <Music2 size={18} />
              Playlist
            </h2>
            <button onClick={() => setShowPlaylist(false)} className="text-white/60 hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>
          <div className="overflow-y-auto flex-1 p-2">
            {playlist.map((track, index) => (
              <button
                key={track.id}
                onClick={() => handleSelectTrack(index)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                  index === currentTrackIndex
                    ? 'bg-white/15 border border-white/20'
                    : 'hover:bg-white/5'
                }`}
              >
                <div className="relative shrink-0 w-12 h-12 rounded-lg overflow-hidden">
                  <img src={track.art} alt={track.title} className="w-full h-full object-cover" />
                  {index === currentTrackIndex && isPlaying && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="text-white text-lg">▶</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-sm truncate ${index === currentTrackIndex ? 'text-white' : 'text-white/80'}`}>
                    {track.title}
                  </p>
                  <p className="text-white/50 text-xs truncate">{track.artist}</p>
                </div>
                <span className="text-white/30 text-xs shrink-0">{index + 1}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
