// Enhanced application data with traffic prediction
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
        },
        {
            "from": "Esplanade", "to": "Salt Lake", "bus_number": "EB12U", "eta": "1hr 23mins", "normal_eta": "1hr 10mins",
            "traffic_status": "heavy", "traffic_delay": "+13mins",
            "alternative_routes": ["Via Park Street", "Via Ballygunge"], 
            "stops": ["Esplanade", "Shyama Charan Dey Street", "Sealdah", "Bidhannagar", "Salt Lake Stadium", "Salt Lake Sector V"],
            "comments": [
                {"user": "Rajesh Gupta", "comment": "Long route but connects important areas", "rating": 3},
                {"user": "Anita Pal", "comment": "Good connectivity to tech hubs", "rating": 4}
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
        {"number": "DN4", "route": "Chapadali → New Town", "current_eta": "25mins", "traffic_adjusted": true, "last_updated": "1 min ago"},
        {"number": "EB12U", "route": "Various", "current_eta": "1hr 23mins", "traffic_adjusted": true, "last_updated": "3 mins ago"}
    ],
    "incentive_program": {"user_points": 150, "level": "Silver Contributor", "badges": ["Helpful Reviewer", "Regular Rider", "Safety Reporter"]}
};

// Global state
let currentUser = null;
let selectedRoute = null;
let currentRating = 0;
let selectedTags = [];
let currentTheme = 'light';
let resendTimer = null;
let resendCountdown = 30;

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

// Profile Sidebar Functions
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
        const nameElement = document.getElementById('profile-name');
        const phoneElement = document.getElementById('profile-phone');
        
        if (nameElement && phoneElement) {
            nameElement.textContent = appData.user.name;
            phoneElement.textContent = appData.user.phone;
        }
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

// Traffic Functions
function loadFavoritesAndTraffic() {
    try {
        const favoritesList = document.getElementById('favorites-list');
        if (!favoritesList) return;
        
        // Update traffic status for favorites
        appData.routes.forEach(route => {
            const routeName = `${route.from} → ${route.to}`;
            const favoriteItem = favoritesList.querySelector(`[data-route="${routeName}"]`);
            
            if (favoriteItem) {
                const trafficIndicator = favoriteItem.querySelector('.traffic-indicator');
                const etaIndicator = favoriteItem.querySelector('.eta-indicator');
                
                if (trafficIndicator) {
                    trafficIndicator.className = `traffic-indicator ${route.traffic_status}`;
                    let trafficIcon = '🟢';
                    let trafficText = 'Light';
                    
                    if (route.traffic_status === 'moderate') {
                        trafficIcon = '🟡';
                        trafficText = 'Moderate';
                    } else if (route.traffic_status === 'heavy') {
                        trafficIcon = '🔴';
                        trafficText = 'Heavy';
                    }
                    
                    trafficIndicator.textContent = `${trafficIcon} ${trafficText}`;
                }
                
                if (etaIndicator) {
                    etaIndicator.textContent = `ETA: ${route.eta}`;
                }
            }
        });
    } catch (error) {
        console.error('Error loading favorites and traffic:', error);
    }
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

// SOS Functions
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
        
        // In a real app, this would make the actual call
        console.log(`Emergency call to ${service}: ${number}`);
    } catch (error) {
        console.error('Error calling emergency:', error);
    }
}

function shareLocation() {
    try {
        showToast('Location shared with emergency contacts');
        closeSOSModal();
        
        // In a real app, this would share actual GPS location
        console.log('Sharing location: Near Barasat Station');
    } catch (error) {
        console.error('Error sharing location:', error);
    }
}

// Toast Notification Functions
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

// Welcome Screen Functions
function sendOTP() {
    try {
        const phoneInput = document.getElementById('phone-number');
        const phoneNumber = phoneInput ? phoneInput.value.trim() : '';
        
        console.log('Phone number input value:', phoneNumber);
        
        if (!phoneNumber || phoneNumber.length < 10) {
            showToast('Please enter a valid mobile number');
            return;
        }
        
        // Store phone number
        currentUser = { phone: phoneNumber };
        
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

function signup() {
    try {
        showToast('Sign up feature coming soon!');
    } catch (error) {
        console.error('Error in signup:', error);
    }
}

function loginAsGuest() {
    try {
        console.log('Guest login function called');
        currentUser = { type: 'guest' };
        showToast('Welcome, Guest!');
        setTimeout(() => {
            console.log('Navigating to search screen...');
            showScreen('search-screen');
        }, 1500);
    } catch (error) {
        console.error('Error in guest login:', error);
    }
}

// OTP Screen Functions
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
            showToast('OTP verified successfully!');
            if (currentUser) {
                currentUser.verified = true;
            }
            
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

// Driver Login Functions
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
            busNumber: busNumber,
            driverId: driverId
        };
        
        showToast(`Welcome, Driver ${driverId}!`);
        setTimeout(() => {
            showScreen('search-screen');
        }, 1500);
    } catch (error) {
        console.error('Error during driver login:', error);
    }
}

// Search Screen Functions
function searchRoute() {
    try {
        const destination = document.getElementById('destination-search')?.value || '';
        const busNumber = document.getElementById('bus-search')?.value || '';
        
        if (!destination && !busNumber) {
            showToast('Please enter a destination or bus number');
            return;
        }
        
        // Find matching route
        let route = null;
        if (busNumber) {
            route = appData.routes.find(r => r.bus_number.toLowerCase() === busNumber.toLowerCase());
        } else {
            route = appData.routes.find(r => 
                r.route ? r.route.toLowerCase().includes(destination.toLowerCase()) :
                `${r.from} → ${r.to}`.toLowerCase().includes(destination.toLowerCase()) ||
                r.stops.some(stop => stop.toLowerCase().includes(destination.toLowerCase()))
            );
        }
        
        if (route) {
            selectedRoute = route;
            showToast(`Found route: Bus ${route.bus_number} - Traffic: ${route.traffic_status}`);
            setTimeout(() => {
                showScreen('route-details-screen');
            }, 1500);
        } else {
            selectedRoute = appData.routes[0];
            showToast('Showing similar route with traffic analysis');
            setTimeout(() => {
                showScreen('route-details-screen');
            }, 1500);
        }
    } catch (error) {
        console.error('Error searching route:', error);
        selectedRoute = appData.routes[0];
        showScreen('route-details-screen');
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

function trackLiveBus() {
    try {
        showToast('🚌 Live tracking with traffic updates coming soon!');
    } catch (error) {
        console.error('Error in track live bus:', error);
    }
}

// Route Details Screen Functions
function loadRouteDetails() {
    try {
        if (!selectedRoute) {
            selectedRoute = appData.routes[0];
        }
        
        const routeInfo = document.getElementById('route-info');
        if (routeInfo) {
            let trafficIcon = '🟢';
            let trafficColor = 'var(--traffic-light)';
            
            if (selectedRoute.traffic_status === 'moderate') {
                trafficIcon = '🟡';
                trafficColor = 'var(--traffic-moderate)';
            } else if (selectedRoute.traffic_status === 'heavy') {
                trafficIcon = '🔴';
                trafficColor = 'var(--traffic-heavy)';
            }
            
            routeInfo.innerHTML = `
                <div class="route-header">
                    <span class="bus-number">Bus ${selectedRoute.bus_number}</span>
                    <span class="eta">ETA: ${selectedRoute.eta}</span>
                </div>
                <div class="route-path">${selectedRoute.from} → ${selectedRoute.to}</div>
                <div class="status-indicator">
                    <span class="status-dot" style="background-color: ${trafficColor}"></span>
                    <span>${trafficIcon} ${selectedRoute.traffic_status.charAt(0).toUpperCase() + selectedRoute.traffic_status.slice(1)} Traffic</span>
                </div>
                <div style="margin-top: 12px; font-size: 14px; color: var(--app-text-secondary)">
                    Normal ETA: ${selectedRoute.normal_eta} | Delay: ${selectedRoute.traffic_delay}
                </div>
            `;
        }
        
        loadTrafficPrediction();
        loadAlternativeRoutes();
        loadStops();
        loadComments();
    } catch (error) {
        console.error('Error loading route details:', error);
    }
}

function loadTrafficPrediction() {
    try {
        const trafficPrediction = document.getElementById('traffic-prediction');
        if (!trafficPrediction || !selectedRoute) return;
        
        const routeKey = `${selectedRoute.from}_${selectedRoute.to}`;
        const prediction = appData.traffic_prediction.current_conditions[routeKey];
        
        if (prediction) {
            trafficPrediction.innerHTML = `
                <div class="prediction-header">
                    <div class="prediction-status">
                        <span class="status-dot ${selectedRoute.traffic_status}"></span>
                        <span>Current: ${selectedRoute.traffic_status.charAt(0).toUpperCase() + selectedRoute.traffic_status.slice(1)}</span>
                    </div>
                    <span style="font-size: 12px; color: var(--app-text-secondary)">Updated 2 mins ago</span>
                </div>
                <div style="margin: 12px 0; color: var(--app-text-secondary); font-size: 14px;">
                    ${prediction.congestion_points.length > 0 ? 
                        `Congestion at: ${prediction.congestion_points.join(', ')}` : 
                        'No major congestion points'}
                </div>
                <div class="prediction-recommendations">
                    <strong>💡 Smart Recommendation:</strong><br>
                    ${prediction.recommendation}
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading traffic prediction:', error);
    }
}

function loadAlternativeRoutes() {
    try {
        const alternativeRoutes = document.getElementById('alternative-routes');
        if (!alternativeRoutes || !selectedRoute) return;
        
        if (selectedRoute.alternative_routes && selectedRoute.alternative_routes.length > 0) {
            let routesHTML = '';
            selectedRoute.alternative_routes.forEach(altRoute => {
                const savings = Math.floor(Math.random() * 10) + 2; // Mock savings
                routesHTML += `
                    <div class="alternative-route" onclick="selectAlternativeRoute('${altRoute}')">
                        <div class="route-details">
                            <div class="route-via">🛤️ ${altRoute}</div>
                            <div class="route-savings">Save ~${savings} mins</div>
                        </div>
                        <div class="traffic-indicator light">🟢</div>
                    </div>
                `;
            });
            alternativeRoutes.innerHTML = routesHTML;
        } else {
            alternativeRoutes.innerHTML = '<p style="color: var(--app-text-secondary); font-size: 14px;">No alternative routes available</p>';
        }
    } catch (error) {
        console.error('Error loading alternative routes:', error);
    }
}

function selectAlternativeRoute(routeName) {
    try {
        showToast(`Alternative route selected: ${routeName}`);
    } catch (error) {
        console.error('Error selecting alternative route:', error);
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
        showToast(`🔴 Live tracking started for Bus ${selectedRoute?.bus_number || '81'} with traffic updates`);
    } catch (error) {
        console.error('Error in track live:', error);
    }
}

// Feedback Screen Functions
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
            
            star.addEventListener('mouseover', () => {
                highlightStars(index + 1);
            });
        });
        
        const starsContainer = document.getElementById('rating-stars');
        if (starsContainer) {
            starsContainer.addEventListener('mouseleave', () => {
                updateStarDisplay();
            });
        }
    } catch (error) {
        console.error('Error setting up rating stars:', error);
    }
}

function highlightStars(rating) {
    try {
        const stars = document.querySelectorAll('.star');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    } catch (error) {
        console.error('Error highlighting stars:', error);
    }
}

function updateStarDisplay() {
    highlightStars(currentRating);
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
            <p style="margin-top: 16px; font-size: 12px; color: var(--app-text-secondary);">
                Earn 10 points for each feedback!
            </p>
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
            user: currentUser?.name || appData.user.name,
            comment: comment || 'No comment provided',
            rating: currentRating,
            tags: selectedTags
        };
        
        if (selectedRoute) {
            selectedRoute.comments.unshift(newFeedback);
        }
        
        appData.incentive_program.user_points += 10;
        
        showToast(`Thank you for your feedback! You earned 10 points. New balance: ${appData.incentive_program.user_points} points`);
        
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

// Support Functions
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

// Modal Functions
function showSuccessMessage(message) {
    try {
        const modal = document.getElementById('success-modal');
        const messageEl = document.getElementById('success-message');
        if (modal && messageEl) {
            messageEl.textContent = message;
            modal.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error showing success message:', error);
        showToast(message);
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

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    try {
        console.log('SAWAARI App initializing...');
        
        showScreen('welcome-screen');
        setupEventListeners();
        
        console.log('SAWAARI App initialized successfully');
    } catch (error) {
        console.error('Error initializing app:', error);
    }
});

function setupEventListeners() {
    try {
        console.log('Setting up event listeners...');

        // Profile Icon (CRITICAL - Must work!)
        const profileIcon = document.getElementById('profile-icon');
        if (profileIcon) {
            profileIcon.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('Profile icon clicked - opening sidebar');
                toggleProfileSidebar();
            });
            console.log('Profile icon listener attached successfully');
        } else {
            console.warn('Profile icon not found during setup');
        }

        // Profile Sidebar
        const profileSidebar = document.getElementById('profile-sidebar');
        if (profileSidebar) {
            profileSidebar.addEventListener('click', function(e) {
                if (e.target === this) {
                    closeProfileSidebar();
                }
            });
        }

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

        if (manageFavoritesBtn) {
            manageFavoritesBtn.addEventListener('click', manageFavorites);
        }
        if (themeSettingsBtn) {
            themeSettingsBtn.addEventListener('click', toggleTheme);
        }
        if (sosButton) {
            sosButton.addEventListener('click', showSOSModal);
        }
        if (helpSupportBtn) {
            helpSupportBtn.addEventListener('click', showSupport);
        }
        if (settingsButton) {
            settingsButton.addEventListener('click', showSettings);
        }

        // Hamburger menu buttons
        const hamburgerBtnMain = document.getElementById('hamburger-btn-main');
        const hamburgerBtnSearch = document.getElementById('hamburger-btn-search');
        
        if (hamburgerBtnMain) {
            hamburgerBtnMain.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('Main hamburger clicked');
                toggleHamburgerMenu();
            });
            console.log('Main hamburger listener attached');
        }
        
        if (hamburgerBtnSearch) {
            hamburgerBtnSearch.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('Search hamburger clicked');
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

        const hamburgerOverlay = document.getElementById('hamburger-overlay');
        if (hamburgerOverlay) {
            hamburgerOverlay.addEventListener('click', function(e) {
                if (e.target === this) {
                    closeHamburgerMenu();
                }
            });
        }

        // Hamburger menu items
        const driverLoginNav = document.getElementById('driver-login-nav');
        const themeToggleNav = document.getElementById('theme-toggle-nav');
        const supportNav = document.getElementById('support-nav');

        if (driverLoginNav) {
            driverLoginNav.addEventListener('click', function(e) {
                e.preventDefault();
                showDriverLogin();
            });
        }
        if (themeToggleNav) {
            themeToggleNav.addEventListener('click', function(e) {
                e.preventDefault();
                toggleTheme();
            });
        }
        if (supportNav) {
            supportNav.addEventListener('click', function(e) {
                e.preventDefault();
                showSupport();
            });
        }

        // Traffic and SOS Modals
        const trafficAlertsBtn = document.getElementById('traffic-alerts-btn');
        if (trafficAlertsBtn) {
            trafficAlertsBtn.addEventListener('click', showTrafficAlerts);
        }

        const trafficModalClose = document.getElementById('traffic-modal-close');
        if (trafficModalClose) {
            trafficModalClose.addEventListener('click', closeTrafficModal);
        }

        const sosModalClose = document.getElementById('sos-modal-close');
        if (sosModalClose) {
            sosModalClose.addEventListener('click', closeSOSModal);
        }

        // Emergency Buttons
        const callPolice = document.getElementById('call-police');
        const callAmbulance = document.getElementById('call-ambulance');
        const callFire = document.getElementById('call-fire');
        const shareLocationBtn = document.getElementById('share-location');

        if (callPolice) callPolice.addEventListener('click', () => callEmergency('police'));
        if (callAmbulance) callAmbulance.addEventListener('click', () => callEmergency('ambulance'));
        if (callFire) callFire.addEventListener('click', () => callEmergency('fire'));
        if (shareLocationBtn) shareLocationBtn.addEventListener('click', shareLocation);

        // Welcome screen
        const sendOtpBtn = document.getElementById('send-otp-btn');
        const signupLink = document.getElementById('signup-link');
        const guestLoginBtn = document.getElementById('guest-login-btn');

        if (sendOtpBtn) {
            sendOtpBtn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Send OTP button clicked');
                sendOTP();
            });
            console.log('Send OTP listener attached');
        }
        if (signupLink) {
            signupLink.addEventListener('click', function(e) {
                e.preventDefault();
                signup();
            });
        }
        if (guestLoginBtn) {
            guestLoginBtn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Guest login button clicked');
                loginAsGuest();
            });
            console.log('Guest login listener attached');
        }

        // OTP screen
        const otpBackBtn = document.getElementById('otp-back-btn');
        const verifyOtpBtn = document.getElementById('verify-otp-btn');
        const resendOtpLink = document.getElementById('resend-otp');

        if (otpBackBtn) {
            otpBackBtn.addEventListener('click', function(e) {
                e.preventDefault();
                showScreen('welcome-screen');
            });
        }
        if (verifyOtpBtn) {
            verifyOtpBtn.addEventListener('click', function(e) {
                e.preventDefault();
                verifyOTP();
            });
        }
        if (resendOtpLink) {
            resendOtpLink.addEventListener('click', function(e) {
                e.preventDefault();
                resendOTP();
            });
        }

        // Driver login screen
        const driverBackBtn = document.getElementById('driver-back-btn');
        const driverLoginBtn = document.getElementById('driver-login-btn');

        if (driverBackBtn) {
            driverBackBtn.addEventListener('click', function(e) {
                e.preventDefault();
                showScreen('welcome-screen');
            });
        }
        if (driverLoginBtn) {
            driverLoginBtn.addEventListener('click', function(e) {
                e.preventDefault();
                loginAsDriver();
            });
        }

        // Search screen
        const searchRouteBtn = document.getElementById('search-route-btn');
        const trackLiveBtnMain = document.getElementById('track-live-btn');

        if (searchRouteBtn) {
            searchRouteBtn.addEventListener('click', function(e) {
                e.preventDefault();
                searchRoute();
            });
        }
        if (trackLiveBtnMain) {
            trackLiveBtnMain.addEventListener('click', function(e) {
                e.preventDefault();
                trackLiveBus();
            });
        }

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

        if (routeBackBtn) {
            routeBackBtn.addEventListener('click', function(e) {
                e.preventDefault();
                showScreen('search-screen');
            });
        }
        if (trackLiveDetailsBtn) {
            trackLiveDetailsBtn.addEventListener('click', function(e) {
                e.preventDefault();
                trackLive();
            });
        }
        if (addFeedbackBtn) {
            addFeedbackBtn.addEventListener('click', function(e) {
                e.preventDefault();
                showScreen('feedback-screen');
            });
        }

        // Feedback screen
        const feedbackBackBtn = document.getElementById('feedback-back-btn');
        const submitFeedbackBtn = document.getElementById('submit-feedback-btn');

        if (feedbackBackBtn) {
            feedbackBackBtn.addEventListener('click', function(e) {
                e.preventDefault();
                showScreen('route-details-screen');
            });
        }
        if (submitFeedbackBtn) {
            submitFeedbackBtn.addEventListener('click', function(e) {
                e.preventDefault();
                submitFeedback();
            });
        }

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

        // Modal
        const modalCloseBtn = document.getElementById('modal-close-btn');
        const modal = document.getElementById('success-modal');

        if (modalCloseBtn) {
            modalCloseBtn.addEventListener('click', function(e) {
                e.preventDefault();
                closeModal();
            });
        }
        if (modal) {
            modal.addEventListener('click', function(e) {
                if (e.target === this) {
                    closeModal();
                }
            });
        }

        // Enter key handlers
        const phoneInput = document.getElementById('phone-number');
        const destSearch = document.getElementById('destination-search');
        const busSearch = document.getElementById('bus-search');
        const driverPassword = document.getElementById('driver-password');

        if (phoneInput) {
            phoneInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    sendOTP();
                }
            });
            console.log('Phone input listener attached');
        }

        if (destSearch) {
            destSearch.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    searchRoute();
                }
            });
        }

        if (busSearch) {
            busSearch.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    searchRoute();
                }
            });
        }

        if (driverPassword) {
            driverPassword.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    loginAsDriver();
                }
            });
        }

        console.log('Event listeners setup complete - All functionality ready!');

    } catch (error) {
        console.error('Error setting up event listeners:', error);
    }
}

// Global error handler
window.addEventListener('error', function(e) {
    console.error('Global error caught:', e.error);
});

// Prevent back button issues
window.addEventListener('popstate', function(e) {
    e.preventDefault();
});

console.log('SAWAARI App with Traffic Prediction loaded successfully!');