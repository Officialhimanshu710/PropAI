# 🏡 PropAI: Next-Gen Real Estate Intelligence

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-FF6666?style=for-the-badge&logo=n8n&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-F55036?style=for-the-badge&logo=groq&logoColor=white)

**PropAI** is a cutting-edge real estate valuation and market intelligence platform. It combines predictive Machine Learning models with seamless **n8n automation**, blazing-fast LLM insights via **Groq (Llama 3)**, and highly interactive voice agents via **OmniDimension**.

---

## ✨ Key Features

* 📊 **Instant ML Price Prediction:** Calculate real-time property valuations, projected 5-year ROI, estimated rental yields, and Buy vs. Rent verdicts across major Indian metros (Delhi NCR, Mumbai, Bangalore).
* 🤖 **AI Market Reports (Groq):** Generates deep, professional, hyper-local real estate executive summaries using the ultra-fast Llama-3-8b model via Groq API.
* 💬 **PropAI Chat Agent:** A floating glassmorphism chat assistant ready to answer investment strategies and real estate queries instantly.
* 🎙️ **OmniDimension Voice WebCall:** Native integration of the OmniDimension web widget for realistic, secure voice-agent interactions.
* ⚡ **Automated CRM Workflows (n8n):** User onboarding and prediction triggers instantly fire webhooks to an n8n pipeline, routing lead data directly into Google Sheets.
* 🎨 **Immersive UI/UX:** Built with React and Tailwind CSS, featuring glassmorphism panels, animated scanner effects, particle backgrounds, and responsive layouts.

---

## 🛠️ Architecture & Tech Stack

* **Frontend:** React.js 18, Vite, Tailwind CSS v3
* **Icons:** Lucide React
* **LLM Intelligence:** Groq API (`meta-llama/llama-4-scout-17b-16e-instruct`)
* **Voice AI:** OmniDimension Web SDK (Native Widget)
* **Automation & CRM:** n8n Webhooks, Google Sheets API

---

## 🚀 Getting Started (Local Development)

Follow these steps to run PropAI on your local machine.

### 1. Prerequisites
* Node.js (v16 or higher)
* npm or yarn
* A free API key from [Groq Console](https://console.groq.com/)
* (Optional) An active n8n instance for workflow webhooks.

### 2. Installation

Clone the repository and install dependencies:

```bash
git clone [https://github.com/YOUR_GITHUB_USERNAME/propai.git](https://github.com/YOUR_GITHUB_USERNAME/propai.git)
cd propai
npm install
```

### 3. Install Tailwind CSS

Ensure Tailwind is properly set up in the project:

```
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
```

### 4. Environment Variables
Create a ```.env``` file in the root directory (next to ```package.json```) and add your Groq API key.


```
VITE_GROQ_API_KEY="your_groq_api_key_here"
VITE_Omnidimension_API_KEY="your_Omnidimension_api_key_here"

```
### 5. Run the Application
Start the Vite development server:

```
npm run dev
```
Open http://localhost:5173 in your browser to view the application.

---
🔗 n8n Webhook Configuration
Currently, the application sends lead data and prediction logs to a specific ngrok URL pointing to a local n8n instance.

To connect this to your own n8n workflows:

1. Open src/App.jsx.

2. Locate the two fetch requests inside handleOnboardingSubmit and handleSubmit.

3. Replace the placeholder ngrok URL with your n8n Production/Test Webhook URL:

```
fetch('YOUR_N8N_WEBHOOK_URL_HERE', { ... })
```
Expected Payload for Onboarding:

```
{
  "name": "John Doe",
  "phone": "+91 9876543210",    
  "email": "john@example.com",    
  "action": "save_lead"          
}
```
---
### 🌐 Deployment (Vercel)
Deploying PropAI to Vercel is seamless:

1. Push your code to GitHub.

2. Log into Vercel and import your GitHub repository.

3. In the Vercel project settings, go to Environment Variables and add:

 * ```VITE_GROQ_API_KEY``` = ```your_groq_api_key_here```
 * ```VITE_Omnidimension_API_KEY``` = ```your_Omnidimension_api_key_here```

4. Click Deploy.
---

### 📄 License
This project is licensed under the MIT License. See the ```LICENSE``` file for details.
---

Built with ❤️ for the future of Real Estate Tech.
