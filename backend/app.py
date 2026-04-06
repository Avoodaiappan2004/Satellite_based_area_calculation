from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

import math

def polygon_area(coords):
    # Convert lat/lng to meters (approx)
    R = 6371000  # Earth radius in meters

    points = []
    lat0 = math.radians(coords[0][0])

    for lat, lng in coords:
        x = math.radians(lng) * R * math.cos(lat0)
        y = math.radians(lat) * R
        points.append((x, y))

    area = 0
    n = len(points)

    for i in range(n):
        x1, y1 = points[i]
        x2, y2 = points[(i + 1) % n]
        area += x1 * y2 - x2 * y1

    return abs(area) / 2  # square meters


@app.route('/calculate-area', methods=['POST'])
def calculate_area():
    data = request.get_json()
    coords = data['coordinates']
    area = polygon_area(coords)

    return jsonify({
        "area": area
    })

@app.route('/')
def home():
    return "Backend running"
    
if __name__ == '__main__':
    app.run(debug=True)
