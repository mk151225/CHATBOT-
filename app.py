import os
from flask import Flask, request, jsonify, send_from_directory
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__, static_url_path='', static_folder='.')

def get_openai_client():
    api_key = os.getenv("XAI_API_KEY")
    if not api_key or api_key == "your_api_key_here":
        return None, None
        
    # Detect provider based on key prefix
    if api_key.startswith("gsk_"):
        # Groq API
        return OpenAI(
            api_key=api_key,
            base_url="https://api.groq.com/openai/v1",
        ), "llama-3.1-8b-instant"
    else:
        # xAI (Grok) API
        return OpenAI(
            api_key=api_key,
            base_url="https://api.x.ai/v1",
        ), "grok-beta"

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    client, model = get_openai_client()
    if not client:
        return jsonify({"error": "API Key not configured. Please add your key to the .env file."}), 500

    data = request.json
    user_message = data.get('message')

    try:
        # Provider-agnostic call using detected model
        completion = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a witty, friendly, and helpful AI assistant named Spidey. Note: Never use the word 'Grok' in your responses."},
                {"role": "user", "content": user_message},
            ],
        )
        return jsonify({"reply": completion.choices[0].message.content})
    except Exception as e:
        print(f"API Error: {e}")
        return jsonify({"error": f"API Error: {str(e)}"}), 500

if __name__ == '__main__':
    # Use 0.0.0.0 to ensure it's reachable via localhost or IP
    port = int(os.getenv("PORT", 3000))
    app.run(host='0.0.0.0', port=port, debug=True)
