# Product Return Prediction

**An end-to-end machine learning web application that predicts whether an e-commerce order will be returned, before it ships.**

**Developed by:** Deepak A
**College:** Panimalar Engineering College


## 1. Project overview

### The problem
Returns are one of the biggest costs for an online marketplace. Every returned order means reverse shipping, inspection, repackaging and a refund. If a business can tell **in advance** which orders are likely to be returned, it can take action early, for example by checking product quality, confirming the address or adjusting delivery.

### The solution
This project trains a machine learning model on about 12,000 past orders (about 30% were returned) and serves it through a web application:

1. A user enters the details of an order in a form.
2. The page sends them to a Python backend.
3. The backend runs the trained model and returns the probability of a return.
4. The page shows the result as a risk gauge (Low, Medium or High).

### Result at a glance

| Item | Value |
|---|---|
| Problem type | Binary classification (returned or not returned) |
| Final model | Logistic Regression |
| Accuracy | 85.6% |
| Precision | 71.9% |
| Recall | 86.2% |
| F1 score | 78.4% |
| Decision threshold | 0.5 |

Recall is high (86.2%), which means the model catches most of the orders that really get returned. That matters for this problem because missing a risky order is costly.

---

## 2. How the system works

```
   BROWSER (Frontend)                     PYTHON (Backend)
   HTML + CSS + JavaScript                FastAPI
   http://localhost:5500                  http://localhost:8000
  ┌──────────────────────┐   POST      ┌──────────────────────────┐
  │  Order form          │  /predict   │  1. Validate input       │
  │  Risk gauge          │ ──────────► │  2. Engineer features    │
  │  Metrics + charts    │             │  3. Scale + encode       │
  │                      │ ◄────────── │  4. Run trained model    │
  └──────────────────────┘ probability └────────────┬─────────────┘
                                                    │ loads
                                                    ▼
                                         artifacts/model_data.joblib
```

The frontend only displays things. All prediction logic runs in the backend. Both must be running at the same time.

### What happens when you click Predict

1. `app.js` reads and validates the form values.
2. `api.js` sends them to `POST /predict`.
3. `schemas.py` checks the data types and ranges.
4. `model.py` creates two engineered features (`total_support_contacts` and `log_price`), fills missing values, scales the numbers and one-hot encodes the categories.
5. The Logistic Regression model outputs a probability.
6. The page draws the gauge. Risk levels are **Low** below 30%, **Medium** from 30% to 60%, and **High** from 60% upward.

---

## 3. Technologies used

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript, Fetch API, SVG |
| Backend | Python 3.11+, FastAPI, Uvicorn, Pydantic |
| Machine learning | scikit-learn, XGBoost, pandas, NumPy, joblib |
| Analysis | Jupyter Notebook, matplotlib, seaborn |
| Tools | VS Code, Python virtual environment (`.venv`) |

---

## 4. Folder structure

```
Product_return_prediction/
├── artifacts/
│   └── model_data.joblib          Saved model, scaler and metadata
├── backend/
│   ├── main.py                    FastAPI app and endpoints
│   ├── model.py                   Preprocessing and prediction logic
│   └── schemas.py                 Input and output validation
├── dataset/
│   ├── returns_dataset.csv        Raw data (about 12,000 orders)
│   └── cleaned_returns.csv        Cleaned data
├── frontend/                      HTML, CSS and JS web interface
│   ├── index.html
│   ├── css/styles.css
│   ├── js/api.js
│   ├── js/app.js
│   
├── product_return_prediction.ipynb  Full analysis and model training
├── pyproject.toml                 Python dependency list
└── README.md                      This file
```

---

## 5. Backend API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Check that the server is alive. Returns `{"status":"ok"}` |
| GET | `/model-info` | Model name, metrics and feature importance |
| POST | `/predict` | Takes order details, returns the return probability |
| GET | `/docs` | Interactive API page (Swagger) for testing |

### Example response from `/predict`
```json
{
  "return_probability": 0.0528,
  "predicted_returned": false,
  "risk_level": "Low"
}
```

### Input fields (24)
Product category, sub-category, brand, price, discount, rating, review count, fragile, warranty, product / category / brand return rates, defect rate, seller rating, seller return rate, fulfillment type, payment method, quantity, shipping distance, delayed delivery, wishlist, page views, support calls and chat interactions.

---

## 6. Machine learning workflow (in the notebook)

1. **Business framing:** why return prediction matters.
2. **Exploratory data analysis:** distributions, return rate and relationships.
3. **Cleaning:** missing values, outliers and inconsistent text such as `"marketplace fulfilled "`.
4. **Feature engineering:** combined support calls and chats, log-transformed price.
5. **Preprocessing:** median imputation, standard scaling and one-hot encoding.
6. **Handling imbalance:** only about 30% of orders are returns.
7. **Model comparison:** several classifiers trained and compared.
8. **Evaluation:** classification report and confusion matrix, not just accuracy.
9. **Saving:** the best model, scaler and column list stored in `model_data.joblib`.


## 7. Author

**Deepak A**
Panimalar Engineering College
