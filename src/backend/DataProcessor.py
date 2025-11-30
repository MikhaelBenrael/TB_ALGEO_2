import numpy as np
from PIL import Image
import os

DATA_FOLDER = "data/covers"
# Mengubah file img menjadi matrix
def _imageToMatrix(imagePath):
    try:
        img = Image.open(imagePath)
        m = np.array(img)
        return m
    
    except FileNotFoundError:
        print("File not found")
        return
        
        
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
    mean = _meanVector(vectors)
    
    normalizedVectors = []
    for vector in vectors:
        normalizedVectors.append(vector.astype(np.float32) - mean)
    return np.hstack(normalizedVectors)

def _meanVector(vectors):
    n = len(vectors)
    size = vectors[0].shape[0]
    sum = np.zeros((size, 1), dtype=np.float32)
    
    for vector in vectors:
        sum += vector
    return sum/n
        
        
# Menghitung matrix kovarians
def _matrixKovarians(data):
    pass

    
# Fungsi untuk menyiapkan data
def processData():
    vectors = []
    for file in os.listdir(DATA_FOLDER):
        if not file.endswith((".jpg")):
            continue
        
        path = os.path.join(DATA_FOLDER, file)
        m = _imageToMatrix(path)
        gs = _convertToGrayscale(m)
        v = _matrixToVector(gs)
        vectors.append(v)
    normalizedData = _normalizeData(vectors)
    return normalizedData
    