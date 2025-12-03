import numpy as np
import os
import re
import nltk
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer

# Download NLTK data jika belum ada
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')
    
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')


DATA_FOLDER = "data/txt"
stopwordSet = set(stopwords.words('english'))
stemmer = PorterStemmer()


# Fungsi untuk membaca semua dokumen dari folder
def loadDocuments(folder=DATA_FOLDER):
    """
    Fungsi untuk membaca semua dokumen dari folder dan mengembalikan dokumen dan nama file
    Args:
        folder (str): folder yang berisi dokumen (default: DATA_FOLDER)
    Returns:
        documents (list): list of documents
        fileNames (list): list of file names
    """
    documents = []
    fileNames = []
    for file in os.listdir(folder):
        if not file.endswith(".txt"):
            continue
        path = os.path.join(folder, file)
        content = _readFile(path)
        if content:
            documents.append(content)
            fileNames.append(file)
    return documents, fileNames


# Fungsi untuk membaca file txt
def _readFile(filePath):
    """
    Fungsi untuk membaca file txt dan mengembalikan isi file
    Args:
        filePath (str): path ke file txt
    Returns:
        str: isi file txt
        None: jika file tidak ditemukan
    """
    try:
        with open(filePath, 'r', encoding='utf-8', errors='ignore') as f:
            return f.read()
    except FileNotFoundError:
        print(f"File not found: {filePath}")
        return None


# Fungsi untuk membersihkan dan tokenisasi teks
def tokenize(text):
    """
    Fungsi untuk membersihkan dan tokenisasi teks
    Args:
        text (str): teks yang akan dibersihkan dan tokenisasi
    Returns:
        list (str): list of tokens
    """
    # Lowercase
    text = text.lower()
    # Hapus karakter non-alphanumeric
    text = re.sub(r'[^a-z\s]', '', text)
    # Tokenisasi dengan split sederhana
    tokens = text.split()
    return tokens


# Fungsi untuk menghapus stopwords
def removeStopwords(tokens):
    """
    Fungsi untuk menghapus stopwords
    Args:
        tokens (list): list of tokens
    Returns:
        list (str): list of tokens setelah menghapus stopwords
    """
    return [token for token in tokens if token not in stopwordSet]


# Fungsi untuk stemming
def stemTokens(tokens):
    """
    Fungsi untuk stemming
    Args:
        tokens (list): list of tokens
    Returns:
        list (str): list of tokens setelah stemming
    """
    return [stemmer.stem(token) for token in tokens]


# Fungsi untuk preprocessing lengkap
def preprocessText(text):
    """
    Fungsi untuk preprocessing teks
    Args:
        text (str): teks yang akan diproses
    Returns:
        list (str): list of tokens setelah preprocessing
    """
    tokens = tokenize(text)
    tokens = removeStopwords(tokens)
    tokens = stemTokens(tokens)
    # Hapus token yang terlalu pendek
    tokens = [token for token in tokens if len(token) > 2]
    return tokens


# Fungsi untuk preprocessing semua dokumen
def preprocessDocuments(documents):
    """
    Fungsi untuk preprocessing semua dokumen
    Args:
        documents (list): list of documents
    Returns:
        list (str): list of tokens setelah preprocessing
    See also:
        loadDocuments
    """
    processedDocs = []
    for doc in documents:
        tokens = preprocessText(doc)
        processedDocs.append(tokens)
    return processedDocs


# Fungsi untuk membangun vocabulary dari semua dokumen
def buildVocabulary(processedDocs, minFreq=1, maxFreq=0.8):
    """
    Fungsi untuk membangun vocabulary (term) dari semua dokumen
    Args:
        processedDocs (list): list of documents setelah preprocessing
        minFreq (int): minimum frequency of terms
        maxFreq (float): maximum frequency of terms
    Returns:
        list (str): list of terms
    """
    # Hitung frekuensi term di seluruh dokumen
    termDocFreq = {}
    totalDocs = len(processedDocs)
    
    for doc in processedDocs:
        uniqueTerms = set(doc)
        for term in uniqueTerms:
            if term not in termDocFreq:
                termDocFreq[term] = 0
            termDocFreq[term] += 1
    
    # Filter term yang terlalu umum (muncul di >80% dokumen)
    vocabulary = []
    for term, freq in termDocFreq.items():
        docRatio = freq / totalDocs
        if freq >= minFreq and docRatio <= maxFreq:
            vocabulary.append(term)
    
    vocabulary.sort()
    return vocabulary

