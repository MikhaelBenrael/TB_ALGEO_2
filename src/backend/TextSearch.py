import numpy as np
import os
import pickle
import time
from TextPreprocess import loadDocuments, preprocessDocuments, buildVocabulary, preprocessText
from LSA import buildTermDocumentMatrix, computeTFIDF, performLSA, getDocumentRepresentation, \
                computeDocumentSimilarity, projectQuery, searchByQuery, K_COMPONENTS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", ".."))
DATA_FOLDER = os.path.join(ROOT_DIR, "data", "txt")
CACHE_FILE = os.path.join(ROOT_DIR, "data", "lsa_cache.pkl")

_vocabulary = None
_docRepresentation = None
_fileNames = None
_u = None
_s = None
_tfidf_idf = None 

def preprocessTextData(folder=DATA_FOLDER):
    global _vocabulary, _docRepresentation, _fileNames, _u, _s, _tfidf_idf
    
    print("MEMULAI TRAINING LSA (TEKS)")
    start_time = time.time()

    if os.path.exists(CACHE_FILE):
        print(f"Menemukan file cache: {CACHE_FILE}")
        try:
            with open(CACHE_FILE, 'rb') as f:
                data = pickle.load(f)
                _vocabulary = data['vocab']
                _docRepresentation = data['doc_rep']
                _fileNames = data['files']
                _u = data['u']
                _s = data['s']
                _tfidf_idf = data.get('idf')
            print("Berhasil memuat model dari cache! (Skip training)")
            return _vocabulary, _docRepresentation, _fileNames
        except Exception as e:
            print(f"File rusak ({e}), memulai training ulang...")

    documents, fileNames = loadDocuments(folder)
    _fileNames = fileNames
    
    processedDocs = preprocessDocuments(documents)
    
    _vocabulary = buildVocabulary(processedDocs, minFreq=2)
    
    print("Membangun Matriks Term-Document...")
    termDocMatrix = buildTermDocumentMatrix(processedDocs, _vocabulary)
    
    print("Menghitung TF-IDF...")
    res = computeTFIDF(termDocMatrix)
    if isinstance(res, tuple):
        tfidfMatrix, _tfidf_idf = res
    else:
        tfidfMatrix = res
        _tfidf_idf = None 
    
    print(f"Menghitung SVD (Dimensi={K_COMPONENTS})...")
    svd_start = time.time()
    _u, _s, vt = performLSA(tfidfMatrix, K_COMPONENTS)
    print(f"selesai dalam {time.time() - svd_start:.2f} detik")
    
    print("Membuat Representasi Dokumen...")
    _docRepresentation = getDocumentRepresentation(_u, _s, vt, K_COMPONENTS)
    
    print("Menyimpan model ke cache agar restart selanjutnya cepat...")
    try:
        with open(CACHE_FILE, 'wb') as f:
            pickle.dump({
                'vocab': _vocabulary,
                'doc_rep': _docRepresentation,
                'files': _fileNames,
                'u': _u,
                's': _s,
                'idf': _tfidf_idf
            }, f)
        print("Tersimpan!")
    except Exception as e:
        print(f"Gagal menyimpan: {e}")
        
    total_time = time.time() - start_time
    print(f"TRAINING LSA SELESAI ({total_time:.2f} detik)")
    
    return _vocabulary, _docRepresentation, _fileNames

def getRecommendations(bookId, topN=5):
    global _docRepresentation, _fileNames
    if _docRepresentation is None: 
        preprocessTextData()
    
    targetFile = f"{bookId}.txt"
    try:
        docIndex = _fileNames.index(targetFile)
    except (ValueError, AttributeError):
        print(f"Buku ID {bookId} tidak ditemukan dalam index LSA")
        return []
    
    print(f"Mencari kemiripan untuk dokumen index: {docIndex}")
    similarities = computeDocumentSimilarity(_docRepresentation, docIndex)
    
    recommendations = []
    count = 0
    for idx, sim in similarities:
        if sim > 0.9999: continue 
        
        fileName = _fileNames[idx]
        recBookId = fileName.replace(".txt", "")
        recommendations.append({"id": recBookId, "similarity": float(sim)})
        count += 1
        if count >= topN: break
    
    return recommendations


def searchByText(queryText, topN=10):
    global _vocabulary, _docRepresentation, _fileNames, _u, _s
    
    if _docRepresentation is None:
        preprocessTextData()
    
    queryTokens = preprocessText(queryText)
    
    if len(queryTokens) == 0:
        print("Query terlalu pendek atau tidak valid")
        return []
    
    queryLSA = projectQuery(queryTokens, _vocabulary, _u, _s)
    
    similarities = searchByQuery(queryLSA, _docRepresentation)
    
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


def searchByDocument(documentPath, topN=10):
    global _vocabulary, _docRepresentation, _fileNames, _u, _s
    
    if _docRepresentation is None:
        preprocessTextData()
    
    try:
        with open(documentPath, 'r', encoding='utf-8', errors='ignore') as f:
            queryText = f.read()
    except FileNotFoundError:
        print(f"File not found: {documentPath}")
        return []
    
    queryTokens = preprocessText(queryText)
    
    if len(queryTokens) == 0:
        print("Dokumen tidak valid atau kosong")
        return []
    
    queryLSA = projectQuery(queryTokens, _vocabulary, _u, _s)
    
    similarities = searchByQuery(queryLSA, _docRepresentation)
    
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


def _makeFileNameList(folder=DATA_FOLDER):
    fileList = []
    for file in os.listdir(folder):
        if not file.endswith(".txt"):
            continue
        fileList.append(file)
    return fileList

