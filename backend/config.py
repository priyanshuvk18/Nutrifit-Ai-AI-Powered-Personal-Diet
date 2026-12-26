from pydantic_settings import BaseSettings
from typing import List, Optional
from pathlib import Path

# Get the absolute path to the .env file in the project root
ENV_FILE = Path(__file__).resolve().parent.parent / ".env"


# Project Root
ROOT_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "NutriFit AI"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # Database
    DATABASE_NAME: str = "nutrifit_db"
    SQLITE_DATABASE_PATH: str = str(ROOT_DIR / "data" / "nutrifit.db")

    # OpenAI
    OPENAI_API_KEY: Optional[str] = None

    # Gemini
    GEMINI_API_KEY: Optional[str] = None

    # Tesseract
    TESSERACT_CMD: Optional[str] = None

    # File Upload
    MAX_FILE_SIZE_MB: int = 10
    UPLOAD_DIR: str = str(ROOT_DIR / "uploads")
    ALLOWED_EXTENSIONS: list = ["pdf", "png", "jpg", "jpeg"]

    # Model Paths
    DIABETES_MODEL_PATH: str = str(ROOT_DIR / "models" / "diabetes_model.pkl")
    HYPERTENSION_MODEL_PATH: str = str(ROOT_DIR / "models" / "hypertension_model.pkl")
    THYROID_MODEL_PATH: str = str(ROOT_DIR / "models" / "thyroid_model.pkl")
    OBESITY_MODEL_PATH: str = str(ROOT_DIR / "models" / "obesity_model.pkl")
    FOOD_RECOGNITION_MODEL_PATH: str = str(ROOT_DIR / "models" / "food_recognition_model.h5")

    # Vector Database
    FAISS_INDEX_PATH: str = str(ROOT_DIR / "data" / "faiss_index")
    NUTRITION_DATA_PATH: str = str(ROOT_DIR / "data" / "nutrition_dataset.csv")

    # CORS
    FRONTEND_URL: str = "http://localhost:3000"
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    @property
    def cors_origins_list(self) -> List[str]:
        origins = [o.strip().rstrip("/") for o in self.CORS_ORIGINS.split(",") if o.strip()]
        frontend = self.FRONTEND_URL.strip().rstrip("/")
        if frontend and frontend not in origins:
            origins.append(frontend)
        return origins

    class Config:
        env_file = str(ENV_FILE)
        case_sensitive = True


settings = Settings()
