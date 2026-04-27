const fetch = require('node-fetch');

async function test() {
  const url = 'https://api-inference.huggingface.co/models/HuggingFaceH4/zephyr-7b-beta';
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HF_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ inputs: 'A flying car' })
    });
    console.log('Status:', res.status);
    if (!res.ok) {
      console.log('Body:', await res.text());
    } else {
      console.log('Success, body length:', (await res.buffer()).length);
    }
  } catch (e) {
    console.error('Error:', e);
  }
}
test();
