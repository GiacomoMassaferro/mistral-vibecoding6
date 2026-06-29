# Email Rewriter App

A web application that rewrites any given text into a professional email format with customizable tone, emoji inclusion, and length preferences.

## Features

- **Tone Selection**: Choose between Friendly, Professional, or Strict tone for your email
- **Emoji Customization**: When tone is not Strict, users can add custom emojis to the email
- **Length Control**: Select Brief, Standard, or Detailed length for the email
- **Mistral API Integration**: Uses Mistral's API to generate the email content
- **API Key Management**: Users must enter their Mistral API key, which is saved in localStorage for future sessions

## Technical Requirements

- Pure HTML/CSS/JavaScript (no frameworks)
- Bootstrap 5.3 for styling
- Mistral API for text generation
- localStorage for API key persistence

## File Structure

- `index.html`: Main application page
- `assets/main.css`: Custom styles
- `assets/main.js`: Application logic and Mistral API integration