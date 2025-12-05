import numpy as np
from PIL import Image
import os
import time  
from Eigen import svd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", ".."))
DATA_FOLDER = os.path.join(ROOT_DIR, "data", "covers")

EIGEN_VECTOR_COUNT = 100
preprocessMean = 0

def preprocessData():
    print("\n" + "="*50)
    print("MEMULAI PREPROCESSING GAMBAR (PCA)")
    print("="*50)
    
    start_time = time.time()
    vectors = []
    
    if not os.path.exists(DATA_FOLDER):
        print(f"Folder {DATA_FOLDER} tidak ditemukan!")
        return None, None

    files = [f for f in os.listdir(DATA_FOLDER) if f.endswith(".jpg")]
    total_files = len(files)
    print(f"Ditemukan {total_files} gambar di folder '{DATA_FOLDER}'")

    print("🔄  Tahap 1/4: Membaca & Konversi Gambar ke Vektor...")
    for i, file in enumerate(files):
        path = os.path.join(DATA_FOLDER, file)
        
        m = _imageToMatrix(path)
        gs = _convertToGrayscale(m)
        v = _matrixToVector(gs)
        vectors.append(v)
        
        if (i + 1) % 50 == 0 or (i + 1) == total_files:
            print(f"    ➡️  [Progress] Memproses gambar {i + 1}/{total_files}...")

    print(f"🔄  Tahap 2/4: Menghitung Mean & Normalisasi Data ({len(vectors)} vektor)...")
    global preprocessMean
    preprocessMean = _meanVector(vectors)
    normalizedData = _normalizeData(vectors)
    print("Normalisasi selesai.")

    print(f"🔄  Tahap 3/4: Menghitung SVD/PCA (k={EIGEN_VECTOR_COUNT})...")
    pca_start = time.time()
    
    pca = _pca(normalizedData, EIGEN_VECTOR_COUNT)
    
    pca_duration = time.time() - pca_start
    print(f"  SVD selesai dalam {pca_duration:.2f} detik.")

    print("🔄  Tahap 4/4: Memproyeksikan Dataset ke Ruang Eigen...")
    eigens = _eigenSampul(pca, normalizedData, EIGEN_VECTOR_COUNT)
    
    total_duration = time.time() - start_time
    print("="*50)
    print(f"PREPROCESSING SELESAI TOTAL ({total_duration:.2f} detik)")
    print("="*50 + "\n")
    
    return pca, eigens


def _imageToMatrix(imagePath):
    try:
        img = Image.open(imagePath)
        m = np.array(img)
        return m
    except FileNotFoundError:
        print(f"File tidak ditemukan: {imagePath}")
        return None
        
# Mengubah matrix menjadi grayscale
def _convertToGrayscale(matrix: np.ndarray):
    if matrix.ndim == 2:
        return matrix
    r = matrix[:, :, 0].astype(np.float32)
    g = matrix[:, :, 1].astype(np.float32)
    b = matrix[:, :, 2].astype(np.float32)

    gs = 0.2126*r + 0.7152*g + 0.0722*b
    return gs.astype(np.uint8)


# Mengubah matrix menjadi vektor kolom
def _matrixToVector(matrix: np.ndarray):
    return matrix.reshape(matrix.size, 1, order = 'F')


# Normalisasi data
def _normalizeData(vectors):    
    print("Melakukan pengurangan Mean pada setiap vektor...")
    normalizedVectors = []
    for vector in vectors:
        normalizedVectors.append(vector.astype(np.float32) - preprocessMean)
    return np.hstack(normalizedVectors)

def _meanVector(vectors):
    print("Menghitung vektor rata-rata (Mean Vector)...")
    n = len(vectors)
    if n == 0: return 0
    size = vectors[0].shape[0]
    sum = np.zeros((size, 1), dtype=np.float32)
    
    for vector in vectors:
        sum += vector
    return sum/n
        
        
# Hitung PCA dengan SVD
def _pca(matrix: np.ndarray, k):
    u, _, _ = svd(matrix, k)
    return u

    
def _eigenSampul(pca: np.ndarray, imgMatrix: np.ndarray, k):
    imgCount = imgMatrix.shape[1]
    eigens = np.zeros((k, imgCount), dtype=np.float32)
    for i in range(imgCount):
        ci = pca.T @ imgMatrix[:, i]
        eigens[:, i] = ci
    return eigens