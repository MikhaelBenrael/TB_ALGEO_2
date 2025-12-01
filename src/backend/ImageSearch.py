import numpy as np
from PIL import Image
import os
from Preprocess import preprocessData, _imageToMatrix, _convertToGrayscale, _matrixToVector, _normalizeData,\
                       EIGEN_VECTOR_COUNT, DATA_FOLDER, preprocessMean


# Fungsi untuk mencari cover yang mirip berdasarkan gambar
def searchByImage(imagePath):
    pca, ci = preprocessData()
    cq = _vectorCoefficient(pca, _convertImageToVector(imagePath))
    size = ci.shape[1]
    similarityList = []
    for i in range(size):
        d = _calculateSimilarity(ci[:, i], cq, EIGEN_VECTOR_COUNT)
        similarityList.append((d, i))
        
    similarityList.sort(key=lambda x: x[0])
    
    fileList = _makeFileNameList()
    nameList = []
    for i in range(size):
        nameList.append(fileList[similarityList[i][1]])
        
    # Return urutan name file dari data yang paling mirip
    return nameList

    
# Ubah image menjadi matrix
def _convertImageToVector(imagePath):
    img = _imageToMatrix(imagePath)
    gs = _convertToGrayscale(img)
    v = _matrixToVector(gs)
    return _normalizeData([v])


# Hitung vektor koefisien yang relatif terhadap U
def _vectorCoefficient(pca: np.ndarray, vector: np.ndarray):
    return pca.T @ vector


# Hitung similaritas vektor
def _calculateSimilarity(eigen: np.ndarray, vector: np.ndarray, k):
    sum = 0
    for j in range(k):
        sum += (vector[j] - eigen[j])**2
    
    return sum*0.5


# Buat array nama file
def _makeFileNameList():
    list = []
    for file in os.listdir(DATA_FOLDER):
        if not file.endswith((".jpg")):
            continue
        list.append(file)
    return list