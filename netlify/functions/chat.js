exports.handler = async function (event) {
      if (event.httpMethod !== "POST") {
          return {
                statusCode: 405,
                      body: JSON.stringify({ error: "Method not allowed" })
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
                                                                                                    const image = body.image || null;

                                                                                                        const parts = [{
                                                                                                              text:
                                                                                                                      "तुम AI Robot हो। हमेशा आसान और साफ हिंदी में जवाब दो। " +
                                                                                                                              "जवाब उपयोगी और बातचीत जैसे होने चाहिए। " +
                                                                                                                                      "तस्वीर दी गई है तो उसमें दिखाई देने वाली चीजें पहचानो। " +
                                                                                                                                              "यूजर का सवाल: " + message
                                                                                                                                                  }];

                                                                                                                                                      if (image) {
                                                                                                                                                            parts.push({
                                                                                                                                                                    inline_data: {
                                                                                                                                                                              mime_type: "image/jpeg",
                                                                                                                                                                                        data: image
                                                                                                                                                                                                }
                                                                                                                                                                                                      });
                                                                                                                                                                                                          }

                                                                                                                                                                                                              const response = await fetch(
                                                                                                                                                                                                                    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
                                                                                                                                                                                                                          encodeURIComponent(apiKey),
                                                                                                                                                                                                                                {
                                                                                                                                                                                                                                        method: "POST",
                                                                                                                                                                                                                                                headers: {
                                                                                                                                                                                                                                                          "Content-Type": "application/json"
                                                                                                                                                                                                                                                                  },
                                                                                                                                                                                                                                                                          body: JSON.stringify({
                                                                                                                                                                                                                                                                                    contents: [{ parts }]
                                                                                                                                                                                                                                                                                            })
                                                                                                                                                                                                                                                                                                  }
                                                                                                                                                                                                                                                                                                      );

                                                                                                                                                                                                                                                                                                          const result = await response.json();

                                                                                                                                                                                                                                                                                                              if (!response.ok) {
                                                                                                                                                                                                                                                                                                                    return {
                                                                                                                                                                                                                                                                                                                            statusCode: 502,
                                                                                                                                                                                                                                                                                                                                    body: JSON.stringify({
                                                                                                                                                                                                                                                                                                                                              error: result.error?.
}