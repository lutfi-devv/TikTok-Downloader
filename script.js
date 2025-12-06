document.addEventListener('DOMContentLoaded', function() {
    // API Configuration
    const API_ENDPOINT = 'https://api.nvidiabotz.xyz/download/tiktok';
    
    // Elements
    const urlInput = document.getElementById('urlInput');
    const downloadBtn = document.getElementById('downloadBtn');
    const clearBtn = document.getElementById('clearBtn');
    const loadingCard = document.getElementById('loadingCard');
    const resultCard = document.getElementById('resultCard');
    const closeResultBtn = document.getElementById('closeResultBtn');
    const videoThumbnail = document.getElementById('videoThumbnail');
    const videoDuration = document.getElementById('videoDuration');
    const videoTitle = document.getElementById('videoTitle');
    const videoAuthor = document.getElementById('videoAuthor');
    const videoMusic = document.getElementById('videoMusic');
    const processTime = document.getElementById('processTime');
    const qualityButtons = document.getElementById('qualityButtons');
    const directDownload = document.getElementById('directDownload');
    const copyBtn = document.getElementById('copyBtn');
    const shareBtn = document.getElementById('shareBtn');
    const newBtn = document.getElementById('newBtn');
    const toast = document.getElementById('toast');

    // State
    let currentVideoData = null;
    let selectedQuality = 'hd';

    // Initialize
    initApp();

    function initApp() {
        setupEventListeners();
        loadLastUrl();
        updateProcessTime();
    }

    function setupEventListeners() {
        // Download button click
        downloadBtn.addEventListener('click', handleDownload);
        
        // Enter key in input
        urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleDownload();
        });
        
        // Clear button
        clearBtn.addEventListener('click', () => {
            urlInput.value = '';
            urlInput.focus();
        });
        
        // Close result
        closeResultBtn.addEventListener('click', () => {
            resultCard.style.display = 'none';
        });
        
        // Copy button
        copyBtn.addEventListener('click', copyVideoUrl);
        
        // Share button
        shareBtn.addEventListener('click', shareVideo);
        
        // New download button
        newBtn.addEventListener('click', () => {
            resultCard.style.display = 'none';
            urlInput.value = '';
            urlInput.focus();
        });
        
        // Input focus
        urlInput.addEventListener('focus', () => {
            urlInput.parentElement.style.borderColor = '#667eea';
        });
        
        urlInput.addEventListener('blur', () => {
            urlInput.parentElement.style.borderColor = '#e2e8f0';
        });
    }

    function loadLastUrl() {
        const lastUrl = localStorage.getItem('lastTikTokUrl');
        if (lastUrl) {
            urlInput.value = lastUrl;
        }
    }

    function updateProcessTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit'
        });
        if (processTime) {
            processTime.textContent = timeString;
        }
    }

    async function handleDownload() {
        const url = urlInput.value.trim();
        
        if (!url) {
            showToast('Masukkan link TikTok terlebih dahulu', 'error');
            urlInput.focus();
            return;
        }
        
        if (!isValidTikTokUrl(url)) {
            showToast('Link TikTok tidak valid', 'error');
            return;
        }
        
        // Save URL to localStorage
        localStorage.setItem('lastTikTokUrl', url);
        
        // Show loading
        loadingCard.style.display = 'block';
        resultCard.style.display = 'none';
        
        try {
            const videoData = await fetchVideoData(url);
            currentVideoData = videoData;
            displayVideoResult(videoData);
            
            // Hide loading, show result
            loadingCard.style.display = 'none';
            resultCard.style.display = 'block';
            
            // Scroll to result
            resultCard.scrollIntoView({ behavior: 'smooth' });
            
            showToast('Video berhasil diambil!', 'success');
        } catch (error) {
            loadingCard.style.display = 'none';
            showToast(error.message || 'Gagal mengambil video', 'error');
            console.error('Download error:', error);
        }
    }

    function isValidTikTokUrl(url) {
        const patterns = [
            /^(https?:\/\/)?(www\.)?tiktok\.com\/@[\w.-]+\/video\/\d+/,
            /^(https?:\/\/)?(vt|vm)\.tiktok\.com\/\w+/,
            /^(https?:\/\/)?tiktok\.com\/t\/\w+/,
            /^(https?:\/\/)?m\.tiktok\.com\/v\/\d+\.html/
        ];
        return patterns.some(pattern => pattern.test(url));
    }

    async function fetchVideoData(url) {
        showToast('Mengambil data video...', 'info');
        
        try {
            // API call to NvidiaBotz
            const apiUrl = `${API_ENDPOINT}?url=${encodeURIComponent(url)}`;
            
            const response = await fetch(apiUrl, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'TikTokDownloader/1.0'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            
            // Process NvidiaBotz API response
            if (data.status === 'success' && data.result) {
                return {
                    title: data.result.desc || 'Video TikTok',
                    author: data.result.author || '@unknown',
                    music: data.result.music || 'Original Sound',
                    duration: data.result.duration ? formatDuration(data.result.duration) : '0:00',
                    thumbnail: data.result.cover || data.result.thumbnail || '',
                    videoUrl: data.result.video || data.result.hd || data.result.wm || '',
                    noWatermark: data.result.nowm || data.result.video || '',
                    hd: data.result.hd || data.result.video || '',
                    wm: data.result.wm || '',
                    audio: data.result.music_url || '',
                    stats: {
                        likes: data.result.likes || '0',
                        comments: data.result.comments || '0',
                        shares: data.result.shares || '0'
                    }
                };
            } else {
                throw new Error(data.message || 'Video tidak ditemukan atau private');
            }
        } catch (error) {
            console.error('API Error:', error);
            throw new Error('Gagal mengambil data video. Coba lagi nanti.');
        }
    }

    function formatDuration(seconds) {
        if (!seconds) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    function displayVideoResult(data) {
        // Thumbnail
        if (data.thumbnail) {
            videoThumbnail.src = data.thumbnail;
            videoThumbnail.onerror = () => {
                videoThumbnail.src = 'https://via.placeholder.com/1280x720/667eea/ffffff?text=TikTok+Video';
            };
        }
        
        // Video info
        videoTitle.textContent = data.title || 'Video TikTok';
        videoAuthor.textContent = data.author || '@unknown';
        videoMusic.textContent = data.music || 'Original Sound';
        videoDuration.textContent = data.duration || '0:00';
        
        // Update process time
        updateProcessTime();
        
        // Quality buttons
        renderQualityButtons(data);
        
        // Direct download button
        renderDirectDownloadButton(data);
    }

    function renderQualityButtons(data) {
        qualityButtons.innerHTML = '';
        
        const qualities = [
            { id: 'hd', label: 'HD Quality', url: data.hd || data.videoUrl, size: 'HD' },
            { id: 'nowm', label: 'No Watermark', url: data.noWatermark || data.videoUrl, size: 'No WM' },
            { id: 'wm', label: 'With Watermark', url: data.wm || data.videoUrl, size: 'WM' },
            { id: 'audio', label: 'Audio Only', url: data.audio, size: 'MP3' }
        ];
        
        qualities.forEach(quality => {
            if (!quality.url) return;
            
            const button = document.createElement('button');
            button.className = `quality-btn ${quality.id === selectedQuality ? 'active' : ''}`;
            button.innerHTML = `
                <span class="quality-label">${quality.label}</span>
                <span class="quality-size">${quality.size}</span>
            `;
            
            button.addEventListener('click', () => {
                // Update active state
                document.querySelectorAll('.quality-btn').forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                selectedQuality = quality.id;
                
                // Update direct download button
                renderDirectDownloadButton(data);
            });
            
            qualityButtons.appendChild(button);
        });
    }

    function renderDirectDownloadButton(data) {
        directDownload.innerHTML = '';
        
        let downloadUrl = '';
        let buttonText = '';
        
        switch(selectedQuality) {
            case 'hd':
                downloadUrl = data.hd || data.videoUrl;
                buttonText = 'Download HD Video';
                break;
            case 'nowm':
                downloadUrl = data.noWatermark || data.videoUrl;
                buttonText = 'Download No Watermark';
                break;
            case 'wm':
                downloadUrl = data.wm || data.videoUrl;
                buttonText = 'Download With Watermark';
                break;
            case 'audio':
                downloadUrl = data.audio;
                buttonText = 'Download Audio MP3';
                break;
            default:
                downloadUrl = data.videoUrl;
                buttonText = 'Download Video';
        }
        
        if (!downloadUrl) return;
        
        const button = document.createElement('button');
        button.className = 'direct-btn';
        button.innerHTML = `
            <i class="fas fa-download"></i>
            <span>${buttonText}</span>
        `;
        
        button.addEventListener('click', () => {
            startDownload(downloadUrl, `${data.title.substring(0, 50)}.mp4`);
        });
        
        directDownload.appendChild(button);
    }

    function startDownload(url, filename) {
        if (!url) {
            showToast('Link download tidak tersedia', 'error');
            return;
        }
        
        showToast('Mengarahkan ke download...', 'info');
        
        // Create temporary download link
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        
        // Trigger download
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        // Log download
        console.log('Download started:', { url, filename, timestamp: new Date().toISOString() });
        
        showToast('Download dimulai!', 'success');
    }

    function copyVideoUrl() {
        if (!currentVideoData || !currentVideoData.videoUrl) {
            showToast('Tidak ada link untuk disalin', 'error');
            return;
        }
        
        navigator.clipboard.writeText(currentVideoData.videoUrl)
            .then(() => {
                showToast('Link berhasil disalin!', 'success');
            })
            .catch(err => {
                console.error('Copy failed:', err);
                showToast('Gagal menyalin link', 'error');
            });
    }

    function shareVideo() {
        if (!currentVideoData) {
            showToast('Tidak ada data video untuk dibagikan', 'error');
            return;
        }
        
        const shareData = {
            title: currentVideoData.title || 'Video TikTok',
            text: `Tonton video ini: ${currentVideoData.title}`,
            url: currentVideoData.videoUrl || window.location.href
        };
        
        if (navigator.share) {
            navigator.share(shareData)
                .then(() => showToast('Berhasil dibagikan!', 'success'))
                .catch(err => console.log('Sharing cancelled:', err));
        } else {
            copyVideoUrl();
            showToast('Link disalin ke clipboard', 'info');
        }
    }

    function showToast(message, type = 'info') {
        // Clear existing toast
        toast.textContent = message;
        toast.className = 'toast';
        
        // Add type class
        const typeClass = type === 'error' ? 'error' : 
                         type === 'success' ? 'success' : 'info';
        toast.classList.add(typeClass);
        
        // Show toast
        toast.classList.add('show');
        
        // Auto hide
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // Add CSS for toast types
    const style = document.createElement('style');
    style.textContent = `
        .toast.error { background: #f56565; }
        .toast.success { background: #48bb78; }
        .toast.info { background: #4299e1; }
    `;
    document.head.appendChild(style);

    // Public function for testing
    window.testAPI = function(url) {
        urlInput.value = url || 'https://vt.tiktok.com/ZSNfN7Xqk/';
        handleDownload();
    };
});