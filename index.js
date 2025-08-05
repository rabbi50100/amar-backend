
const express = require('express');
const cors = require('cors'); // CORS প্যাকেজ ইমপোর্ট করা হয়েছে
const fbdl = require('fb-downloader-scrapper'); // ফেসবুক ডাউনলোডার প্যাকেজ

const app = express();
const port = process.env.PORT || 3000; // Replit সাধারণত নিজে পোর্ট সেট করে, তবে এটি রাখা ভালো

// --- মিডলওয়্যার (Middleware) ---
// CORS চালু করা হয়েছে যাতে আপনার Netlify সাইট Replit সার্ভারের সাথে কথা বলতে পারে
app.use(cors()); 

// ইনকামিং রিকোয়েস্টের বডিকে JSON হিসেবে পড়ার জন্য
app.use(express.json()); 


// --- মূল API রুট ---
// আপনার ফ্রন্টএন্ড এই ঠিকানাতেই POST রিকোয়েস্ট পাঠাবে
app.post('/', async (req, res) => {
    // ফ্রন্টএন্ড থেকে পাঠানো JSON বডি থেকে 'url' কী-এর ভ্যালু নেওয়া হচ্ছে
    const { url } = req.body; 

    // যদি কোনো URL না পাঠানো হয়, তাহলে একটি এরর মেসেজ পাঠানো হচ্ছে
    if (!url) {
        return res.status(400).json({ 
            success: false,
            error: 'No URL provided. অনুগ্রহ করে একটি ফেসবুক ভিডিও লিংক দিন।' 
        });
    }

    try {
        // fbdl প্যাকেজ ব্যবহার করে ভিডিওর তথ্য (লিংক, টাইটেল ইত্যাদি) আনা হচ্ছে
        const result = await fbdl.getInfo(url);

        // যদি প্যাকেজটি কোনো এরর দেয়, তাহলে সেটি জানানো হবে
        if (result.error) {
            throw new Error(result.error);
        }

        // সবকিছু ঠিক থাকলে, সফলভাবে ভিডিওর তথ্যগুলো JSON ফরম্যাটে পাঠানো হচ্ছে
        res.status(200).json({
            success: true,
            title: result.title,
            thumbnail: result.thumbnail,
            formats: result.download // এখানে ভিডিওর বিভিন্ন কোয়ালিটির ডাউনলোড লিংক থাকবে
        });

    } catch (error) {
        // উপরের কোনো ধাপে সমস্যা হলে, সার্ভার একটি সাধারণ এরর মেসেজ পাঠাবে
        console.error('Download Error:', error);
        res.status(500).json({ 
            success: false,
            error: 'ভিডিও প্রসেস করতে সমস্যা হয়েছে। দয়া করে লিংকটি পরীক্ষা করুন অথবা পরে আবার চেষ্টা করুন।' 
        });
    }
});

// সার্ভার চালু করার জন্য
app.listen(port, '0.0.0.0', () => {
    console.log(`Server is listening on port ${port}`);
});
