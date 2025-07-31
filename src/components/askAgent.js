import axios from 'axios';

const API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

export async function askAI(messages, taskContext = null) {
  try {
    const systemMessage = taskContext 
      ? {
          role: 'system',
          content: `You're a task assistant. Current task details:
          - Title: ${taskContext.title}
          - Description: ${taskContext.description || 'No description'}
          - Deadline: ${taskContext.deadline || 'No deadline'}
          - Priority: ${taskContext.priority}
          - Progress: ${taskContext.progress}%
          - Submissions: ${taskContext.submissions?.length || 0}
          Help the user with this task, ask relevant questions, and provide concise advice.`
        }
      : {
          role: 'system',
          content: "You're a helpful task assistant. Ask questions to understand the user's needs."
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
          'X-Title': 'Adhura Task Assistant',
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
