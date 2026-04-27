const express = require('express');
const router = express.Router();
const imageService = require('../services/imageService');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/generate-image
// @desc    Generate an image based on a text prompt
// @access  Private
router.post('/generate-image', protect, async (req, res) => {
  try {
    const { prompt, style, negativePrompt, baseImageUrl } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Check credits
    if (req.user && req.user.credits <= 0) {
      return res.status(403).json({ error: 'Not enough credits. Please upgrade your plan.' });
    }

    // Process prompt based on style
    let finalPrompt = prompt;
    if (style === 'anime') {
      finalPrompt = `anime style, masterpiece, high quality, ${prompt}`;
    } else if (style === 'realistic') {
      finalPrompt = `highly detailed, photorealistic, 8k resolution, ${prompt}`;
    } else if (style === 'sketch') {
      finalPrompt = `pencil sketch, black and white, detailed, ${prompt}`;
    } else if (style === '3d') {
      finalPrompt = `3d render, octane render, unreal engine 5, ${prompt}`;
    }

    console.log(`Generating image for prompt: "${finalPrompt}"`);
    
    // Call AI Service
    const imageBuffer = await imageService.generateImage(finalPrompt, negativePrompt, baseImageUrl);
    
    // Convert buffer to base64 to send to frontend easily
    const base64Image = Buffer.from(imageBuffer).toString('base64');
    const imageUrl = `data:image/jpeg;base64,${base64Image}`;

    // Save to Database and Deduct credit
    if (req.user && req.user._id !== 'mock_user_123') {
      req.user.credits -= 1;
      await req.user.save();

      const Generation = require('../models/Generation');
      await Generation.create({
        user: req.user._id,
        prompt: finalPrompt,
        negativePrompt: negativePrompt || '',
        imageUrl: imageUrl, // For production, you should upload this to AWS S3 or Cloudinary
        style: style || 'none'
      });
    }
    
    res.status(200).json({ success: true, imageUrl, finalPrompt });
  } catch (error) {
    console.error('Error in /generate-image route:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to generate image' });
  }
});

// @route   POST /api/enhance-prompt
// @desc    Enhance a basic prompt using AI
// @access  Private
router.post('/enhance-prompt', protect, async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const enhancedPrompt = await imageService.enhancePromptText(prompt);
    
    res.status(200).json({ success: true, enhancedPrompt });
  } catch (error) {
    console.error('Error in /enhance-prompt route:', error);
    res.status(500).json({ success: false, error: 'Failed to enhance prompt' });
  }
});

module.exports = router;
