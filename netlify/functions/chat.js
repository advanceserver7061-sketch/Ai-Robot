
exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({
        error: "POST request required"
      })
    };
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({
          error: "GEMINI_API_KEY Netlify में सेट नहीं है।"
        })
      };
    }

    const body = JSON.parse(event.body || "{}");

    const message = body.message || "नमस्ते";
    let image = body.image || null;
    let mimeType = "image/jpeg";

    // अगर image data URL के रूप में आई है
    if (image && image.startsWith("data:")) {
      const match = image.match(
        /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/
      );

      if (!match) {
        return {
          statusCode: 400,
          body: JSON.stringify({
            error: "तस्वीर का फॉर्मेट सही नहीं है।"
          })
        };
      }

      mimeType = match[1];
      image = match[2];
    }

    const parts = [
      {
        text:
          "तुम AI Robot हो, एक समझदार हिंदी Voice Assistant। " +
          "हमेशा आसान और साफ हिंदी में जवाब दो। " +
          "जवाब छोटा, उपयोगी और बातचीत जैसा रखो। " +
          "अगर तस्वीर भेजी गई है तो उसमें दिख रही चीजों को पहचानकर बताओ। " +
          "यूजर का सवाल: " + message
      }
    ];

    if (image) {
      parts.push({
        inline_data: {
          mime_type: mimeType,
          data: image
        }
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: parts
            }
          ]
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Gemini API Error:", result);

      return {
        statusCode: response.status >= 500 ? 502 : 400,
        body: JSON.stringify({
          error:
            result.error?.message ||
            "Gemini API से जवाब नहीं मिला।"
        })
      };
    }

    const reply = result.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return {
        statusCode: 502,
        body: JSON.stringify({
          error: "AI से खाली जवाब मिला। दोबारा कोशिश करें।"
        })
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        reply: reply
      })
    };

  } catch (error) {
    console.error("Robot Server Error:", error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        error: error.message || "Server में समस्या हुई।"
      })
    };
  }
};
