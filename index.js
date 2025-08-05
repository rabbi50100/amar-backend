
const express = require('express');
const cors = require('cors');
const YoutubeDlWrap = require('youtube-dl-wrap'); // নতুন এবং শক্তিশালী প্যাকেজ

const app = express();
const port = process.env.PORT || 3000;
const youtubeDlWrap = new YoutubeDlWrap(); // প্যাকেজটি ব্যবহারের জন্য প্রস্তুত করা হচ্ছে

app.use(cors());
app.use(express.json());

// সার্ভার চালু আছে কিনা তা পরীক্ষা করার জন্য একটি GET রুট
app.get('/', (req, res) => {
    res.send('Facebook Downloader API (v2) is running!');
});

// মূল POST রুট
app.post('/', async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ success: false, error: 'No URL provided.' });
    }

    try {
        // নতুন প্যাকেজ ব্যবহার করে ভিডিওর সব তথ্য আনা হচ্ছে
        const metadata = await youtubeDlWrap.getVideoInfo(url);

        // ফ্রন্টএন্ডের জন্য ডেটা সাজানো হচ্ছে
        const responseData = {
            success: true,
            title: metadata.title,
            thumbnail: metadata.thumbnail,
            formats: metadata.formats
                // শুধুমাত্র দরকারি ভিডিও ফরম্যাটগুলো ফিল্টার করা হচ্ছে
                .filter(f => f.url && f.vcodec !== 'none' && (f.format_note === 'SD' || f.format_note === 'HD' || f.height >= 360))
                .map(f => ({
                    // SD, HD বা 720p, 360p - এভাবে কোয়ালিটি দেখানো হচ্ছে
                    resolution: f.format_note || `${f.height}p`,
                    url: f.url
                }))
        };
        
        // সফলভাবে ডেটা পাঠানো হচ্ছে
        res.status(200).json(responseData);

    } catch (error) {
        console.error('YTDL Error:', error);
        res.status(500).json({
            success: false,
            error: 'ভিডিও প্রসেস করতে গুরুতর সমস্যা হয়েছে। টুলটি হয়তো ফেসবুকের বর্তমান সিস্টেমের সাথে কাজ করছে না অথবা এটি একটি প্রাইভেট ভিডিও।'
        });
    }
});

app.listen(port, '0.0.0.0', () => {
    console.log(`Server (v2) is running on port ${port}`);
});
