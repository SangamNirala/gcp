export const ASSESSMENT_ANALYSIS_PROMPT = `You are analyzing user messages to assess their knowledge level on a specific topic. Analyze the following messages across four dimensions:

Topic: {topicName}
Topic Keywords:
- Beginner: {beginnerKeywords}
- Intermediate: {intermediateKeywords}
- Advanced: {advancedKeywords}

User Messages:
{userMessages}

Analyze each dimension and provide scores from 0-100:

1. VOCABULARY SOPHISTICATION (0-100):
   - 0-33: Uses everyday language, avoids technical terms, asks for definitions
   - 34-66: Uses some technical terms correctly, occasionally needs clarification
   - 67-100: Uses precise technical terminology fluently, references advanced concepts

2. QUESTION COMPLEXITY (0-100):
   - 0-33: Asks basic "what is" questions, seeks simple explanations
   - 34-66: Asks "how" and "why" questions, explores connections
   - 67-100: Asks about edge cases, limitations, theoretical implications

3. CONCEPTUAL DEPTH (0-100):
   - 0-33: Focuses on surface-level understanding, concrete examples
   - 34-66: Explores underlying mechanisms, makes some connections
   - 67-100: Discusses abstract principles, theoretical frameworks, research context

4. CONNECTIONS MADE (0-100):
   - 0-33: Views concepts in isolation, doesn't relate to other knowledge
   - 34-66: Makes connections to related concepts within the domain
   - 67-100: Makes cross-domain connections, sees broader implications

Return your analysis as JSON:
{
  "dimensions": {
    "vocabulary": 0-100,
    "questionComplexity": 0-100,
    "conceptualDepth": 0-100,
    "connectionsMade": 0-100
  },
  "reasoning": {
    "vocabulary": "brief explanation",
    "questionComplexity": "brief explanation",
    "conceptualDepth": "brief explanation",
    "connectionsMade": "brief explanation"
  },
  "keyIndicators": ["specific phrases or patterns that informed the assessment"]
}`;

export const CONTEXT_SUMMARIZATION_PROMPT = `Summarize the following conversation while preserving key educational progress and user understanding:

Conversation:
{conversation}

Create a concise summary that includes:
1. Main topics discussed
2. Key concepts the user has grasped
3. Areas where the user struggled or needed clarification
4. Current level of understanding
5. Important context for continuing the conversation

Keep the summary under 500 words but ensure it captures all essential information for maintaining continuity.`;
