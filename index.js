
// এই কোডটি আপনার রান্নাঘরের মত কাজ করবে
const express = require('express');
const YTDlpWrap = require('yt-dlp-wrap').default;
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors()); // এটি আপনার ফ্রন্টএন্ড ও ব্যাকএন্ডকে নিজেদের মধ্যে কথা বলতে সাহায্য করে
app.use(express.json());

const ytDlpWrap = new YTDlpWrap();

// কেউ সার্ভারে আসলে তাকে স্বাগতম জানানোর জন্য
app.get('/', (req, res) => {
    res.send('আমার ব্যাকএন্ড সার্ভার সঠিকভাবে চলছে!');
});

// আসল কাজ করার জন্য API এন্ডপয়েন্ট
app.post('/api/getVideoInfo', async (req, res) => {
    const videoURL = req.body.url; // ফ্রন্টএন্ড থেকে পাঠানো ভিডিও লিংক
    if (!videoURL) {
        return res.status(400).json({ error: 'দয়া করে ভিডিওর লিংক দিন' });
    }
    try {
        // yt-dlp ব্যবহার করে ভিডিওর তথ্য বের করা হচ্ছে
        const metadata = await ytDlpWrap.getVideoInfo(videoURL);
        
        // ফ্রন্টএন্ডে পাঠানোর জন্য ডেটা সাজানো হচ্ছে
        const responseData = {
            title: metadata.title,
            thumbnail: metadata.thumbnail,
            formats: metadata.formats.map(f => ({ url: f.url, resolution: f.resolution, ext: f.ext }))
        };
        res.json(responseData);
    } catch (error) {
        res.status(500).json({ error: 'ভিডিওর তথ্য আনা সম্ভব হয়নি। লিংকটি প্রাইভেট অথবা ভুল হতে পারে।' });
    }
});

app.listen(port, () => {
    console.log(`সার্ভার ${port} পোর্টে চালু হয়েছে`);
});
