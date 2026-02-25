#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ProjectXSchool — Веб-админка для редактирования сценариев
Запуск: python app.py
Открыть: http://localhost:5000
"""

import json
import os
from pathlib import Path
from flask import Flask, request, jsonify, send_from_directory, send_file

app = Flask(__name__, static_folder='static', static_url_path='')
BASE = Path(__file__).resolve().parent.parent
DATA_DIR = BASE / 'game' / 'data'

def data_path(name):
    return DATA_DIR / name

def load_json(name, default):
    p = data_path(name)
    try:
        with open(p, 'r', encoding='utf-8') as f:
            return json.load(f)
    except:
        return default

def save_json(name, data):
    p = data_path(name)
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return True

@app.route('/')
def index():
    return send_file('templates/index.html')

@app.route('/api/story', methods=['GET'])
def get_story():
    return jsonify(load_json('admin_story.json', {'scenes': []}))

@app.route('/api/story', methods=['POST'])
def save_story():
    save_json('admin_story.json', request.json)
    return jsonify({'ok': True})

@app.route('/api/characters', methods=['GET'])
def get_characters():
    return jsonify(load_json('admin_characters.json', []))

@app.route('/api/characters', methods=['POST'])
def save_characters():
    save_json('admin_characters.json', request.json)
    return jsonify({'ok': True})

@app.route('/api/backgrounds', methods=['GET'])
def get_backgrounds():
    return jsonify(load_json('admin_backgrounds.json', []))

@app.route('/api/backgrounds', methods=['POST'])
def save_backgrounds():
    save_json('admin_backgrounds.json', request.json)
    return jsonify({'ok': True})

@app.route('/api/gallery', methods=['GET'])
def get_gallery():
    return jsonify(load_json('admin_gallery.json', []))

@app.route('/api/gallery', methods=['POST'])
def save_gallery():
    save_json('admin_gallery.json', request.json)
    return jsonify({'ok': True})

if __name__ == '__main__':
    print('ProjectXSchool — Веб-админка')
    print('Открой: http://localhost:5000')
    print('Данные: game/data/')
    app.run(host='0.0.0.0', port=5000, debug=True)
