# NutriFit AI - Personal Diet & Fitness Planner 🏥💪

AI-powered healthcare web application that analyzes medical reports and generates personalized diet and fitness plans using cutting-edge OCR, NLP, and LLM technology.

## 🌟 Features

### 🤖 Core Features

#### 1. **Medical Report Analysis with OCR**
- Upload PDF or image medical reports
- Automatic text extraction using Tesseract OCR
- Intelligent health metric extraction (Glucose, Cholesterol, BP, BMI, etc.)
- Risk level assessment with color-coded indicators
- Historical report tracking

#### 2. **AI-Powered Personalized Plans**
- **Diet Plans**: 7-day customized meal plans with recipes
- **Workout Plans**: Exercise routines tailored to fitness level and goals
- Based on medical data, user profile, and health goals
- Powered by OpenAI GPT-4

#### 3. **RAG-Based Health Chatbot**
- Conversational AI health assistant
- Retrieval-Augmented Generation using FAISS vector database
- Grounded in verified health guidelines
- Safety filters to prevent medical advice/diagnoses

#### 4. **Food Recognition & Calorie Tracking**
- Upload food images for AI-powered recognition
- Automatic calorie and macro estimation
- Manual food search in nutrition database
- Daily meal logging with summary stats
- Track breakfast, lunch, dinner, and snacks

#### 5. **User Profile Management**
- Comprehensive profile with health info (age, height, weight)
- BMI calculation and ideal weight range
- Daily calorie target based on activity level and goals
- Edit profile with real-time updates

#### 6. **Admin Dashboard**
- System-wide statistics and analytics
- User management (view, toggle admin, delete)
- Report monitoring with risk filtering
- Health metrics averages
- Top logged foods analysis
- Role-based access control

### Tech Stack

**Frontend:**
- HTML5, CSS3, JavaScript (Vanilla)
- Modern gradient UI design
- Responsive layout
- Chart.js for visualizations

**Backend:**
- Python 3.10+
- FastAPI (REST API)
- MongoDB (Database)
- JWT Authentication

**AI/ML:**
- OpenAI GPT-4 (Plan generation)
- Tesseract OCR (Document processing)
- FAISS (Vector database for RAG)
- Sentence Transformers (Embeddings)

## 📦 Installation

### Prerequisites

1. **Python 3.10+**
2. **MongoDB** (local or Atlas)
3. **Tesseract OCR**
   - Windows: Download from https://github.com/UB-Mannheim/tesseract/wiki
   - Add to PATH or set in `.env`
4. **OpenAI API Key**

### Setup Steps

#### 1. Clone/Download the Project

```bash
cd "AI-Powered Personal Diet"
```

#### 2. Create Virtual Environment

```bash
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Linux/Mac)
source venv/bin/activate
```

#### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

#### 4. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Application Settings
APP_NAME=NutriFit AI
DEBUG=True

# Security
SECRET_KEY=your-super-secret-key-change-this
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Database
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=nutrifit_db

# OpenAI API
OPENAI_API_KEY=sk-your-actual-openai-api-key-here

# Tesseract OCR (Windows example)
TESSERACT_CMD=C:\\Program Files\\Tesseract-OCR\\tesseract.exe

# File Upload
MAX_FILE_SIZE_MB=10
UPLOAD_DIR=./uploads

# CORS
FRONTEND_URL=http://localhost:5500
```

#### 5. Start MongoDB

```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas cloud database
```

## 🚀 Running the Application

### Start Backend Server

```bash
# Run from the root directory (AI-Powered Personal Diet)
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8001
```

The API will be available at: `http://localhost:8001`
API Documentation: `http://localhost:8001/docs`


### Start Frontend

#### Option 1: Using Live Server (Recommended)
1. Install "Live Server" extension in VS Code
2. Right-click on `frontend/index.html`
3. Select "Open with Live Server"

#### Option 2: Using Python HTTP Server
```bash
cd frontend
python -m http.server 5500
```

Access the app at: `http://localhost:5500`

## 📱 Usage Guide

### 1. Register Account
- Navigate to `http://localhost:5500`
- Click "Register" and fill in your details
- Provide age, height, weight for BMI calculations

### 2. Upload Medical Report
- Login to your account
- Click "Upload Report"
- Upload PDF or image of medical report
- AI will extract health metrics automatically

### 3. View Health Analysis
- See extracted metrics in table format
- View abnormal value flags
- Check overall risk level (low/medium/high)
- Read AI-generated recommendations

### 4. Generate Personalized Plans
- Click "Generate Diet & Workout Plan"
- AI creates 7-day customized plans based on:
  - Your health metrics
  - Detected conditions (diabetes, hypertension, etc.)
  - Personal goals (weight loss/gain/maintenance)
  - Activity level

### 5. Chat with AI Assistant
- Go to "AI Assistant" page
- Ask nutrition and fitness questions
- Get evidence-based responses with safety filters

## 📊 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token
- `GET /auth/me` - Get current user info

### Health
- `POST /upload-report` - Upload medical report
- `GET /reports` - Get all user reports
- `GET /reports/{id}` - Get specific report
- `POST /generate-plan` - Generate diet & workout plans
- `GET /plans` - Get all user plans
- `POST /chatbot` - Chat with AI assistant

## 🔧 Project Structure

```
AI-Powered Personal Diet/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── config.py               # Configuration settings
│   ├── database.py             # MongoDB connection
│   ├── schemas.py              # Pydantic models
│   ├── auth.py                 # JWT authentication
│   ├── routers/
│   │   ├── auth.py            # Auth endpoints
│   │   └── health.py          # Health endpoints
│   ├── ocr/
│   │   └── medical_ocr.py     # OCR & extraction
│   ├── ml/
│   │   ├── plan_generator.py # Diet/workout generation
│   │   └── rag_chatbot.py    # RAG chatbot
│   └── utils/
│       └── health_analyzer.py # Risk scoring
├── frontend/
│   ├── index.html             # Login/Register page
│   ├── css/
│   │   └── style.css          # Global styles
│   ├── js/
│   │   ├── config.js          # API configuration
│   │   ├── auth.js            # Authentication logic
│   │   ├── dashboard.js       # Dashboard logic
│   │   ├── upload.js          # Upload logic
│   │   └── chatbot.js         # Chatbot logic
│   └── pages/
│       ├── dashboard.html     # Dashboard
│       ├── upload.html        # Upload page
│       └── chatbot.html       # Chatbot page
├── data/                      # FAISS index & datasets
├── models/                    # ML models (future)
├── uploads/                   # Uploaded reports
├── requirements.txt           # Python dependencies
├── .env.example              # Environment template
└── README.md                 # This file
```

## 🧪 Testing

To run the automated tests, execute the following command from the root directory:

```bash
pytest
```

### Sample Medical Report Values
Test with a PDF/image containing:
```
Fasting Glucose: 110 mg/dL
HbA1c: 5.8%
Total Cholesterol: 210 mg/dL
HDL: 45 mg/dL
LDL: 130 mg/dL
Triglycerides: 160 mg/dL
Blood Pressure: 135/85 mmHg
TSH: 3.5 mIU/L
Vitamin D: 25 ng/mL
```

## 🚨 Important Notes

### Safety & Disclaimers
- This is an educational/prototype application
- **NOT for clinical diagnosis or treatment**
- Always consult qualified healthcare professionals
- Chatbot has safety filters to avoid medical prescriptions
- AI-generated plans are suggestions, not medical advice

### OpenAI API Costs
- Plan generation uses GPT-4 (~$0.03-0.06 per plan)
- Chatbot uses GPT-3.5-turbo (~$0.002 per message)
- Monitor your OpenAI usage dashboard

### Data Privacy
- Medical reports stored locally in `uploads/` folder
- MongoDB stores extracted metrics (not full report text)
- Use secure MongoDB connection in production
- Add authentication middleware in production

## 🌐 Deployment

### Deploy Backend to Render/Railway

1. Create `Procfile`:
```
web: uvicorn backend.main:app --host 0.0.0.0 --port $PORT
```

2. Set environment variables in platform
3. Use MongoDB Atlas for production database

### Deploy Frontend to Vercel/Netlify

1. Update `API_BASE_URL` in `frontend/js/config.js`
2. Deploy `frontend/` folder
3. Set up CORS in backend for production domain

## 🤝 Contributing

This is a hackathon project. Feel free to:
- Add more health metrics extraction patterns
- Improve UI/UX design
- Add more ML models for condition detection
- Implement food calorie recognition (mentioned in original spec)

## 📝 License

MIT License - Educational/Portfolio Project

## 👨‍💻 Author

Built with ❤️ using FastAPI, OpenAI GPT-4, and modern web technologies.

---

### Need Help?

- Check backend logs for API errors
- Verify MongoDB is running
- Ensure OpenAI API key is valid
- Check Tesseract installation path
- See API docs at `/docs` endpoint

**Happy Health Tracking! 🏥💚**
