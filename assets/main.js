const $one = document.querySelector.bind(document);
const $all = document.querySelectorAll.bind(document);

// API Key Management
const STORAGE_KEY = 'mistralApiKey';

const saveApiKey = (key) => {
    localStorage.setItem(STORAGE_KEY, key);
};

const getApiKey = () => {
    return localStorage.getItem(STORAGE_KEY);
};

const hasApiKey = () => {
    return !!getApiKey();
};

// Tone Selection Handler
const handleToneChange = () => {
    const selectedTone = $one('input[name="tone"]:checked')?.value || 'Professional';
    const emojiSection = $one('#emojiSection');
    
    // Disable emoji section for Strict tone
    if (selectedTone === 'Strict') {
        emojiSection.style.display = 'none';
        $one('#emojiInput').value = '';
    } else {
        emojiSection.style.display = 'block';
    }
};

// Initialize emoji section visibility
const initEmojiSection = () => {
    handleToneChange();
    $all('input[name="tone"]').forEach(radio => {
        radio.addEventListener('change', handleToneChange);
    });
};

// Collect all user inputs
const getUserInputs = () => {
    return {
        text: $one('#inputText').value.trim(),
        tone: $one('input[name="tone"]:checked')?.value || 'Professional',
        emojis: $one('#emojiInput').value.trim(),
        length: $one('input[name="length"]:checked')?.value || 'Standard'
    };
};

// Mistral API call
const callMistralAPI = async (prompt, apiKey) => {
    try {
        const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'mistral-tiny',
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7
            })
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.statusText}`);
        }

        const data = await response.json();
        return data.choices?.[0]?.message?.content || '';
    } catch (error) {
        console.error('Error calling Mistral API:', error);
        throw error;
    }
};

// Construct prompt for Mistral API
const buildPrompt = (inputs) => {
    const { text, tone, emojis, length } = inputs;
    
    let prompt = `Rewrite the following text as a professional email:\n\n${text}\n\n`;
    prompt += `The tone should be ${tone}. `;
    prompt += `The email should be ${length.toLowerCase()}. `;
    
    if (emojis) {
        prompt += `Include these emojis in appropriate places: ${emojis}. `;
    }
    
    prompt += 'Only respond with the email text, do not add any additional explanations or notes.';
    
    return prompt;
};

// Display generated email in output area
const displayEmail = (email) => {
    const outputArea = $one('#outputArea');
    outputArea.textContent = email;
};

// Display error message to user
const displayError = (message) => {
    const outputArea = $one('#outputArea');
    outputArea.textContent = `Error: ${message}`;
    outputArea.style.color = '#dc3545';
    
    setTimeout(() => {
        outputArea.style.color = '';
    }, 3000);
};

// Show loading state
const showLoading = () => {
    const generateBtn = $one('#generateBtn');
    const originalText = generateBtn.textContent;
    generateBtn.textContent = 'Generating...';
    generateBtn.disabled = true;
    $one('#outputArea').textContent = 'Loading...';
    
    return () => {
        generateBtn.textContent = originalText;
        generateBtn.disabled = false;
    };
};

// Main generate function
const generateEmail = async () => {
    const inputs = getUserInputs();
    
    // Validate inputs
    if (!inputs.text) {
        displayError('Please enter some text to rewrite');
        return;
    }
    
    const apiKey = getApiKey();
    if (!apiKey) {
        displayError('Please enter your Mistral API key');
        return;
    }
    
    const prompt = buildPrompt(inputs);
    const clearLoading = showLoading();
    
    try {
        const email = await callMistralAPI(prompt, apiKey);
        displayEmail(email);
    } catch (error) {
        displayError(error.message || 'Failed to generate email');
    } finally {
        clearLoading();
    }
};

// Global modal reference
let apiKeyModal = null;

// Fallback for Bootstrap Modal not available
const promptForApiKey = () => {
    const key = prompt('Please enter your Mistral API key:');
    if (key) {
        saveApiKey(key.trim());
        return true;
    }
    return false;
};

// Initialize modal on page load
const initModal = () => {
    const modalEl = $one('#apiKeyModal');
    
    // Check if Bootstrap Modal is available
    if (modalEl && typeof bootstrap !== 'undefined' && bootstrap.Modal) {
        apiKeyModal = new bootstrap.Modal(modalEl, {
            keyboard: false
        });
        
        if (!hasApiKey()) {
            apiKeyModal.show();
        }
        
        // Save API key handler
        $one('#saveApiKeyBtn').addEventListener('click', () => {
            const key = $one('#apiKeyInput').value.trim();
            if (key) {
                saveApiKey(key);
                apiKeyModal.hide();
            } else {
                alert('Please enter a valid API key');
            }
        });

        // Remove API key handler
        $one('#removeApiKeyBtn').addEventListener('click', () => {
            localStorage.removeItem(STORAGE_KEY);
            $one('#apiKeyInput').value = '';
        });
    } else {
        // Fallback: use prompt if Bootstrap Modal not available
        if (!hasApiKey()) {
            promptForApiKey();
        }
    }
};

// Show API key modal
const showApiKeyModal = () => {
    if (apiKeyModal) {
        $one('#apiKeyInput').value = getApiKey() || '';
        apiKeyModal.show();
    } else {
        // Fallback
        promptForApiKey();
    }
};

// Copy to clipboard
const copyToClipboard = () => {
    const outputArea = $one('#outputArea');
    const text = outputArea.textContent;
    
    if (!text || text === 'Loading...') {
        return;
    }
    
    navigator.clipboard.writeText(text).then(() => {
        const copyBtn = $one('#copyBtn');
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        
        setTimeout(() => {
            copyBtn.textContent = originalText;
        }, 2000);
    }).catch(() => {
        alert('Failed to copy to clipboard');
    });
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initModal();
    initEmojiSection();
    
    $one('#generateBtn').addEventListener('click', generateEmail);
    $one('#copyBtn').addEventListener('click', copyToClipboard);
    
    // Change API key button
    const changeApiKeyBtn = $one('#changeApiKeyBtn');
    if (changeApiKeyBtn) {
        changeApiKeyBtn.addEventListener('click', showApiKeyModal);
    }
});;
