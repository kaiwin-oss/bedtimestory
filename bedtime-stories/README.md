# 🌙 Bedtime Stories Generator

A magical web application that creates personalized bedtime stories for children using AI technology. Generate custom stories with beautiful illustrations and professional voice narration, all tailored to your child's preferences.

## ✨ Features

- **Personalized Stories**: Create unique stories featuring your child's name and favorite characters
- **AI-Powered Generation**: Uses OpenAI GPT-4 for creative, age-appropriate storytelling
- **Beautiful Illustrations**: DALL-E 3 generates Disney/Pixar-style illustrations for each story
- **Voice Narration**: Professional voice synthesis with DupDub API (with Web Speech API fallback)
- **Multiple Themes**: Choose from peaceful dreams, fairy tales, space adventures, forest friends, or treasure hunts
- **Customizable Length**: Short (2-3 min), Medium (4-5 min), or Long (6-8 min) stories
- **Child-Friendly Interface**: Warm, cozy design with rounded corners and gentle animations
- **Mobile Responsive**: Works perfectly on phones, tablets, and desktops

## 🚀 Getting Started

### Prerequisites

You'll need API keys from:
- **OpenAI** (for GPT-4 and DALL-E): [Get your API key](https://platform.openai.com/api-keys)
- **DupDub** (optional, for professional voice narration): [Get your API key](https://dupdub.com)

### Installation

1. Clone or download this repository
2. Open the project folder
3. Start a local web server:

```bash
# Using Python (if installed)
python3 -m http.server 8080

# Or using Node.js (if installed)
npm install
npm start

# Or using any static file server
npx serve .
```

4. Open your browser and navigate to `http://localhost:8080`
5. Enter your API keys when prompted
6. Start creating magical stories!

## 🎨 How to Use

1. **Setup API Keys**: 
   - Enter your OpenAI API key (required)
   - Enter your DupDub API key (optional - will use browser's voice if not provided)

2. **Create a Story**:
   - Enter your child's name
   - Choose a main character (animals, fantasy creatures, or adventurers)
   - Select a story theme
   - Adjust the story length
   - Add any special details (optional)
   - Click "Create Magical Story"

3. **Enjoy the Story**:
   - Read the personalized story with beautiful illustrations
   - Use the audio controls to play narration
   - Adjust playback speed for sleepy time
   - Save the story for later
   - Create another story or regenerate with different options

## 🛠️ Technical Details

### Technologies Used
- **Frontend**: Pure HTML5, CSS3, JavaScript (ES6+)
- **AI APIs**: 
  - OpenAI GPT-4 (story generation)
  - OpenAI DALL-E 3 (illustrations)
  - DupDub API (voice narration)
  - Web Speech API (fallback narration)
- **Styling**: Custom CSS with animations and gradients
- **Storage**: LocalStorage for saving API keys and stories

### File Structure
```
bedtime-stories/
├── index.html              # Main application page
├── package.json           # Project configuration
├── README.md             # Documentation
├── styles/
│   ├── main.css          # Core styling
│   └── animations.css    # Animation definitions
├── scripts/
│   ├── app.js           # Main application logic
│   ├── apiManager.js    # API integrations
│   ├── storyGenerator.js # Story generation logic
│   ├── imageGenerator.js # Illustration generation
│   ├── audioManager.js  # Audio playback handling
│   └── uiController.js  # User interface management
└── config/
    └── apiKeys.js       # API key configuration
```

## 💰 API Usage & Costs

This application uses paid APIs. Estimated costs per story:
- **OpenAI GPT-4**: ~$0.03-0.05 per story
- **DALL-E 3**: ~$0.04 per illustration (3-4 per story)
- **DupDub**: Varies by plan (optional)

Total: Approximately $0.15-0.25 per complete story

## 🔒 Privacy & Security

- API keys are stored locally in your browser
- No data is sent to external servers except API providers
- Stories are saved locally on your device
- Child information is never stored or transmitted

## 🐛 Troubleshooting

### API Key Issues
- Ensure your OpenAI API key starts with "sk-"
- Check that your API key has access to GPT-4 and DALL-E 3
- Verify your OpenAI account has sufficient credits

### Generation Failures
- Check your internet connection
- Verify API keys are correctly entered
- Try regenerating if a single request fails
- Use shorter story lengths if experiencing timeouts

### Audio Playback
- If DupDub fails, the app will automatically use browser voice
- Some browsers require user interaction before playing audio
- Check browser permissions for audio playback

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## 💖 Acknowledgments

- OpenAI for GPT-4 and DALL-E APIs
- DupDub for voice synthesis
- All the parents and children who inspired this project

## 📞 Support

For issues or questions, please open an issue on GitHub or contact the development team.

---

**Made with 💝 for bedtime magic**