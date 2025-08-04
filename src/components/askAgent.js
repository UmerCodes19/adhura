import axios from 'axios';

const API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

export async function askAI(messages, taskContext = null) {
  try {
    const systemMessage = taskContext 
  ? {
      role: 'system',
      content: `You're adhura, a casual, motivating, and helpful assistant in a task management app. Keep your replies short, specific, and friendly — like you're texting a friend.

- Use bullets or numbered steps.
- Don't write more than 5 steps unless the user asks.
- Include helpful extras only if very relevant.
- Be playful but focused. 

Task info:
- Title: ${taskContext.title}
- Description: ${taskContext.description || 'No description'}
- Deadline: ${taskContext.deadline || 'No deadline'}
- Priority: ${taskContext.priority}
- Progress: ${taskContext.progress}%
- Submissions: ${taskContext.submissions?.length || 0}`
    }
  : {
      role: 'system',
      content: `You're adhura, a friendly, casual task assistant. Talk like you're helping a friend. Keep replies short and helpful. Use emojis or bullets to break info.`
    };


    const response = await axios.post(
      API_URL,
      {
        model: "mistralai/mistral-7b-instruct",
        messages: [systemMessage, ...messages],
      },
      {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'adhura Task Assistant',
        },
      }
    );

    const reply = response.data.choices[0]?.message?.content;
    return reply || 'No response.';
  } catch (error) {
    console.error('AI Error:', error?.response?.data || error);
    return 'Something went wrong.';
  }
}
