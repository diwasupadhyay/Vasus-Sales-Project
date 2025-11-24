// Configuration file for Vasus Digital Sales System

const CONFIG = {
    // API Configuration
    apiUrl: '/api',
    
    // Firebase Configuration
    // Update this with your actual Firebase config from https://console.firebase.google.com
    // Instructions: Project Settings -> General -> Your Apps -> Web App -> Config
    firebaseConfig: {
        apiKey: "your-firebase-api-key",
        authDomain: "your-project.firebaseapp.com",
        projectId: "your-project-id",
        storageBucket: "your-project.firebasestorage.app",
        messagingSenderId: "your-sender-id",
        appId: "your-app-id"
        // Note: The app works in demo mode even without Firebase configured!
    },
    
    // Application Settings
    app: {
        name: 'Vasus Digital Sales System',
        version: '1.0.0',
        company: 'Vasus Brakes India',
        currency: '₹',
        dateFormat: 'DD/MM/YYYY'
    },
    
    // UI Settings
    ui: {
        itemsPerPage: 10,
        loadingTimeout: 30000, // 30 seconds
        toastDuration: 5000 // 5 seconds
    }
};

// Export for use in other modules
window.CONFIG = CONFIG;