from flask import Flask, render_template, request, jsonify, session
import random
import os

app = Flask(__name__)
app.secret_key = os.urandom(24)

MAX_LINES = 3
MAX_BET = 100
MIN_BET = 1

ROWS = 3
COLS = 3

symbol_count = {
    "A": 2,
    "B": 4,
    "C": 6,
    "D": 8
}

symbol_value = {
    "A": 5,
    "B": 4,
    "C": 3,
    "D": 2
}


def check_winnings(columns, lines, bet, values):
    winnings = 0
    winning_lines = []
    for line in range(lines):
        symbol = columns[0][line]
        for column in columns:
            symbol_to_check = column[line]
            if symbol != symbol_to_check:
                break
        else:
            winnings += values[symbol] * bet
            winning_lines.append(line + 1)

    return winnings, winning_lines


def get_slot_machine_spin(rows, cols, symbols):
    all_symbols = []
    for symbol, symbol_count in symbols.items():
        for _ in range(symbol_count):
            all_symbols.append(symbol)

    columns = []
    for _ in range(cols):
        column = []
        current_symbols = all_symbols[:]
        for _ in range(rows):
            value = random.choice(current_symbols)
            current_symbols.remove(value)
            column.append(value)

        columns.append(column)

    return columns


@app.route('/')
def index():
    if 'balance' not in session:
        session['balance'] = 0
    return render_template('index.html', 
                         balance=session['balance'],
                         max_lines=MAX_LINES,
                         min_bet=MIN_BET,
                         max_bet=MAX_BET)


@app.route('/deposit', methods=['POST'])
def deposit():
    data = request.get_json()
    amount = data.get('amount', 0)
    
    if amount > 0:
        session['balance'] = session.get('balance', 0) + amount
        return jsonify({
            'success': True,
            'balance': session['balance']
        })
    
    return jsonify({
        'success': False,
        'message': 'Amount must be greater than 0'
    })


@app.route('/spin', methods=['POST'])
def spin():
    data = request.get_json()
    lines = data.get('lines', 1)
    bet = data.get('bet', MIN_BET)
    
    # Validation
    if not (1 <= lines <= MAX_LINES):
        return jsonify({
            'success': False,
            'message': f'Lines must be between 1 and {MAX_LINES}'
        })
    
    if not (MIN_BET <= bet <= MAX_BET):
        return jsonify({
            'success': False,
            'message': f'Bet must be between ${MIN_BET} and ${MAX_BET}'
        })
    
    total_bet = bet * lines
    balance = session.get('balance', 0)
    
    if total_bet > balance:
        return jsonify({
            'success': False,
            'message': f'Insufficient balance. You need ${total_bet} but have ${balance}'
        })
    
    # Spin the slot machine
    slots = get_slot_machine_spin(ROWS, COLS, symbol_count)
    winnings, winning_lines = check_winnings(slots, lines, bet, symbol_value)
    
    # Update balance
    net_result = winnings - total_bet
    session['balance'] = balance + net_result
    
    return jsonify({
        'success': True,
        'slots': slots,
        'winnings': winnings,
        'winning_lines': winning_lines,
        'total_bet': total_bet,
        'net_result': net_result,
        'balance': session['balance']
    })


@app.route('/reset', methods=['POST'])
def reset():
    session['balance'] = 0
    return jsonify({
        'success': True,
        'balance': 0
    })


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
