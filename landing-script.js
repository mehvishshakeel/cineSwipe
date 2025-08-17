// Landing page functionality for CineSwipe
class CineSwipeLanding {
    constructor() {
        this.currentUser = null;
        this.currentRoom = null;
        this.roomExpiryTimer = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkForExistingSession();
    }

    setupEventListeners() {
        // Name form submission
        const nameForm = document.getElementById('nameForm');
        if (nameForm) {
            nameForm.addEventListener('submit', (e) => this.handleNameSubmit(e));
        }

        // Join room form submission
        const joinRoomForm = document.getElementById('joinRoomForm');
        if (joinRoomForm) {
            joinRoomForm.addEventListener('submit', (e) => this.handleJoinRoom(e));
        }

        // Input focus effects
        const inputs = document.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('focus', () => this.addInputFocus(input));
            input.addEventListener('blur', () => this.removeInputFocus(input));
        });
    }

    checkForExistingSession() {
        // Check if user has an existing session
        const savedUser = localStorage.getItem('cineSwipeUser');
        const savedRoom = localStorage.getItem('cineSwipeRoom');
        
        if (savedUser && savedRoom) {
            try {
                this.currentUser = JSON.parse(savedUser);
                this.currentRoom = JSON.parse(savedRoom);
                
                // Check if room is still valid
                if (this.isRoomValid(this.currentRoom)) {
                    this.showRoomOptions();
                    this.displayUserName();
                } else {
                    // Clear expired room
                    localStorage.removeItem('cineSwipeRoom');
                    this.currentRoom = null;
                }
            } catch (error) {
                console.error('Error parsing saved session:', error);
                localStorage.removeItem('cineSwipeUser');
                localStorage.removeItem('cineSwipeRoom');
            }
        }
    }

    handleNameSubmit(e) {
        e.preventDefault();
        
        const userName = document.getElementById('userName').value.trim();
        if (!userName) return;

        // Save user
        this.currentUser = { name: userName, id: this.generateUserId() };
        localStorage.setItem('cineSwipeUser', JSON.stringify(this.currentUser));
        
        // Show room options
        this.showRoomOptions();
        this.displayUserName();
        
        // Add success animation
        this.addSuccessAnimation();
    }

    handleJoinRoom(e) {
        e.preventDefault();
        
        const roomKey = document.getElementById('roomKeyInput').value.trim();
        if (!roomKey) return;

        // Validate room key format (simple validation)
        if (roomKey.length < 6) {
            this.showError('Room key must be at least 6 characters long');
            return;
        }

        // Simulate joining room
        this.showLoading();
        
        setTimeout(() => {
            // For demo purposes, we'll simulate a successful join
            this.currentRoom = {
                key: roomKey,
                type: 'joined',
                joinedAt: new Date().toISOString()
            };
            
            localStorage.setItem('cineSwipeRoom', JSON.stringify(this.currentRoom));
            
            // Redirect to main app with room context
            this.redirectToMainApp();
        }, 2000);
    }

    showRoomOptions() {
        this.hideAllSections();
        document.getElementById('roomOptionsSection').classList.remove('hidden');
        this.animateSection('roomOptionsSection');
    }

    showCreateRoom() {
        this.hideAllSections();
        document.getElementById('createRoomSection').classList.remove('hidden');
        this.animateSection('createRoomSection');
        
        // Generate room key
        this.generateRoomKey();
        
        // Start room expiry countdown
        this.startRoomExpiryCountdown();
    }

    showJoinRoom() {
        this.hideAllSections();
        document.getElementById('joinRoomSection').classList.remove('hidden');
        this.animateSection('joinRoomSection');
        
        // Focus on input
        setTimeout(() => {
            document.getElementById('roomKeyInput').focus();
        }, 300);
    }

    showLoading() {
        this.hideAllSections();
        document.getElementById('roomLoadingSection').classList.remove('hidden');
        this.animateSection('roomLoadingSection');
    }

    goBack() {
        if (this.currentSection === 'createRoom' || this.currentSection === 'joinRoom') {
            this.showRoomOptions();
        } else if (this.currentSection === 'roomOptions') {
            this.showWelcome();
        }
    }

    showWelcome() {
        this.hideAllSections();
        document.getElementById('welcomeSection').classList.remove('hidden');
        this.animateSection('welcomeSection');
        
        // Clear any existing room
        this.currentRoom = null;
        localStorage.removeItem('cineSwipeRoom');
    }

    hideAllSections() {
        const sections = [
            'welcomeSection',
            'roomOptionsSection', 
            'createRoomSection',
            'joinRoomSection',
            'roomLoadingSection'
        ];
        
        sections.forEach(sectionId => {
            document.getElementById(sectionId).classList.add('hidden');
        });
    }

    animateSection(sectionId) {
        const section = document.getElementById(sectionId);
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            section.style.transition = 'all 0.5s ease';
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }, 100);
    }

    displayUserName() {
        const userNameDisplay = document.getElementById('userNameDisplay');
        if (userNameDisplay && this.currentUser) {
            userNameDisplay.textContent = this.currentUser.name;
        }
    }

    generateRoomKey() {
        // Generate a unique 8-character room key
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let roomKey = '';
        
        for (let i = 0; i < 8; i++) {
            roomKey += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        
        // Add some formatting
        roomKey = roomKey.slice(0, 4) + '-' + roomKey.slice(4);
        
        document.getElementById('generatedRoomKey').textContent = roomKey;
        
        // Save room info
        this.currentRoom = {
            key: roomKey,
            type: 'created',
            createdAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
        };
        
        localStorage.setItem('cineSwipeRoom', JSON.stringify(this.currentRoom));
    }

    startRoomExpiryCountdown() {
        if (this.roomExpiryTimer) {
            clearInterval(this.roomExpiryTimer);
        }
        
        this.roomExpiryTimer = setInterval(() => {
            this.updateRoomExpiry();
        }, 1000);
    }

    updateRoomExpiry() {
        if (!this.currentRoom || !this.currentRoom.expiresAt) return;
        
        const now = new Date();
        const expiresAt = new Date(this.currentRoom.expiresAt);
        const timeLeft = expiresAt - now;
        
        if (timeLeft <= 0) {
            this.showError('Room has expired');
            this.showWelcome();
            return;
        }
        
        const hours = Math.floor(timeLeft / (1000 * 60 * 60));
        const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
        
        const expiryElement = document.getElementById('roomExpiry');
        if (expiryElement) {
            expiryElement.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        }
    }

    copyRoomKey() {
        const roomKey = document.getElementById('generatedRoomKey').textContent;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(roomKey).then(() => {
                this.showCopySuccess();
            }).catch(() => {
                this.fallbackCopy(roomKey);
            });
        } else {
            this.fallbackCopy(roomKey);
        }
    }

    fallbackCopy(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        
        try {
            document.execCommand('copy');
            this.showCopySuccess();
        } catch (err) {
            this.showError('Failed to copy room key');
        }
        
        document.body.removeChild(textArea);
    }

    showCopySuccess() {
        const copyBtn = document.getElementById('copyBtn');
        const originalText = copyBtn.innerHTML;
        
        copyBtn.innerHTML = '<i class="fas fa-check"></i>';
        copyBtn.style.background = 'linear-gradient(135deg, #4ecdc4, #44a08d)';
        
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
            copyBtn.style.background = 'linear-gradient(135deg, #4ecdc4, #44a08d)';
        }, 2000);
    }

    startRoom() {
        if (!this.currentRoom) return;
        
        this.showLoading();
        
        setTimeout(() => {
            this.redirectToMainApp();
        }, 2000);
    }

    redirectToMainApp() {
        // Add room context to URL
        const roomParams = new URLSearchParams({
            room: this.currentRoom.key,
            user: this.currentUser.id,
            type: this.currentRoom.type
        });
        
        // Redirect to main app
        window.location.href = `index.html?${roomParams.toString()}`;
    }

    isRoomValid(room) {
        if (!room || !room.expiresAt) return false;
        
        const now = new Date();
        const expiresAt = new Date(room.expiresAt);
        
        return now < expiresAt;
    }

    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    addInputFocus(input) {
        input.parentElement.style.transform = 'scale(1.02)';
    }

    removeInputFocus(input) {
        input.parentElement.style.transform = 'scale(1)';
    }

    addSuccessAnimation() {
        const form = document.getElementById('nameForm');
        form.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            form.style.transition = 'transform 0.3s ease';
            form.style.transform = 'scale(1)';
        }, 100);
    }

    showError(message) {
        // Create error notification
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(errorDiv);
        
        // Show error
        setTimeout(() => {
            errorDiv.classList.add('show');
        }, 100);
        
        // Remove error after 3 seconds
        setTimeout(() => {
            errorDiv.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(errorDiv);
            }, 300);
        }, 3000);
    }

    get currentSection() {
        if (document.getElementById('welcomeSection').classList.contains('hidden') === false) return 'welcome';
        if (document.getElementById('roomOptionsSection').classList.contains('hidden') === false) return 'roomOptions';
        if (document.getElementById('createRoomSection').classList.contains('hidden') === false) return 'createRoom';
        if (document.getElementById('joinRoomSection').classList.contains('hidden') === false) return 'joinRoom';
        if (document.getElementById('roomLoadingSection').classList.contains('hidden') === false) return 'loading';
        return 'welcome';
    }
}

// Add error notification styles
const errorStyles = document.createElement('style');
errorStyles.textContent = `
    .error-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #ff6b6b, #ee5a52);
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(255, 107, 107, 0.4);
        display: flex;
        align-items: center;
        gap: 10px;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        z-index: 1000;
        max-width: 300px;
    }
    
    .error-notification.show {
        transform: translateX(0);
    }
    
    .error-notification i {
        font-size: 1.2rem;
    }
`;

document.head.appendChild(errorStyles);

// Initialize the landing page
document.addEventListener('DOMContentLoaded', () => {
    new CineSwipeLanding();
});

// Global functions for HTML onclick handlers
function showCreateRoom() {
    window.cineSwipeLanding?.showCreateRoom();
}

function showJoinRoom() {
    window.cineSwipeLanding?.showJoinRoom();
}

function showRoomOptions() {
    window.cineSwipeLanding?.showRoomOptions();
}

function goBack() {
    window.cineSwipeLanding?.goBack();
}

function copyRoomKey() {
    window.cineSwipeLanding?.copyRoomKey();
}

function startRoom() {
    window.cineSwipeLanding?.startRoom();
}

// Store reference globally for HTML onclick handlers
window.cineSwipeLanding = null;

document.addEventListener('DOMContentLoaded', () => {
    window.cineSwipeLanding = new CineSwipeLanding();
});
