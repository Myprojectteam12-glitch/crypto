import logging
import random
from typing import List, Optional
from datetime import datetime, timedelta

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import numpy as np
import time # Import time for use in dynamic sentiment

# --- Configuration ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="NeuroCrypto AI Backend", version="1.0.0")

# Enable CORS for your React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allows frontend to access
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Data Models (UPDATED Sentiment Data) ---

class NewsItem(BaseModel):
    id: int
    title: str
    source: str
    sentiment: str
    time: str

class CoinData(BaseModel):
    id: str
    symbol: str
    name: str
    current_price: float
    price_change_percentage_24h: float

class PredictionPoint(BaseModel):
    date: str
    price: float
    isPrediction: bool = True

class SentimentData(BaseModel):
    """UPDATED: Using numerical types for real-time data."""
    score: int
    label: str
    twitter_vol: float  # Numerical for formatting on frontend
    reddit_growth: float # Numerical for formatting on frontend
    whale_flow: str      # Keep as str for Inflow/Outflow label

# --- Mock Data Stores ---
# Use a tuple of immutable dicts to prevent accidental modification errors
NEWS_DB = (
    {"id": 1, "title": "SEC Approves New Crypto Regulations", "source": "CryptoDaily", "sentiment": "neutral"},
    {"id": 2, "title": "Institutional Inflows Hit Record Highs", "source": "FinanceWeek", "sentiment": "positive"},
    {"id": 3, "title": "Network Congestion Causes Fee Spike", "source": "TechBlock", "sentiment": "negative"},
    {"id": 4, "title": "Major Partnership Announced for DeFi Protocol", "source": "CoinLedger", "sentiment": "positive"},
    {"id": 5, "title": "AI Token Sector Sees 300% Growth", "source": "AI Insider", "sentiment": "positive"},
)

# --- Helper Functions (Sentiment and Prediction) ---

def calculate_lstm_prediction(history_prices: List[float], steps: int = 7) -> List[float]:
    """Simulates an LSTM projection."""
    if not history_prices:
        return []
    
    last_price = history_prices[-1]
    predictions = []
    current_price = last_price
    
    recent_volatility = np.std(history_prices[-30:]) / np.mean(history_prices[-30:]) if len(history_prices) > 30 else 0.05
    
    for i in range(steps):
        drift = 0.001 
        shock = np.random.normal(0, recent_volatility)
        change = current_price * (drift + shock)
        current_price += change
        predictions.append(current_price)
        
    return predictions

def generate_dynamic_sentiment() -> dict:
    """Generates dynamic, numerical sentiment data."""
    
    # 1. Base Score (changes with every request)
    # Use current time/day to add slight bias for a more 'sticky' feeling than pure random
    # Note: Using 'time.time() % 2' to gently shift score without needing coin_id
    base_shift = 5 * (time.time() % 2 - 1) 
    score = random.randint(45, 80) + int(base_shift)
    score = max(35, min(85, score)) # Keep score bounds strict
    
    # 2. Determine Label
    if score > 70:
        label = " Percentage"
    elif score < 40:
        label = " Percentage"
    elif 50 <= score <= 70:
        label = " Percentage"
    elif 40 <= score < 50:
        label = "Market Percentage"
    else:
        label = "Market Percentage"
        
    # 3. Twitter Volume (24h volume in millions, tied to score)
    # Range: 50M to 250M. Scale volume based on the score.
    base_vol = 150000000 
    twitter_vol = base_vol * (1 + (score - 60) / 100) + random.randint(-15000000, 15000000)
    twitter_vol = max(50000000, twitter_vol)

    # 4. Reddit Growth (24h growth percentage, tied to score)
    # Range: -5.0% to +15.0%. Scale growth based on the score.
    reddit_growth = ((score - 50) / 4) + random.uniform(-1.0, 1.0)
    
    # 5. Whale Flow (Determined by score)
    whale_flow = "Outflow" if score < 50 else "Inflow"
    
    return {
        "score": score,
        "label": label,
        "twitter_vol": round(twitter_vol, 0),
        "reddit_growth": round(reddit_growth, 2),
        "whale_flow": whale_flow
    }

# --- API Endpoints ---

@app.get("/")
async def root():
    return {"message": "NeuroCrypto AI API is running"}

@app.get("/api/news", response_model=List[NewsItem])
async def get_news():
    """
    CORRECTED: Properly iterates over a copy of the mock data and adds the 
    dynamic 'time' key to match the NewsItem model.
    """
    updated_news = []
    for i, item_tuple in enumerate(NEWS_DB):
        # Create a mutable dictionary copy from the immutable tuple item
        item = dict(item_tuple) 
        
        # Calculate time_diff in minutes (30m, 90m, 150m, etc.)
        time_diff_minutes = (i * 60) + random.randint(30, 120) 
        
        item["time"] = f"{time_diff_minutes}m ago" 
        
        updated_news.append(item)
    return updated_news

@app.get("/api/sentiment", response_model=SentimentData)
async def get_sentiment(coin_id: str = Query("bitcoin", description="The ID of the coin for simulated sentiment data")):
    """
    UPDATED: Returns dynamic, numerical market sentiment. 
    (The coin_id parameter is accepted but currently ignored in the simulation 
    to keep the helper simple, but it's ready for future coin-specific logic.)
    """
    return generate_dynamic_sentiment()

@app.get("/api/market/{coin_id}")
async def get_market_data(coin_id: str, timeframe: str = "30"):
    """
    Proxies CoinGecko data and appends AI predictions.
    """
    try:
        # Proxy call to CoinGecko
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://api.coingecko.com/api/v3/coins/{coin_id}/market_chart",
                params={
                    "vs_currency": "usd",
                    "days": timeframe,
                    "interval": "daily"
                },
                timeout=10.0
            )
            response.raise_for_status()
            data = response.json()
            
        prices = data.get("prices", [])
        
        if not prices:
            raise HTTPException(status_code=404, detail="No price data found")

        # Format Historical Data
        formatted_history = []
        price_values = []
        
        for timestamp, price in prices:
            date_str = datetime.fromtimestamp(timestamp / 1000).strftime('%b %d')
            formatted_history.append({
                "date": date_str,
                "price": price,
                "isPrediction": False
            })
            price_values.append(price)

        # Generate "AI" Predictions
        prediction_values = calculate_lstm_prediction(price_values)
        
        formatted_predictions = []
        last_date = datetime.now()
        
        for i, pred_price in enumerate(prediction_values):
            next_date = last_date + timedelta(days=i + 1)
            formatted_predictions.append({
                "date": next_date.strftime('%b %d'),
                "price": pred_price,
                "isPrediction": True
            })

        # Calculate Mock Accuracy Metrics based on volatility
        rmse = np.std(price_values) * 0.15
        mae = np.mean(np.abs(np.diff(price_values))) * 5
        
        return {
            "history": formatted_history,
            "prediction": formatted_predictions,
            "current_price": price_values[-1] if price_values else 0,
            "metrics": {
                "rmse": round(rmse, 2),
                "mae": round(mae, 2),
                "accuracy": f"{random.uniform(88.5, 94.2):.1f}%"
            }
        }

    except httpx.RequestError as e:
        logger.error(f"External API Error: {e}")
        raise HTTPException(status_code=503, detail="Market data provider unavailable")
    except Exception as e:
        logger.error(f"Server Error: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")