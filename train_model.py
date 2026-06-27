import pandas as pd
import numpy as np
import pickle
import re
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
from imblearn.over_sampling import SMOTE

# Download necessary NLTK data
nltk.download('stopwords')
nltk.download('wordnet')
nltk.download('omw-1.4')

def preprocess_text(text):
    if not isinstance(text, str):
        return ""
    # Lowercase
    text = text.lower()
    # Remove HTML tags & punctuation
    text = re.sub(r'<.*?>', '', text)
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    # Tokenize and remove stopwords
    stop_words = set(stopwords.words('english'))
    lemmatizer = WordNetLemmatizer()
    
    words = text.split()
    words = [lemmatizer.lemmatize(w) for w in words if w not in stop_words]
    
    return " ".join(words)

def train_system():
    print("Step 1: Loading Dataset...")
    # For demonstration, we assume dataset exists as 'fake_job_postings.csv' (EMSCAD format)
    # If not found, we generate synthetic data for the pipeline demonstration
    try:
        df = pd.read_csv('fake_job_postings.csv')
    except:
        print("Dataset not found. Generating synthetic data for pipeline demo...")
        data = {
            'description': [
                "Software Engineer at Google. Experience in Java and React.",
                "URGENT: Work from home. Earn $5000/week. No experience needed!!",
                "Data Scientist needed for startup. Python, SQL skills required.",
                "Personal Assistant. Transfer money between accounts. High commission.",
                "Marketing Manager for global firm. MBA preferred."
            ] * 200,
            'has_company_logo': [1, 0, 1, 0, 1] * 200,
            'fraudulent': [0, 1, 0, 1, 0] * 200
        }
        df = pd.DataFrame(data)

    print("Step 2: Preprocessing Text...")
    df['clean_description'] = df['description'].apply(preprocess_text)

    print("Step 3: Vectorization (TF-IDF)...")
    tfidf = TfidfVectorizer(max_features=5000)
    X_tfidf = tfidf.fit_transform(df['clean_description']).toarray()
    
    # Combine with other features
    X = np.hstack((X_tfidf, df[['has_company_logo']].values))
    y = df['fraudulent']

    print("Step 4: Splitting Data (80/20)...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    print("Step 5: Handling Class Imbalance (SMOTE)...")
    smote = SMOTE(random_state=42)
    X_train_res, y_train_res = smote.fit_resample(X_train, y_train)

    print("Step 6: Training Models...")
    # Model 1: Logistic Regression (Baseline)
    lr = LogisticRegression()
    lr.fit(X_train_res, y_train_res)
    
    # Model 2: Random Forest (Primary)
    rf = RandomForestClassifier(n_estimators=100, random_state=42)
    rf.fit(X_train_res, y_train_res)

    print("Step 7: Evaluating Random Forest Model...")
    y_pred = rf.predict(X_test)
    
    print(f"Accuracy: {accuracy_score(y_test, y_pred):.4f}")
    print(f"Precision: {precision_score(y_test, y_pred):.4f}")
    print(f"Recall: {recall_score(y_test, y_pred):.4f}")
    print(f"F1-Score: {f1_score(y_test, y_pred):.4f}")
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    
    print("\nNote: Accuracy is not reliable due to class imbalance; focus on Recall & F1-score.")

    print("Step 8: Saving Artifacts...")
    with open('model.pkl', 'wb') as f:
        pickle.dump(rf, f)
    with open('tfidf_vectorizer.pkl', 'wb') as f:
        pickle.dump(tfidf, f)
    print("System artifacts saved successfully: model.pkl, tfidf_vectorizer.pkl")

if __name__ == "__main__":
    train_system()
