import React, { useState, useEffect, useRef } from 'react';
import {
    Video,
    PlayCircle,
    Bell,
    Menu,
    X,
    LogOut,
    MapPin,
    Clock,
    AlertTriangle,
    Ambulance,
    Shield,
    Send,
    CheckCircle,
    RefreshCw,
    AlertCircle,
    Mic,
    Square,
    Play
} from 'lucide-react';

// API Base URL
const API_BASE_URL = 'http://localhost:5000';

// CCTV streams from Binamarga - Akses Tanjung Priok
const cameraFeeds = [
    {
        id: 1,
        name: "CCTV 59+000 B",
        location: "Jalan Tol Akses Tanjung Priok",
        streamUrl: "https://extstream.hk-opt2.com/LiveApp/streams/956464037412277558025165.m3u8"
    },
    {
        id: 2,
        name: "CCTV 58+400 B",
        location: "Jalan Tol Akses Tanjung Priok",
        streamUrl: "https://extstream.hk-opt2.com/LiveApp/streams/501264524429471982550467.m3u8"
    },
    {
        id: 3,
        name: "CCTV 58+400 A",
        location: "Jalan Tol Akses Tanjung Priok",
        streamUrl: "https://extstream.hk-opt2.com/LiveApp/streams/687489889091511277827377.m3u8"
    },
    {
        id: 4,
        name: "CCTV 59+000 A",
        location: "Jalan Tol Akses Tanjung Priok",
        streamUrl: "https://extstream.hk-opt2.com/LiveApp/streams/095660838019901274554950.m3u8"
    },
    {
        id: 5,
        name: "ATP GT SEMPER II",
        location: "Gerbang Tol Semper II",
        streamUrl: "https://extstream.hk-opt2.com/LiveApp/streams/539029826611825636156852.m3u8"
    },
    {
        id: 6,
        name: "ATP GT KOJA DIRECT",
        location: "Gerbang Tol Koja Direct",
        streamUrl: "https://extstream.hk-opt2.com/LiveApp/streams/849705788476171969074221.m3u8"
    },
];

// HLS Video Player Component
const HLSVideoPlayer = ({ streamUrl, name }) => {
    const videoRef = React.useRef(null);
    const [isLoading, setIsLoading] = React.useState(true);
    const [hasError, setHasError] = React.useState(false);

    React.useEffect(() => {
        const video = videoRef.current;
        let hls = null;

        const initHLS = async () => {
            // Dynamically import HLS.js
            const Hls = (await import('hls.js')).default;

            if (Hls.isSupported()) {
                hls = new Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                });
                hls.loadSource(streamUrl);
                hls.attachMedia(video);

                hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    setIsLoading(false);
                    video.play().catch(() => { });
                });

                hls.on(Hls.Events.ERROR, (event, data) => {
                    if (data.fatal) {
                        setHasError(true);
                        setIsLoading(false);
                    }
                });
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                // Safari native HLS support
                video.src = streamUrl;
                video.addEventListener('loadedmetadata', () => {
                    setIsLoading(false);
                    video.play().catch(() => { });
                });
                video.addEventListener('error', () => {
                    setHasError(true);
                    setIsLoading(false);
                });
            } else {
                setHasError(true);
                setIsLoading(false);
            }
        };

        initHLS();

        return () => {
            if (hls) {
                hls.destroy();
            }
        };
    }, [streamUrl]);

    if (hasError) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-gray-800">
                <div className="text-center">
                    <Video size={48} className="text-red-500 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">Stream tidak tersedia</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-full">
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800 z-10">
                    <div className="text-center">
                        <div className="animate-pulse mb-3">
                            <Video size={48} className="text-gray-500 mx-auto" />
                        </div>
                        <p className="text-gray-400 text-sm">Memuat stream...</p>
                    </div>
                </div>
            )}
            <video
                ref={videoRef}
                className="w-full h-full object-cover"
                muted
                playsInline
            />
        </div>
    );
};

export default function Dashboard() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('livestream');
    const [selectedVideo, setSelectedVideo] = useState(null);

    // Dummy available units data
    const availableAmbulances = [
        { id: 'AMB-001', plate: 'B 1234 AMB', driver: 'Budi Santoso', distance: '1.2 km', status: 'ready' },
        { id: 'AMB-002', plate: 'B 5678 AMB', driver: 'Ahmad Wijaya', distance: '2.5 km', status: 'ready' },
        { id: 'AMB-003', plate: 'B 9012 AMB', driver: 'Dedi Kurniawan', distance: '3.1 km', status: 'ready' },
        { id: 'AMB-004', plate: 'B 3456 AMB', driver: 'Eko Prasetyo', distance: '4.0 km', status: 'ready' },
    ];

    const availablePolice = [
        { id: 'POL-001', plate: 'B 1111 POL', driver: 'Iptu Agus Rahman', distance: '0.8 km', status: 'ready' },
        { id: 'POL-002', plate: 'B 2222 POL', driver: 'Bripka Hendri S.', distance: '1.5 km', status: 'ready' },
        { id: 'POL-003', plate: 'B 3333 POL', driver: 'Aipda Surya K.', distance: '2.2 km', status: 'ready' },
        { id: 'POL-004', plate: 'B 4444 POL', driver: 'Briptu Fajar M.', distance: '3.5 km', status: 'ready' },
    ];

    // Push notification multi-step states
    const [notifStep, setNotifStep] = useState(0); // 0: idle, 1: select ambulance, 2: sending ambulance, 3: select police, 4: sending police, 5: done
    const [selectedAmbulances, setSelectedAmbulances] = useState([]);
    const [selectedPoliceUnits, setSelectedPoliceUnits] = useState([]);
    const [isSending, setIsSending] = useState(false);
    const [notificationLog, setNotificationLog] = useState(null);

    // State for accidents from API
    const [accidents, setAccidents] = useState([]);
    const [accidentsLoading, setAccidentsLoading] = useState(true);
    const [accidentsError, setAccidentsError] = useState(null);

    // Audio recording states
    const [isRecording, setIsRecording] = useState(false);
    const [audioUrl, setAudioUrl] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const audioPlayerRef = useRef(null);

    // Generate random coordinates in Makassar area
    const generateRandomCoordinate = () => {
        // Makassar area bounds
        const latMin = -5.20, latMax = -5.08;
        const lngMin = 119.35, lngMax = 119.50;
        const lat = (Math.random() * (latMax - latMin) + latMin).toFixed(4);
        const lng = (Math.random() * (lngMax - lngMin) + lngMin).toFixed(4);
        return { lat, lng };
    };

    // Fetch accidents from API
    const fetchAccidents = async () => {
        setAccidentsLoading(true);
        setAccidentsError(null);
        try {
            const response = await fetch(`${API_BASE_URL}/api/accidents/latest`);
            if (!response.ok) {
                throw new Error('Gagal mengambil data kecelakaan');
            }
            const data = await response.json();

            // Ensure data is an array
            const accidentsArray = Array.isArray(data) ? data : (data.accidents || data.data || []);

            // Transform API data to match our format with random coordinates for map
            const transformedData = accidentsArray.map(acc => ({
                id: acc.id,
                location: acc.location_name || acc.lokasi || acc.location || 'Lokasi tidak diketahui',
                coordinates: generateRandomCoordinate(), // Random coordinates for map
                date: acc.waktu || acc.timestamp || acc.date || '-',
                severity: acc.confidence >= 0.8 ? 'high' : acc.confidence >= 0.5 ? 'medium' : 'low',
                status: acc.status || 'pending',
                videoUrl: acc.video_output ? `${API_BASE_URL}/api/videos/${acc.video_output}` : null,
                thumbnail: acc.video_output ? `${API_BASE_URL}/api/videos/${acc.video_output}` : null,
                confidence: acc.confidence,
                victimCount: acc.victim_count || 0
            }));
            setAccidents(transformedData);
        } catch (error) {
            console.error('Error fetching accidents:', error);
            setAccidentsError(error.message);
        } finally {
            setAccidentsLoading(false);
        }
    };

    // Fetch accidents on mount and when tab changes to replay
    useEffect(() => {
        if (activeTab === 'replay') {
            fetchAccidents();
        }
    }, [activeTab]);

    // Reset notification state when closing modal
    const resetNotifState = () => {
        setNotifStep(0);
        setSelectedAmbulances([]);
        setSelectedPoliceUnits([]);
        setIsSending(false);
        setNotificationLog(null);
        // Reset audio states
        setIsRecording(false);
        setAudioUrl(null);
        setIsPlaying(false);
        if (audioPlayerRef.current) {
            audioPlayerRef.current.pause();
            audioPlayerRef.current = null;
        }
    };

    // Start audio recording
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorderRef.current.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(audioBlob);
                setAudioUrl(url);
                // Stop all tracks
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (error) {
            console.error('Error starting recording:', error);
            alert('Tidak dapat mengakses mikrofon. Pastikan izin mikrofon telah diberikan.');
        }
    };

    // Stop audio recording
    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    // Play recorded audio
    const playAudio = () => {
        if (audioUrl) {
            audioPlayerRef.current = new Audio(audioUrl);
            audioPlayerRef.current.onended = () => setIsPlaying(false);
            audioPlayerRef.current.play();
            setIsPlaying(true);
        }
    };

    // Stop playing audio
    const stopAudio = () => {
        if (audioPlayerRef.current) {
            audioPlayerRef.current.pause();
            audioPlayerRef.current.currentTime = 0;
            setIsPlaying(false);
        }
    };

    // Toggle ambulance selection
    const toggleAmbulanceSelection = (id) => {
        setSelectedAmbulances(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    // Toggle police selection
    const togglePoliceSelection = (id) => {
        setSelectedPoliceUnits(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    // Handle sending ambulance notification and update status via API
    const handleSendAmbulance = async (accidentId) => {
        if (selectedAmbulances.length === 0) return;
        setIsSending(true);
        setNotificationLog(null); // Reset log

        // Get selected ambulance details for notification
        const assignedAmbulances = selectedAmbulances
            .map(id => availableAmbulances.find(a => a.id === id))
            .filter(Boolean)
            .map(a => a.plate)
            .join(', ');

        const timestamp = new Date().toLocaleString('id-ID');
        let logResult = {
            timestamp,
            statusUpdate: { success: false, message: '' },
            pushNotification: { success: false, message: '' }
        };

        try {
            // Call both APIs in parallel: update status and send push notification
            const [statusResponse, pushResponse] = await Promise.all([
                // 1. Update status to handled
                fetch(`${API_BASE_URL}/api/accidents/${accidentId}/status`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'handled' }),
                }),
                // 2. Send push notification to ambulance
                fetch(`${API_BASE_URL}/api/push`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        title: '🚨 KECELAKAAN TERDETEKSI!',
                        body: `Lokasi: ${selectedVideo?.location || 'Tidak diketahui'} - Unit: ${assignedAmbulances} - Segera menuju lokasi!`,
                        accident_id: accidentId
                    }),
                })
            ]);

            // Log status update result
            if (statusResponse.ok) {
                logResult.statusUpdate = { success: true, message: 'Status berhasil diupdate ke "handled"' };
                console.log('✅ Status Update: Berhasil');
            } else {
                logResult.statusUpdate = { success: false, message: `Gagal update status (${statusResponse.status})` };
                console.error('❌ Status Update: Gagal', statusResponse.status);
            }

            // Log push notification result
            if (pushResponse.ok) {
                logResult.pushNotification = { success: true, message: 'Push notification terkirim ke Telegram' };
                console.log('✅ Push Notification: Berhasil');
            } else {
                logResult.pushNotification = { success: false, message: `Gagal mengirim notifikasi (${pushResponse.status})` };
                console.error('❌ Push Notification: Gagal', pushResponse.status);
            }

            // Update local state
            setAccidents(prev => prev.map(acc =>
                acc.id === accidentId ? { ...acc, status: 'handled' } : acc
            ));
            setSelectedVideo(prev => prev ? { ...prev, status: 'handled' } : null);
        } catch (error) {
            console.error('❌ Error:', error);
            logResult.statusUpdate = { success: false, message: `Error: ${error.message}` };
            logResult.pushNotification = { success: false, message: `Error: ${error.message}` };

            // Still update local state even if API fails (for demo)
            setAccidents(prev => prev.map(acc =>
                acc.id === accidentId ? { ...acc, status: 'handled' } : acc
            ));
            setSelectedVideo(prev => prev ? { ...prev, status: 'handled' } : null);
        } finally {
            setNotificationLog(logResult);
            setIsSending(false);
            setNotifStep(5); // Done
        }
    };

    // Close modal and reset
    const handleCloseModal = () => {
        setSelectedVideo(null);
        resetNotifState();
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'high': return 'bg-red-500';
            case 'medium': return 'bg-yellow-500';
            case 'low': return 'bg-green-500';
            default: return 'bg-gray-500';
        }
    };

    const menuItems = [
        { id: 'livestream', label: 'Live Stream', icon: Video },
        { id: 'replay', label: 'Replay Kecelakaan', icon: PlayCircle },
    ];

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar - Desktop */}
            <aside className="hidden md:flex md:flex-col w-64 bg-white shadow-lg">
                <div className="p-4 border-b">
                    <div className="flex items-center space-x-3">
                        <img src="scars.png" alt="SCARS" className="w-12 h-12 object-contain" />
                        <div>
                            <h1 className="font-bold text-gray-800">SCARS</h1>
                            <p className="text-xs text-gray-500">Dashboard</p>
                        </div>
                    </div>
                </div>
                <nav className="flex-1 p-4">
                    {menuItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg mb-2 transition-colors ${activeTab === item.id
                                ? 'bg-red-50 text-red-600'
                                : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <item.icon size={20} />
                            <span className="font-medium">{item.label}</span>
                        </button>
                    ))}
                </nav>
                <div className="p-4 border-t">
                    <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
                    <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white shadow-lg">
                        <div className="p-4 border-b flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <img src="scars.png" alt="SCARS" className="w-10 h-10 object-contain" />
                                <h1 className="font-bold text-gray-800">SCARS</h1>
                            </div>
                            <button onClick={() => setSidebarOpen(false)}>
                                <X size={24} className="text-gray-600" />
                            </button>
                        </div>
                        <nav className="p-4">
                            {menuItems.map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setActiveTab(item.id);
                                        setSidebarOpen(false);
                                    }}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg mb-2 transition-colors ${activeTab === item.id
                                        ? 'bg-red-50 text-red-600'
                                        : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <item.icon size={20} />
                                    <span className="font-medium">{item.label}</span>
                                </button>
                            ))}
                        </nav>
                    </aside>
                </div>
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <header className="bg-white shadow-sm p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <button
                            className="md:hidden"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu size={24} className="text-gray-600" />
                        </button>
                        <h2 className="text-xl font-bold text-gray-800">
                            {menuItems.find(m => m.id === activeTab)?.label}
                        </h2>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                            A
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <main className="flex-1 p-4 md:p-6 overflow-auto">
                    {/* Live Stream Tab */}
                    {activeTab === 'livestream' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {cameraFeeds.map(camera => (
                                <div key={camera.id} className="bg-white rounded-xl shadow-md overflow-hidden">
                                    <div className="aspect-video bg-gray-800 relative">
                                        <HLSVideoPlayer streamUrl={camera.streamUrl} name={camera.name} />
                                        <div className="absolute top-3 left-3 bg-red-500 text-white text-xs px-2 py-1 rounded-full flex items-center space-x-1 z-20">
                                            <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                                            <span>LIVE</span>
                                        </div>
                                    </div>
                                    <div className="p-4">
                                        <h3 className="font-semibold text-gray-800">{camera.name}</h3>
                                        <p className="text-sm text-gray-500 flex items-center mt-1">
                                            <MapPin size={14} className="mr-1" />
                                            {camera.location}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Replay Tab */}
                    {activeTab === 'replay' && (
                        <div className="space-y-4">
                            {/* Header with refresh button */}
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-700">Data Kecelakaan Terbaru</h3>
                                <button
                                    onClick={fetchAccidents}
                                    disabled={accidentsLoading}
                                    className="flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors disabled:opacity-50"
                                >
                                    <RefreshCw size={16} className={accidentsLoading ? 'animate-spin' : ''} />
                                    <span>Refresh</span>
                                </button>
                            </div>

                            {/* Loading State */}
                            {accidentsLoading && (
                                <div className="flex items-center justify-center py-12">
                                    <div className="text-center">
                                        <RefreshCw size={48} className="text-red-500 mx-auto mb-4 animate-spin" />
                                        <p className="text-gray-500">Memuat data kecelakaan...</p>
                                    </div>
                                </div>
                            )}

                            {/* Error State */}
                            {!accidentsLoading && accidentsError && (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                                    <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
                                    <p className="text-red-600 font-medium mb-2">Gagal Memuat Data</p>
                                    <p className="text-red-500 text-sm mb-4">{accidentsError}</p>
                                    <button
                                        onClick={fetchAccidents}
                                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                                    >
                                        Coba Lagi
                                    </button>
                                </div>
                            )}

                            {/* Empty State */}
                            {!accidentsLoading && !accidentsError && accidents.length === 0 && (
                                <div className="bg-gray-50 rounded-xl p-12 text-center">
                                    <PlayCircle size={64} className="text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-500 font-medium">Belum ada data kecelakaan</p>
                                    <p className="text-gray-400 text-sm mt-1">Data kecelakaan akan muncul di sini</p>
                                </div>
                            )}

                            {/* Accidents List */}
                            {!accidentsLoading && !accidentsError && accidents.map(accident => (
                                <div
                                    key={accident.id}
                                    className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col md:flex-row cursor-pointer hover:shadow-lg transition-shadow"
                                    onClick={() => setSelectedVideo(accident)}
                                >
                                    <div className="md:w-64 aspect-video md:aspect-auto relative bg-gray-800">
                                        {accident.thumbnail ? (
                                            <video
                                                src={accident.thumbnail}
                                                className="w-full h-full object-cover"
                                                muted
                                                preload="metadata"
                                                onLoadedData={(e) => {
                                                    // Seek to 1 second for preview frame
                                                    e.target.currentTime = 1;
                                                }}
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <Video size={32} className="text-gray-500" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                            <PlayCircle size={48} className="text-white" />
                                        </div>
                                        {accident.videoUrl && (
                                            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                                                Video
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 p-4">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <h3 className="font-semibold text-gray-800 flex items-center">
                                                    <MapPin size={16} className="mr-2 text-red-500" />
                                                    {accident.location}
                                                </h3>
                                                <p className="text-sm text-gray-500 flex items-center mt-2">
                                                    <Clock size={14} className="mr-1" />
                                                    {accident.date}
                                                </p>
                                                {accident.confidence && (
                                                    <p className="text-xs text-gray-400 mt-1">
                                                        Confidence: {(accident.confidence * 100).toFixed(1)}%
                                                    </p>
                                                )}
                                                {accident.victimCount > 0 && (
                                                    <p className="text-xs text-red-500 mt-1 font-medium">
                                                        🚨 Korban: {accident.victimCount} orang
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <span className={`w-3 h-3 rounded-full ${getSeverityColor(accident.severity)}`}></span>
                                                <span className={`text-xs px-2 py-1 rounded-full ${accident.status === 'pending'
                                                    ? 'bg-yellow-100 text-yellow-700'
                                                    : 'bg-green-100 text-green-700'
                                                    }`}>
                                                    {accident.status === 'pending' ? 'Pending' : 'Handled'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </main>
            </div>

            {/* Video Modal with Push Notification */}
            {selectedVideo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/70" onClick={handleCloseModal} />
                    <div className="relative bg-white rounded-xl overflow-hidden max-w-5xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-4 border-b flex items-center justify-between sticky top-0 bg-white z-10">
                            <h3 className="font-bold text-gray-800">Replay Kecelakaan</h3>
                            <button onClick={handleCloseModal}>
                                <X size={24} className="text-gray-600" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4">
                            {/* Video Section */}
                            <div>
                                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                                    {selectedVideo.videoUrl ? (
                                        <video
                                            src={selectedVideo.videoUrl}
                                            controls
                                            autoPlay
                                            className="w-full h-full"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <div className="text-center">
                                                <Video size={64} className="text-gray-500 mx-auto mb-4" />
                                                <p className="text-gray-400">Video tidak tersedia</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="mt-4 space-y-2">
                                    <p className="font-medium text-gray-800 flex items-center">
                                        <MapPin size={16} className="mr-2 text-red-500" />
                                        {selectedVideo.location}
                                    </p>
                                    <p className="text-sm text-gray-500 flex items-center">
                                        <Clock size={14} className="mr-1" />
                                        {selectedVideo.date}
                                    </p>
                                    {selectedVideo.coordinates && (
                                        <p className="text-xs text-gray-400">
                                            Koordinat: {selectedVideo.coordinates.lat}, {selectedVideo.coordinates.lng}
                                        </p>
                                    )}
                                    {selectedVideo.victimCount > 0 && (
                                        <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 mt-2">
                                            <p className="text-red-600 font-semibold flex items-center">
                                                🚨 Jumlah Korban: {selectedVideo.victimCount} orang
                                            </p>
                                        </div>
                                    )}
                                    <div className="flex items-center mt-2">
                                        <span className={`w-2 h-2 rounded-full mr-2 ${getSeverityColor(selectedVideo.severity)}`}></span>
                                        <span className="text-sm text-gray-600">
                                            Confidence: {selectedVideo.confidence ? (selectedVideo.confidence * 100).toFixed(1) : 0}%
                                        </span>
                                        <span className={`ml-3 text-xs px-2 py-1 rounded-full ${selectedVideo.status === 'pending'
                                            ? 'bg-yellow-100 text-yellow-700'
                                            : 'bg-green-100 text-green-700'
                                            }`}>
                                            {selectedVideo.status === 'pending' ? 'Pending' : 'Handled'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Push Notification Section */}
                            <div className="bg-gray-50 rounded-xl p-4">
                                <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                                    <Bell size={20} className="mr-2 text-red-500" />
                                    Push Notification
                                </h4>

                                {/* Step 0: Initial - Show button to start */}
                                {notifStep === 0 && selectedVideo.status === 'pending' && (
                                    <div className="space-y-4">
                                        <p className="text-sm text-gray-600">
                                            Kirim notifikasi darurat ke tim ambulance dan polisi untuk menangani kecelakaan ini.
                                        </p>
                                        <button
                                            onClick={() => setNotifStep(1)}
                                            className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg flex items-center justify-center space-x-2 transition-all"
                                        >
                                            <AlertTriangle size={20} />
                                            <span>Mulai Kirim Notifikasi</span>
                                        </button>
                                    </div>
                                )}

                                {/* Already Handled */}
                                {selectedVideo.status === 'handled' && notifStep === 0 && (
                                    <div className="text-center py-8">
                                        <CheckCircle size={48} className="text-green-500 mx-auto mb-3" />
                                        <p className="text-green-600 font-medium">Sudah Ditangani</p>
                                        <p className="text-sm text-gray-500 mt-1">Notifikasi sudah dikirim sebelumnya</p>
                                    </div>
                                )}

                                {/* Step 1: Select Ambulance Units */}
                                {notifStep === 1 && (
                                    <div className="space-y-4">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <div className="p-2 bg-red-100 rounded-full">
                                                <Ambulance size={24} className="text-red-500" />
                                            </div>
                                            <div>
                                                <h5 className="font-semibold text-gray-800">Pilih Unit Ambulance</h5>
                                                <p className="text-sm text-gray-500">Unit terdekat dari lokasi kecelakaan</p>
                                            </div>
                                        </div>
                                        <div className="space-y-2 max-h-48 overflow-y-auto">
                                            {availableAmbulances.map(amb => (
                                                <label
                                                    key={amb.id}
                                                    className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${selectedAmbulances.includes(amb.id)
                                                        ? 'bg-red-50 border-red-300'
                                                        : 'bg-white border-gray-200 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedAmbulances.includes(amb.id)}
                                                        onChange={() => toggleAmbulanceSelection(amb.id)}
                                                        className="w-5 h-5 text-red-500 rounded border-gray-300 focus:ring-red-500"
                                                    />
                                                    <div className="ml-3 flex-1">
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-semibold text-gray-800">{amb.plate}</span>
                                                            <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full">{amb.distance}</span>
                                                        </div>
                                                        <p className="text-sm text-gray-500">{amb.driver}</p>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                        <button
                                            onClick={() => handleSendAmbulance(selectedVideo.id)}
                                            disabled={isSending || selectedAmbulances.length === 0}
                                            className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isSending ? (
                                                <>
                                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                    <span>Mengirim ke Ambulance...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Send size={20} />
                                                    <span>Tugaskan {selectedAmbulances.length} Unit Ambulance</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                )}

                                {/* Step 5: Done */}
                                {notifStep === 5 && (
                                    <div className="text-center py-4">
                                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <CheckCircle size={40} className="text-green-500" />
                                        </div>
                                        <h5 className="font-bold text-green-600 text-lg mb-2">Notifikasi Terkirim!</h5>
                                        <p className="text-gray-600 text-sm mb-4">
                                            Semua unit telah diberitahu dan sedang dalam perjalanan.
                                        </p>
                                        <div className="bg-gray-100 rounded-lg p-3 text-left max-h-52 overflow-y-auto">
                                            <p className="text-xs text-gray-500 mb-2 flex items-center">
                                                <Ambulance size={14} className="mr-1 text-red-500" />
                                                Ambulance Ditugaskan ({selectedAmbulances.length} unit)
                                            </p>
                                            {selectedAmbulances.map(id => {
                                                const amb = availableAmbulances.find(a => a.id === id);
                                                return amb && (
                                                    <div key={id} className="text-sm text-gray-700 ml-5 mb-1">
                                                        • {amb.plate} - {amb.driver}
                                                    </div>
                                                );
                                            })}
                                            <p className="text-xs text-blue-600 mt-3 flex items-center">
                                                <Shield size={14} className="mr-1" />
                                                Polisi sudah dinotifikasi via Telegram
                                            </p>
                                        </div>
                                        <button
                                            onClick={handleCloseModal}
                                            className="mt-4 px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg transition-colors"
                                        >
                                            Tutup
                                        </button>

                                        {/* Voice Recording Section */}
                                        <div className="mt-6 pt-4 border-t border-gray-200">
                                            <p className="text-sm text-gray-600 mb-3">Rekam Pesan Suara:</p>
                                            <div className="flex items-center justify-center space-x-3">
                                                {/* Record Button */}
                                                {!isRecording ? (
                                                    <button
                                                        onClick={startRecording}
                                                        className="p-4 bg-red-500 hover:bg-red-600 text-white rounded-full transition-all shadow-lg hover:scale-105"
                                                        title="Mulai Rekam"
                                                    >
                                                        <Mic size={24} />
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={stopRecording}
                                                        className="p-4 bg-red-600 text-white rounded-full animate-pulse transition-all shadow-lg"
                                                        title="Stop Rekam"
                                                    >
                                                        <Square size={24} />
                                                    </button>
                                                )}

                                                {/* Play Button */}
                                                {audioUrl && !isRecording && (
                                                    <>
                                                        {!isPlaying ? (
                                                            <button
                                                                onClick={playAudio}
                                                                className="p-4 bg-green-500 hover:bg-green-600 text-white rounded-full transition-all shadow-lg hover:scale-105"
                                                                title="Play Rekaman"
                                                            >
                                                                <Play size={24} />
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={stopAudio}
                                                                className="p-4 bg-yellow-500 hover:bg-yellow-600 text-white rounded-full transition-all shadow-lg"
                                                                title="Stop Play"
                                                            >
                                                                <Square size={24} />
                                                            </button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                            {isRecording && (
                                                <p className="text-red-500 text-sm mt-2 animate-pulse">● Merekam...</p>
                                            )}
                                            {audioUrl && !isRecording && (
                                                <p className="text-green-600 text-sm mt-2">✓ Rekaman tersedia</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
