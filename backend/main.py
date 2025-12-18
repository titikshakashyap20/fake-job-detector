# backend/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from model_loader import predict_text
from model_loader import tokenizer, model, device, torch


app = FastAPI(title="Fake Job Detector API")


# CORS – allow everything for now (we can restrict later)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class JobText(BaseModel):
    text: str


class PredictionResponse(BaseModel):
    input_text: str
    prediction: str
    confidence: float
    probabilities: dict


@app.get("/")
def health():
    return {"status": "ok", "message": "Fake Job Detector API running"}


@app.post("/predict", response_model=PredictionResponse)
def predict(job: JobText):
    result = predict_text(job.text)
    return {
        "input_text": job.text,
        "prediction": result["prediction"],
        "confidence": result["confidence"],
        "probabilities": result["raw_probabilities"],
    }

@app.post("/explain")
def explain(job: JobText):
    text = job.text
    
    # Tokenize with return tensors + return attention
    encoded = tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        padding=True,
        max_length=256,
        return_attention_mask=True
    )

    input_ids = encoded["input_ids"].to(device)
    attention_mask = encoded["attention_mask"].to(device)

    with torch.no_grad():
        outputs = model(
            input_ids,
            attention_mask=attention_mask,
            output_attentions=True  # enables attention output
        )

    logits = outputs.logits[0]
    attentions = outputs.attentions[-1][0]  # last layer, batch 1 → shape: (heads, tokens, tokens)

    # Average attention across heads
    token_attn = attentions.mean(dim=0).mean(dim=0).cpu().numpy()

    # Convert token IDs back to words
    tokens = tokenizer.convert_ids_to_tokens(input_ids[0])

    # Compute importance score for each token
    diff = float(abs(logits[0] - logits[1]))  # logit difference
    importance = (token_attn * diff).tolist()

    # Build explanation
    explanation = [
        {"token": tok, "score": float(score)}
        for tok, score in zip(tokens, importance)
    ]

    return {"tokens": explanation}