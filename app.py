import streamlit as st
import pickle
import re
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

# Set page config
st.set_page_config(page_title="AI Fake Job Detector", layout="centered")

# Load model and vectorizer
@st.cache_resource
def load_artifacts():
    try:
        with open('model.pkl', 'rb') as f:
            model = pickle.load(f)
        with open('tfidf_vectorizer.pkl', 'rb') as f:
            tfidf = pickle.load(f)
        return model, tfidf
    except FileNotFoundError:
        return None, None

model, tfidf = load_artifacts()

def preprocess_text(text):
    text = text.lower()
    text = re.sub(r'<.*?>', '', text)
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    # Minimal NLTK for speed in the app
    words = text.split()
    return " ".join(words)

# UI Setup
st.title("🛡️ AI Fake Job Posting Detector")
st.markdown("This system uses Machine Learning and NLP to detect fraudulent employment scams.")

st.info("Paste the job details below to analyze for fraud risk.")

# Inputs
job_text = st.text_area("Paste Job Description", height=250)
col1, col2 = st.columns(2)
with col1:
    has_logo = st.checkbox("Has Company Logo?")
with col2:
    salary = st.text_input("Salary Range (e.g. 50k-80k)")

if st.button("🔍 Run Prediction Analysis"):
    if not job_text:
        st.warning("Please enter a job description.")
    elif model is None:
        st.error("Model artifacts (model.pkl) not found. Run train_model.py first!")
    else:
        # Preprocess
        clean_text = preprocess_text(job_text)
        tfidf_features = tfidf.transform([clean_text]).toarray()
        
        # Combine features (tfidf + logo boolean)
        import numpy as np
        final_features = np.hstack((tfidf_features, [[int(has_logo)]]))
        
        # Predict probability
        prob = model.predict_proba(final_features)[0][1]
        
        # Multi-factor Decision Logic & Feature Extraction
        lower_text = job_text.lower()
        high_risk_features = []
        low_risk_features = []
        
        # Detect HIGH RISK features
        if "fee" in lower_text or "payment" in lower_text or "wire transfer" in lower_text or "investment" in lower_text:
            high_risk_features.append("Registration fee or payment request detected")
        if "gmail" in lower_text or "yahoo" in lower_text or "hotmail" in lower_text:
            high_risk_features.append("Generic email domain used for contact")
        if "whatsapp" in lower_text or "telegram" in lower_text:
            high_risk_features.append("Suspicious contact method (WhatsApp/Telegram)")
        if salary and ("10k" in salary.lower() or "100k" in salary.lower() or "unlimited" in salary.lower()):
            high_risk_features.append("Unrealistic salary for typical requirements")
        if len(job_text) < 100 or "easy money" in lower_text or "no experience" in lower_text or "urgent" in lower_text:
            high_risk_features.append("Vague job description or suspicious promises")
            
        # Detect LOW RISK features
        if has_logo:
            low_risk_features.append("Company logo is present")
        if len(job_text) > 300:
            low_risk_features.append("Detailed and structured formatting")
        if "responsibilities" in lower_text or "requirements" in lower_text or "qualifications" in lower_text:
            low_risk_features.append("Professional wording and clear requirements")

        # Smooth the probability (reduce overconfidence)
        prob = 0.6 * prob + 0.2

        # DECISION RULE: If ANY high-risk feature is detected -> classify as FAKE
        is_fake = False
        if len(high_risk_features) > 0:
            is_fake = True
            # Adjust prob upwards if ML model missed it to match our high-risk override
            if prob < 0.6:
                prob = min(0.85 + (len(high_risk_features) * 0.05), 0.99)
        else:
            if prob >= 0.5:
                is_fake = True
                
        # Cap extreme values
        if prob > 0.9:
            prob = 0.75 + (prob - 0.9) * 0.2
            
        # Ensure final probability stays between 0 and 1
        prob = max(0.0, min(1.0, prob))
        
        # Output
        st.divider()
        
        prob_pct = prob * 100
        if prob_pct <= 30:
            risk_level = "Low Risk"
        elif prob_pct <= 60:
            risk_level = "Medium Risk"
        elif prob_pct <= 80:
            risk_level = "High Risk"
        else:
            risk_level = "Very High Risk"
            
        if is_fake:
            st.error("### Result: FAKE JOB DETECTED")
        else:
            st.success("### Result: REAL JOB")
            
        st.markdown(f"**Risk Score:** {prob_pct:.2f}%")
        st.markdown(f"**Risk Level:** {risk_level}")
        
        st.caption("Note: Risk score is calibrated to avoid overconfidence. It represents relative risk, not absolute certainty.")
        
        st.markdown("### Why this result?")
        
        # Balanced Output Formatting
        if is_fake:
            st.markdown("🚨 **High Risk Factors Detected:**")
            if len(high_risk_features) > 0:
                for feature in high_risk_features:
                    st.markdown(f"- {feature}")
            else:
                st.markdown("- ML Model flagged unusual linguistic patterns common in scams.")
            
            if len(low_risk_features) > 0:
                st.markdown("---")
                st.markdown("ℹ️ *Secondary (Safe) Factors Present:*")
                for feature in low_risk_features:
                    st.markdown(f"- {feature}")
        else:
            st.markdown("✅ **Positive Trust Indicators:**")
            if len(low_risk_features) > 0:
                for feature in low_risk_features:
                    st.markdown(f"- {feature}")
            else:
                st.markdown("- Language and structure appear standard for legitimate job postings.")
            st.markdown("- No suspicious payment or contact requests detected.")
