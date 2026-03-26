"""
Food Recognition Model using Transfer Learning with MobileNetV2
Predicts food items from images and estimates calories
"""

import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing.image import ImageDataGenerator
import numpy as np
from PIL import Image
import pandas as pd
from typing import Tuple, Dict
import os


class FoodRecognitionModel:
    """Food recognition model using MobileNetV2"""
    
    def __init__(self, num_classes: int = 50, input_shape: Tuple = (224, 224, 3)):
        self.num_classes = num_classes
        self.input_shape = input_shape
        self.model = None
        self.nutrition_db = None
        
    def build_model(self):
        """Build transfer learning model with MobileNetV2"""
        # Load pre-trained MobileNetV2
        base_model = MobileNetV2(
            weights='imagenet',
            include_top=False,
            input_shape=self.input_shape
        )
        
        # Freeze base model layers
        base_model.trainable = False
        
        # Add custom classification head
        x = base_model.output
        x = GlobalAveragePooling2D()(x)
        x = Dense(512, activation='relu')(x)
        x = Dropout(0.5)(x)
        x = Dense(256, activation='relu')(x)
        x = Dropout(0.3)(x)
        predictions = Dense(self.num_classes, activation='softmax')(x)
        
        # Create final model
        self.model = Model(inputs=base_model.input, outputs=predictions)
        
        # Compile model
        self.model.compile(
            optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
            loss='categorical_crossentropy',
            metrics=['accuracy', 'top_k_categorical_accuracy']
        )
        
        return self.model
    
    def train(self, train_data_dir: str, validation_data_dir: str, epochs: int = 10):
        """Train the model on food dataset"""
        # Data augmentation for training
        train_datagen = ImageDataGenerator(
            rescale=1./255,
            rotation_range=20,
            width_shift_range=0.2,
            height_shift_range=0.2,
            horizontal_flip=True,
            zoom_range=0.2,
            fill_mode='nearest'
        )
        
        # Only rescaling for validation
        val_datagen = ImageDataGenerator(rescale=1./255)
        
        # Load training data
        train_generator = train_datagen.flow_from_directory(
            train_data_dir,
            target_size=self.input_shape[:2],
            batch_size=32,
            class_mode='categorical'
        )
        
        # Load validation data
        val_generator = val_datagen.flow_from_directory(
            validation_data_dir,
            target_size=self.input_shape[:2],
            batch_size=32,
            class_mode='categorical'
        )
        
        # Train model
        history = self.model.fit(
            train_generator,
            epochs=epochs,
            validation_data=val_generator,
            callbacks=[
                tf.keras.callbacks.EarlyStopping(patience=3, restore_best_weights=True),
                tf.keras.callbacks.ReduceLROnPlateau(factor=0.5, patience=2)
            ]
        )
        
        return history
    
    def save_model(self, path: str):
        """Save trained model"""
        self.model.save(path)
        print(f"Model saved to {path}")
    
    def load_model(self, path: str):
        """Load pre-trained model"""
        self.model = tf.keras.models.load_model(path)
        print(f"Model loaded from {path}")
    
    def load_nutrition_database(self, csv_path: str):
        """Load nutrition database"""
        self.nutrition_db = pd.read_csv(csv_path)
        print(f"Loaded {len(self.nutrition_db)} food items")
    
    def preprocess_image(self, image_path: str) -> np.ndarray:
        """Preprocess image for prediction"""
        img = Image.open(image_path).convert('RGB')
        img = img.resize(self.input_shape[:2])
        img_array = np.array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)
        return img_array
    
    def predict_food(self, image_path: str, top_k: int = 3) -> list:
        """Predict food item from image"""
        if self.model is None:
            raise ValueError("Model not loaded. Call load_model() first.")
        
        # Preprocess image
        img_array = self.preprocess_image(image_path)
        
        # Make prediction
        predictions = self.model.predict(img_array, verbose=0)[0]
        
        # Get top-k predictions
        top_indices = np.argsort(predictions)[-top_k:][::-1]
        
        results = []
        for idx in top_indices:
            results.append({
                'class_id': int(idx),
                'confidence': float(predictions[idx])
            })
        
        return results
    
    def get_nutrition_info(self, food_name: str) -> Dict:
        """Get nutrition information for a food item"""
        if self.nutrition_db is None:
            raise ValueError("Nutrition database not loaded")
        
        # Search for food in database (case-insensitive)
        food_row = self.nutrition_db[
            self.nutrition_db['food_name'].str.lower() == food_name.lower()
        ]
        
        if food_row.empty:
            # Return estimated values if not found
            return {
                'food_name': food_name,
                'serving_size': '1 serving',
                'calories': 200,  # Average estimate
                'protein_g': 10,
                'carbs_g': 30,
                'fat_g': 5,
                'category': 'Unknown'
            }
        
        return food_row.iloc[0].to_dict()
    
    def estimate_calories(self, image_path: str) -> Dict:
        """Complete pipeline: predict food and get nutrition info"""
        # Predict food
        predictions = self.predict_food(image_path, top_k=1)
        
        # Map class ID to food name (you'll need a class mapping)
        # For now, using a simple mapping based on nutrition DB
        class_id = predictions[0]['class_id']
        confidence = predictions[0]['confidence']
        
        # Get food name from nutrition database
        if class_id < len(self.nutrition_db):
            food_info = self.nutrition_db.iloc[class_id].to_dict()
            food_info['confidence'] = confidence
        else:
            food_info = {
                'food_name': f'Unknown Food (ID: {class_id})',
                'calories': 200,
                'protein_g': 10,
                'carbs_g': 30,
                'fat_g': 5,
                'confidence': confidence
            }
        
        return food_info


# Food classes mapping (top 50 common foods)
FOOD_CLASSES = [
    'oatmeal', 'brown_rice', 'quinoa', 'bread', 'chicken_breast',
    'fish', 'eggs', 'lentils', 'tofu', 'yogurt',
    'milk', 'paneer', 'broccoli', 'spinach', 'carrots',
    'sweet_potato', 'tomatoes', 'bell_peppers', 'cucumber', 'apple',
    'banana', 'orange', 'berries', 'watermelon', 'papaya',
    'almonds', 'walnuts', 'peanuts', 'cashews', 'avocado',
    'salmon', 'chickpeas', 'beans', 'cottage_cheese', 'mushrooms',
    'cauliflower', 'green_beans', 'roti', 'dal', 'idli',
    'dosa', 'upma', 'poha', 'rajma', 'curd',
    'sprouts', 'salad', 'sandwich', 'pizza', 'burger'
]


def create_model(num_classes: int = 50) -> FoodRecognitionModel:
    """Factory function to create and build model"""
    model = FoodRecognitionModel(num_classes=num_classes)
    model.build_model()
    return model


if __name__ == "__main__":
    # Example usage
    print("Creating food recognition model...")
    
    # Create model
    food_model = create_model(num_classes=len(FOOD_CLASSES))
    
    # Display model summary
    food_model.model.summary()
    
    # Save model architecture
    print("\nModel created successfully!")
    print(f"Total classes: {len(FOOD_CLASSES)}")
    print("Ready for training with food dataset")
