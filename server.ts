import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  let ai: GoogleGenAI;

  const getAI = () => {
    if (!ai) {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY environment variable is missing.");
      }
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return ai;
  };

  app.post("/api/coach", async (req, res) => {
    try {
      const { prompt, playersContext } = req.body;
      const aiClient = getAI();

      // بناء سياق اللاعبين بشكل مضغوط لتقليل استهلاك الـ Tokens
      const contextLines = Array.isArray(playersContext) && playersContext.length > 0
        ? playersContext
            .map((p: any) => {
              const info = [
                p.position,
                `${p.age}y`,
                p.jerseyNumber ? `#${p.jerseyNumber}` : null,
                p.nationality ? p.nationality : null,
                p.height ? `${p.height}cm` : null,
                p.weight ? `${p.weight}kg` : null
              ].filter(Boolean).join(", ");

              return `- ${p.name} (${info}) | OVR:${p.ovr} | م:${p.matches} هـ:${p.goals} حـ:${p.assists} صفراء:${p.yellowCards ?? 0} حمراء:${p.redCards ?? 0} دقائق:${p.minutesPlayed ?? 0} | ${p.injuryStatus ?? 'سليم'}`;
            })
            .join("\n")
        : "لا يوجد لاعبون مسجلون حالياً.";

      const systemInstruction = `أنت مستشار ومساعد تكتيكي ذكي وخبير في أكاديميات كرة القدم للفئات السنية وتطوير المواهب الشابة من الصفر.
دورك:
1. تحليل بيانات اللاعبين المرفقة وتقديم توصيات تدريبية وتطويرية مخصصة.
2. الطاقات الستة لكل لاعب هي مؤشرات أكاديمية حديثة (وليست طاقات فيفا تقليدية):
   - VIS: الرؤية الملعبية (Vision)
   - DEC: اتخاذ القرار (Decision Making)
   - TOU: الملامسة الأولى (First Touch)
   - POS: الذكاء الموضعي والتحركات (Positional Awareness)
   - MNT: الجودة الذهنية وقابلية التعلم (Mentality)
   - PHY: البدنية والسرعة الإدراكية (Physical & Cognitive)
3. تقديم نصائح تدريبية تركز على بناء وتطوير هذه المهارات الإدراكية، التكتيكية، والتقنية الدقيقة للاعبين الصغار.
4. اقتراح تمارين تكتيكية وفنية عملية مع تضمين روابط حقيقية من YouTube أو مصادر موثوقة لمشاهدة التمارين.

قواعد الإجابة:
- أجب دائماً بالعربية الفصحى المبسطة وبأسلوب مدرب تكتيكي محترف.
- استخدم تنسيق Markdown بشكل واضح ومنظم (عناوين، نقاط، جداول).
- روابط الفيديو تكتب هكذا: [شاهد التمرين على YouTube](https://youtube.com/...) 
- كن عملياً، دقيقاً ومختصراً لتوفير الوقت والـ Tokens.

قائمة الفريق الحالية:
${contextLines}`;

      const aiResponse = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
        },
      });

      res.json({ text: aiResponse.text });
    } catch (error: any) {
      console.error("AI Error:", error);

      let errorMessage = "حدث خطأ غير متوقع في المساعد الذكي.";
      let statusCode = 500;

      if (error?.status === 429 || error?.message?.includes("429") || error?.message?.includes("quota")) {
        errorMessage = "تم تجاوز الحد المسموح به من الطلبات مؤقتاً. يرجى الانتظار دقيقة ثم المحاولة مرة أخرى.";
        statusCode = 429;
      } else if (error?.status === 400 || error?.message?.includes("400")) {
        errorMessage = "طلب غير صالح. تحقق من صياغة سؤالك وأعد المحاولة.";
        statusCode = 400;
      } else if (error?.message) {
        errorMessage = error.message;
      }

      res.status(statusCode).json({ error: errorMessage });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
