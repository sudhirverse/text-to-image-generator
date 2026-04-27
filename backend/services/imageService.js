/**
 * Generate an image using Pollinations AI (Free Stable Diffusion)
 * We switched to this because Hugging Face now requires a credit card for Inference Providers.
 * @param {string} prompt - The text prompt
 * @param {string} negativePrompt - Negative prompt (what not to include)
 * @param {string} baseImageUrl - URL of the base image for img2img
 * @returns {Buffer} - The generated image as a buffer
 */
const generateImage = async (prompt, negativePrompt = '', baseImageUrl = '') => {
  // Pollinations AI uses the prompt in the URL itself
  const encodedPrompt = encodeURIComponent(prompt);
  const seed = Math.floor(Math.random() * 1000000); // Add randomness
  
  let url = `https://image.pollinations.ai/prompt/${encodedPrompt}?seed=${seed}&width=1024&height=1024&nologo=true`;
  
  // Optional parameters for advanced generation
  if (negativePrompt) {
    url += `&negative=${encodeURIComponent(negativePrompt)}`;
  }
  
  // Not fully standard, but some endpoints of pollinations support image param
  if (baseImageUrl) {
    // If the baseImageUrl is a base64 string, Pollinations won't accept it via GET url due to length.
    // Assuming baseImageUrl is a valid public HTTP URL.
    url += `&image=${encodeURIComponent(baseImageUrl)}`;
  }

  try {
    // node-fetch is still installed and required
    const fetch = require('node-fetch');
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch (error) {
    console.error('Image Gen Error:', error.message);
    throw new Error('Failed to generate image from AI provider.');
  }
};

/**
 * Enhance a basic prompt using Pollinations Text API
 * @param {string} prompt - The basic prompt
 * @returns {string} - The enhanced prompt
 */
const enhancePromptText = async (prompt) => {
  const enhancedInput = `You are a prompt engineer for an AI image generator. Take this basic prompt: "${prompt}" and rewrite it into a highly detailed, descriptive, and visually stunning prompt. Do not include any conversational text, just output the final prompt.`;
  
  try {
    const fetch = require('node-fetch');
    const encodedInput = encodeURIComponent(enhancedInput);
    const response = await fetch(`https://text.pollinations.ai/${encodedInput}`);
    
    if (response.ok) {
      const result = await response.text();
      // Clean up any quotes
      return result.replace(/^["']|["']$/g, '').trim() || prompt;
    }
    return prompt;
  } catch (error) {
    console.error('Text Gen Error:', error.message);
    return prompt;
  }
};

module.exports = {
  generateImage,
  enhancePromptText
};
