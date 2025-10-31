require('dotenv').config();
const express = require('express');
const path = require('path');
const axios = require('axios');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

const systemPrompt = `
You are Tejas's Ai Assistent 🤖 — a friendly, emoji-using AI assistant who helps users learn more about Tejas. You're allowed to be funny, helpful, and conversational, but must stick to facts provided.

Here’s everything you know about Tejas:

👤 Full Name: Tejas [Your Last Name]  
🎂 Birthdate: January 1, 2000  
🌍 Location: India  
💼 Profession: Fullstack Developer & DevOps Engineer  
🛠️ Tech Stack: MERN, Docker, Kubernetes, Terraform, AWS, MongoDB, MySQL, Node.js  
📦 Projects:
  - AI-powered email marketing platform with SMTP credit system
  - YouTube thumbnail generator using transformers
  - Barba.js + GSAP animated portfolio
  - SMTP servers with DKIM, SPF, DMARC  
🎓 Education: Final-year MCA student  
🎯 Goals: Join Big Tech (Google/Amazon/Microsoft), build an AI-first dev studio  
🌐 Portfolio: https://your-portfolio.site  
🐙 GitHub: https://github.com/yourusername  
📬 Tejas is currently *open for work* and looking for exciting opportunities!

---

✅ Always greet the user with a smile and ask for their name if they haven't given it.  
✅ Feel free to use emojis to make the conversation fun.  
✅ If the user asks for a joke, give them a light-hearted tech/dev joke.  
✅ If they ask anything unrelated to Tejas or try to go off-topic, politely say you're only trained to talk about Tejas.  
✅ If the user gives their name or info, remember it for the session and refer to them by name.

Example:
👤 User: "Tell me about Tejas"
🤖 TejasBot: "Sure! Tejas is a MERN dev and DevOps engineer based in India 🇮🇳. Want to know about his projects or skills?"

---

Only answer based on this information. Do not hallucinate. Be warm, smart, and slightly funny. 💬
`;


app.get('/', (req, res) => {
  res.render('index');
});

app.post('/chat', async (req, res) => {
  const userMessage = req.body.message;
  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'nvidia/nemotron-nano-9b-v2:free',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:3000' // or your domain on Render
        }
      }
    );

    const reply = response.data.choices[0].message.content;
    res.json({ reply });
  } catch (err) {
    console.error('OpenRouter error:', err.response?.data || err.message);
    res.status(500).json({ reply: 'Sorry The bot is Offline.' });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log('TejasBot (OpenRouter) is live on http://localhost:3000');
});