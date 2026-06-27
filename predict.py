import sys
import json
import pickle
import re
import os
import numpy as np

# Ensure all debug logging goes to stderr so stdout is strictly JSON
def log(message):
    sys.stderr.write(f"[predict.py] {message}\n")
    sys.stderr.flush()

try:
    import nltk
    from nltk.corpus import stopwords
    from nltk.stem import WordNetLemmatizer
except ImportError as e:
    log(f"Error importing NLTK: {e}")
    sys.exit(1)

# Download NLTK data quietly if not present
for dataset in ['stopwords', 'wordnet', 'omw-1.4']:
    try:
        nltk.data.find(f"corpora/{dataset}" if dataset != 'omw-1.4' else "corpora/omw")
    except LookupError:
        log(f"Downloading NLTK dataset: {dataset}")
        nltk.download(dataset, quiet=True)

def preprocess_text(text):
    if not isinstance(text, str):
        return ""
    text = text.lower()
    # Remove HTML tags & punctuation
    text = re.sub(r'<.*?>', '', text)
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    
    # Tokenize and lemmatize with stopwords removal
    try:
        stop_words = set(stopwords.words('english'))
        lemmatizer = WordNetLemmatizer()
        words = text.split()
        words = [lemmatizer.lemmatize(w) for w in words if w not in stop_words]
        return " ".join(words)
    except Exception as e:
        log(f"NLTK preprocessing failed, falling back to basic split: {e}")
        return " ".join(text.split())

def main():
    try:
        # Read from stdin
        input_data = sys.stdin.read()
        if not input_data.strip():
            print(json.dumps({"error": "Empty input"}))
            return
            
        data = json.loads(input_data)
        description = data.get("description", "")
        has_logo = bool(data.get("has_company_logo", False))
        salary = data.get("salary_range", "")
        
        if not description:
            print(json.dumps({"error": "Job description is required"}))
            return

        # Load models
        model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
        vectorizer_path = os.path.join(os.path.dirname(__file__), 'tfidf_vectorizer.pkl')

        if not os.path.exists(model_path) or not os.path.exists(vectorizer_path):
            print(json.dumps({"error": "Model files not found. Please run train_model.py first."}))
            return

        # NOTE: pickle.load is safe here as model files are locally generated and controlled.
        with open(model_path, 'rb') as f:
            model = pickle.load(f)
        with open(vectorizer_path, 'rb') as f:
            tfidf = pickle.load(f)

        # Preprocess input description
        clean_text = preprocess_text(description)
        tfidf_features = tfidf.transform([clean_text]).toarray()
        
        # Combine TF-IDF features with the company logo indicator
        final_features = np.hstack((tfidf_features, [[int(has_logo)]]))
        
        # ML model probability estimation
        prob = model.predict_proba(final_features)[0][1]

        # Domain Heuristics (Rule-based features)
        lower_text = description.lower()
        high_risk_features = []
        low_risk_features = []
        
        # Detect HIGH RISK features
        if "fee" in lower_text or "payment" in lower_text or "wire transfer" in lower_text or "investment" in lower_text:
            high_risk_features.append("Registration fee or payment request detected")
        if "gmail" in lower_text or "yahoo" in lower_text or "hotmail" in lower_text:
            high_risk_features.append("Generic email domain used for contact")
        if "whatsapp" in lower_text or "telegram" in lower_text:
            high_risk_features.append("Suspicious contact method (WhatsApp/Telegram)")
        if salary and any(keyword in salary.lower() for keyword in ["10k", "100k", "unlimited", "$$$"]):
            high_risk_features.append("Unrealistic or suspicious salary range formatting")
        if len(description) < 150 or "easy money" in lower_text or "no experience" in lower_text or "urgent" in lower_text:
            high_risk_features.append("Vague job description or high-urgency promises")
            
        # Detect LOW RISK features
        if has_logo:
            low_risk_features.append("Verified company logo is present")
        if len(description) > 300:
            low_risk_features.append("Detailed and comprehensive description structure")
        if any(heading in lower_text for heading in ["responsibilities", "requirements", "qualifications", "duties"]):
            low_risk_features.append("Professional layout with formal job structure")

        # Smooth probability calibration to avoid classifier overconfidence
        # E.g. raw probability of 0.9 becomes 0.74, 0.1 becomes 0.26
        calibrated_prob = 0.6 * prob + 0.2

        # Hybrid Decision logic: Override with Fake classification if high-risk flags are present
        is_fake = False
        if len(high_risk_features) > 0:
            is_fake = True
            # Calibrate probability upwards if ML model missed it but heuristics flag it
            if calibrated_prob < 0.6:
                calibrated_prob = min(0.80 + (len(high_risk_features) * 0.05), 0.99)
        else:
            if calibrated_prob >= 0.5:
                is_fake = True

        # Cap high predictions
        if calibrated_prob > 0.9:
            calibrated_prob = 0.75 + (calibrated_prob - 0.9) * 0.2

        # Ensure bounds
        calibrated_prob = max(0.0, min(1.0, calibrated_prob))
        confidence_score = round(calibrated_prob * 100)

        # Map to Risk Level
        if confidence_score <= 30:
            risk_level = "Low Risk"
        elif confidence_score <= 60:
            risk_level = "Medium Risk"
        elif confidence_score <= 85:
            risk_level = "High Risk"
        else:
            risk_level = "Very High Risk"

        # Final output
        output_json = {
            "is_fake": is_fake,
            "probability": calibrated_prob,
            "confidence": confidence_score,
            "risk_level": risk_level,
            "high_risk_features": high_risk_features,
            "low_risk_features": low_risk_features,
            "model_type": "Random Forest Classifier",
            "vectorization": "TF-IDF (5000 features)",
            "pipeline_status": "Active"
        }
        
        print(json.dumps(output_json))

    except Exception as e:
        log(f"Error during execution: {e}")
        print(json.dumps({"error": f"Internal prediction engine error: {str(e)}"}))

if __name__ == "__main__":
    main()
