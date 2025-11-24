// Authentication module for Vasus Digital Sales System

// Firebase app instance
let app;
let auth;

// Initialize Firebase when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeFirebase();
});

function initializeFirebase() {
    try {
        // Check if Firebase config is available
        if (!CONFIG.firebaseConfig || !CONFIG.firebaseConfig.apiKey) {
            console.warn('Firebase configuration not found. Using demo mode.');
            // For development/demo purposes, we'll simulate authentication
            return;
        }

        // Initialize Firebase
        app = firebase.initializeApp(CONFIG.firebaseConfig);
        auth = firebase.auth();
        
        // Set up auth state listener
        auth.onAuthStateChanged(function(user) {
            handleAuthStateChange(user);
        });
        
    } catch (error) {
        console.error('Error initializing Firebase:', error);
        showError('Authentication service unavailable. Using demo mode.');
    }
}

function handleAuthStateChange(user) {
    const currentPage = window.location.pathname;
    const isLoginPage = currentPage.includes('login.html') || currentPage === '/';
    
    if (user) {
        // User is signed in
        if (isLoginPage) {
            redirectToDashboard();
        } else {
            updateUserInterface(user);
        }
    } else {
        // User is signed out
        if (!isLoginPage) {
            redirectToLogin();
        }
    }
}

async function login(email, password) {
    try {
        showLoginLoading(true);
        
        if (!auth) {
            // Demo mode - simulate login
            const demoUser = {
                email: email,
                displayName: email.split('@')[0],
                uid: 'demo-user'
            };
            
            // Store demo user in localStorage
            localStorage.setItem('demoUser', JSON.stringify(demoUser));
            
            // Simulate delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            redirectToDashboard();
            return;
        }
        
        // Real Firebase authentication
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Store user info for offline access
        localStorage.setItem('userInfo', JSON.stringify({
            email: user.email,
            displayName: user.displayName,
            uid: user.uid
        }));
        
        redirectToDashboard();
        
    } catch (error) {
        console.error('Login error:', error);
        let errorMessage = 'Login failed. Please try again.';
        
        if (error.code) {
            switch (error.code) {
                case 'auth/user-not-found':
                    errorMessage = 'No account found with this email address.';
                    break;
                case 'auth/wrong-password':
                    errorMessage = 'Incorrect password. Please try again.';
                    break;
                case 'auth/invalid-email':
                    errorMessage = 'Please enter a valid email address.';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Too many failed attempts. Please try again later.';
                    break;
            }
        }
        
        showError(errorMessage);
    } finally {
        showLoginLoading(false);
    }
}

async function logout() {
    try {
        if (auth) {
            await auth.signOut();
        }
        
        // Clear demo user data
        localStorage.removeItem('demoUser');
        localStorage.removeItem('userInfo');
        
        redirectToLogin();
        
    } catch (error) {
        console.error('Logout error:', error);
        showError('Logout failed. Please try again.');
    }
}

function checkAuth() {
    const currentPage = window.location.pathname;
    const isLoginPage = currentPage.includes('login.html') || currentPage === '/';
    
    if (!auth) {
        // Demo mode - check localStorage
        const demoUser = localStorage.getItem('demoUser');
        if (!demoUser && !isLoginPage) {
            redirectToLogin();
            return false;
        } else if (demoUser && !isLoginPage) {
            const user = JSON.parse(demoUser);
            updateUserInterface(user);
            return true;
        }
        return true;
    }
    
    const user = auth.currentUser;
    if (!user && !isLoginPage) {
        redirectToLogin();
        return false;
    } else if (user && !isLoginPage) {
        updateUserInterface(user);
        return true;
    }
    
    return true;
}

function updateUserInterface(user) {
    const userNameElements = document.querySelectorAll('#userName');
    userNameElements.forEach(element => {
        element.textContent = user.displayName || user.email || 'User';
    });
}

function redirectToDashboard() {
    window.location.href = 'index.html';
}

function redirectToLogin() {
    window.location.href = 'login.html';
}

function showLoginLoading(show) {
    const loginBtn = document.getElementById('loginBtn');
    const spinner = loginBtn.querySelector('.loading-spinner');
    const span = loginBtn.querySelector('span');
    
    if (show) {
        loginBtn.disabled = true;
        spinner.style.display = 'block';
        span.textContent = 'Signing In...';
    } else {
        loginBtn.disabled = false;
        spinner.style.display = 'none';
        span.textContent = 'Sign In';
    }
}

function showError(message) {
    const errorElement = document.getElementById('errorMessage');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        // Hide error after 5 seconds
        setTimeout(() => {
            errorElement.style.display = 'none';
        }, 5000);
    } else {
        alert(message);
    }
}

// Setup login form handler
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            if (!email || !password) {
                showError('Please fill in all fields.');
                return;
            }
            
            login(email, password);
        });
    }
});

// Global logout function
window.logout = logout;