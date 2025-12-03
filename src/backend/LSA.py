import numpy as np
from Eigen import svd


K_COMPONENTS = 100  # Jumlah komponen LSA


# Fungsi untuk membangun matriks Term-Document
def buildTermDocumentMatrix(processedDocs, vocabulary):
    numTerms = len(vocabulary)
    numDocs = len(processedDocs)
    
    # Buat mapping term ke index
    termToIndex = {}
    for i, term in enumerate(vocabulary):
        termToIndex[term] = i
    
    # Inisialisasi matriks dengan zeros
    matrix = np.zeros((numTerms, numDocs), dtype=np.float32)
    
    # Hitung frekuensi term di setiap dokumen
    for j, doc in enumerate(processedDocs):
        for term in doc:
            if term in termToIndex:
                i = termToIndex[term]
                matrix[i][j] += 1
    
    return matrix


# Fungsi untuk menghitung Term Frequency (TF)
def _computeTF(termDocMatrix):
    tfMatrix = termDocMatrix.copy()
    numDocs = tfMatrix.shape[1]
    
    for j in range(numDocs):
        docSum = np.sum(tfMatrix[:, j])
        if docSum > 0:
            tfMatrix[:, j] = tfMatrix[:, j] / docSum
    
    return tfMatrix


# Fungsi untuk menghitung Inverse Document Frequency (IDF)
def _computeIDF(termDocMatrix):
    numTerms = termDocMatrix.shape[0]
    numDocs = termDocMatrix.shape[1]
    
    idf = np.zeros(numTerms, dtype=np.float32)
    
    for i in range(numTerms):
        # Hitung jumlah dokumen yang mengandung term i
        docFreq = np.sum(termDocMatrix[i, :] > 0)
        if docFreq > 0:
            idf[i] = np.log(numDocs / docFreq)
        else:
            idf[i] = 0
    
    return idf


# Fungsi untuk menghitung TF-IDF
def computeTFIDF(termDocMatrix):
    tfMatrix = _computeTF(termDocMatrix)
    idf = _computeIDF(termDocMatrix)
    
    numTerms = termDocMatrix.shape[0]
    numDocs = termDocMatrix.shape[1]
    
    tfidfMatrix = np.zeros((numTerms, numDocs), dtype=np.float32)
    
    for i in range(numTerms):
        tfidfMatrix[i, :] = tfMatrix[i, :] * idf[i]
    
    return tfidfMatrix


# Fungsi untuk melakukan LSA dengan SVD
def performLSA(tfidfMatrix, k=K_COMPONENTS):
    # Pastikan k tidak melebihi dimensi matriks
    maxK = min(tfidfMatrix.shape[0], tfidfMatrix.shape[1])
    k = min(k, maxK)
    
    # Lakukan SVD: A = U * S * V^T
    u, s, vt = svd(tfidfMatrix, k)
    
    return u, s, vt


# Fungsi untuk representasi dokumen dalam ruang semantik laten
def getDocumentRepresentation(u, s, vt, k=K_COMPONENTS):
    # Representasi dokumen = S * V^T
    # Hasilnya adalah matriks k x numDocs
    docRepresentation = s @ vt
    return docRepresentation


# Fungsi untuk hitung cosine similarity antara dua vektor
def _cosineSimilarity(vec1, vec2):
    dot = 0.0
    norm1 = 0.0
    norm2 = 0.0
    
    for i in range(len(vec1)):
        dot += vec1[i] * vec2[i]
        norm1 += vec1[i] ** 2
        norm2 += vec2[i] ** 2
    
    norm1 = norm1 ** 0.5
    norm2 = norm2 ** 0.5
    
    if norm1 == 0 or norm2 == 0:
        return 0.0
    
    return dot / (norm1 * norm2)


# Fungsi untuk menghitung similaritas antar dokumen
def computeDocumentSimilarity(docRepresentation, docIndex):
    numDocs = docRepresentation.shape[1]
    targetVec = docRepresentation[:, docIndex]
    
    similarities = []
    for j in range(numDocs):
        if j == docIndex:
            similarities.append((j, -1))  # Skip dokumen itu sendiri
            continue
        
        docVec = docRepresentation[:, j]
        sim = _cosineSimilarity(targetVec, docVec)
        similarities.append((j, sim))
    
    # Sort berdasarkan similarity descending
    similarities.sort(key=lambda x: x[1], reverse=True)
    
    return similarities


# Fungsi untuk proyeksikan query ke ruang semantik laten
def projectQuery(queryTokens, vocabulary, u, s):
    numTerms = len(vocabulary)
    
    # Buat mapping term ke index
    termToIndex = {}
    for i, term in enumerate(vocabulary):
        termToIndex[term] = i
    
    # Buat query vector
    queryVec = np.zeros(numTerms, dtype=np.float32)
    for term in queryTokens:
        if term in termToIndex:
            i = termToIndex[term]
            queryVec[i] += 1
    
    # Normalisasi query vector (TF)
    total = np.sum(queryVec)
    if total > 0:
        queryVec = queryVec / total
    
    # Proyeksikan ke ruang semantik laten
    # q_lsa = S^-1 * U^T * q
    k = s.shape[0]
    sInv = np.zeros((k, k), dtype=np.float32)
    for i in range(k):
        if s[i][i] != 0:
            sInv[i][i] = 1.0 / s[i][i]
    
    queryLSA = sInv @ u.T @ queryVec
    
    return queryLSA


# Fungsi untuk mencari dokumen berdasarkan query
def searchByQuery(queryLSA, docRepresentation):
    numDocs = docRepresentation.shape[1]
    
    similarities = []
    for j in range(numDocs):
        docVec = docRepresentation[:, j]
        sim = _cosineSimilarity(queryLSA, docVec)
        similarities.append((j, sim))
    
    # Sort berdasarkan similarity descending
    similarities.sort(key=lambda x: x[1], reverse=True)
    
    return similarities

