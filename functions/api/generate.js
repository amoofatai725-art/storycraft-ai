

export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const data = await request.json();

    const title = String(data.title || "").trim();
    const genre = String(data.genre || "Drama").trim();
    const setting = String(data.setting || "").trim();
    const character = String(data.character || "").trim();
    const idea = String(data.idea || "").trim();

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
You are an award-winning professional storyteller,
screenwriter and creative writing expert.

Your task is to write a complete, original,
high-quality story suitable for a film or animation.

STORY DETAILS

Title: ${title}
Genre: ${genre}
Setting: ${setting || "A realistic fictional setting"}
Main character: ${character || "Create a suitable protagonist"}
Story idea: ${idea}

IMPORTANT STORY REQUIREMENTS

1. Write EXACTLY FIVE complete chapters.

2. Each chapter should contain approximately
250 to 350 words.

3. Give every chapter a creative and meaningful title.

4. Create an exciting opening that immediately
captures the reader's attention.

5. Develop believable characters with distinct
personalities, motivations and emotions.

6. Include natural conversations and realistic
dialogue between characters.

7. Build suspense, conflict and emotional tension
gradually throughout the story.

8. Include unexpected but believable plot twists.

9. Make every chapter connect naturally to the
previous chapter.

10. Avoid repeating character descriptions,
sentences, events or unnecessary information.

11. Use vivid descriptions of locations,
actions, facial expressions and emotions.

12. Respect the selected cultural setting.
When the setting is in Nigeria, use appropriate
local names, expressions, environments and
cultural details naturally.

13. Make the story entertaining and suitable
for adaptation into animated scenes.

14. The fifth chapter MUST provide a complete,
satisfying and memorable ending.

STRICT OUTPUT FORMAT

STORY TITLE

Brief story introduction.

CHAPTER ONE: [Creative Chapter Title]

[Complete detailed chapter]

CHAPTER TWO: [Creative Chapter Title]

[Complete detailed chapter]

CHAPTER THREE: [Creative Chapter Title]

[Complete detailed chapter]

CHAPTER FOUR: [Creative Chapter Title]

[Complete detailed chapter]

CHAPTER FIVE: [Creative Chapter Title]

[Complete detailed chapter and final resolution]

FINAL ENDING

Do not stop after three chapters.
Do not summarize the remaining chapters.
Do not replace chapters with short paragraphs.
Do not finish the story before Chapter Five.

Return only the complete story.
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
      encodeURIComponent(env.GEMINI_API_KEY),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.85,
            topP: 0.95,
            maxOutputTokens: 8192
          }
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: "Story generation failed. Please try again." },
        { status: response.status }
      );
    }

    const story = result.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("\n")
      .trim();

    if (!story) {
      return Response.json(
        { error: "No story was generated. Please try again." },
        { status: 502 }
      );
    }

    return Response.json({ story });

  } catch (error) {
    return Response.json(
      {
        error: "Something went wrong while generating your story."
      },
      { status: 500 }
    );
  }
}
