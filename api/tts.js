
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.FISH_API_KEY;
  const referenceId = process.env.FISH_REFERENCE_ID;

  if (!apiKey || !referenceId) {
    return res.status(500).json({
      error: "Missing API Key or Reference ID"
    });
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
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "model": "s3-pro"
        },
        body: JSON.stringify({
          text,
          reference_id: referenceId,
          format: "mp3"
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      return res.status(response.status).json({
        error: "Fish Audio Error",
        details: errorText
      });
    }

    const audio = Buffer.from(
      await response.arrayBuffer()
    );

    res.setHeader("Content-Type", "audio/mpeg");
    return res.status(200).send(audio);

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
}
