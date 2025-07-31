const axios = require('axios');

exports.handler = async function (event) {
  try {
    const { messages, taskContext } = JSON.parse(event.body);

    const systemMessage = taskContext
      ? {
          role: 'system',
          content: `You're a task assistant. Task:
- Title: ${taskContext.title}
- Description: ${taskContext.description || 'None'}
- Deadline: ${taskContext.deadline || 'None'}
- Priority: ${taskContext.priority}
- Progress: ${taskContext.progress}%
- Submissions: ${taskContext.submissions?.length || 0}`
        }
      : {
          role: 'system',
          content: "You're a helpful task assistant."
        };

    const res = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'moonshotai/kimi-k2:free',
        messages: [systemMessage, ...messages],
        max_tokens: 500,
        temperature: 0.7
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.URL || 'http://localhost:3000', // Use Netlify's env variable
          'X-Title': 'Adhura Task Assistant',
        }
      }
    );

    return {
      statusCode: 200,
      body: JSON.stringify({ reply: res.data.choices[0].message.content })
    };

  } catch (err) {
    console.error(err.response?.data || err);
    return { 
      statusCode: 500, 
      body: JSON.stringify({ error: 'Error talking to AI', details: err.message }) 
    };
  }
};