import { database, ref, set, onValue } from './firebase-config.js';
import { setLanguage, getText, updateUIText } from './translations.js';

const appData = {
    "theme": {"primary": "#4CAF50", "secondary": "#66BB6A", "accent": "#81C784", "light": "#A5D6A7", "background": "#FDF5E6", "text": "#2E7D32"},
    "user": {"name": "Rahul Kumar", "phone": "+91 9876543210", "bus_numbers": ["81", "DN4"], "favorites": ["Barasat → Barrackpore", "Chapadali → New Town"], "preferences": {"notifications": true, "language": "English", "theme": "light"}},
    "routes": [
        {
            "from": "Barasat", "to": "Barrackpore", "bus_number": "81", "eta": "22mins", "normal_eta": "18mins", 
            "traffic_status": "moderate", "traffic_delay": "+4mins", 
            "alternative_routes": ["Via Neelganj", "Via Station Road"], 
            "stops": ["Barasat", "Kajibadi", "Neelganj", "Wireless More", "Station", "Barrackpore"],
            "comments": [
                {"user": "Ramesh Kumar", "comment": "Bus was clean and on time today", "rating": 5},
                {"user": "Priya Das", "comment": "Slightly crowded but good service overall", "rating": 4},
                {"user": "Amit Roy", "comment": "Driver was very helpful and courteous", "rating": 5}
            ]
        },
        {
            "from": "Chapadali", "to": "New Town", "bus_number": "DN4", "eta": "25mins", "normal_eta": "20mins", 
            "traffic_status": "light", "traffic_delay": "+5mins", 
            "alternative_routes": ["Via VIP Road", "Via Action Area"], 
            "stops": ["Chapadali", "VIP Road", "Action Area 1", "New Town"],
            "comments": [
                {"user": "Sanjay Singh", "comment": "Great for daily commute to IT sector", "rating": 5},
                {"user": "Neha Sharma", "comment": "AC bus, very comfortable ride", "rating": 4}
            ]
        }
    ],
    "traffic_prediction": {
        "current_conditions": {
            "Barasat_Barrackpore": {"status": "moderate", "delay_factor": 1.2, "congestion_points": ["Neelganj More", "Station Area"], "recommendation": "Consider alternative route via Wireless More"},
            "Chapadali_New_Town": {"status": "light", "delay_factor": 1.1, "congestion_points": [], "recommendation": "Optimal route conditions"}
        },
        "predictions": {
            "next_hour": {"Barasat_Barrackpore": "heavy", "Chapadali_New_Town": "moderate"},
            "peak_hours": ["07:00-09:00", "17:00-19:00"], 
            "low_hours": ["10:00-16:00", "20:00-06:00"]
        }
    },
    "buses": [
        {"number": "81", "route": "Barasat → Barrackpore", "current_eta": "22mins", "traffic_adjusted": true, "last_updated": "2 mins ago"},
        {"number": "DN4", "route": "Chapadali → New Town", "current_eta": "25mins", "traffic_adjusted": true, "last_updated": "1 min ago"}
    ],
    "incentive_program": {"user_points": 150, "level": "Silver Contributor", "badges": ["Helpful Reviewer", "Regular Rider", "Safety Reporter"]}
};

// USER MANAGEMENT - CURRENT USER
let currentUser = {
    name: "Guest",
    phone: "",
    isGuest: true
};

// Global state
let selectedRoute = null;
let currentRating = 0;
let selectedTags = [];
let currentTheme = 'light';
let resendTimer = null;
let resendCountdown = 30;

// NEW FEATURES - GPS TRACKING, LANGUAGE, ADMIN
let watchId = null;
let currentBusId = null;

// Update UI with current user info
function updateUserInterface() {
    try {
        console.log('Updating UI for user:', currentUser);
        
        // Update profile name
        const profileNameEl = document.getElementById('profile-name');
        const profilePhoneEl = document.getElementById('profile-phone');
        
        if (profileNameEl) {
            profileNameEl.textContent = currentUser.isGuest ? 'Guest User' : currentUser.name;
        }
        
        if (profilePhoneEl) {
            profilePhoneEl.textContent = currentUser.isGuest ? 'Guest Access' : currentUser.phone;
        }
        
        // Update welcome message
        const welcomeText = document.querySelector('.welcome-back h3');
        if (welcomeText) {
            welcomeText.textContent = currentUser.isGuest ? 
                'Welcome, Guest!' : 
                `Welcome, ${currentUser.name}!`;
        }
        
        console.log('UI updated successfully');
    } catch (error) {
        console.error('Error updating UI:', error);
    }
}

// Utility Functions
function showScreen(screenId) {
    try {
        console.log('Navigating to screen:', screenId);
        
        // Hide all screens
        const screens = document.querySelectorAll('.screen');
        screens.forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Show target screen
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            console.log('Screen activated:', screenId);
            
            // Initialize screen-specific data
            initializeScreen(screenId);
        } else {
            console.error('Screen not found:', screenId);
        }
    } catch (error) {
        console.error('Error showing screen:', error);
    }
}

function initializeScreen(screenId) {
    try {
        switch(screenId) {
            case 'search-screen':
                loadFavoritesAndTraffic();
                break;
            case 'route-details-screen':
                loadRouteDetails();
                break;
            case 'feedback-screen':
                loadIncentiveProgram();
                setupRatingStars();
                break;
            case 'otp-screen':
                setupOTPInputs();
                startResendTimer();
                break;
        }
    } catch (error) {
        console.error('Error initializing screen:', error);
    }
}

// Welcome Screen Functions - FIXED
function sendOTP() {
    try {
        const phoneInput = document.getElementById('phone-number');
        const phoneNumber = phoneInput ? phoneInput.value.trim() : '';
        
        console.log('Phone number input value:', phoneNumber);
        
        if (!phoneNumber || phoneNumber.length < 10) {
            showToast('Please enter a valid mobile number');
            return;
        }
        
        // Store phone number for later use
        window.tempPhoneNumber = phoneNumber;
        
        // Update phone display in OTP screen
        const phoneDisplay = document.getElementById('phone-display');
        if (phoneDisplay) {
            phoneDisplay.textContent = phoneNumber;
        }
        
        showToast('OTP sent successfully!');
        setTimeout(() => {
            showScreen('otp-screen');
        }, 1500);
    } catch (error) {
        console.error('Error sending OTP:', error);
        showToast('Error sending OTP. Please try again.');
    }
}

function loginAsGuest() {
    try {
        console.log('Guest login function called');
        
        // Set current user as guest
        currentUser = {
            name: "Guest",
            phone: "",
            isGuest: true
        };
        
        // Update UI with guest info
        updateUserInterface();
        
        showToast('Welcome, Guest!');
        setTimeout(() => {
            console.log('Navigating to search screen...');
            showScreen('search-screen');
        }, 1500);
    } catch (error) {
        console.error('Error in guest login:', error);
    }
}

// OTP Screen Functions - FIXED
function verifyOTP() {
    try {
        const otpInputs = document.querySelectorAll('.otp-digit');
        const otp = Array.from(otpInputs).map(input => input.value).join('');
        
        if (otp.length !== 4) {
            showToast('Please enter complete OTP');
            return;
        }
        
        // Simple validation - accept any 4 digit OTP
        if (otp.match(/^\d{4}$/)) {
            // Get the phone number that was stored
            const phoneNumber = window.tempPhoneNumber || '';
            
            // Create user profile with phone number
            if (phoneNumber && phoneNumber.length >= 10) {
                currentUser = {
                    name: "User",
                    phone: phoneNumber,
                    isGuest: false,
                    verified: true
                };
            } else {
                currentUser = {
                    name: "Guest",
                    phone: "",
                    isGuest: true,
                    verified: true
                };
            }
            
            // Update UI with user info
            updateUserInterface();
            
            showToast('OTP verified successfully!');
            setTimeout(() => {
                showScreen('search-screen');
            }, 1500);
        } else {
            showToast('Invalid OTP. Please try again.');
            
            // Clear OTP inputs
            otpInputs.forEach(input => {
                input.value = '';
            });
            if (otpInputs[0]) {
                otpInputs[0].focus();
            }
        }
    } catch (error) {
        console.error('Error verifying OTP:', error);
        showToast('Error verifying OTP. Please try again.');
    }
}

function setupOTPInputs() {
    try {
        const otpInputs = document.querySelectorAll('.otp-digit');
        
        otpInputs.forEach((input, index) => {
            // Remove existing listeners by cloning
            const newInput = input.cloneNode(true);
            input.parentNode.replaceChild(newInput, input);
        });
        
        // Re-select inputs after cloning
        const newOtpInputs = document.querySelectorAll('.otp-digit');
        newOtpInputs.forEach((input, index) => {
            input.addEventListener('input', (e) => {
                const value = e.target.value;
                // Only allow digits
                if (!/^\d$/.test(value) && value !== '') {
                    e.target.value = '';
                    return;
                }
                
                if (value.length === 1 && index < newOtpInputs.length - 1) {
                    newOtpInputs[index + 1].focus();
                }
                
                // Check if all inputs are filled
                checkOTPComplete();
            });
            
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
                    newOtpInputs[index - 1].focus();
                }
            });
        });
    } catch (error) {
        console.error('Error setting up OTP inputs:', error);
    }
}

function checkOTPComplete() {
    try {
        const otpInputs = document.querySelectorAll('.otp-digit');
        const otp = Array.from(otpInputs).map(input => input.value).join('');
        
        if (otp.length === 4) {
            setTimeout(() => {
                verifyOTP();
            }, 500);
        }
    } catch (error) {
        console.error('Error checking OTP completion:', error);
    }
}

function startResendTimer() {
    try {
        const timerElement = document.getElementById('resend-timer');
        resendCountdown = 30;
        
        if (resendTimer) {
            clearInterval(resendTimer);
        }
        
        resendTimer = setInterval(() => {
            resendCountdown--;
            if (timerElement) {
                timerElement.textContent = `Resend in ${resendCountdown}s`;
            }
            
            if (resendCountdown <= 0) {
                clearInterval(resendTimer);
                if (timerElement) {
                    timerElement.textContent = 'You can resend now';
                }
            }
        }, 1000);
    } catch (error) {
        console.error('Error starting resend timer:', error);
    }
}

function resendOTP() {
    try {
        if (resendCountdown > 0) {
            showToast(`Please wait ${resendCountdown} seconds before resending`);
            return;
        }
        
        showToast('New OTP sent!');
        startResendTimer();
    } catch (error) {
        console.error('Error resending OTP:', error);
    }
}

// Profile Functions
function toggleProfileSidebar() {
    try {
        console.log('Profile sidebar toggle called');
        const sidebar = document.getElementById('profile-sidebar');
        if (sidebar) {
            if (sidebar.classList.contains('hidden')) {
                sidebar.classList.remove('hidden');
                updateProfileInfo();
                console.log('Profile sidebar opened');
            } else {
                sidebar.classList.add('hidden');
                console.log('Profile sidebar closed');
            }
        }
    } catch (error) {
        console.error('Error toggling profile sidebar:', error);
    }
}

function closeProfileSidebar() {
    try {
        const sidebar = document.getElementById('profile-sidebar');
        if (sidebar) {
            sidebar.classList.add('hidden');
        }
    } catch (error) {
        console.error('Error closing profile sidebar:', error);
    }
}

function updateProfileInfo() {
    try {
        // This will be handled by updateUserInterface() function
        updateUserInterface();
    } catch (error) {
        console.error('Error updating profile info:', error);
    }
}

// Hamburger Menu Functions
function toggleHamburgerMenu() {
    try {
        console.log('Hamburger menu toggle called');
        const overlay = document.getElementById('hamburger-overlay');
        if (overlay) {
            if (overlay.classList.contains('hidden')) {
                overlay.classList.remove('hidden');
                console.log('Hamburger menu opened');
            } else {
                overlay.classList.add('hidden');
                console.log('Hamburger menu closed');
            }
        }
    } catch (error) {
        console.error('Error toggling hamburger menu:', error);
    }
}

function closeHamburgerMenu() {
    try {
        const overlay = document.getElementById('hamburger-overlay');
        if (overlay) {
            overlay.classList.add('hidden');
        }
    } catch (error) {
        console.error('Error closing hamburger menu:', error);
    }
}

// Theme Toggle Functions
function toggleTheme() {
    try {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        
        const themeText = document.getElementById('theme-text');
        if (themeText) {
            themeText.textContent = currentTheme === 'light' ? 'Dark Mode' : 'Light Mode';
        }
        
        showToast(`Switched to ${currentTheme} mode`);
        closeHamburgerMenu();
        closeProfileSidebar();
    } catch (error) {
        console.error('Error toggling theme:', error);
    }
}

// Other existing functions (keeping them as they were)
function signup() {
    try {
        showToast('Sign up feature coming soon!');
    } catch (error) {
        console.error('Error in signup:', error);
    }
}

function showDriverLogin() {
    try {
        closeHamburgerMenu();
        showScreen('driver-login-screen');
    } catch (error) {
        console.error('Error showing driver login:', error);
    }
}

function loginAsDriver() {
    try {
        const busNumber = document.getElementById('driver-bus-number')?.value || '';
        const driverId = document.getElementById('driver-id')?.value || '';
        const password = document.getElementById('driver-password')?.value || '';
        
        if (!busNumber || !driverId || !password) {
            showToast('Please fill all required fields');
            return;
        }
        
        // Simple validation
        currentUser = {
            type: 'driver',
            name: `Driver ${driverId}`,
            busNumber: busNumber,
            driverId: driverId,
            isGuest: false
        };
        
        updateUserInterface();
        
        showToast(`Welcome, Driver ${driverId}!`);
        setTimeout(() => {
            showScreen('search-screen');
        }, 1500);
    } catch (error) {
        console.error('Error during driver login:', error);
    }
}

// Search and Route Functions (simplified versions)
function searchRoute() {
    try {
        const destination = document.getElementById('destination-search')?.value || '';
        const busNumber = document.getElementById('bus-search')?.value || '';
        
        if (!destination && !busNumber) {
            showToast('Please enter a destination or bus number');
            return;
        }
        
        selectedRoute = appData.routes[0]; // Use first route for demo
        showToast(`Found route: Bus ${selectedRoute.bus_number}`);
        setTimeout(() => {
            showScreen('route-details-screen');
        }, 1500);
    } catch (error) {
        console.error('Error searching route:', error);
    }
}

function selectFavoriteRoute(routeName) {
    try {
        const route = appData.routes.find(r => `${r.from} → ${r.to}` === routeName);
        if (route) {
            selectedRoute = route;
            showToast(`Selected favorite: ${routeName}`);
            setTimeout(() => {
                showScreen('route-details-screen');
            }, 1500);
        }
    } catch (error) {
        console.error('Error selecting favorite route:', error);
    }
}

// Route Details Functions
function loadRouteDetails() {
    try {
        if (!selectedRoute) {
            selectedRoute = appData.routes[0];
        }
        
        const routeInfo = document.getElementById('route-info');
        if (routeInfo) {
            let trafficIcon = selectedRoute.traffic_status === 'moderate' ? '🟡' : 
                             selectedRoute.traffic_status === 'heavy' ? '🔴' : '🟢';
            
            routeInfo.innerHTML = `
                <div class="route-header">
                    <span class="bus-number">Bus ${selectedRoute.bus_number}</span>
                    <span class="eta">ETA: ${selectedRoute.eta}</span>
                </div>
                <div class="route-path">${selectedRoute.from} → ${selectedRoute.to}</div>
                <div class="status-indicator">
                    <span>${trafficIcon} ${selectedRoute.traffic_status.charAt(0).toUpperCase() + selectedRoute.traffic_status.slice(1)} Traffic</span>
                </div>
            `;
        }
        
        loadStops();
        loadComments();
    } catch (error) {
        console.error('Error loading route details:', error);
    }
}

function loadStops() {
    try {
        const stopsList = document.getElementById('stops-list');
        if (!stopsList || !selectedRoute) return;
        
        stopsList.innerHTML = '<h4>Route Stops</h4>';
        
        selectedRoute.stops.forEach((stop, index) => {
            const stopItem = document.createElement('div');
            stopItem.className = 'stop-item';
            if (index < 2) {
                stopItem.classList.add('completed');
            }
            stopItem.textContent = stop;
            stopsList.appendChild(stopItem);
        });
    } catch (error) {
        console.error('Error loading stops:', error);
    }
}

function loadComments() {
    try {
        const commentsList = document.getElementById('comments-list');
        if (!commentsList || !selectedRoute) return;
        
        commentsList.innerHTML = '';
        
        selectedRoute.comments.forEach(comment => {
            const commentItem = document.createElement('div');
            commentItem.className = 'comment-item';
            commentItem.innerHTML = `
                <div class="comment-header">
                    <span class="comment-user">${comment.user}</span>
                    <span class="comment-rating">${'⭐'.repeat(comment.rating)}</span>
                </div>
                <div class="comment-text">${comment.comment}</div>
            `;
            commentsList.appendChild(commentItem);
        });
    } catch (error) {
        console.error('Error loading comments:', error);
    }
}

function trackLive() {
    try {
        showToast(`🔴 Live tracking started for Bus ${selectedRoute?.bus_number || '81'}`);
    } catch (error) {
        console.error('Error in track live:', error);
    }
}

// Feedback Functions
function setupRatingStars() {
    try {
        const stars = document.querySelectorAll('.star');
        stars.forEach((star, index) => {
            const newStar = star.cloneNode(true);
            star.parentNode.replaceChild(newStar, star);
        });
        
        const newStars = document.querySelectorAll('.star');
        newStars.forEach((star, index) => {
            star.addEventListener('click', () => {
                currentRating = index + 1;
                updateStarDisplay();
            });
        });
    } catch (error) {
        console.error('Error setting up rating stars:', error);
    }
}

function updateStarDisplay() {
    try {
        const stars = document.querySelectorAll('.star');
        stars.forEach((star, index) => {
            if (index < currentRating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    } catch (error) {
        console.error('Error updating star display:', error);
    }
}

function toggleTag(tagBtn) {
    try {
        const tag = tagBtn.dataset.tag;
        
        if (tagBtn.classList.contains('selected')) {
            tagBtn.classList.remove('selected');
            selectedTags = selectedTags.filter(t => t !== tag);
        } else {
            tagBtn.classList.add('selected');
            selectedTags.push(tag);
        }
    } catch (error) {
        console.error('Error toggling tag:', error);
    }
}

function loadIncentiveProgram() {
    try {
        const incentiveProgram = document.getElementById('incentive-program');
        if (!incentiveProgram) return;
        
        const program = appData.incentive_program;
        
        incentiveProgram.innerHTML = `
            <h4>🏆 Incentive Program</h4>
            <div class="points-display">${program.user_points} Points</div>
            <div class="user-level">${program.level}</div>
            <div class="badges">
                ${program.badges.map(badge => `<span class="badge">${badge}</span>`).join('')}
            </div>
        `;
    } catch (error) {
        console.error('Error loading incentive program:', error);
    }
}

function submitFeedback() {
    try {
        const comment = document.getElementById('feedback-comment')?.value || '';
        
        if (currentRating === 0) {
            showToast('Please provide a rating');
            return;
        }
        
        const newFeedback = {
            user: currentUser.name,
            comment: comment || 'No comment provided',
            rating: currentRating,
            tags: selectedTags
        };
        
        if (selectedRoute) {
            selectedRoute.comments.unshift(newFeedback);
        }
        
        appData.incentive_program.user_points += 10;
        
        showToast(`Thank you for your feedback! You earned 10 points.`);
        
        // Reset form
        currentRating = 0;
        selectedTags = [];
        const commentInput = document.getElementById('feedback-comment');
        if (commentInput) {
            commentInput.value = '';
        }
        document.querySelectorAll('.star').forEach(star => star.classList.remove('active'));
        document.querySelectorAll('.tag-btn').forEach(btn => btn.classList.remove('selected'));
        
        setTimeout(() => {
            showScreen('route-details-screen');
        }, 2000);
    } catch (error) {
        console.error('Error submitting feedback:', error);
        showToast('Feedback submitted successfully!');
    }
}

// Utility Functions
function loadFavoritesAndTraffic() {
    // Your existing function
}

function showTrafficAlerts() {
    try {
        const modal = document.getElementById('traffic-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error showing traffic alerts:', error);
    }
}

function closeTrafficModal() {
    try {
        const modal = document.getElementById('traffic-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    } catch (error) {
        console.error('Error closing traffic modal:', error);
    }
}

function showSOSModal() {
    try {
        const modal = document.getElementById('sos-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
        closeProfileSidebar();
    } catch (error) {
        console.error('Error showing SOS modal:', error);
    }
}

function closeSOSModal() {
    try {
        const modal = document.getElementById('sos-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    } catch (error) {
        console.error('Error closing SOS modal:', error);
    }
}

function callEmergency(service) {
    try {
        let number, message;
        switch(service) {
            case 'police': number = '100'; message = 'Calling Police Emergency'; break;
            case 'ambulance': number = '108'; message = 'Calling Ambulance Emergency'; break;
            case 'fire': number = '101'; message = 'Calling Fire Emergency'; break;
            default: return;
        }
        
        showToast(`${message} - ${number}`);
        closeSOSModal();
        
        console.log(`Emergency call to ${service}: ${number}`);
    } catch (error) {
        console.error('Error calling emergency:', error);
    }
}

function shareLocation() {
    try {
        showToast('Location shared with emergency contacts');
        closeSOSModal();
        
        console.log('Sharing location: Near Barasat Station');
    } catch (error) {
        console.error('Error sharing location:', error);
    }
}

function showToast(message) {
    try {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');
        
        if (toast && toastMessage) {
            toastMessage.textContent = message;
            toast.classList.remove('hidden');
            
            setTimeout(() => {
                toast.classList.add('hidden');
            }, 3000);
        }
    } catch (error) {
        console.error('Error showing toast:', error);
        alert(message); // Fallback
    }
}

function trackLiveBus() {
    try {
        showToast('🚌 Live tracking with traffic updates coming soon!');
    } catch (error) {
        console.error('Error in track live bus:', error);
    }
}

function showSupport() {
    try {
        closeHamburgerMenu();
        closeProfileSidebar();
        showToast('Support: Call 1800-123-SAWAARI or email help@sawaari.com');
    } catch (error) {
        console.error('Error showing support:', error);
    }
}

function manageFavorites() {
    try {
        closeProfileSidebar();
        showToast('Favorites management feature coming soon!');
    } catch (error) {
        console.error('Error managing favorites:', error);
    }
}

function showSettings() {
    try {
        closeProfileSidebar();
        showToast('Settings menu coming soon!');
    } catch (error) {
        console.error('Error showing settings:', error);
    }
}

function closeModal() {
    try {
        const modal = document.getElementById('success-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    } catch (error) {
        console.error('Error closing modal:', error);
    }
}

// NEW FEATURES - GPS TRACKING, LANGUAGE, ADMIN
function initializeNewFeatures() {
    console.log('🚀 Initializing new features...');
    
    // GPS Tracking button
    const startDriverBtn = document.getElementById('start-driver-mode');
    if (startDriverBtn) {
        startDriverBtn.addEventListener('click', () => {
            const busNumber = prompt('Enter your bus number (e.g., 81, DN4):');
            if (busNumber && busNumber.trim()) {
                startDriverMode(busNumber.trim());
                closeHamburgerMenu();
            }
        });
    }
    
    // Language selector
    const languageSelect = document.getElementById('language-select');
    if (languageSelect) {
        languageSelect.addEventListener('change', (e) => {
            const selectedLang = e.target.value;
            console.log('Language changed to:', selectedLang);
            setLanguage(selectedLang);
            showToast(`Language changed to ${selectedLang === 'en' ? 'English' : selectedLang === 'hi' ? 'Hindi' : 'Bengali'}!`);
        });
    }
    
    // Admin dashboard link
    const adminLink = document.getElementById('admin-dashboard-link');
    if (adminLink) {
        adminLink.addEventListener('click', () => {
            window.open('admin.html', '_blank');
            closeHamburgerMenu();
        });
    }
}

function startDriverMode(busNumber) {
    currentBusId = busNumber;
    showToast(`🚌 Starting GPS tracking for Bus ${busNumber}...`);
    
    if (navigator.geolocation) {
        watchId = navigator.geolocation.watchPosition(
            function(position) {
                const busData = {
                    busNumber: busNumber,
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    timestamp: Date.now(),
                    speed: position.coords.speed || Math.random() * 30,
                    accuracy: position.coords.accuracy || 10
                };
                
                updateBusLocationInFirebase(busData);
                showToast(`Bus ${busNumber} location updated! 📍`);
            },
            function(error) {
                console.error('GPS Error:', error);
                showToast('GPS not available - using simulation');
                startLocationSimulation(busNumber);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 30000
            }
        );
    } else {
        showToast('GPS not supported - using simulation');
        startLocationSimulation(busNumber);
    }
}

function updateBusLocationInFirebase(busData) {
    try {
        if (typeof database !== 'undefined') {
            const busRef = ref(database, `buses/${busData.busNumber}`);
            set(busRef, busData)
                .then(() => {
                    console.log('✅ Location saved to Firebase:', busData);
                })
                .catch((error) => {
                    console.error('❌ Firebase error:', error);
                    showToast('Connection issue - data saved locally');
                });
        } else {
            console.log('Firebase not available - storing locally');
            localStorage.setItem(`bus_${busData.busNumber}`, JSON.stringify(busData));
        }
    } catch (error) {
        console.error('Firebase connection error:', error);
        localStorage.setItem(`bus_${busData.busNumber}`, JSON.stringify(busData));
    }
}

function startLocationSimulation(busNumber) {
    let lat = 22.7196; // Barasat
    let lng = 88.4615;
    
    const simulationInterval = setInterval(() => {
        lat += (Math.random() - 0.5) * 0.002;
        lng += (Math.random() - 0.5) * 0.002;
        
        const simulatedData = {
            busNumber: busNumber,
            lat: parseFloat(lat.toFixed(6)),
            lng: parseFloat(lng.toFixed(6)),
            timestamp: Date.now(),
            speed: Math.floor(Math.random() * 40) + 10,
            simulated: true,
            accuracy: 5
        };
        
        updateBusLocationInFirebase(simulatedData);
        showToast(`📡 Bus ${busNumber} simulated location updated`);
    }, 8000);
    
    window.currentSimulation = simulationInterval;
}

function loadLiveBuses() {
    const container = document.getElementById('live-buses-container');
    if (!container) {
        // Create live buses container if it doesn't exist
        const searchContent = document.querySelector('#search-screen .content');
        if (searchContent) {
            const liveBusesSection = document.createElement('div');
            liveBusesSection.id = 'live-buses-container';
            liveBusesSection.className = 'live-buses-section';
            liveBusesSection.innerHTML = `
                <h4>🔴 Live Buses</h4>
                <p class="no-buses">No live buses yet. Click "Start GPS Tracking" to add buses!</p>
            `;
            searchContent.appendChild(liveBusesSection);
        }
        return;
    }
    
    try {
        if (typeof database !== 'undefined') {
            const busesRef = ref(database, 'buses/');
            onValue(busesRef, (snapshot) => {
                const buses = snapshot.val();
                if (buses) {
                    displayLiveBuses(buses);
                } else {
                    showNoBusesMessage();
                }
            });
        } else {
            // Load from localStorage if Firebase not available
            const localBuses = {};
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.startsWith('bus_')) {
                    const busData = JSON.parse(localStorage.getItem(key));
                    localBuses[busData.busNumber] = busData;
                }
            }
            if (Object.keys(localBuses).length > 0) {
                displayLiveBuses(localBuses);
            } else {
                showNoBusesMessage();
            }
        }
    } catch (error) {
        console.error('Error loading buses:', error);
        showNoBusesMessage();
    }
}

function displayLiveBuses(buses) {
    const container = document.getElementById('live-buses-container');
    if (!container) return;
    
    let html = '<h4>🔴 Live Buses</h4>';
    let busCount = 0;
    
    Object.keys(buses).forEach(busId => {
        const bus = buses[busId];
        const timeAgo = Math.floor((Date.now() - bus.timestamp) / 1000);
        const isOnline = timeAgo < 300; // Online if updated within 5 minutes
        busCount++;
        
        html += `
            <div class="live-bus-item ${isOnline ? 'online' : 'offline'}">
                <div class="bus-header">
                    <strong>🚌 Bus ${bus.busNumber}</strong>
                    <span class="bus-status ${isOnline ? 'online' : 'offline'}">
                        ${isOnline ? '🟢 Live' : '🔴 Offline'}
                    </span>
                </div>
                <div class="bus-details">
                    <small>📍 Location: ${bus.lat.toFixed(4)}, ${bus.lng.toFixed(4)}</small>
                    <small>🚗 Speed: ${Math.round(bus.speed || 0)} km/h</small>
                    <small>🕐 Updated: ${timeAgo < 60 ? timeAgo + 's' : Math.floor(timeAgo/60) + 'm'} ago</small>
                </div>
                <div class="bus-type">
                    ${bus.simulated ? 
                        '<span class="simulated">📡 Demo GPS</span>' : 
                        '<span class="real-gps">🛰️ Real GPS</span>'
                    }
                </div>
            </div>
        `;
    });
    
    if (busCount === 0) {
        html += '<p class="no-buses">No buses currently tracking. Start driver mode to add buses!</p>';
    }
    
    container.innerHTML = html;
}

function showNoBusesMessage() {
    const container = document.getElementById('live-buses-container');
    if (container) {
        container.innerHTML = `
            <h4>🔴 Live Buses</h4>
            <p class="no-buses">No live buses yet. Click "Start GPS Tracking" in the menu to add your bus!</p>
        `;
    }
}

// Language switching function
if (typeof setLanguage === 'undefined') {
    function setLanguage(lang) {
        console.log('Setting language to:', lang);
        localStorage.setItem('preferred_language', lang);
        showToast(`Language changed to ${lang}`);
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    try {
        console.log('SAWAARI App initializing...');
        
        showScreen('welcome-screen');
        setupEventListeners();
        initializeNewFeatures();
        loadLiveBuses();
        
        console.log('SAWAARI App initialized successfully');
    } catch (error) {
        console.error('Error initializing app:', error);
    }
});

function setupEventListeners() {
    try {
        console.log('Setting up event listeners...');

        // Profile Icon
        const profileIcon = document.getElementById('profile-icon');
        if (profileIcon) {
            profileIcon.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                toggleProfileSidebar();
            });
        }

        // Profile Sidebar
        const backToBusesBtn = document.getElementById('back-to-buses-btn');
        if (backToBusesBtn) {
            backToBusesBtn.addEventListener('click', function(e) {
                e.preventDefault();
                closeProfileSidebar();
            });
        }

        // Profile Menu Items
        const manageFavoritesBtn = document.getElementById('manage-favorites');
        const themeSettingsBtn = document.getElementById('theme-settings');
        const sosButton = document.getElementById('sos-button');
        const helpSupportBtn = document.getElementById('help-support');
        const settingsButton = document.getElementById('settings-button');

        if (manageFavoritesBtn) manageFavoritesBtn.addEventListener('click', manageFavorites);
        if (themeSettingsBtn) themeSettingsBtn.addEventListener('click', toggleTheme);
        if (sosButton) sosButton.addEventListener('click', showSOSModal);
        if (helpSupportBtn) helpSupportBtn.addEventListener('click', showSupport);
        if (settingsButton) settingsButton.addEventListener('click', showSettings);

        // Hamburger menu buttons
        const hamburgerBtnMain = document.getElementById('hamburger-btn-main');
        const hamburgerBtnSearch = document.getElementById('hamburger-btn-search');
        
        if (hamburgerBtnMain) {
            hamburgerBtnMain.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                toggleHamburgerMenu();
            });
        }
        
        if (hamburgerBtnSearch) {
            hamburgerBtnSearch.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                toggleHamburgerMenu();
            });
        }

        const closeMenuBtn = document.getElementById('close-menu-btn');
        if (closeMenuBtn) {
            closeMenuBtn.addEventListener('click', function(e) {
                e.preventDefault();
                closeHamburgerMenu();
            });
        }

        // Hamburger menu items
        const driverLoginNav = document.getElementById('driver-login-nav');
        const themeToggleNav = document.getElementById('theme-toggle-nav');
        const supportNav = document.getElementById('support-nav');

        if (driverLoginNav) driverLoginNav.addEventListener('click', function(e) { e.preventDefault(); showDriverLogin(); });
        if (themeToggleNav) themeToggleNav.addEventListener('click', function(e) { e.preventDefault(); toggleTheme(); });
        if (supportNav) supportNav.addEventListener('click', function(e) { e.preventDefault(); showSupport(); });

        // Welcome screen
        const sendOtpBtn = document.getElementById('send-otp-btn');
        const signupLink = document.getElementById('signup-link');
        const guestLoginBtn = document.getElementById('guest-login-btn');

        if (sendOtpBtn) {
            sendOtpBtn.addEventListener('click', function(e) {
                e.preventDefault();
                sendOTP();
            });
        }
        if (signupLink) signupLink.addEventListener('click', function(e) { e.preventDefault(); signup(); });
        if (guestLoginBtn) {
            guestLoginBtn.addEventListener('click', function(e) {
                e.preventDefault();
                loginAsGuest();
            });
        }

        // OTP screen
        const otpBackBtn = document.getElementById('otp-back-btn');
        const verifyOtpBtn = document.getElementById('verify-otp-btn');
        const resendOtpLink = document.getElementById('resend-otp');

        if (otpBackBtn) otpBackBtn.addEventListener('click', function(e) { e.preventDefault(); showScreen('welcome-screen'); });
        if (verifyOtpBtn) verifyOtpBtn.addEventListener('click', function(e) { e.preventDefault(); verifyOTP(); });
        if (resendOtpLink) resendOtpLink.addEventListener('click', function(e) { e.preventDefault(); resendOTP(); });

        // Driver login screen
        const driverBackBtn = document.getElementById('driver-back-btn');
        const driverLoginBtn = document.getElementById('driver-login-btn');

        if (driverBackBtn) driverBackBtn.addEventListener('click', function(e) { e.preventDefault(); showScreen('welcome-screen'); });
        if (driverLoginBtn) driverLoginBtn.addEventListener('click', function(e) { e.preventDefault(); loginAsDriver(); });

        // Search screen
        const searchRouteBtn = document.getElementById('search-route-btn');
        const trackLiveBtnMain = document.getElementById('track-live-btn');

        if (searchRouteBtn) searchRouteBtn.addEventListener('click', function(e) { e.preventDefault(); searchRoute(); });
        if (trackLiveBtnMain) trackLiveBtnMain.addEventListener('click', function(e) { e.preventDefault(); trackLiveBus(); });

        // Favorite route selection
        const favoriteItems = document.querySelectorAll('.favorite-item');
        favoriteItems.forEach(item => {
            item.addEventListener('click', function() {
                const routeName = this.dataset.route;
                selectFavoriteRoute(routeName);
            });
        });

        // Route details screen
        const routeBackBtn = document.getElementById('route-back-btn');
        const trackLiveDetailsBtn = document.getElementById('track-live-details-btn');
        const addFeedbackBtn = document.getElementById('add-feedback-btn');

        if (routeBackBtn) routeBackBtn.addEventListener('click', function(e) { e.preventDefault(); showScreen('search-screen'); });
        if (trackLiveDetailsBtn) trackLiveDetailsBtn.addEventListener('click', function(e) { e.preventDefault(); trackLive(); });
        if (addFeedbackBtn) addFeedbackBtn.addEventListener('click', function(e) { e.preventDefault(); showScreen('feedback-screen'); });

        // Feedback screen
        const feedbackBackBtn = document.getElementById('feedback-back-btn');
        const submitFeedbackBtn = document.getElementById('submit-feedback-btn');

        if (feedbackBackBtn) feedbackBackBtn.addEventListener('click', function(e) { e.preventDefault(); showScreen('route-details-screen'); });
        if (submitFeedbackBtn) submitFeedbackBtn.addEventListener('click', function(e) { e.preventDefault(); submitFeedback(); });

        // Tag buttons - setup after feedback screen loads
        setTimeout(() => {
            const tagButtons = document.querySelectorAll('.tag-btn');
            tagButtons.forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    toggleTag(btn);
                });
            });
        }, 100);

        // Emergency Buttons
        const callPolice = document.getElementById('call-police');
        const callAmbulance = document.getElementById('call-ambulance');
        const callFire = document.getElementById('call-fire');
        const shareLocationBtn = document.getElementById('share-location');

        if (callPolice) callPolice.addEventListener('click', () => callEmergency('police'));
        if (callAmbulance) callAmbulance.addEventListener('click', () => callEmergency('ambulance'));
        if (callFire) callFire.addEventListener('click', () => callEmergency('fire'));
        if (shareLocationBtn) shareLocationBtn.addEventListener('click', shareLocation);

        // Traffic modal
        const trafficAlertsBtn = document.getElementById('traffic-alerts-btn');
        const trafficModalClose = document.getElementById('traffic-modal-close');
        if (trafficAlertsBtn) trafficAlertsBtn.addEventListener('click', showTrafficAlerts);
        if (trafficModalClose) trafficModalClose.addEventListener('click', closeTrafficModal);

        // SOS modal
        const sosModalClose = document.getElementById('sos-modal-close');
        if (sosModalClose) sosModalClose.addEventListener('click', closeSOSModal);

        // Modal
        const modalCloseBtn = document.getElementById('modal-close-btn');
        if (modalCloseBtn) modalCloseBtn.addEventListener('click', function(e) { e.preventDefault(); closeModal(); });

        console.log('Event listeners setup complete!');

    } catch (error) {
        console.error('Error setting up event listeners:', error);
    }
}

console.log('🚌 SAWAARI App loaded successfully!');
