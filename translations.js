const translations = {
    'en': {
        'app_title': 'SAWAARI',
        'welcome': 'Hi! Welcome',
        'your_journey': 'Your Journey, Your Way',
        'send_otp': 'Send OTP',
        'login_guest': 'Login as Guest!',
        'enter_destination': 'Enter Destination and Bus no.',
        'favorite_routes': 'Favorite routes/Buses',
        'track_bus': 'Track Bus',
        'emergency_sos': 'Emergency SOS',
        'profile': 'Profile',
        'settings': 'Settings',
        'driver_mode': 'Driver Mode',
        'made_in_india': 'Made In India'
    },
    'hi': {
        'app_title': 'सवारी',
        'welcome': 'नमस्ते! स्वागत है',
        'your_journey': 'आपकी यात्रा, आपका रास्ता',
        'send_otp': 'OTP भेजें',
        'login_guest': 'अतिथि के रूप में लॉगिन करें!',
        'enter_destination': 'गंतव्य और बस नंबर दर्ज करें',
        'favorite_routes': 'पसंदीदा रूट/बसें',
        'track_bus': 'बस ट्रैक करें',
        'emergency_sos': 'आपातकालीन SOS',
        'profile': 'प्रोफ़ाइल',
        'settings': 'सेटिंग्स',
        'driver_mode': 'ड्राइवर मोड',
        'made_in_india': 'मेड इन इंडिया'
    },
    'bn': {
        'app_title': 'সাওয়ারি',
        'welcome': 'হ্যালো! স্বাগতম',
        'your_journey': 'আপনার যাত্রা, আপনার পথ',
        'send_otp': 'OTP পাঠান',
        'login_guest': 'অতিথি হিসেবে লগিন করুন!',
        'enter_destination': 'গন্তব্য এবং বাস নম্বর লিখুন',
        'favorite_routes': 'প্রিয় রুট/বাস',
        'track_bus': 'বাস ট্র্যাক করুন',
        'emergency_sos': 'জরুরি SOS',
        'profile': 'প্রোফাইল',
        'settings': 'সেটিংস',
        'driver_mode': 'ড্রাইভার মোড',
        'made_in_india': 'মেড ইন ইন্ডিয়া'
    }
};

let currentLanguage = 'en';

function setLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('preferred_language', lang);
    updateUIText();
}

function getText(key) {
    return translations[currentLanguage][key] || translations['en'][key] || key;
}

function updateUIText() {
    const elements = document.querySelectorAll('[data-translate]');
    elements.forEach(element => {
        const key = element.getAttribute('data-translate');
        element.textContent = getText(key);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const savedLang = localStorage.getItem('preferred_language') || 'en';
    setLanguage(savedLang);
});

export { setLanguage, getText, updateUIText };
