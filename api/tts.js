
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { text } = req.body || {};

    if (!text || text.length > 10000) {
      return res.status(400).json({
        error: "Text is empty or too long"
      });
    }

    const response = await fetch(
      "https://api.fish.audio/v1/tts",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.FISH_API_KEY}`,
          "Content-Type": "application/json",
          "model": "s3-pro"
        },
        body: JSON.stringify({
          text,
          reference_id: process.env.FISH_REFERENCE_ID,
          format: "mp3"
        })
      }
    );

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Fish Audio request failed"
      });
    }

    const audio = Buffer.from(
      await response.arrayBuffer()
    );

    res.setHeader("Content-Type", "audio/mpeg");
    return res.status(200).send(audio);

  } catch (error) {
    return res.status(500).json({
      error: "Audio generation failed"
    });
  }
}
