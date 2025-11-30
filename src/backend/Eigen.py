import numpy as np


NUM_ITER = 1000
TOLERANCE = 1e-6

# Mencari nilai eigen dengan metode Power Iteration
def eigenValueVector(A: np.ndarray, k):
    values = []
    vectors = []
    newA = A.copy()
    for _ in range(k):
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
        
        
# Hitung nilai SVD
def svd(A: np.ndarray, k):
    size = A.shape[0]
    vals, vecs = eigenValueVector(A.T @ A, k)
    v = vecs[:, :k]
    
    sg = np.zeros((k, k), dtype=np.float32)
    for i in range(k):
        sg[i][i] = vals[i]**0.5 if vals[i] > 0 else 0
    
    u = np.zeros((size, k), dtype=np.float32)
    for i in range(k):
        vi = v[:, i]
        ui = (A @ vi) / sg[i][i]
        u[:, i] = ui[:]
        
    v /= np.linalg.norm(v, axis=0)
    u /= np.linalg.norm(u, axis=0)
    return u, sg, v.T
    
        
# import DataProcessor
# path = "data/covers/1.jpg"   
# m = DataProcessor._imageToMatrix(path)
# gs = DataProcessor._convertToGrayscale(m)
# v = DataProcessor._matrixToVector(gs)
# n = DataProcessor._normalizeData(v)
# n = DataProcessor.processData()
# print(svd(n, 500))