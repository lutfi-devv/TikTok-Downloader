// API Configuration for TikTok Downloader
const ApiConfig = {
    // Primary API Endpoint
    endpoint: 'https://api.nvidiabotz.xyz/download/tiktok',
    
    // Backup APIs (if primary fails)
    backups: [
        'https://api.tiklydown.eu.org/api/download',
        'https://api.tiktokdownloader.com/api/v1/download'
    ],
    
    // API Timeout (ms)
    timeout: 30000,
    
    // Retry attempts
    maxRetries: 2,
    
    // Headers
    headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://www.tiktok.com/'
    },
    
    // Methods
    methods: {
        validateUrl(url) {
            const patterns = [
                /tiktok\.com\/@[\w.]+\/video\/\d+/i,
                /vt\.tiktok\.com\/\w+/i,
                /vm\.tiktok\.com\/\w+/i,
                /tiktok\.com\/t\/\w+/i
            ];
            return patterns.some(pattern => pattern.test(url));
        },
        
        formatApiUrl(url) {
            return `${this.endpoint}?url=${encodeURIComponent(url)}`;
        },
        
        parseResponse(data) {
            // NvidiaBotz specific parsing
            if (data.status === 'success' && data.result) {
                return {
                    success: true,
                    data: {
                        title: data.result.desc || '',
                        author: data.result.author || '',
                        duration: data.result.duration || 0,
                        thumbnail: data.result.cover || '',
                        video: {
                            hd: data.result.hd || data.result.video || '',
                            wm: data.result.wm || '',
                            nowm: data.result.nowm || '',
                            audio: data.result.music_url || ''
                        },
                        stats: {
                            likes: data.result.likes || 0,
                            comments: data.result.comments || 0,
                            shares: data.result.shares || 0,
                            plays: data.result.play_count || 0
                        }
                    }
                };
            }
            return { success: false, error: data.message || 'Unknown error' };
        }
    }
};

// Export for use in script.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ApiConfig;
} else {
    window.ApiConfig = ApiConfig;
}