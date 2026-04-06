import OpenAI from 'openai';

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_KEY;

const openai = OPENAI_API_KEY ? new OpenAI({ apiKey: OPENAI_API_KEY, dangerouslyAllowBrowser: true }) : null;

const MOCK_RESPONSES: Record<string, string> = {
  default: `Great question! Let me break this down for you.\n\nBased on your course materials, here's what you need to know:\n\n**Key Concept:** This topic builds on fundamental principles that connect directly to your syllabus.\n\n**Step by Step:**\n1. First, understand the core definition\n2. Apply it to the examples from your textbook\n3. Practice with the quiz module\n\nWould you like me to give you a specific example or quiz you on this?`,
  explain:
    "Let me explain this differently...\n\nThink of it like this: imagine you're building a house. Each concept in your course is like a layer of bricks — each one depends on the one below it. This topic is one of those foundational bricks.\n\nDoes that analogy help clarify things?",
  example:
    "Here's a practical example:\n\n```python\n# Real-world application\ndef example_function():\n    # This is how it works in practice\n    result = apply_concept(input_data)\n    return result\n```\n\nNotice how the concept maps directly to what's in Chapter 4 of your textbook.",
  complexity:
    "**Time Complexity Analysis:**\n\n| Operation | Best | Average | Worst |\n|-----------|------|---------|-------|\n| Access | O(1) | O(1) | O(1) |\n| Insert | O(1) | O(n) | O(n) |\n| Delete | O(1) | O(n) | O(n) |\n\nThe key insight: when the array is full, it triggers a resize operation — that's when you hit O(n).",
};

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

function getMockResponse(messages: AIMessage[]): string {
  const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() ?? '';

  if (lastMessage.includes('explain again') || lastMessage.includes('explain')) {
    return MOCK_RESPONSES.explain;
  }
  if (lastMessage.includes('example')) {
    return MOCK_RESPONSES.example;
  }
  if (lastMessage.includes('complexity') || lastMessage.includes('time')) {
    return MOCK_RESPONSES.complexity;
  }

  return MOCK_RESPONSES.default;
}

export async function getAIResponse(
  messages: AIMessage[],
  materialContext?: string
): Promise<string> {
  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: `You are Kortex AI, a helpful and precise tutor. Explain concepts clearly using analogies and step-by-step breakdowns. Material context: ${materialContext ?? 'General course material'}` },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
        temperature: 0.7,
        max_tokens: 1024,
      });
      return response.choices[0]?.message?.content ?? 'I was unable to generate a response. Please try again.';
    } catch (e: any) {
      console.warn('OpenAI request failed, falling back to mock:', e.message);
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 1200 + Math.random() * 800));
  return getMockResponse(messages);
}
