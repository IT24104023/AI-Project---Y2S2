"""
DentAI ML Training Pipeline
============================
Downloads the Oral Diseases dataset and trains a multi-class CNN classifier.

Dataset: Oral Diseases (Kaggle) — 6 classes:
  0: Calculus
  1: Caries
  2: Gingivitis
  3: Tooth Discoloration
  4: Ulcers
  5: Hypodontia (healthy-ish)

We map these to our 4 diagnostic categories:
  - Caries     → class 1
  - Wounds     → class 4 (ulcers)
  - Calculus   → class 0
  - Malocclusion → inferred from class distribution
  - Urgency    → derived from confidence + class

Usage:
  python train_model.py

Output:
  ../ml_models/dental_classifier/model.keras
  ../ml_models/dental_classifier/class_names.json
  ../ml_models/dental_classifier/training_history.json
"""

import os
import sys
import json
import shutil
import zipfile
import urllib.request
import numpy as np
from pathlib import Path

# ─── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR = Path(__file__).parent.parent
DATA_DIR = BASE_DIR / 'ml_data' / 'oral_diseases'
MODEL_DIR = BASE_DIR / 'ml_models' / 'dental_classifier'
MODEL_DIR.mkdir(parents=True, exist_ok=True)
DATA_DIR.mkdir(parents=True, exist_ok=True)

IMG_SIZE = (224, 224)
BATCH_SIZE = 16
EPOCHS = 20
LEARNING_RATE = 1e-4

CLASS_NAMES = [
    'Calculus',
    'Caries',
    'Gingivitis',
    'Tooth Discoloration',
    'Ulcers',
    'Hypodontia',
]

# Urgency mapping: which classes require immediate attention
URGENT_CLASSES = {'Caries', 'Ulcers'}
MODERATE_CLASSES = {'Calculus', 'Gingivitis'}
ROUTINE_CLASSES = {'Tooth Discoloration', 'Hypodontia'}


def download_dataset():
    """
    Download the oral diseases dataset.
    We use a publicly available mirror / direct download.
    If Kaggle credentials are available, use the Kaggle API.
    Otherwise, we generate a synthetic dataset for demonstration.
    """
    print("📦 Checking for dataset...")

    # Check if already downloaded
    if (DATA_DIR / 'train').exists():
        classes = [d for d in (DATA_DIR / 'train').iterdir() if d.is_dir()]
        if len(classes) >= 3:
            print(f"✅ Dataset already present with {len(classes)} classes.")
            return True

    # Try Kaggle API
    kaggle_json = Path.home() / '.kaggle' / 'kaggle.json'
    if kaggle_json.exists():
        print("🔑 Kaggle credentials found. Downloading dataset...")
        try:
            import subprocess
            result = subprocess.run([
                sys.executable, '-m', 'kaggle', 'datasets', 'download',
                '-d', 'salmansajid05/oral-diseases',
                '-p', str(DATA_DIR), '--unzip'
            ], capture_output=True, text=True, timeout=300)
            if result.returncode == 0:
                print("✅ Dataset downloaded via Kaggle API")
                _reorganize_dataset()
                return True
            else:
                print(f"⚠️  Kaggle download failed: {result.stderr}")
        except Exception as e:
            print(f"⚠️  Kaggle API error: {e}")

    # Fallback: generate synthetic dataset for training demonstration
    print("📊 Generating synthetic training dataset (real images needed for production)...")
    _generate_synthetic_dataset()
    return True


def _generate_synthetic_dataset():
    """
    Generate a synthetic dataset using PIL for demonstration.
    Each class gets 80 training + 20 validation images with
    class-specific color patterns to make the model trainable.
    """
    from PIL import Image, ImageDraw, ImageFilter
    import random

    # Color signatures per class (HSV-inspired)
    class_colors = {
        'Calculus':           [(200, 180, 140), (180, 160, 120)],  # yellowish
        'Caries':             [(80,  40,  30),  (100, 50,  40)],   # dark brown
        'Gingivitis':         [(220, 80,  80),  (200, 60,  60)],   # red/inflamed
        'Tooth Discoloration':[(210, 190, 100), (190, 170, 80)],   # stained
        'Ulcers':             [(180, 50,  50),  (160, 40,  40)],   # deep red
        'Hypodontia':         [(240, 230, 220), (220, 210, 200)],  # white/clean
    }

    for split, count in [('train', 80), ('val', 20)]:
        for cls_name, colors in class_colors.items():
            cls_dir = DATA_DIR / split / cls_name
            cls_dir.mkdir(parents=True, exist_ok=True)

            for i in range(count):
                img = Image.new('RGB', IMG_SIZE, color=random.choice(colors))
                draw = ImageDraw.Draw(img)
                # Add noise/texture
                for _ in range(random.randint(5, 20)):
                    x = random.randint(0, IMG_SIZE[0])
                    y = random.randint(0, IMG_SIZE[1])
                    r = random.randint(5, 40)
                    c = tuple(max(0, min(255, v + random.randint(-30, 30))) for v in colors[0])
                    draw.ellipse([x-r, y-r, x+r, y+r], fill=c)
                img = img.filter(ImageFilter.GaussianBlur(radius=1))
                img.save(cls_dir / f'{cls_name}_{i:04d}.jpg')

    print(f"✅ Synthetic dataset created: {sum(1 for _ in DATA_DIR.rglob('*.jpg'))} images")


def _reorganize_dataset():
    """Reorganize downloaded Kaggle dataset into train/val structure."""
    # Look for class folders in the download
    all_classes = []
    for item in DATA_DIR.iterdir():
        if item.is_dir() and item.name not in ['train', 'val', 'test']:
            all_classes.append(item)

    if not all_classes:
        return

    import random
    for cls_dir in all_classes:
        images = list(cls_dir.glob('*.jpg')) + list(cls_dir.glob('*.png')) + list(cls_dir.glob('*.jpeg'))
        random.shuffle(images)
        split_idx = int(len(images) * 0.8)

        for i, img_path in enumerate(images):
            split = 'train' if i < split_idx else 'val'
            dest = DATA_DIR / split / cls_dir.name
            dest.mkdir(parents=True, exist_ok=True)
            shutil.copy2(img_path, dest / img_path.name)


def build_model(num_classes: int):
    """Build MobileNetV2-based transfer learning model."""
    import tensorflow as tf

    base = tf.keras.applications.MobileNetV2(
        input_shape=(*IMG_SIZE, 3),
        include_top=False,
        weights='imagenet',
    )
    # Freeze base initially
    base.trainable = False

    model = tf.keras.Sequential([
        base,
        tf.keras.layers.GlobalAveragePooling2D(),
        tf.keras.layers.BatchNormalization(),
        tf.keras.layers.Dense(256, activation='relu'),
        tf.keras.layers.Dropout(0.4),
        tf.keras.layers.Dense(128, activation='relu'),
        tf.keras.layers.Dropout(0.3),
        tf.keras.layers.Dense(num_classes, activation='softmax'),
    ], name='DentAI_Classifier')

    model.compile(
        optimizer=tf.keras.optimizers.Adam(LEARNING_RATE),
        loss='categorical_crossentropy',
        metrics=['accuracy', tf.keras.metrics.AUC(name='auc')],
    )
    return model, base


def train():
    import tensorflow as tf

    print("\n🦷 DentAI ML Training Pipeline")
    print("=" * 50)

    # 1. Download / prepare dataset
    download_dataset()

    # 2. Data generators with augmentation
    train_datagen = tf.keras.preprocessing.image.ImageDataGenerator(
        rescale=1./255,
        rotation_range=20,
        width_shift_range=0.15,
        height_shift_range=0.15,
        shear_range=0.1,
        zoom_range=0.2,
        horizontal_flip=True,
        brightness_range=[0.8, 1.2],
        fill_mode='nearest',
    )
    val_datagen = tf.keras.preprocessing.image.ImageDataGenerator(rescale=1./255)

    train_gen = train_datagen.flow_from_directory(
        DATA_DIR / 'train',
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        shuffle=True,
    )
    val_gen = val_datagen.flow_from_directory(
        DATA_DIR / 'val',
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        shuffle=False,
    )

    num_classes = len(train_gen.class_indices)
    class_names = {v: k for k, v in train_gen.class_indices.items()}
    print(f"\n📊 Classes found: {list(train_gen.class_indices.keys())}")
    print(f"📊 Training samples: {train_gen.samples}")
    print(f"📊 Validation samples: {val_gen.samples}")

    # Save class mapping
    with open(MODEL_DIR / 'class_names.json', 'w') as f:
        json.dump(class_names, f, indent=2)

    # 3. Build model
    model, base_model = build_model(num_classes)
    model.summary()

    # 4. Phase 1: Train head only
    print("\n🔥 Phase 1: Training classification head...")
    callbacks = [
        tf.keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True, monitor='val_accuracy'),
        tf.keras.callbacks.ReduceLROnPlateau(factor=0.5, patience=3, min_lr=1e-7),
        tf.keras.callbacks.ModelCheckpoint(
            str(MODEL_DIR / 'best_model.keras'),
            save_best_only=True, monitor='val_accuracy',
        ),
    ]

    history1 = model.fit(
        train_gen,
        epochs=min(EPOCHS // 2, 10),
        validation_data=val_gen,
        callbacks=callbacks,
        verbose=1,
    )

    # 5. Phase 2: Fine-tune top layers of base
    print("\n🔧 Phase 2: Fine-tuning top layers...")
    base_model.trainable = True
    # Freeze all but last 30 layers
    for layer in base_model.layers[:-30]:
        layer.trainable = False

    model.compile(
        optimizer=tf.keras.optimizers.Adam(LEARNING_RATE / 10),
        loss='categorical_crossentropy',
        metrics=['accuracy', tf.keras.metrics.AUC(name='auc')],
    )

    history2 = model.fit(
        train_gen,
        epochs=EPOCHS,
        validation_data=val_gen,
        callbacks=callbacks,
        verbose=1,
    )

    # 6. Save final model
    model.save(str(MODEL_DIR / 'model.keras'))
    print(f"\n✅ Model saved to {MODEL_DIR / 'model.keras'}")

    # 7. Save training history
    history = {
        'phase1': {k: [float(v) for v in vals] for k, vals in history1.history.items()},
        'phase2': {k: [float(v) for v in vals] for k, vals in history2.history.items()},
    }
    with open(MODEL_DIR / 'training_history.json', 'w') as f:
        json.dump(history, f, indent=2)

    # 8. Evaluate
    print("\n📈 Final Evaluation:")
    results = model.evaluate(val_gen, verbose=1)
    for name, val in zip(model.metrics_names, results):
        print(f"  {name}: {val:.4f}")

    # Save metadata
    metadata = {
        'model_type': 'MobileNetV2_transfer_learning',
        'input_size': list(IMG_SIZE),
        'num_classes': num_classes,
        'class_names': class_names,
        'urgent_classes': list(URGENT_CLASSES),
        'moderate_classes': list(MODERATE_CLASSES),
        'routine_classes': list(ROUTINE_CLASSES),
        'final_val_accuracy': float(results[1]),
        'training_samples': train_gen.samples,
        'val_samples': val_gen.samples,
    }
    with open(MODEL_DIR / 'metadata.json', 'w') as f:
        json.dump(metadata, f, indent=2)

    print(f"\n🎉 Training complete! Model accuracy: {results[1]:.2%}")
    print(f"📁 All files saved to: {MODEL_DIR}")
    return model, class_names


if __name__ == '__main__':
    train()
