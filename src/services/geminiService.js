import Groq from "groq-sdk";

const API_KEY = import.meta.env.VITE_GROQ_API_KEY;

const groq = new Groq({
  apiKey: API_KEY,
  dangerouslyAllowBrowser: true 
});

export const analyzeContent = async (title, description, category) => {
  try {
    console.log("🚀 Sensei (Llama 3.3) Analiz Başlatıyor...");

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `Sen "Sensei AI" asistanısın. İçeriği Türkçe analiz et ve SADECE şu JSON yapısını döndür:
          {
            "mainIdea": "...",
            "keyLearning": "...",
            "actionPlan": "..."
          }`
        },
        {
          role: "user",
          content: `Başlık: ${title}\nKategori: ${category}\nAçıklama: ${description}`
        }
      ],
      // GÜNCEL MODEL BURASI:
      model: "llama-3.3-70b-versatile", 
      temperature: 0.5,
      response_format: { type: "json_object" }
    });

    const resultText = completion.choices[0]?.message?.content || "{}";
    return JSON.parse(resultText);

  } catch (error) {
    console.error("❌ Groq Hatası:", error);
    // Eğer bu model de hata verirse alternatif hızlı model: "llama-3.1-8b-instant"
    throw error;
  }
};

export const generateDailySynthesis = async (allGardenData) => {
  try {
    console.log("🚀 Sensei (Daily Synthesis) Analiz Ediyor...", allGardenData.length, "içerik.");

    // Format garden data for the prompt
    const gardenContext = allGardenData.map(item => 
      `- ${item.title} (${item.category || 'Genel'}): ${item.status === 'done' ? 'Tamamlandı' : 'Sürüyor'}`
    ).join('\n');

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `Sen "Sensei AI" adında bilge bir mentorsun. Kullanıcının bahçesindeki (öğrenme listesindeki) içerikleri analiz edip gelişimini yorumlayacaksın.
          
          Aşağıdaki JSON formatında yanıt ver (Sadece JSON):
          {
            "overview": "Kullanıcının genel ilgi alanlarını ve gelişimini özetleyen samimi, motive edici 1-2 cümle.",
            "dominantTheme": "Kullanıcının bu ara en çok odaklandığı konu veya tema (örn: 'Kişisel Gelişim', 'Teknoloji').",
            "personalAdvice": "Kullanıcının listesindeki eksiklere veya yoğunluğuna göre kişiye özel tek bir gelişim tavsiyesi.",
            "zenQuote": "Bu duruma uygun, düşündürücü, Türkçe bir Zen veya bilgelik sözü."
          }`
        },
        {
          role: "user",
          content: `İşte bahçemdeki tohumlar ve durumları:\n${gardenContext}\n\nLütfen bugünkü sentezimi yap.`
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      response_format: { type: "json_object" }
    });

    const resultText = completion.choices[0]?.message?.content || "{}";
    const result = JSON.parse(resultText);

    console.log("✅ Günlük Sentez Hazır:", result);
    return result;

  } catch (error) {
    console.error("❌ Daily Synthesis Hatası:", error);
    throw error;
  }
};