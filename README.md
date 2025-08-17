# Real-Time Currency Converter

A fully functional, responsive currency converter website that provides real-time exchange rates for over 80 currencies worldwide.

## Features

### 🌟 Core Features
- **Real-time Exchange Rates**: Uses live APIs to fetch current exchange rates
- **80+ Currencies**: Support for major world currencies including USD, EUR, GBP, JPY, and many more
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Modern UI**: Clean, intuitive interface with smooth animations
- **Popular Rates**: Quick access to commonly used currency pairs

### 🚀 Advanced Features
- **Smart Caching**: Caches exchange rates for better performance
- **Auto-conversion**: Real-time conversion as you type
- **Currency Swap**: One-click currency pair swapping
- **Keyboard Shortcuts**: 
  - `Ctrl + Enter`: Convert currency
  - `Ctrl + S`: Swap currencies
- **Error Handling**: Graceful fallback when APIs are unavailable
- **Loading States**: Visual feedback during API calls

## How to Use

1. **Open the Application**: Simply open `index.html` in any modern web browser
2. **Enter Amount**: Type the amount you want to convert
3. **Select Currencies**: Choose the source and target currencies from the dropdown menus
4. **Convert**: Click the "Convert" button or press Enter
5. **View Results**: See the converted amount, exchange rate, and last update time

### Quick Actions
- **Swap Currencies**: Click the swap button (⇄) between currency selectors
- **Popular Rates**: Click on any popular rate card to quickly set up that conversion
- **Auto-convert**: The app automatically converts as you type (with a small delay)

## Technical Details

### APIs Used
The application uses multiple exchange rate APIs for reliability:
1. **Primary**: ExchangeRate-API (free tier)
2. **Fallback**: FXRatesAPI (backup service)

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### Files Structure
```
currency-converter/
├── index.html          # Main HTML structure
├── styles.css          # CSS styling and responsive design
├── script.js           # JavaScript functionality and API integration
└── README.md           # This documentation file
```

## Supported Currencies

The converter supports 80+ currencies including:

**Major Currencies:**
- USD (US Dollar)
- EUR (Euro)
- GBP (British Pound)
- JPY (Japanese Yen)
- CAD (Canadian Dollar)
- AUD (Australian Dollar)
- CHF (Swiss Franc)
- CNY (Chinese Yuan)

**Regional Currencies:**
- INR (Indian Rupee)
- KRW (South Korean Won)
- MXN (Mexican Peso)
- BRL (Brazilian Real)
- RUB (Russian Ruble)
- ZAR (South African Rand)
- And many more...

**Precious Metals:**
- XAU (Gold Ounce)
- XAG (Silver Ounce)
- XPT (Platinum Ounce)
- XPD (Palladium Ounce)

## Installation & Setup

### Option 1: Direct Use
1. Download all files to a folder
2. Open `index.html` in your web browser
3. Start converting currencies!

### Option 2: Local Server (Recommended)
For better performance and to avoid CORS issues:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server

# Using PHP
php -S localhost:8000
```

Then visit `http://localhost:8000` in your browser.

## Customization

### Adding More Currencies
To add more currencies, edit the `<select>` elements in `index.html` and add new `<option>` tags:

```html
<option value="NEW_CODE">NEW_CODE - Currency Name</option>
```

### Styling Changes
Modify `styles.css` to change:
- Colors and themes
- Layout and spacing
- Animations and transitions
- Responsive breakpoints

### API Configuration
The app uses free APIs that don't require API keys. If you want to use a premium service:

1. Get an API key from your chosen provider
2. Update the `apiKey` and `baseUrl` in `script.js`
3. Modify the API call format as needed

## Performance Features

- **Caching**: Exchange rates are cached for 1 hour to reduce API calls
- **Debouncing**: Auto-conversion waits 500ms after typing stops
- **Lazy Loading**: Popular rates load after the main interface
- **Error Recovery**: Multiple fallback APIs ensure reliability

## Browser Features

- **Offline Indication**: Shows when exchange rates might be outdated
- **Responsive Design**: Adapts to any screen size
- **Touch Friendly**: Optimized for mobile touch interactions
- **Accessibility**: Proper labels and keyboard navigation

## Troubleshooting

### Common Issues

**Exchange rates not loading:**
- Check your internet connection
- Try refreshing the page
- The app uses multiple APIs, so temporary outages are rare

**Conversion not working:**
- Ensure you've entered a valid number
- Check that both currencies are selected
- Try swapping currencies and converting back

**Mobile display issues:**
- Ensure you're using a modern mobile browser
- Try rotating your device
- Clear browser cache if needed

## License

This project is open source and available under the MIT License.

## Contributing

Feel free to contribute by:
- Adding more currency support
- Improving the UI/UX
- Adding new features
- Reporting bugs
- Suggesting enhancements

---

**Note**: Exchange rates are provided by third-party APIs and may have slight delays or differences from real market rates. This tool is for informational purposes and should not be used for financial trading decisions.
