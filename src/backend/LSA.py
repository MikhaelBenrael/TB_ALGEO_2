import numpy as np
from Eigen import svd


K_COMPONENTS = 100  


# Fungsi untuk membangun matriks Term-Document
def buildTermDocumentMatrix(processedDocs, vocabulary):
    numTerms = len(vocabulary)
    numDocs = len(processedDocs)
    
    termToIndex = {}
    for i, term in enumerate(vocabulary):
        termToIndex[term] = i
    
    matrix = np.zeros((numTerms, numDocs), dtype=np.float32)
    
    for j, doc in enumerate(processedDocs):
        for term in doc:
            if term in termToIndex:
                i = termToIndex[term]
                matrix[i][j] += 1
    
    return matrix


def _computeTF(termDocMatrix):
    tfMatrix = termDocMatrix.copy()
    numDocs = tfMatrix.shape[1]
    
    for j in range(numDocs):
        docSum = np.sum(tfMatrix[:, j])
        if docSum > 0:
            tfMatrix[:, j] = tfMatrix[:, j] / docSum
    
    return tfMatrix


def _computeIDF(termDocMatrix):
    numTerms = termDocMatrix.shape[0]
    numDocs = termDocMatrix.shape[1]
    
    idf = np.zeros(numTerms, dtype=np.float32)
    
    for i in range(numTerms):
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


def performLSA(tfidfMatrix, k=K_COMPONENTS):
    maxK = min(tfidfMatrix.shape[0], tfidfMatrix.shape[1])
    k = min(k, maxK)
    
    u, s, vt = svd(tfidfMatrix, k)
    
    return u, s, vt

def getDocumentRepresentation(u, s, vt, k=K_COMPONENTS):

    docRepresentation = s @ vt
    return docRepresentation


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

def computeDocumentSimilarity(docRepresentation, docIndex):
    numDocs = docRepresentation.shape[1]
    targetVec = docRepresentation[:, docIndex]
    
    similarities = []
    for j in range(numDocs):
        if j == docIndex:
            similarities.append((j, -1))  
            continue
        
        docVec = docRepresentation[:, j]
        sim = _cosineSimilarity(targetVec, docVec)
        similarities.append((j, sim))
    
    similarities.sort(key=lambda x: x[1], reverse=True)
    
    return similarities


def projectQuery(queryTokens, vocabulary, u, s):
    numTerms = len(vocabulary)
    
    termToIndex = {}
    for i, term in enumerate(vocabulary):
        termToIndex[term] = i
    
    queryVec = np.zeros(numTerms, dtype=np.float32)
    for term in queryTokens:
        if term in termToIndex:
            i = termToIndex[term]
            queryVec[i] += 1
    

    total = np.sum(queryVec)
    if total > 0:
        queryVec = queryVec / total
    

    k = s.shape[0]
    sInv = np.zeros((k, k), dtype=np.float32)
    for i in range(k):
        if s[i][i] != 0:
            sInv[i][i] = 1.0 / s[i][i]
    
    queryLSA = sInv @ u.T @ queryVec
    
    return queryLSA


def searchByQuery(queryLSA, docRepresentation):
    numDocs = docRepresentation.shape[1]
    
    similarities = []
    for j in range(numDocs):
        docVec = docRepresentation[:, j]
        sim = _cosineSimilarity(queryLSA, docVec)
        similarities.append((j, sim))
    
    similarities.sort(key=lambda x: x[1], reverse=True)
    
    return similarities

