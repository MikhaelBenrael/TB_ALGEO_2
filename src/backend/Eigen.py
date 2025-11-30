import numpy as np


NUM_ITER = 1000
TOLERANCE = 1e-6

# Mencari nilai eigen dengan metode Power Iteration
def eigenValueVector(A: np.ndarray):
    n = A.shape[0]
    values = []
    vectors = []
    newA = A.copy()
    for _ in range(n):
        val, vec = _powerIteration(newA)
        values.append(val)
        vectors.append(vec)
        newA = _deflation(newA, val, vec)
    return values, np.hstack(vectors)
          
def _deflation(A: np.ndarray, val, vec: np.ndarray):
    return A - val*(vec @ vec.T)
    
def _powerIteration(A: np.ndarray):
    try:
        size = A.shape[0]
        b = np.random.rand(size, 1).astype(np.float32)
        for _ in range(NUM_ITER):
            b1 = A @ b
            b1 /= np.linalg.norm(b1)
            if np.linalg.norm(b1 - b) < TOLERANCE:
                break
            b = b1
        val = float((b.T @ A @ b)[0][0])
        return val, b
    except:
        print("Matrix yang akan dicari nilai eigennya harus berbentuk persegi")
        
        
import DataProcessor
# path = "data/covers/1.jpg"   
# m = DataProcessor._imageToMatrix(path)
# gs = DataProcessor._convertToGrayscale(m)
# v = DataProcessor._matrixToVector(gs)
# n = DataProcessor._normalizeData(v)
n = DataProcessor.processData()
c = n.T @ n
print(eigenValueVector(c))