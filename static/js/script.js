// Deposit function
async function deposit() {
    const amount = parseInt(document.getElementById('deposit-amount').value);
    
    if (!amount || amount <= 0) {
        showMessage('Please enter a valid amount', 'lose');
        return;
    }
    
    try {
        const response = await fetch('/deposit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ amount: amount })
        });
        
        const data = await response.json();
        
        if (data.success) {
            updateBalance(data.balance);
            document.getElementById('deposit-amount').value = '';
            showMessage(`Successfully deposited $${amount}`, 'win');
        } else {
            showMessage(data.message, 'lose');
        }
    } catch (error) {
        showMessage('Error processing deposit', 'lose');
    }
}

// Spin function
async function spin() {
    const lines = parseInt(document.getElementById('lines').value);
    const bet = parseInt(document.getElementById('bet').value);
    
    if (!lines || !bet) {
        showMessage('Please enter valid lines and bet amounts', 'lose');
        return;
    }
    
    // Disable spin button during spin
    const spinButton = document.querySelector('.spin-button');
    spinButton.disabled = true;
    
    // Clear previous winning lines
    document.querySelectorAll('.line-indicator').forEach(line => {
        line.classList.remove('active');
    });
    
    // Add spinning animation
    document.querySelectorAll('.slot-cell').forEach(cell => {
        cell.classList.add('spinning');
    });
    
    try {
        const response = await fetch('/spin', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ lines: lines, bet: bet })
        });
        
        const data = await response.json();
        
        // Wait for animation
        setTimeout(() => {
            document.querySelectorAll('.slot-cell').forEach(cell => {
                cell.classList.remove('spinning');
            });
            
            if (data.success) {
                updateSlots(data.slots);
                updateBalance(data.balance);
                
                // Highlight winning lines
                if (data.winning_lines.length > 0) {
                    data.winning_lines.forEach(lineNum => {
                        document.querySelector(`.line-${lineNum}`).classList.add('active');
                    });
                    
                    // Highlight winning cells
                    highlightWinningCells(data.winning_lines);
                }
                
                // Show results
                let message = `Total bet: $${data.total_bet} | `;
                if (data.net_result > 0) {
                    message += `You won $${data.winnings}! Net: +$${data.net_result}`;
                    showMessage(message, 'win');
                } else if (data.net_result === 0) {
                    message += `Break even! Won $${data.winnings}`;
                    showMessage(message, 'win');
                } else {
                    message += `You lost $${Math.abs(data.net_result)}`;
                    showMessage(message, 'lose');
                }
                
                if (data.winning_lines.length > 0) {
                    showMessage(message + ` | Winning lines: ${data.winning_lines.join(', ')}`, data.net_result >= 0 ? 'win' : 'lose');
                }
            } else {
                showMessage(data.message, 'lose');
            }
            
            spinButton.disabled = false;
        }, 500);
        
    } catch (error) {
        document.querySelectorAll('.slot-cell').forEach(cell => {
            cell.classList.remove('spinning');
        });
        showMessage('Error processing spin', 'lose');
        spinButton.disabled = false;
    }
}

// Update slot display
function updateSlots(columns) {
    // columns is an array of 3 columns, each with 3 symbols
    // We need to display them as rows
    for (let row = 0; row < 3; row++) {
        const rowElement = document.getElementById(`row-${row}`);
        const cells = rowElement.querySelectorAll('.slot-cell');
        
        for (let col = 0; col < 3; col++) {
            const symbol = columns[col][row];
            cells[col].querySelector('.symbol').textContent = symbol;
            cells[col].classList.remove('winning');
        }
    }
}

// Highlight winning cells
function highlightWinningCells(winningLines) {
    setTimeout(() => {
        winningLines.forEach(lineNum => {
            const rowIndex = lineNum - 1;
            const rowElement = document.getElementById(`row-${rowIndex}`);
            const cells = rowElement.querySelectorAll('.slot-cell');
            
            cells.forEach(cell => {
                cell.classList.add('winning');
            });
        });
    }, 100);
}

// Update balance display
function updateBalance(balance) {
    document.getElementById('balance').textContent = balance;
}

// Show result message
function showMessage(message, type) {
    const resultsDiv = document.getElementById('results');
    const messageP = document.getElementById('result-message');
    
    messageP.textContent = message;
    messageP.className = type;
}

// Reset game
async function resetGame() {
    if (!confirm('Are you sure you want to reset your balance to $0?')) {
        return;
    }
    
    try {
        const response = await fetch('/reset', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            updateBalance(data.balance);
            showMessage('Game reset successfully', 'win');
            
            // Reset display
            for (let row = 0; row < 3; row++) {
                const rowElement = document.getElementById(`row-${row}`);
                const cells = rowElement.querySelectorAll('.slot-cell');
                cells.forEach(cell => cell.classList.remove('winning'));
            }
            
            document.querySelectorAll('.line-indicator').forEach(line => {
                line.classList.remove('active');
            });
        }
    } catch (error) {
        showMessage('Error resetting game', 'lose');
    }
}

// Allow Enter key for deposit
document.getElementById('deposit-amount').addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        deposit();
    }
});

// Allow Enter key for spin
document.getElementById('lines').addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        spin();
    }
});

document.getElementById('bet').addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        spin();
    }
});
