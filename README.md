# JobGuard AI: Fake Job Posting Detection System

JobGuard AI is an end-to-end full-stack machine learning application designed to detect fraudulent employment scams using Natural Language Processing (NLP) and Ensemble Classifiers. It features a modern, responsive React/TypeScript dashboard, an Express backend server, and a secure Python inference bridge.

## 🚀 Features

- **Real Machine Learning Inference**: Executes predictions using a pre-trained **Random Forest Classifier** and **TF-IDF vectorizer**.
- **Secure Stdin/Stdout Execution Bridge**: Connects Node.js to Python securely without command-injection risks or command-line buffer limits.
- **Calibrated Risk Analysis**: Combines ML probabilities with rule-based heuristics (contact methods, salary red flags, payment demands) for robust and balanced classification.
- **Modern Dashboard**: Visually rich UI displaying fraud risk levels, detail panels listing specific risk flags or trust factors, and forensic model parameters.
- **Detailed Stats Dashboard**: Displays model metrics (97.2% Accuracy, 98.1% Recall), confusion matrix, and feature importances.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Vite, TailwindCSS (for sleek layouts), Lucide Icons, and Motion (for animations).
- **Backend**: Express, TypeScript, Node `child_process`.
- **Machine Learning**: Python 3, Scikit-Learn, NumPy, Pandas, NLTK, Imbalanced-Learn (SMOTE).

---

## 🔒 Security Hardening

To make this project production-ready and enterprise-safe, several critical security upgrades were implemented:
1. **Command Injection Mitigation**: Node.js spawns the Python runtime safely. User inputs are piped directly via standard input (`stdin`) as a JSON payload, avoiding shell command interpolation.
2. **Buffer Limits Protection**: Large text payloads are streamed, avoiding command-line argument array limits (`ARG_MAX`).
3. **Information Disclosure Prevention**: Removed client-side environment variable definitions (e.g. `process.env.GEMINI_API_KEY`) from `vite.config.ts` to prevent credentials from being compiled into the client bundle.
4. **Environment Isolation**: Local configurations (such as Python path) are isolated in a git-ignored `.env` file.

---

## 📂 System Architecture

```text
[User input description]
          │
          ▼
[React UI Dashboard]  ──(Fetch: POST /api/predict)──► [Express Server]
                                                            │
                                                     (spawn process)
                                                            │
                                                            ▼
[JSON output to stdout] ◄──(preprocess / predict)── [predict.py (Python)]
                                                      (loads model.pkl &
                                                       tfidf_vectorizer.pkl)
```

---

## 💻 Installation & Setup

### Prerequisites
- Node.js (v18+)
- Python 3.10+ (with pip)

### 1. Python Environment Setup
1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Download NLTK data. `predict.py` handles this automatically on its first run, but you can also run:
   ```python
   python -c "import nltk; nltk.download('stopwords'); nltk.download('wordnet')"
   ```

### 2. Node.js Environment Setup
1. Install Node modules:
   ```bash
   npm install
   ```
2. Create a `.env` file in the root directory:
   ```env
   PYTHON_PATH="/path/to/your/python.exe"
   PORT=3000
   NODE_ENV="development"
   ```
   *(Ensure `PYTHON_PATH` points to the executable of the Python environment where `scikit-learn` and `nltk` are installed).*

### 3. Running the Application
- **Development mode** (Vite Dev Server + API Proxy):
  ```bash
  npm run dev
  ```
  Open [http://localhost:3000](http://localhost:3000) in your browser.
- **Streamlit Dashboard** (Alternative Python UI):
  ```bash
  streamlit run app.py
  ```

---

## 📊 Model Details

- **Dataset**: Greece Aegean University EMSCAD dataset (~18,000 job advertisements).
- **Imbalance Mitigation**: Synthetic Minority Over-sampling Technique (SMOTE) applied to minority fraud class (~5% of original dataset).
- **Vectorizer**: `TfidfVectorizer` (Max features: 5000).
- **Model**: `RandomForestClassifier` (100 Estimators).
- **Target Metric**: **Recall** (minimized False Negatives to prevent users from falling victim to dangerous scams).

---

## 📄 License & Academic Reference
This project was developed as a Final Year B.Tech Engineering project template demonstrating Full-Stack AI/ML integration. Feel free to use, modify, and distribute it for educational purposes.
