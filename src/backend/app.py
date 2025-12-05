from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import json
import threading
from ImageSearch import searchByImage
from TextSearch import getRecommendations, preprocessTextData

app = Flask(__name__)
CORS(app)  

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", ".."))   
DATA_DIR = os.path.join(ROOT_DIR, "data")
MAPPERS_PATH = os.path.join(DATA_DIR, "mapper.json")
UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

BOOKS_METADATA = {}
if os.path.exists(MAPPERS_PATH):
    with open(MAPPERS_PATH, 'r') as f:
        BOOKS_METADATA = json.load(f)
else:
    print("mappers.json tidak ditemukan di", MAPPERS_PATH)

@app.route('/data/<path:filename>')
def serve_data(filename):
    return send_from_directory(DATA_DIR, filename)

@app.route('/api/books', methods=['GET'])
def get_all_books():
    """Mengambil daftar semua buku untuk halaman Home"""
    books_list = []
    for key, value in BOOKS_METADATA.items():
        value['id'] = key
        books_list.append(value)
    return jsonify({"status": "success", "data": books_list})

@app.route('/api/search-image', methods=['POST'])
def search_by_image():
    """Pencarian Gambar (PCA)"""
    if 'image' not in request.files:
        return jsonify({"status": "error", "message": "No image uploaded"}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({"status": "error", "message": "No file selected"}), 400

    file_path = os.path.join(UPLOAD_FOLDER, file.filename)
    file.save(file_path)

    try:
        similar_files = searchByImage(file_path) 
        
        results = []
        for filename in similar_files[:5]: 
            found_id = None
            for bid, meta in BOOKS_METADATA.items():
                if meta['cover'].endswith(filename):
                    found_id = bid
                    break
            
            if found_id:
                book_data = BOOKS_METADATA[found_id]
                results.append({
                    "id": found_id,
                    "title": book_data['title'],
                    "cover": book_data['cover'] 
                })

        return jsonify({"status": "success", "data": results})
    except Exception as e:
        print(f"Error Search Image: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/recommend/<book_id>', methods=['GET'])
def get_recommendations(book_id):
    """Rekomendasi Buku (LSA)"""
    try:
        recs = getRecommendations(book_id, topN=5)
        
        results = []
        for item in recs:
            bid = item['id']
            if bid in BOOKS_METADATA:
                book_data = BOOKS_METADATA[bid]
                results.append({
                    "id": bid,
                    "title": book_data['title'],
                    "cover": book_data['cover'],
                    "similarity": item['similarity']
                })
                
        return jsonify({"status": "success", "data": results})
    except Exception as e:
        print(f"Error LSA: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500

def initialize_app():
    print("\n Memulai Server...")
    try:
        txt_folder = os.path.join(DATA_DIR, "txt")
        if os.path.exists(txt_folder):
            print("Melatih LSA (Teks)...")
            preprocessTextData(txt_folder)
            print("LSA Siap!")
    except Exception as e:
        print(f"Gagal init LSA: {e}")

if __name__ == '__main__':
    initialize_app()
    app.run(debug=True, port=5000)