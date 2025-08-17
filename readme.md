# 🎬 CineSwipe - Movie Discovery App

A Tinder-style movie swiping website where you can discover your next favorite movie by swiping left (pass) or right (like) on movie cards.

## ✨ Features

- **Swipe Interface**: Intuitive left/right swiping just like Tinder
- **Touch & Mouse Support**: Works on both mobile and desktop devices
- **Beautiful UI**: Modern gradient design with smooth animations
- **Movie Information**: Detailed movie details with ratings, genres, and descriptions
- **Statistics**: Track how many movies you've liked or passed on
- **Responsive Design**: Works perfectly on all screen sizes
- **Keyboard Shortcuts**: Quick navigation with arrow keys

## 🚀 How to Use

### Getting Started
1. Open `index.html` in your web browser
2. The app will load with a stack of movie cards
3. Start swiping to discover movies!

### Swiping Methods

#### Touch/Mouse Swiping
- **Swipe Right** (or drag right): Like the movie
- **Swipe Left** (or drag left): Pass on the movie
- **Tap/Click**: Select a card to interact with

#### Button Controls
- **❤️ Heart Button**: Like the current movie
- **❌ X Button**: Pass on the current movie
- **ℹ️ Info Button**: View detailed movie information

#### Keyboard Shortcuts
- **→ Right Arrow**: Like the movie
- **← Left Arrow**: Pass on the movie
- **I key**: Show movie information

### Movie Information
- Click the info button (ℹ️) to see:
  - Movie poster
  - Title and year
  - Rating and genre
  - Plot description
  - Cast information

### Statistics
- View your swiping history at the bottom
- See how many movies you've liked vs. passed on
- Reset the app to start over when you've seen all movies

## 🎯 How It Works

1. **Card Stack**: Movies are displayed in a stack of 3 cards
2. **Swipe Detection**: The app detects swipe gestures and mouse movements
3. **Animation**: Smooth transitions when swiping cards
4. **Progression**: Move through movies one by one
5. **Completion**: When all movies are swiped, you can start over

## 🛠️ Technical Details

- **Pure HTML/CSS/JavaScript**: No frameworks required
- **TMDB API Integration**: Real movie data from The Movie Database
- **Responsive Design**: Mobile-first approach
- **Touch Events**: Native touch support for mobile devices
- **CSS Animations**: Smooth transitions and hover effects
- **Async/Await**: Modern JavaScript for API calls
- **Error Handling**: Graceful fallbacks for missing data

## 📱 Mobile Experience

- Touch-friendly interface
- Optimized for mobile screens
- Smooth swipe gestures
- Responsive button sizes

## 🎨 Customization

### Adding More Movies
Edit the `movies` array in `script.js` to add your favorite films:

```javascript
{
    id: 9,
    title: "Your Movie Title",
    year: 2024,
    rating: 8.5,
    genre: "Action, Adventure",
    poster: "path/to/poster.jpg",
    description: "Movie description here...",
    cast: "Actor 1, Actor 2, Actor 3"
}
```

### Changing Styles
Modify `styles.css` to customize:
- Colors and gradients
- Card sizes and layouts
- Animation timings
- Button styles

## 🌟 Movie Data Source

The app now pulls real movie data from **TMDB (The Movie Database)**:
- **Thousands of movies** with real posters and information
- **Popular movies** from current and past years
- **Real ratings** and user vote counts
- **Actual movie descriptions** and release dates
- **Genre information** from TMDB's comprehensive database
- **Automatic pagination** - loads more movies as you swipe

## 🚀 Running the App

1. **Simple Method**: Double-click `index.html` to open in your browser
2. **Local Server** (recommended for development):
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   
   # Using PHP
   php -S localhost:8000
   ```
3. Open `http://localhost:8000` in your browser

## 🔧 Troubleshooting

### API Connection Issues
If you see "No movies found" or connection errors:

1. **Check Console**: Open browser console (F12) for detailed error messages
2. **Use Local Server**: TMDB API may block requests from local files due to CORS
3. **Verify API Key**: Ensure your TMDB API key is valid and has read permissions
4. **Check Network**: Look for failed network requests in browser DevTools

### Common Solutions
- **Run through local server** instead of opening file directly
- **Check API key permissions** in your TMDB account
- **Verify internet connection** and firewall settings
- **Clear browser cache** and refresh the page

## 🔧 Browser Compatibility

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to contribute by:
- Adding more movies to the database
- Improving the UI/UX
- Adding new features
- Fixing bugs
- Optimizing performance

---

**Happy Movie Swiping! 🎬✨**
