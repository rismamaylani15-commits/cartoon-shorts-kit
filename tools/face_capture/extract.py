"""Optional human face reference: run MediaPipe Face Landmarker over a video of a performer and save the RAW track.

    pip install mediapipe opencv-python
    python tools/face_capture/extract.py performer.mp4 out/face_raw.json [--landmarks]

Writes {fps, model, frames: [{t, blendshapes: {52 names: 0-1} | null, matrix: [16] | null, landmarks?: [[x,y,z] x 478]}]}.
A frame with no face keeps null (kit/face/mediapipe.ts retargetTrack holds the last pose there).
The raw file is the record of the take: never edit it. kit/face/mediapipe.ts retargets a cleaned copy onto the cartoon rig.
Only the blendshape coefficients and the head matrix drive the character; the 478 landmarks are kept for inspection only,
because copying human proportions onto the cartoon face would break its design.
"""
import argparse, json, os, sys, urllib.request

MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("out")
    ap.add_argument("--model", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "face_landmarker.task"))
    ap.add_argument("--landmarks", action="store_true", help="also store the 478 landmarks (large file)")
    a = ap.parse_args()
    import cv2, mediapipe as mp
    from mediapipe.tasks.python import BaseOptions, vision
    if not os.path.exists(a.model):
        print("downloading", MODEL_URL); urllib.request.urlretrieve(MODEL_URL, a.model)
    opts = vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=a.model), running_mode=vision.RunningMode.VIDEO,
        num_faces=1, output_face_blendshapes=True, output_facial_transformation_matrixes=True)
    cap = cv2.VideoCapture(a.video)
    if not cap.isOpened(): sys.exit(f"cannot open {a.video}")
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    frames, i, found = [], 0, 0
    with vision.FaceLandmarker.create_from_options(opts) as lm:
        while True:
            ok, img = cap.read()
            if not ok: break
            t = i / fps
            res = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(img, cv2.COLOR_BGR2RGB)), int(t * 1000))
            fr = {"t": round(t, 4), "blendshapes": None, "matrix": None}
            if res.face_blendshapes:
                found += 1
                fr["blendshapes"] = {c.category_name: round(float(c.score), 4) for c in res.face_blendshapes[0] if c.category_name != "_neutral"}
                # MediaPipe gives a row-major 4x4; store it column-major (the order three.js and kit/face/mediapipe.ts read)
                fr["matrix"] = [round(float(v), 6) for v in res.facial_transformation_matrixes[0].T.flatten()]
                if a.landmarks: fr["landmarks"] = [[round(p.x, 5), round(p.y, 5), round(p.z, 5)] for p in res.face_landmarks[0]]
            frames.append(fr); i += 1
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    json.dump({"fps": fps, "model": os.path.basename(a.model), "frames": frames}, open(a.out, "w"))
    print(f"{i} frames, face found in {found} ({100 * found / max(1, i):.0f} %) -> {a.out}")
    if found == 0: print("WARNING: no face found: check the video before using this take")

if __name__ == "__main__":
    main()
