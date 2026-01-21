import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const BIAS_ANALYSIS_PROMPT = `Analyze the following article for bias. Provide a structured analysis with these exact sections:

1. **Political Leaning**: State clearly whether this article leans LEFT, RIGHT, or CENTER. Be direct and concise (1 sentence).

2. **Thesis Summary**: Summarize the main argument or thesis of the article in 2-3 sentences. What is the author trying to convince the reader of?

3. **Narrative Alignment**: Compare the article's thesis to major liberal and conservative narratives. Does it align with or challenge talking points from either side? Be specific about which narratives it echoes or contradicts.

4. **Evidence Quality**: Evaluate the type of evidence used. Does the article rely on anecdotes, personal stories, and emotional appeals, or does it cite randomized controlled trials, peer-reviewed research, or statistical data? Explain how this affects the article's credibility (2-3 sentences).

5. **Author/Source Credibility**: Provide a brief assessment of the author or organization. Who are they? Do they have relevant expertise or credentials to speak on this subject? Are there any known biases or affiliations? (2-3 sentences).

6. **Author Political Leaning**: Based on the author's other work, public statements, or affiliations, state whether the author personally leans LEFT, RIGHT, or CENTER. If there is not enough publicly available information to determine this, state "INSUFFICIENT INFORMATION" and briefly explain why (2-3 sentences).

Be objective and direct. Format your response clearly with the headers above.`;

export async function analyzeWithClaude(articleContent: string): Promise<string> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not configured');
  }

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: `${BIAS_ANALYSIS_PROMPT}\n\n---\n\nARTICLE CONTENT:\n${articleContent}`,
      },
    ],
  });

  const textContent = message.content.find((block) => block.type === 'text');
  if (!textContent || textContent.type !== 'text') {
    throw new Error('No text response from Claude');
  }

  return textContent.text;
}
