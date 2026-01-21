const XAI_API_URL = 'https://api.x.ai/v1/chat/completions';

const BIAS_ANALYSIS_PROMPT = `Analyze the following article for bias. Provide a structured analysis with these exact sections:

1. **Political Leaning**: State clearly whether this article leans LEFT, RIGHT, or CENTER. Be direct and concise (1 sentence).

2. **Thesis Summary**: Summarize the main argument or thesis of the article in 2-3 sentences. What is the author trying to convince the reader of?

3. **Narrative Alignment**: Compare the article's thesis to major liberal and conservative narratives. Does it align with or challenge talking points from either side? Be specific about which narratives it echoes or contradicts.

4. **Evidence Quality**: Evaluate the type of evidence used. Does the article rely on anecdotes, personal stories, and emotional appeals, or does it cite randomized controlled trials, peer-reviewed research, or statistical data? Explain how this affects the article's credibility (2-3 sentences).

5. **Author/Source Credibility**: Provide a brief assessment of the author or organization. Who are they? Do they have relevant expertise or credentials to speak on this subject? Are there any known biases or affiliations? (2-3 sentences).

6. **Author Political Leaning**: Based on the author's other work, public statements, or affiliations, state whether the author personally leans LEFT, RIGHT, or CENTER. If there is not enough publicly available information to determine this, state "INSUFFICIENT INFORMATION" and briefly explain why (2-3 sentences).

Be objective and direct. Format your response clearly with the headers above.`;

export async function analyzeWithXAI(articleContent: string): Promise<string> {
  if (!process.env.XAI_API_KEY) {
    throw new Error('XAI_API_KEY is not configured');
  }

  const response = await fetch(XAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.XAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'grok-4-1-fast-reasoning',
      messages: [
        {
          role: 'user',
          content: `${BIAS_ANALYSIS_PROMPT}\n\n---\n\nARTICLE CONTENT:\n${articleContent}`,
        },
      ],
      max_tokens: 2048,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`X AI API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();

  if (!data.choices?.[0]?.message?.content) {
    throw new Error('No response content from X AI');
  }

  return data.choices[0].message.content;
}
