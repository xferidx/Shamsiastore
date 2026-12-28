# Motion Design Skill

## بالعربي
سكيل لـ Claude بتساوي فيديو موشن ديزاين كامل من تسجيل صوت أو نص أو فكرة: بتنضّف الصوت، بتحسب وقت كل كلمة، بترسم كل شي بالكود، بتحط المؤثرات من مكتبتك، وبتعطيك MP4.

**التركيب (Claude Code أو تطبيق Claude على الكمبيوتر، تبويب Code):**
1. فك الضغط.
2. انقل مجلد `motion-design-skill` كله لهون:
   - ويندوز: `C:\Users\اسمك\.claude\skills\`
   - ماك: `~/.claude/skills/`
3. افتح جلسة جديدة واكتب: «ساويلي فيديو موشن من هالتسجيل» وابعت الملف.

**لازم يكون عندك:** Chrome أو Edge، وNode.js 18 أو أحدث، وffmpeg، وPython مع `numpy scipy pillow faster-whisper`. إذا ناقص شي، Claude بيقلك وبيسألك قبل ما يركّب.

**الخطوط:** إذا خط هند أو SF مركّبين عندك بيستخدمهم لحاله، وإذا لأ بيستخدم خطوط مجانية جاية مع السكيل. **المؤثرات:** ما في أصوات مع السكيل، بس دلّه على مجلد مؤثراتك.

**مجرّبة على:** ويندوز 11 مع كرت شاشة NVIDIA. على ماك ولينكس لازم تشتغل بس لسا ما تجرّبت.

## English
A skill for Claude that makes a finished motion-graphics video from a voice recording, a script or an idea.
1. Unzip. 2. Move the whole folder `motion-design-skill` to `~/.claude/skills/` (Windows: `C:\Users\you\.claude\skills\`). 3. Start a new session and say: "make a motion video from this recording".

Needs Chrome or Edge, Node.js 18+, ffmpeg, Python with `numpy scipy pillow faster-whisper`. It must run on a computer (Claude Code or the Code tab of the desktop app); a chat without access to your computer cannot render.

Tested on Windows 11 with an NVIDIA card. Mac and Linux should work but have not been tried.

Parts made by others are listed in `NOTICE.md`.
