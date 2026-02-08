# Slot Machine Web Game

A web-based slot machine game built with Flask, HTML, CSS, and JavaScript.

## Features

- 🎰 Interactive slot machine with spinning animations
- 💰 Deposit and withdraw system
- 🎯 Bet on 1-3 lines
- 💎 Four different symbols with different values (A=5x, B=4x, C=3x, D=2x)
- ✨ Visual feedback for wins with highlighting
- 📱 Responsive design

## Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

## Running the Application

1. Start the Flask server:
```bash
python app.py
```

2. Open your web browser and navigate to:
```
http://localhost:5000
```

## How to Play

1. **Deposit Money**: Enter an amount and click "Deposit" to add funds to your balance
2. **Select Lines**: Choose how many lines (1-3) you want to bet on
3. **Set Bet Amount**: Choose your bet per line ($1-$100)
4. **Spin**: Click the "SPIN 🎰" button to play
5. **Win**: Match symbols across the lines you bet on to win!

## Game Rules

- You can bet on 1, 2, or 3 horizontal lines
- Each line must have matching symbols across all 3 columns to win
- Symbol values:
  - A: 5x your bet
  - B: 4x your bet
  - C: 3x your bet
  - D: 2x your bet
- Total winnings = (symbol value × bet) for each winning line

## File Structure

```
slot_machine_web/
├── app.py                  # Flask application
├── requirements.txt        # Python dependencies
├── static/
│   ├── css/
│   │   └── style.css      # Styling
│   └── js/
│       └── script.js      # Client-side logic
└── templates/
    └── index.html         # Main HTML template
```

## Technologies Used

- **Backend**: Flask (Python)
- **Frontend**: HTML5, CSS3, JavaScript
- **Session Management**: Flask sessions for balance tracking

Enjoy playing! 🎰
