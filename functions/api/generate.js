
export async function onRequestPost(context) {
  try {
    const { request, env } = context;

    const data = await request.json();

    const {
      title,
      genre,
      setting,
      character,
      idea
    } = data;

    if (!title || !idea) {
      return Response.json(
        { error: "Please provide a story title and idea." },
        { status: 400 }
      );
    }

    if (!env.GEMINI_API_KEY) {
      return Response.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    const prompt = `
You are a professional creative storyteller.

Write an engaging, original and detailed story.

Story title: ${title}
Genre: ${genre}
Setting: ${setting}
Main character: ${character}
Story idea: ${idea}

Requirements:
1. Create an interesting beginning.
2. Develop the characters and storyline.
3. Include suspense and unexpected twists.
4. Divide the story into five meaningful chapters.
5. Give the story a satisfying ending.
6. Use natural, engaging language.
7. Avoid repetitive descriptions.
8. Make the story suitable for animation and narration.

Return only the complete story.
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
      env.GEMINI_API_KEY,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: result.error?.message || "Gemini request failed." },
        { status: response.status }
      );
    }

    const story = result.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("\n");

    if (!story) {
      return Response.json(
        { error: "No story was generated. Please try again." },
        { status: 502 }
      );
    }

    return Response.json({ story });

  } catch (error) {
    return Response.json(
      { error: "Something went wrong while generating your story." },
      { status: 500 }
    );
  }
}
