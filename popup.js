document.addEventListener('DOMContentLoaded', function() {
    const scanBtn = document.getElementById('scanBtn');
    const status = document.getElementById('status');
    const videoList = document.getElementById('videoList');
    
    scanBtn.addEventListener('click', scanForVideos);
    
    async function scanForVideos() {
        scanBtn.disabled = true;
        scanBtn.textContent = '🔍 検索中...';
        status.textContent = 'ページ内の動画を検索しています...';
        
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            const results = await chrome.tabs.sendMessage(tab.id, { action: 'scanVideos' });
            
            if (results && results.videos && results.videos.length > 0) {
                displayVideos(results.videos);
                status.textContent = `${results.videos.length}個の動画が見つかりました`;
            } else {
                showEmptyState();
                status.textContent = '動画が見つかりませんでした';
            }
        } catch (error) {
            console.error('Error scanning for videos:', error);
            status.textContent = 'エラーが発生しました。ページを更新してお試しください。';
            showEmptyState();
        } finally {
            scanBtn.disabled = false;
            scanBtn.textContent = '🔍 動画を検索';
        }
    }
    
    function displayVideos(videos) {
        videoList.innerHTML = '';
        
        videos.forEach((video, index) => {
            const videoItem = document.createElement('div');
            videoItem.className = 'video-item';
            
            videoItem.innerHTML = `
                <div class="video-info">
                    <div class="video-url">${truncateUrl(video.src)}</div>
                    <div class="video-type">${getVideoType(video.src)} | ${formatFileSize(video.size)}</div>
                </div>
                <button class="download-btn" data-src="${video.src}" data-index="${index}">
                    ⬇️ DL
                </button>
            `;
            
            videoList.appendChild(videoItem);
        });
        
        videoList.querySelectorAll('.download-btn').forEach(btn => {
            btn.addEventListener('click', downloadVideo);
        });
    }
    
    function showEmptyState() {
        videoList.innerHTML = '<div class="empty-state">動画が見つかりませんでした</div>';
    }
    
    async function downloadVideo(event) {
        const btn = event.target;
        const videoSrc = btn.dataset.src;
        const originalText = btn.textContent;
        
        btn.disabled = true;
        btn.textContent = '⏳ DL中...';
        
        try {
            const filename = generateFilename(videoSrc);
            
            await chrome.downloads.download({
                url: videoSrc,
                filename: filename,
                saveAs: true
            });
            
            btn.textContent = '✅ 完了';
            setTimeout(() => {
                btn.textContent = originalText;
                btn.disabled = false;
            }, 2000);
            
        } catch (error) {
            console.error('Download error:', error);
            btn.textContent = '❌ エラー';
            setTimeout(() => {
                btn.textContent = originalText;
                btn.disabled = false;
            }, 2000);
        }
    }
    
    function truncateUrl(url) {
        if (url.length > 60) {
            return url.substring(0, 57) + '...';
        }
        return url;
    }
    
    function getVideoType(url) {
        const extension = url.split('.').pop().toLowerCase().split('?')[0];
        return extension || 'video';
    }
    
    function formatFileSize(size) {
        if (!size) return '不明';
        if (size < 1024) return size + ' B';
        if (size < 1024 * 1024) return Math.round(size / 1024) + ' KB';
        return Math.round(size / (1024 * 1024)) + ' MB';
    }
    
    function generateFilename(url) {
        const urlObj = new URL(url);
        let filename = urlObj.pathname.split('/').pop();
        
        if (!filename || !filename.includes('.')) {
            filename = 'video_' + Date.now() + '.mp4';
        }
        
        return 'videos/' + filename;
    }
});