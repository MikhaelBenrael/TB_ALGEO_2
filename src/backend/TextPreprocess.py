import numpy as np
import os
import re
import nltk
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer

    
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    print("Downloading punkt...")
    nltk.download('punkt', quiet=True)

stopwordSet = {
    'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he',
    'him', 'his', 'himself', 'she', 'her', 'hers', 'herself', 'it', 'its', 'itself', 'they', 'them', 'their', 'theirs', 
    'themselves', 'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those', 'am', 'is', 'are', 'was', 'were', 
    'be', 'been', 'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and', 'but',
    'if', 'or', 'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against', 'between', 'into',
    'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out', 'on', 'off', 'under', 
    'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each',
    'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very',
    'can', 'will', 'just', 'should', 'now',
}
stemmer = PorterStemmer()

def loadDocuments(folder):
    documents = []
    fileNames = []
    
    if not os.path.exists(folder):
        print(f"Folder {folder} tidak ditemukan!")
        return [], []
        
    files = sorted(os.listdir(folder))
    total = len(files)
    print(f"Ditemukan {total} dokumen di '{folder}'")
    
    for i, file in enumerate(files):
        if not file.endswith(".txt"): continue
        
        if (i + 1) % 50 == 0 or (i + 1) == total:
            print(f" Membaca file {i + 1}/{total}...")
            
        path = os.path.join(folder, file)
        try:
            with open(path, 'r', encoding='utf-8', errors='ignore') as f:
                documents.append(f.read())
                fileNames.append(file)
        except Exception as e:
            print(f"Gagal baca {file}: {e}")
            
    return documents, fileNames

def tokenize(text):
    text = text.lower()
    text = re.sub(r'[^a-z\s]', '', text)
    return text.split()

def preprocessText(text):
    tokens = tokenize(text)
    tokens = [stemmer.stem(t) for t in tokens if t not in stopwordSet and len(t) > 2]
    return tokens

def preprocessDocuments(documents):
    processedDocs = []
    total = len(documents)
    
    print(f"Memulai Preprocessing Teks (Tokenize & Stemming) untuk {total} dokumen...")
    for i, doc in enumerate(documents):
        if (i + 1) % 25 == 0 or (i + 1) == total: 
            print(f"Mengolah dokumen {i + 1}/{total}...")
        processedDocs.append(preprocessText(doc))
        
    return processedDocs

def buildVocabulary(processedDocs, minFreq=1, maxFreq=0.8):
    print("Membangun Vocabulary...")
    termDocFreq = {}
    totalDocs = len(processedDocs)
    
    for doc in processedDocs:
        uniqueTerms = set(doc)
        for term in uniqueTerms:
            termDocFreq[term] = termDocFreq.get(term, 0) + 1
    
    vocabulary = []
    for term, freq in termDocFreq.items():
        docRatio = freq / totalDocs
        if freq >= minFreq and docRatio <= maxFreq:
            vocabulary.append(term)
    
    vocabulary.sort()
    print(f"Vocabulary selesai. Total kata unik: {len(vocabulary)}")
    return vocabulary