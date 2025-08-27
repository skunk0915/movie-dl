chrome.runtime.onInstalled.addListener(() => {
    console.log('Video Downloader 拡張機能がインストールされました');
});

chrome.action.onClicked.addListener((tab) => {
    chrome.tabs.sendMessage(tab.id, { action: 'scanVideos' });
});

chrome.downloads.onChanged.addListener((delta) => {
    if (delta.state && delta.state.current === 'complete') {
        console.log('ダウンロード完了:', delta.id);
        
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: 'Video Downloader',
            message: '動画のダウンロードが完了しました'
        });
    }
    
    if (delta.state && delta.state.current === 'interrupted') {
        console.log('ダウンロード中断:', delta.id);
        
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: 'Video Downloader',
            message: 'ダウンロードが中断されました'
        });
    }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'downloadVideo') {
        downloadVideo(request.url, request.filename)
            .then(result => sendResponse(result))
            .catch(error => sendResponse({ error: error.message }));
        return true;
    }
});

async function downloadVideo(url, filename) {
    try {
        const downloadId = await chrome.downloads.download({
            url: url,
            filename: filename || generateFilename(url),
            saveAs: true
        });
        
        return { success: true, downloadId: downloadId };
    } catch (error) {
        console.error('ダウンロードエラー:', error);
        throw error;
    }
}

function generateFilename(url) {
    try {
        const urlObj = new URL(url);
        let filename = urlObj.pathname.split('/').pop();
        
        if (!filename || !filename.includes('.')) {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            filename = `video_${timestamp}.mp4`;
        }
        
        filename = filename.replace(/[<>:"/\\|?*]/g, '_');
        
        return `videos/${filename}`;
    } catch (error) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        return `videos/video_${timestamp}.mp4`;
    }
}

chrome.runtime.onConnect.addListener((port) => {
    if (port.name === 'popup') {
        port.onDisconnect.addListener(() => {
            console.log('ポップアップが閉じられました');
        });
    }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        console.log('ページの読み込み完了:', tab.url);
    }
});