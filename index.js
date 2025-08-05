
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const YoutubeDlWrap = require('youtube-dl-wrap');

const app = express();
const port = 3000;

// yt-dlp টুলটি ডাউনলোড করে কোথায় রাখা হবে, তার ঠিকানা
const ytdlpPath = path.join(__dirname, 'yt-dlp');
let youtubeDlWrap;

// সার্ভার চালু করার আগে একটি সেটআপ ফাংশন চালানো হবে
async function initializeServer() {
    try {
        // যদি টুলটি আগে থেকে ডাউনলোড করা না থাকে, তাহলেই শুধু ডাউনলোড করা হবে
        if (!fs.existsSync(ytdlpPath)) {
            console.log('yt-dlp tool not found. Downloading now...');
            // গিটহাব থেকে সরাসরি টুলটি ডাউনলোড করা হচ্ছে
            await YoutubeDlWrap.downloadFromGithub(ytdlpPath);
            console.log('yt-dlp downloaded successfully!');
        } else {
            console.log('yt-dlp tool already exists.');
        }

        // ডাউনলোড করা টুলটি ব্যবহার করার জন্য প্রস্তুত করা হচ্ছে
        youtubeDlWrap = new YoutubeDlWrap(ytdlpPath);

        // সার্ভারের বাকি অংশ চালু করা হচ্ছে
        startServer();

    } catch (error) {
        console.error('Failed to initialize or download yt-dlp:', error);
    }
}

function startServer() {
    app.use(cors());
    app.use(express.json());

    app.get('/', (req, res) => {
        res.send('Downloader API (v3 - Final) is running!');
    });

    app.post('/', async (req, res) => {
        const { url } = req.body;
        if (!url) {
            return res.status(400).json({ success: false, error: 'No URL provided.' });
        }

        try {
            console.log(`Processing URL: ${url}`);
            const metadata = await youtubeDlWrap.getVideoInfo(url);
            
            const responseData = {
                success: true,
                title: metadata.title,
                thumbnail: metadata.thumbnail,
                formats: metadata.formats
                    .filter(f => f.url && f.vcodec !== 'none' && f.acodec !== 'none')
                    .map(f => ({
                        resolution: f.format_note || `${f.height}p`,
                        url: f.url
                    }))
            };
            
            res.status(200).json(responseData);

        } catch (error) {
            console.error('Error processing video:', error);
            res.status(500).json({
                success: false,
                error: 'ভিডিও প্রসেস করতে গুরুতর সমস্যা হয়েছে। টুলটি হয়তো এই ওয়েবসাইটের সাথে কাজ করছে না অথবা এটি একটি প্রাইভেট ভিডিও।'
            });
        }
    });

    app.listen(port, '0.0.0.0', () => {
        console.log(`Server (v3 - Final) is running on port ${port}`);
    });
}

// প্রথমে সেটআপ, তারপর সার্ভার চালু
initializeServer();
