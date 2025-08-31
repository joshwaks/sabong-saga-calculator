# Sabong Saga Resource Calculator

A secure, real-time calculator for Sabong Saga NFT game resources with live RON cryptocurrency pricing.

## 🚀 Features

- **Real-time RON Price**: Live cryptocurrency pricing from CoinGecko API
- **32 Predefined Resources**: All Sabong Saga game resources with accurate marketplace pricing
- **Multi-Currency Support**: Calculate values in USD and PHP
- **Custom Resources**: Add your own resources with custom pricing
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Security Hardened**: Input validation, XSS protection, and Content Security Policy
- **Live Updates**: Resource prices update automatically every 5 minutes

## 🛡️ Security Features

- **Content Security Policy (CSP)**: Prevents XSS attacks and unauthorized script execution
- **Input Validation**: All user inputs are validated and sanitized
- **XSS Protection**: HTML entities are escaped to prevent script injection
- **Rate Limiting**: API calls are throttled to prevent abuse
- **Secure Headers**: Security headers implemented for enhanced protection

## 📊 Supported Resources

### Essences (7 types)
- Violet Essence, Red Essence, Yellow Essence, Blue Essence
- Green Essence, Black Essence, Orange Essence

### Corn (8 types)
- Black Corn, Green Corn, Yellow Corn, Orange Corn
- Blue Corn, Red Corn, Violet Corn, Shiny Corn

### Shards (8 types)
- Aegis Shard, Vitalis Shard, Shade Shard, Surge Shard
- Fervor Shard, Gale Shard, Savage Shard, Shiny Shard

### Cookies (8 types)
- Evasion Cookie, Ferocity Cookie, Cockrage Cookie, Vitality Cookie
- Speed Cookie, Defense Cookie, Attack Cookie, Ultimate Cookie

### Crystals (2 types)
- Red Crystal, Blue Crystal

### Special Items
- Ambrosia

## 🚀 Quick Start

1. **Clone or Download**: Get the project files
2. **Open**: Simply open `index.html` in your web browser
3. **Calculate**: Start adding resources and quantities to calculate total value

## 💻 Usage

1. **Select Resource**: Choose from predefined Sabong Saga resources or select "Custom Resource"
2. **Enter Quantity**: Input the number of resources you have
3. **View Results**: See total value in RON and converted currency (USD/PHP)
4. **Add More**: Click "Add Another Resource" to calculate multiple resources
5. **Currency Toggle**: Switch between USD and PHP display

## 🔧 Technical Details

### Files Structure
```
├── index.html          # Main HTML file
├── script.js           # JavaScript functionality
├── styles.css          # CSS styling
├── sabong_saga_resources.csv   # Resource data (CSV format)
├── sabong_saga_resources.json  # Resource data (JSON format)
├── .gitignore          # Git ignore file
└── README.md           # This file
```

### API Integration
- **CoinGecko API**: Real-time RON cryptocurrency pricing
- **Auto-refresh**: Prices update every 5 minutes
- **Fallback**: Default values used if API is unavailable

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 🛠️ Development

### Local Development
1. Open `index.html` in your browser
2. No build process required - pure HTML/CSS/JavaScript
3. Use browser developer tools for debugging

### Security Testing
- Input validation testing
- XSS prevention verification
- CSP policy compliance
- API rate limiting checks

## 📱 Responsive Design

- **Mobile First**: Optimized for mobile devices
- **Tablet Support**: Enhanced layout for tablets
- **Desktop**: Full-featured desktop experience
- **Touch Friendly**: Large buttons and touch targets

## 🔒 Privacy & Security

- **No Data Collection**: No personal data is stored or transmitted
- **Local Processing**: All calculations performed locally
- **Secure APIs**: Only connects to trusted CoinGecko API
- **No Tracking**: No analytics or tracking scripts

## 📈 Performance

- **Lightweight**: Minimal resource usage
- **Fast Loading**: Optimized for quick page loads
- **Efficient**: Minimal API calls with caching
- **Responsive**: Smooth user interactions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support

For issues, questions, or suggestions:
1. Check existing issues
2. Create a new issue with detailed description
3. Include browser and device information

## 🔄 Updates

- **Resource Prices**: Updated automatically via API
- **New Resources**: Added as they become available in-game
- **Security**: Regular security updates and improvements

---

**Disclaimer**: This calculator is for informational purposes only. Resource prices are based on marketplace data and may vary. Always verify current prices before making transactions.