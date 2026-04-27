const mongoose = require('mongoose');

const generationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    prompt: {
      type: String,
      required: true,
    },
    negativePrompt: {
      type: String,
    },
    imageUrl: {
      type: String, // Store base64 or URL
      required: true,
    },
    style: {
      type: String,
      default: 'none',
    },
  },
  {
    timestamps: true,
  }
);

const Generation = mongoose.models.Generation || mongoose.model('Generation', generationSchema);

module.exports = Generation;
