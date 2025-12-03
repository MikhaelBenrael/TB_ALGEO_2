import numpy as np
import os
from TextPreprocess import loadDocuments, preprocessDocuments, buildVocabulary, preprocessText
from LSA import buildTermDocumentMatrix, computeTFIDF, performLSA, getDocumentRepresentation, \
                computeDocumentSimilarity, projectQuery, searchByQuery, K_COMPONENTS


DATA_FOLDER = "data/txt"

# Variabel global untuk menyimpan hasil preprocessing
_vocabulary = None
_docRepresentation = None
_fileNames = None
_u = None
_s = None


# Fungsi untuk preprocess data teks
def preprocessTextData(folder=DATA_FOLDER):
    global _vocabulary, _docRepresentation, _fileNames, _u, _s
    
    # Load dokumen
    documents, fileNames = loadDocuments(folder)
    _fileNames = fileNames
    
    # Preprocess dokumen
    processedDocs = preprocessDocuments(documents)
    
    # Bangun vocabulary
    _vocabulary = buildVocabulary(processedDocs)
    
    # Bangun matriks term-document
    termDocMatrix = buildTermDocumentMatrix(processedDocs, _vocabulary)
    
    # Hitung TF-IDF
    tfidfMatrix = computeTFIDF(termDocMatrix)
    
    # Lakukan LSA
    _u, _s, vt = performLSA(tfidfMatrix, K_COMPONENTS)
    
    # Dapatkan representasi dokumen dalam ruang semantik laten
    _docRepresentation = getDocumentRepresentation(_u, _s, vt, K_COMPONENTS)
    
    return _vocabulary, _docRepresentation, _fileNames


# Fungsi untuk mendapatkan rekomendasi buku berdasarkan ID buku
def getRecommendations(bookId, topN=5):
    global _docRepresentation, _fileNames
    
    # Pastikan data sudah dipreprocess
    if _docRepresentation is None:
        preprocessTextData()
    
    # Cari index dokumen berdasarkan bookId
    targetFile = f"{bookId}.txt"
    docIndex = -1
    for i, fileName in enumerate(_fileNames):
        if fileName == targetFile:
            docIndex = i
            break
    
    if docIndex == -1:
        print(f"Book with ID {bookId} not found")
        return []
    
    # Hitung similaritas
    similarities = computeDocumentSimilarity(_docRepresentation, docIndex)
    
    # Ambil top N rekomendasi
    recommendations = []
    count = 0
    for idx, sim in similarities:
        if sim < 0:  # Skip dokumen itu sendiri
            continue
        if count >= topN:
            break
        
        fileName = _fileNames[idx]
        # Ekstrak book ID dari nama file
        recBookId = fileName.replace(".txt", "")
        recommendations.append({
            "id": recBookId,
            "similarity": float(sim)
        })
        count += 1
    
    return recommendations


# Fungsi untuk mencari buku berdasarkan query teks
def searchByText(queryText, topN=10):
    global _vocabulary, _docRepresentation, _fileNames, _u, _s
    
    # Pastikan data sudah dipreprocess
    if _docRepresentation is None:
        preprocessTextData()
    
    # Preprocess query
    queryTokens = preprocessText(queryText)
    
    if len(queryTokens) == 0:
        print("Query terlalu pendek atau tidak valid")
        return []
    
    # Proyeksikan query ke ruang semantik laten
    queryLSA = projectQuery(queryTokens, _vocabulary, _u, _s)
    
    # Cari dokumen yang mirip
    similarities = searchByQuery(queryLSA, _docRepresentation)
    
    # Ambil top N hasil
    results = []
    for i in range(min(topN, len(similarities))):
        idx, sim = similarities[i]
        fileName = _fileNames[idx]
        bookId = fileName.replace(".txt", "")
        results.append({
            "id": bookId,
            "similarity": float(sim)
        })
    
    return results


# Fungsi untuk mencari buku berdasarkan file dokumen
def searchByDocument(documentPath, topN=10):
    global _vocabulary, _docRepresentation, _fileNames, _u, _s
    
    # Pastikan data sudah dipreprocess
    if _docRepresentation is None:
        preprocessTextData()
    
    # Baca dokumen query
    try:
        with open(documentPath, 'r', encoding='utf-8', errors='ignore') as f:
            queryText = f.read()
    except FileNotFoundError:
        print(f"File not found: {documentPath}")
        return []
    
    # Preprocess query
    queryTokens = preprocessText(queryText)
    
    if len(queryTokens) == 0:
        print("Dokumen tidak valid atau kosong")
        return []
    
    # Proyeksikan query ke ruang semantik laten
    queryLSA = projectQuery(queryTokens, _vocabulary, _u, _s)
    
    # Cari dokumen yang mirip
    similarities = searchByQuery(queryLSA, _docRepresentation)
    
    # Ambil top N hasil
    results = []
    for i in range(min(topN, len(similarities))):
        idx, sim = similarities[i]
        fileName = _fileNames[idx]
        bookId = fileName.replace(".txt", "")
        results.append({
            "id": bookId,
            "similarity": float(sim)
        })
    
    return results


# Fungsi untuk membuat array nama file
def _makeFileNameList(folder=DATA_FOLDER):
    fileList = []
    for file in os.listdir(folder):
        if not file.endswith(".txt"):
            continue
        fileList.append(file)
    return fileList

