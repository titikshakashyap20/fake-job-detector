# backend/model_loader.py

import torch
from pathlib import Path
from transformers import DistilBertForSequenceClassification, DistilBertTokenizerFast

# Resolve path to saved_model_bert/ relative to this file
BASE_DIR = Path(__file__).resolve().parent.parent   # project root
MODEL_PATH = BASE_DIR / "saved_model_bert"

# Load tokenizer + model from saved folder
tokenizer = DistilBertTokenizerFast.from_pretrained(str(MODEL_PATH))
model = DistilBertForSequenceClassification.from_pretrained(str(MODEL_PATH))

# Device handling
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model.to(device)
model.eval()


def predict_text(text: str):
    """Run inference on a single job posting description."""
    inputs = tokenizer(
        text,
        padding=True,
        truncation=True,
        max_length=256,
        return_tensors="pt"
    )

    input_ids = inputs["input_ids"].to(device)
    attention_mask = inputs["attention_mask"].to(device)

    with torch.no_grad():
        outputs = model(input_ids, attention_mask=attention_mask)

    logits = outputs.logits
    probs = torch.softmax(logits, dim=1).cpu().numpy()[0]

    label = int(probs.argmax())  # 0 = real, 1 = fake
    probability = float(probs.max())

    return {
        "prediction": "Fake Job" if label == 1 else "Real Job",
        "confidence": probability,
        "raw_probabilities": {
        "real": float(probs[0]),
        "fake": float(probs[1])
        }
    }