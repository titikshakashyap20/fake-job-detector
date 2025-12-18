# Fake Job Posting Detector  
AI-powered classifier that detects fraudulent job listings using **BERT**, **TF-IDF**, **SMOTE**, **FastAPI**, and **Next.js**.

This project is built to help users identify fake, scam, and phishing job postings using NLP and modern machine learning.

---

## Features  
✔ **Fine-tuned BERT model (97.7% accuracy)**  
✔ Logistic Regression + TF-IDF model as baseline  
✔ SMOTE to handle class imbalance  
✔ Full **REST API** built with FastAPI  
✔ **Explainability endpoint** (highlights suspicious words)  
✔ Responsive **Next.js frontend**  
✔ Real-time prediction + confidence scores  
✔ Clean UI + progress bars  

## Model Performance (BERT Fine-Tuned)
| Metric | Value |
|-------|--------|
| Accuracy | **97.7%** |
| Fake-Class Recall | 0.63 |
| Fake-Class Precision | 0.85 |
| F1-Score (Fake) | 0.72 |

### Confusion Matrix
[[3384 19]
[ 64 109]]

## Repositary structure  
fake-job-detector/
│
├── backend/
│ ├── main.py # FastAPI app (predict + explain)
│ ├── model_loader.py # Loads BERT + tokenizer
│ ├── saved_model_bert/ # Trained HF model
│ └── requirements.txt
│
├── frontend/
│ ├── app/
│ │ ├── page.tsx # UI + fetches prediction + explanation
│ │ └── layout.tsx
│ ├── public/
│ └── package.json
│
├── EDA.ipynb # Training, tuning, evaluation notebook
├── fake_job_postings.csv # Dataset
└── README.md

# Installation & Setup

## Frontend
Inside frontend/:
npm install
npm run dev

Frontend will run at: http://localhost:3000

## Backend — FastAPI  
Inside `backend/'

python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
Backend will run at: http://127.0.0.1:8000

# API Endpoints
POST /predict
Request:
{
  "text": "Your job description here"
}

Response:
{
  "prediction": "Fake Job",
  "confidence": 0.92,
  "probabilities": {
    "real": 0.08,
    "fake": 0.92
  }
}

POST /explain

Returns BERT attention scores for each token.

Response:
{
  "tokens": [
    {"token": "salary", "score": 0.42},
    {"token": "telegram", "score": 0.88},
    {"token": "fee", "score": 0.91}
  ]
}

# Test Examples
✔ Real Job Example
{
  "text": "We are hiring a Software Engineer at Google. Responsibilities include developing scalable systems..."
}

✔ Fake Job Example
{
  "text": "Earn $3000/week working from home. Apply ONLY through Telegram @HiringFastPay. Pay a small fee for activation."
}

# Dataset
Dataset used: fake_job_postings.csv (Kaggle).
Processed, cleaned, tokenized, and balanced in EDA.ipynb.

# Tech Stack

## Machine Learning

BERT (DistilBERT, HuggingFace Transformers)

Logistic Regression

TF-IDF

SMOTE

Attention-based explainability

## Backend

FastAPI

Uvicorn

Pydantic

## Frontend

Next.js 14

TailwindCSS

React Hooks







