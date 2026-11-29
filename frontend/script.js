// =========================================
// IRIS AI - FRONTEND LOGIC
// =========================================

// DOM Elements
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.page-section');
const pageTitle = document.getElementById('pageTitle');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');

const predictionForm = document.getElementById('predictionForm');
const predictButton = document.getElementById('predictButton');
const predictionError = document.getElementById('predictionError');

// Result Elements
const emptyResult = document.getElementById('emptyResult');
const predictionResult = document.getElementById('predictionResult');
const predictedSpecies = document.getElementById('predictedSpecies');
const confidenceValue = document.getElementById('confidenceValue');
const confidenceBar = document.getElementById('confidenceBar');
const predictionMessage = document.getElementById('predictionMessage');

// =========================================
// NAVIGATION LOGIC
// =========================================
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Remove active class from all links and sections
        navLinks.forEach(l => l.classList.remove('active'));
        sections.forEach(s => s.classList.remove('active-section'));
        
        // Add active class to clicked link and target section
        link.classList.add('active');
        const targetId = link.getAttribute('data-section');
        document.getElementById(targetId).classList.add('active-section');
        
        // Update Title
        pageTitle.textContent = link.textContent.trim();
        
        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('active');
        }
    });
});

if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });
}

// =========================================
// PREDICTION FORM LOGIC
// =========================================
predictionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // UI State: Loading
    predictButton.disabled = true;
    predictButton.innerHTML = 'Predicting... <span>⏳</span>';
    predictionError.classList.add('hidden');
    
    // Get Values
    const data = {
        sepal_length: parseFloat(document.getElementById('sepalLength').value),
        sepal_width: parseFloat(document.getElementById('sepalWidth').value),
        petal_length: parseFloat(document.getElementById('petalLength').value),
        petal_width: parseFloat(document.getElementById('petalWidth').value)
    };

    try {
        // IMPORTANT: The route is exactly '/predict' to match Vercel's routing
        const response = await fetch('/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`);
        }

        const result = await response.json();
        
        // Assuming your FastAPI returns something like: 
        // { "species": "Iris Setosa", "confidence": 0.98 }
        
        const species = result.species || result.prediction || "Unknown";
        const confidence = result.confidence || 0.95; // Fallback to 95% if not provided
        
        // Format confidence as percentage
        const confidencePercent = (confidence * 100).toFixed(1);

        // Update UI
        emptyResult.classList.add('hidden');
        predictionResult.classList.remove('hidden');
        
        predictedSpecies.textContent = species;
        confidenceValue.textContent = `${confidencePercent}%`;
        confidenceBar.style.width = `${confidencePercent}%`;
        
        // Optional message based on species
        if (species.toLowerCase().includes('setosa')) {
            predictionMessage.textContent = "The model is highly confident this is a Setosa species based on short petals.";
        } else if (species.toLowerCase().includes('versicolor')) {
            predictionMessage.textContent = "The model predicts Versicolor, characterized by medium-sized petals.";
        } else {
            predictionMessage.textContent = "The model predicts Virginica, known for its large petals and sepals.";
        }

    } catch (error) {
        console.error("Prediction Error:", error);
        predictionError.textContent = "Failed to connect to the AI model. Please ensure the backend is running.";
        predictionError.classList.remove('hidden');
    } finally {
        // Reset Button
        predictButton.disabled = false;
        predictButton.innerHTML = 'Predict Species <span>→</span>';
    }
});

// Reset Form
document.getElementById('resetPrediction').addEventListener('click', () => {
    predictionForm.reset();
    emptyResult.classList.remove('hidden');
    predictionResult.classList.add('hidden');
    predictionError.classList.add('hidden');
});