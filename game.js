class BlackjackGame {
    constructor() {
        this.numDecks = 6;
        this.shoe = [];
        this.discardPile = [];
        this.playerHand = [];
        this.dealerHand = [];
        this.balance = 1000;
        this.currentBet = 0;
        this.gameInProgress = false;
        this.dealerRevealed = false;
        this.runningCount = 0;
        this.reshufflePoint = Math.floor(this.numDecks * 52 * 0.75); // Reshuffle at 75% penetration

        this.initializeShoe();
        this.setupEventListeners();
        this.updateDisplay();
    }

    initializeShoe() {
        const suits = ['♠', '♥', '♦', '♣'];
        const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

        this.shoe = [];

        // Create multiple decks
        for (let deck = 0; deck < this.numDecks; deck++) {
            for (let suit of suits) {
                for (let value of values) {
                    this.shoe.push({
                        suit: suit,
                        value: value,
                        numericValue: this.getNumericValue(value),
                        color: (suit === '♥' || suit === '♦') ? 'red' : 'black'
                    });
                }
            }
        }

        this.shuffleShoe();
        this.discardPile = [];
        this.runningCount = 0;
        this.updateDeckInfo();
    }

    shuffleShoe() {
        // Fisher-Yates shuffle
        for (let i = this.shoe.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.shoe[i], this.shoe[j]] = [this.shoe[j], this.shoe[i]];
        }
    }

    getNumericValue(value) {
        if (value === 'A') return 11;
        if (['J', 'Q', 'K'].includes(value)) return 10;
        return parseInt(value);
    }

    drawCard() {
        // Check if we need to reshuffle
        if (this.shoe.length <= (this.numDecks * 52 - this.reshufflePoint)) {
            this.showMessage('Shuffling shoe...');
            setTimeout(() => {
                // Put discards back and reshuffle
                this.shoe = [...this.shoe, ...this.discardPile];
                this.shuffleShoe();
                this.discardPile = [];
                this.runningCount = 0;
                this.updateDeckInfo();
                this.showMessage('');
            }, 1000);
        }

        const card = this.shoe.pop();
        this.discardPile.push(card);
        this.updateRunningCount(card);
        this.updateDeckInfo();
        return card;
    }

    updateRunningCount(card) {
        // Hi-Lo counting system
        const value = card.value;
        if (['2', '3', '4', '5', '6'].includes(value)) {
            this.runningCount += 1;
        } else if (['10', 'J', 'Q', 'K', 'A'].includes(value)) {
            this.runningCount -= 1;
        }
        // 7, 8, 9 are neutral (0)

        this.updateCounterDisplay();
    }

    calculateHandValue(hand) {
        let value = 0;
        let aces = 0;

        for (let card of hand) {
            value += card.numericValue;
            if (card.value === 'A') aces++;
        }

        // Adjust for aces
        while (value > 21 && aces > 0) {
            value -= 10;
            aces--;
        }

        return value;
    }

    setupEventListeners() {
        // Chip betting
        document.querySelectorAll('.chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const chipValue = parseInt(chip.dataset.value);
                if (this.balance >= chipValue && !this.gameInProgress) {
                    this.currentBet += chipValue;
                    this.balance -= chipValue;
                    this.updateDisplay();
                }
            });
        });

        // Clear bet
        document.getElementById('clearBetBtn').addEventListener('click', () => {
            if (!this.gameInProgress) {
                this.balance += this.currentBet;
                this.currentBet = 0;
                this.updateDisplay();
            }
        });

        // Deal button
        document.getElementById('dealBtn').addEventListener('click', () => {
            this.startNewGame();
        });

        // Action buttons
        document.getElementById('hitBtn').addEventListener('click', () => {
            this.hit();
        });

        document.getElementById('standBtn').addEventListener('click', () => {
            this.stand();
        });

        document.getElementById('doubleBtn').addEventListener('click', () => {
            this.double();
        });

        document.getElementById('splitBtn').addEventListener('click', () => {
            // Split functionality would be complex, leaving as TODO
            this.showMessage('Split not implemented yet');
        });

        // Toggle counter
        document.getElementById('toggleCounter').addEventListener('click', () => {
            const counter = document.querySelector('.card-counter');
            const btn = document.getElementById('toggleCounter');
            counter.classList.toggle('hidden');
            btn.textContent = counter.classList.contains('hidden') ? 'Show Counter' : 'Hide Counter';
        });
    }

    startNewGame() {
        if (this.currentBet === 0) return;

        this.gameInProgress = true;
        this.dealerRevealed = false;
        this.playerHand = [];
        this.dealerHand = [];

        this.showMessage('');

        // Deal initial cards
        setTimeout(() => {
            this.playerHand.push(this.drawCard());
            this.renderHands();
        }, 100);

        setTimeout(() => {
            this.dealerHand.push(this.drawCard());
            this.renderHands();
        }, 400);

        setTimeout(() => {
            this.playerHand.push(this.drawCard());
            this.renderHands();
        }, 700);

        setTimeout(() => {
            this.dealerHand.push(this.drawCard());
            this.renderHands();

            // Check for blackjack
            if (this.calculateHandValue(this.playerHand) === 21) {
                this.checkForBlackjack();
            } else {
                this.enableActionButtons();
            }
        }, 1000);

        this.updateDisplay();
    }

    checkForBlackjack() {
        const playerValue = this.calculateHandValue(this.playerHand);

        if (playerValue === 21 && this.playerHand.length === 2) {
            // Reveal dealer's hand
            this.dealerRevealed = true;
            this.renderHands();

            const dealerValue = this.calculateHandValue(this.dealerHand);

            if (dealerValue === 21 && this.dealerHand.length === 2) {
                this.showMessage('Push! Both have Blackjack');
                this.balance += this.currentBet;
            } else {
                this.showMessage('Blackjack! You win!');
                this.balance += Math.floor(this.currentBet * 2.5); // 3:2 payout
            }

            this.endGame();
        }
    }

    hit() {
        this.playerHand.push(this.drawCard());
        this.renderHands();

        const playerValue = this.calculateHandValue(this.playerHand);

        if (playerValue > 21) {
            this.showMessage('Bust! You lose');
            this.endGame();
        } else if (playerValue === 21) {
            this.stand();
        }
    }

    stand() {
        this.disableActionButtons();
        this.dealerRevealed = true;
        this.renderHands();

        // Dealer draws
        this.dealerPlay();
    }

    dealerPlay() {
        const dealerDraw = () => {
            const dealerValue = this.calculateHandValue(this.dealerHand);

            if (dealerValue < 17) {
                setTimeout(() => {
                    this.dealerHand.push(this.drawCard());
                    this.renderHands();
                    dealerDraw();
                }, 800);
            } else {
                this.determineWinner();
            }
        };

        dealerDraw();
    }

    double() {
        if (this.balance >= this.currentBet) {
            this.balance -= this.currentBet;
            this.currentBet *= 2;
            this.updateDisplay();

            this.playerHand.push(this.drawCard());
            this.renderHands();

            const playerValue = this.calculateHandValue(this.playerHand);

            if (playerValue > 21) {
                this.showMessage('Bust! You lose');
                this.endGame();
            } else {
                this.stand();
            }
        }
    }

    determineWinner() {
        const playerValue = this.calculateHandValue(this.playerHand);
        const dealerValue = this.calculateHandValue(this.dealerHand);

        if (dealerValue > 21) {
            this.showMessage('Dealer busts! You win!');
            this.balance += this.currentBet * 2;
        } else if (playerValue > dealerValue) {
            this.showMessage('You win!');
            this.balance += this.currentBet * 2;
        } else if (dealerValue > playerValue) {
            this.showMessage('Dealer wins!');
        } else {
            this.showMessage('Push!');
            this.balance += this.currentBet;
        }

        this.endGame();
    }

    endGame() {
        this.gameInProgress = false;
        this.currentBet = 0;
        this.disableActionButtons();
        this.updateDisplay();
    }

    renderHands() {
        // Render player hand
        const playerContainer = document.getElementById('playerCards');
        playerContainer.innerHTML = '';

        this.playerHand.forEach(card => {
            playerContainer.appendChild(this.createCardElement(card));
        });

        // Render dealer hand
        const dealerContainer = document.getElementById('dealerCards');
        dealerContainer.innerHTML = '';

        this.dealerHand.forEach((card, index) => {
            if (index === 1 && !this.dealerRevealed) {
                // Show card back
                dealerContainer.appendChild(this.createCardBack());
            } else {
                dealerContainer.appendChild(this.createCardElement(card));
            }
        });

        this.updateScores();
    }

    createCardElement(card) {
        const cardDiv = document.createElement('div');
        cardDiv.className = `card ${card.color}`;

        cardDiv.innerHTML = `
            <div class="card-top">
                <div class="card-value">${card.value}</div>
                <div class="card-suit">${card.suit}</div>
            </div>
            <div class="card-center">${card.suit}</div>
            <div class="card-bottom">
                <div class="card-value">${card.value}</div>
                <div class="card-suit">${card.suit}</div>
            </div>
        `;

        return cardDiv;
    }

    createCardBack() {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card back';
        return cardDiv;
    }

    updateScores() {
        const playerValue = this.calculateHandValue(this.playerHand);
        document.getElementById('playerScore').textContent = this.playerHand.length > 0 ? playerValue : '';

        if (this.dealerRevealed) {
            const dealerValue = this.calculateHandValue(this.dealerHand);
            document.getElementById('dealerScore').textContent = dealerValue;
        } else if (this.dealerHand.length > 0) {
            // Show only the visible card value
            document.getElementById('dealerScore').textContent = this.dealerHand[0].numericValue;
        } else {
            document.getElementById('dealerScore').textContent = '';
        }
    }

    enableActionButtons() {
        document.getElementById('hitBtn').disabled = false;
        document.getElementById('standBtn').disabled = false;

        // Enable double only if player has enough balance and has 2 cards
        if (this.balance >= this.currentBet && this.playerHand.length === 2) {
            document.getElementById('doubleBtn').disabled = false;
        }

        // Enable split if both cards have same value
        if (this.playerHand.length === 2 &&
            this.playerHand[0].value === this.playerHand[1].value &&
            this.balance >= this.currentBet) {
            document.getElementById('splitBtn').disabled = false;
        }
    }

    disableActionButtons() {
        document.getElementById('hitBtn').disabled = true;
        document.getElementById('standBtn').disabled = true;
        document.getElementById('doubleBtn').disabled = true;
        document.getElementById('splitBtn').disabled = true;
    }

    updateDisplay() {
        document.getElementById('balance').textContent = `$${this.balance}`;
        document.getElementById('currentBet').textContent = `$${this.currentBet}`;

        // Enable/disable deal button
        document.getElementById('dealBtn').disabled = this.currentBet === 0 || this.gameInProgress;
    }

    updateDeckInfo() {
        document.getElementById('cardsRemaining').textContent = this.shoe.length;
        document.getElementById('deckCount').textContent = this.numDecks;

        const totalCards = this.numDecks * 52;
        const cardsDealt = totalCards - this.shoe.length;
        const penetration = Math.floor((cardsDealt / totalCards) * 100);
        document.getElementById('penetration').textContent = `${penetration}%`;
    }

    updateCounterDisplay() {
        document.getElementById('runningCount').textContent = this.runningCount;

        // Calculate true count
        const decksRemaining = this.shoe.length / 52;
        const trueCount = decksRemaining > 0 ? (this.runningCount / decksRemaining) : 0;
        document.getElementById('trueCount').textContent = trueCount.toFixed(1);
    }

    showMessage(message) {
        document.getElementById('message').textContent = message;
    }
}

// Initialize game when page loads
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new BlackjackGame();
});
