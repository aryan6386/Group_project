import uvicorn
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageFilter
import io
import numpy as np
import traceback

app = FastAPI(title="AI Lung Cancer Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("--- AI Lung Cancer Detection Service (Standardized) ---")


def analyze_xray(image: Image.Image) -> dict:
    try:
        # 1. Standardize
        img = image.convert("L").resize((512, 512))
        arr = np.array(img, dtype=np.float32)
        
        # 2. Lung Field Isolation (exclude borders)
        h, w = arr.shape
        r0, r1 = int(h * 0.15), int(h * 0.85)
        c0, c1 = int(w * 0.10), int(w * 0.90)
        lung_field = arr[r0:r1, c0:c1].copy()
        lh, lw = lung_field.shape
        
        # 3. Difference-of-Gaussians (DoG)
        # Blur 1: Radius 3 (fine detail)
        # Blur 2: Radius 12 (overall structure)
        # This highlights dense masses while ignoring small noise and large structural shadows
        b1 = np.array(Image.fromarray(lung_field.astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=3)), dtype=np.float32)
        b2 = np.array(Image.fromarray(lung_field.astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=12)), dtype=np.float32)
        dog = b1 - b2
        
        # 4. MASKING ANATOMY
        # Spine Mask (center 20%)
        spine_start = int(lw * 0.40)
        spine_end = int(lw * 0.60)
        dog[:, spine_start:spine_end] = 0
        
        # Heart Mask (usually left of spine in PA view, so our left center)
        # Our X-axis for lung_field is 0 to lw. Left lung is 0 to spine_start.
        # Heart is usually in lower-middle left.
        heart_r_s, heart_r_e = int(lh * 0.4), int(lh * 0.8)
        heart_c_s, heart_c_e = int(lw * 0.2), int(lw * 0.45)
        dog[heart_r_s:heart_r_e, heart_c_s:heart_c_e] = 0
        
        # 5. Peak Analysis
        dog_std = float(dog.std())
        if dog_std < 0.1:
            return {"prediction": "Normal", "confidence": 98.0, "score": 0.0}
            
        z_dog = (dog - dog.mean()) / dog_std
        
        # Significant Concentrated Peak (The mass nodule)
        # We look for the absolute maximum peak in the lung fields that remains after masking
        max_peak = float(z_dog.max())
        
        # Focal Score: How much does this peak stand out from the ambient noise?
        # A true mass is an isolated peak. Rib noise is spread out.
        ambient_noise_level = float(np.percentile(z_dog[z_dog > 0], 90)) # 90th percentile of positive values
        focal_score = max_peak - ambient_noise_level
        
        # Decision Score
        # Cancer usually has a very high focal peak compared to anything else in the lung field
        score = (max_peak * 6.0) + (focal_score * 4.0)
        
        print(f"[AI] max_p={max_peak:.2f} ambient={ambient_noise_level:.2f} score={score:.2f}")
        
        # Threshold (Standardized)
        # After masking, normal lung fields should be very clean in DoG space
        THRESHOLD = 30.0
        
        if score >= THRESHOLD:
            conf = min(98.0, 52.0 + (score - THRESHOLD) * 1.2)
            return {"prediction": "Cancer Detected", "confidence": round(conf, 2), "id": "nodule_found"}
        else:
            conf = min(98.0, 52.0 + (THRESHOLD - score) * 2.0)
            return {"prediction": "Normal", "confidence": round(conf, 2), "id": "clean_scan"}
            
    except Exception as e:
        print(f"Algorithm Error: {e}")
        traceback.print_exc()
        raise e


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        content = await file.read()
        image = Image.open(io.BytesIO(content)).convert("RGB")
        result = analyze_xray(image)
        
        c_prob = result["confidence"] if result["prediction"] == "Cancer Detected" else round(100 - result["confidence"], 2)
        n_prob = round(100 - c_prob, 2)
        
        return {
            "prediction": result["prediction"],
            "confidence": result["confidence"],
            "probabilities": {"normal": n_prob, "cancer": c_prob},
            "status": "success",
            "id": result["id"]
        }
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
