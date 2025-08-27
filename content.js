chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'scanVideos') {
        const videos = findAllVideos();
        sendResponse({ videos: videos });
    }
    return true;
});

function findAllVideos() {
    const videoElements = [];
    const foundUrls = new Set();
    
    const videoTags = document.querySelectorAll('video');
    videoTags.forEach(video => {
        if (video.src && !foundUrls.has(video.src)) {
            foundUrls.add(video.src);
            videoElements.push({
                src: video.src,
                type: 'video-tag',
                size: getEstimatedSize(video),
                duration: video.duration || 0,
                element: 'video'
            });
        }
        
        if (video.children) {
            Array.from(video.children).forEach(source => {
                if (source.tagName === 'SOURCE' && source.src && !foundUrls.has(source.src)) {
                    foundUrls.add(source.src);
                    videoElements.push({
                        src: source.src,
                        type: 'source-tag',
                        size: getEstimatedSize(video),
                        duration: video.duration || 0,
                        element: 'source'
                    });
                }
            });
        }
    });
    
    const iframes = document.querySelectorAll('iframe');
    iframes.forEach(iframe => {
        try {
            const src = iframe.src;
            if (src && isVideoIframe(src)) {
                const videoUrl = extractVideoUrl(src);
                if (videoUrl && !foundUrls.has(videoUrl)) {
                    foundUrls.add(videoUrl);
                    videoElements.push({
                        src: videoUrl,
                        type: 'iframe-embedded',
                        size: null,
                        duration: 0,
                        element: 'iframe'
                    });
                }
            }
        } catch (e) {
            console.warn('iframe処理エラー:', e);
        }
    });
    
    const mediaElements = document.querySelectorAll('source[src*=".mp4"], source[src*=".webm"], source[src*=".ogg"], link[href*=".mp4"], link[href*=".webm"], link[href*=".ogg"]');
    mediaElements.forEach(element => {
        const url = element.src || element.href;
        if (url && !foundUrls.has(url)) {
            foundUrls.add(url);
            videoElements.push({
                src: url,
                type: 'media-link',
                size: null,
                duration: 0,
                element: element.tagName.toLowerCase()
            });
        }
    });
    
    const objectEmbeds = document.querySelectorAll('object[data*=".mp4"], object[data*=".webm"], embed[src*=".mp4"], embed[src*=".webm"]');
    objectEmbeds.forEach(element => {
        const url = element.data || element.src;
        if (url && !foundUrls.has(url)) {
            foundUrls.add(url);
            videoElements.push({
                src: url,
                type: 'object-embed',
                size: null,
                duration: 0,
                element: element.tagName.toLowerCase()
            });
        }
    });
    
    const videoUrlsInText = findVideoUrlsInText();
    videoUrlsInText.forEach(url => {
        if (!foundUrls.has(url)) {
            foundUrls.add(url);
            videoElements.push({
                src: url,
                type: 'text-link',
                size: null,
                duration: 0,
                element: 'text'
            });
        }
    });
    
    return videoElements.filter(video => isValidVideoUrl(video.src));
}

function isVideoIframe(src) {
    const videoPatterns = [
        /youtube\.com\/embed/,
        /vimeo\.com\/video/,
        /dailymotion\.com\/embed/,
        /twitch\.tv\/embed/,
        /facebook\.com\/plugins\/video/,
        /instagram\.com\/p\/.*\/embed/
    ];
    
    return videoPatterns.some(pattern => pattern.test(src));
}

function extractVideoUrl(iframeSrc) {
    if (iframeSrc.includes('youtube.com/embed/')) {
        const videoId = iframeSrc.match(/\/embed\/([^?&]+)/);
        if (videoId) {
            return `https://www.youtube.com/watch?v=${videoId[1]}`;
        }
    }
    
    return iframeSrc;
}

function findVideoUrlsInText() {
    const videoUrls = [];
    const videoExtensions = /\.(mp4|webm|ogg|avi|mov|wmv|flv|mkv|m4v|3gp)(\?[^\\s]*)?/gi;
    
    const textNodes = getTextNodes(document.body);
    textNodes.forEach(node => {
        const matches = node.textContent.match(videoExtensions);
        if (matches) {
            matches.forEach(match => {
                const urlMatch = node.textContent.match(new RegExp(`https?://[^\\s]*${match.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}`, 'i'));
                if (urlMatch) {
                    videoUrls.push(urlMatch[0]);
                }
            });
        }
    });
    
    return videoUrls;
}

function getTextNodes(element) {
    const textNodes = [];
    const walker = document.createTreeWalker(
        element,
        NodeFilter.SHOW_TEXT,
        null,
        false
    );
    
    let node;
    while (node = walker.nextNode()) {
        textNodes.push(node);
    }
    
    return textNodes;
}

function isValidVideoUrl(url) {
    try {
        const urlObj = new URL(url);
        const validProtocols = ['http:', 'https:', 'blob:', 'data:'];
        if (!validProtocols.includes(urlObj.protocol)) {
            return false;
        }
        
        const videoExtensions = /\\.(mp4|webm|ogg|avi|mov|wmv|flv|mkv|m4v|3gp|m3u8|mpd)($|\\?)/i;
        const videoHosts = /youtube\\.com|vimeo\\.com|dailymotion\\.com|twitch\\.tv/i;
        
        return videoExtensions.test(url) || videoHosts.test(urlObj.hostname);
    } catch (e) {
        return false;
    }
}

function getEstimatedSize(videoElement) {
    if (videoElement.videoWidth && videoElement.videoHeight && videoElement.duration) {
        const pixels = videoElement.videoWidth * videoElement.videoHeight;
        const estimatedBitrate = pixels > 1920 * 1080 ? 5000000 : 
                               pixels > 1280 * 720 ? 2500000 : 1000000;
        return Math.round(estimatedBitrate * videoElement.duration / 8);
    }
    return null;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('Video Downloader: コンテンツスクリプト準備完了');
    });
} else {
    console.log('Video Downloader: コンテンツスクリプト準備完了');
}