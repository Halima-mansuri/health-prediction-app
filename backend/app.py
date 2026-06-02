from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import re
import os
from dotenv import load_dotenv
from groq import Groq

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

app = Flask(__name__)
CORS(app)

# Database Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SQLALCHEMY_POOL_RECYCLE'] = 280

db = SQLAlchemy(app)

# Patient Model
class Patient(db.Model):
    __tablename__ = 'patients'
    
    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(100), nullable=False)
    date_of_birth = db.Column(db.Date, nullable=False)
    email = db.Column(db.String(100), nullable=False, unique=True)
    glucose = db.Column(db.Float, nullable=False)
    haemoglobin = db.Column(db.Float, nullable=False)
    cholesterol = db.Column(db.Float, nullable=False)
    remarks = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'full_name': self.full_name,
            'date_of_birth': self.date_of_birth.strftime('%Y-%m-%d') if self.date_of_birth else None,
            'email': self.email,
            'glucose': self.glucose,
            'haemoglobin': self.haemoglobin,
            'cholesterol': self.cholesterol,
            'remarks': self.remarks,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None,
            'updated_at': self.updated_at.strftime('%Y-%m-%d %H:%M:%S') if self.updated_at else None
        }

# ── Validation Helpers ────────────────────────────────────────────────────────

def validate_email(email):
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_date_of_birth(dob):
    if dob:
        today = datetime.now().date()
        return dob <= today
    return False

def validate_numeric_value(value, field_name):
    try:
        num_value = float(value)
        ranges = {
            'glucose': (50, 500),
            'haemoglobin': (5, 20),
            'cholesterol': (100, 400)
        }
        if field_name in ranges:
            min_val, max_val = ranges[field_name]
            if not (min_val <= num_value <= max_val):
                return False, f"{field_name} must be between {min_val} and {max_val}"
        return True, num_value
    except (ValueError, TypeError):
        return False, f"{field_name} must be a numeric value"

# ── Rule-Based Fallback ───────────────────────────────────────────────────────

def build_rule_based_assessment(glucose, haemoglobin, cholesterol):
    """Deterministic local assessment used as fallback when Groq API is unavailable."""
    risk_factors = []
    risk_score = 0

    # Glucose
    if glucose > 126:
        risk_factors.append("High blood glucose - potential diabetes risk")
        risk_score += 30
    elif glucose > 100:
        risk_factors.append("Elevated blood glucose - prediabetes risk")
        risk_score += 15
    elif glucose < 70:
        risk_factors.append("Low blood glucose - hypoglycemia risk")
        risk_score += 20

    # Haemoglobin
    if haemoglobin < 12:
        risk_factors.append("Low haemoglobin - potential anemia")
        risk_score += 25
    elif haemoglobin > 16:
        risk_factors.append("High haemoglobin - potential polycythemia")
        risk_score += 20

    # Cholesterol
    if cholesterol > 240:
        risk_factors.append("High cholesterol - cardiovascular risk")
        risk_score += 35
    elif cholesterol > 200:
        risk_factors.append("Borderline high cholesterol")
        risk_score += 15

    if risk_score >= 50:
        overall_risk = "HIGH RISK - Immediate medical consultation recommended"
    elif risk_score >= 25:
        overall_risk = "MODERATE RISK - Schedule medical checkup"
    elif risk_score >= 10:
        overall_risk = "LOW RISK - Monitor regularly"
    else:
        overall_risk = "NORMAL - All values within healthy range"

    remarks = f"Health Risk Assessment: {overall_risk}\n\n"
    remarks += "Risk Factors Identified:\n"
    if risk_factors:
        for factor in risk_factors:
            remarks += f"• {factor}\n"
    else:
        remarks += "• No significant risk factors detected\n"

    remarks += f"\nRisk Score: {risk_score}/100\n"
    remarks += "Note: This is an AI-generated prediction. Please consult a healthcare professional for accurate diagnosis."

    return {
        "risk_score": risk_score,
        "overall_risk": overall_risk,
        "risk_factors": risk_factors,
        "remarks": remarks
    }

# ── Groq AI Integration ───────────────────────────────────────────────────────

def generate_groq_remarks(glucose, haemoglobin, cholesterol, local_assessment):
    """
    Generate health remarks using Groq API (llama-3.3-70b-versatile).
    Raises exception on failure so caller can fall back to rule-based output.
    """
    api_key = os.getenv("GROQ_API_KEY")
    model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    if not api_key:
        raise ValueError("GROQ_API_KEY is not configured in .env")

    client = Groq(api_key=api_key)

    prompt = (
        "You are a clinical triage assistant for a demo health application.\n"
        "Given blood test values and a baseline risk assessment, produce concise patient remarks.\n\n"
        f"Patient blood test values:\n"
        f"- Glucose: {glucose} mg/dL\n"
        f"- Haemoglobin: {haemoglobin} g/dL\n"
        f"- Cholesterol: {cholesterol} mg/dL\n\n"
        f"Baseline assessment:\n"
        f"- Risk score: {local_assessment['risk_score']}/100\n"
        f"- Category: {local_assessment['overall_risk']}\n"
        f"- Risk factors: {', '.join(local_assessment['risk_factors']) if local_assessment['risk_factors'] else 'None detected'}\n\n"
        "Respond in EXACTLY this format (no extra text before or after):\n"
        "Health Risk Assessment: <one line summary>\n"
        "Risk Factors Identified:\n"
        "- <factor 1>\n"
        "- <factor 2>\n"
        "Risk Score: <number>/100\n"
        "Recommendation: <one concise actionable line>\n"
        "Note: This is an AI-generated prediction and not a medical diagnosis."
    )

    chat_completion = client.chat.completions.create(
        messages=[
            {
                "role": "system",
                "content": "You are a clinical triage assistant. Respond only with the structured format requested. Do not add any preamble or extra commentary."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        model=model,
        temperature=0.2,
        max_tokens=400,
        top_p=1,
        stream=False
    )

    ai_text = chat_completion.choices[0].message.content.strip()

    if not ai_text:
        raise ValueError("Empty response returned from Groq API")

    return f"[Generated by Groq AI]\n\n{ai_text}"

def predict_health_condition(glucose, haemoglobin, cholesterol):
    """
    Primary: Groq API (llama-3.3-70b-versatile)
    Fallback: local rule-based assessment
    """
    local_assessment = build_rule_based_assessment(glucose, haemoglobin, cholesterol)

    try:
        groq_remarks = generate_groq_remarks(glucose, haemoglobin, cholesterol, local_assessment)
        return groq_remarks
    except Exception as e:
        print(f"[Groq API Error] {type(e).__name__}: {e}")
        fallback = local_assessment["remarks"]
        fallback += "\n\nSystem note: Groq AI service unavailable; local rule-based prediction applied."
        return fallback

# ── API Routes ────────────────────────────────────────────────────────────────

@app.route('/api/patients', methods=['GET'])
def get_patients():
    try:
        patients = Patient.query.all()
        return jsonify({'success': True, 'data': [p.to_dict() for p in patients]}), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/patients/<int:patient_id>', methods=['GET'])
def get_patient(patient_id):
    try:
        patient = Patient.query.get(patient_id)
        if not patient:
            return jsonify({'success': False, 'error': 'Patient not found'}), 404
        return jsonify({'success': True, 'data': patient.to_dict()}), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/patients', methods=['POST'])
def create_patient():
    try:
        data = request.get_json()

        required_fields = ['full_name', 'date_of_birth', 'email', 'glucose', 'haemoglobin', 'cholesterol']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'success': False, 'error': f'{field} is required'}), 400

        if not validate_email(data['email']):
            return jsonify({'success': False, 'error': 'Invalid email format'}), 400

        # Check duplicate email
        existing_patient = Patient.query.filter_by(
            email=data['email']
        ).first()

        if existing_patient:
            return jsonify({
                'success': False,
                'error': 'Email already exists'
            }), 400

        try:
            dob = datetime.strptime(data['date_of_birth'], '%Y-%m-%d').date()
            if not validate_date_of_birth(dob):
                return jsonify({'success': False, 'error': 'Date of birth cannot be in the future'}), 400
        except ValueError:
            return jsonify({'success': False, 'error': 'Invalid date format. Use YYYY-MM-DD'}), 400

        for field in ['glucose', 'haemoglobin', 'cholesterol']:
            valid, result = validate_numeric_value(data[field], field)
            if not valid:
                return jsonify({'success': False, 'error': result}), 400
            data[field] = result

        remarks = predict_health_condition(data['glucose'], data['haemoglobin'], data['cholesterol'])

        new_patient = Patient(
            full_name=data['full_name'],
            date_of_birth=dob,
            email=data['email'],
            glucose=data['glucose'],
            haemoglobin=data['haemoglobin'],
            cholesterol=data['cholesterol'],
            remarks=remarks
        )

        db.session.add(new_patient)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': 'Patient record created successfully',
            'data': new_patient.to_dict()
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/patients/<int:patient_id>', methods=['PUT'])
def update_patient(patient_id):
    try:
        patient = Patient.query.get(patient_id)
        if not patient:
            return jsonify({'success': False, 'error': 'Patient not found'}), 404

        data = request.get_json()

        if 'full_name' in data:
            if not data['full_name']:
                return jsonify({'success': False, 'error': 'Full name cannot be empty'}), 400
            patient.full_name = data['full_name']

        if 'date_of_birth' in data:
            try:
                dob = datetime.strptime(data['date_of_birth'], '%Y-%m-%d').date()
                if not validate_date_of_birth(dob):
                    return jsonify({'success': False, 'error': 'Date of birth cannot be in the future'}), 400
                patient.date_of_birth = dob
            except ValueError:
                return jsonify({'success': False, 'error': 'Invalid date format. Use YYYY-MM-DD'}), 400

        if 'email' in data:
            if not validate_email(data['email']):
                return jsonify({'success': False, 'error': 'Invalid email format'}), 400
            
            existing_patient = Patient.query.filter(
                Patient.email == data['email'],
                Patient.id != patient.id
            ).first()

            if existing_patient:
                return jsonify({
                    'success': False,
                    'error': 'Email already exists'
                }), 400
            
            patient.email = data['email']

        blood_test_fields = ['glucose', 'haemoglobin', 'cholesterol']
        values_updated = False

        for field in blood_test_fields:
            if field in data:
                valid, result = validate_numeric_value(data[field], field)
                if not valid:
                    return jsonify({'success': False, 'error': result}), 400
                setattr(patient, field, result)
                values_updated = True

        if values_updated:
            patient.remarks = predict_health_condition(
                patient.glucose,
                patient.haemoglobin,
                patient.cholesterol
            )

        patient.updated_at = datetime.utcnow()
        db.session.commit()

        return jsonify({
            'success': True,
            'message': 'Patient record updated successfully',
            'data': patient.to_dict()
        }), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/patients/<int:patient_id>', methods=['DELETE'])
def delete_patient(patient_id):
    try:
        patient = Patient.query.get(patient_id)
        if not patient:
            return jsonify({'success': False, 'error': 'Patient not found'}), 404

        db.session.delete(patient)
        db.session.commit()

        return jsonify({'success': True, 'message': 'Patient record deleted successfully'}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'service': 'Health Prediction API',
        'version': '1.0.0',
        'ai_provider': 'Groq (llama-3.3-70b-versatile)'
    }), 200


# ── DB Init ───────────────────────────────────────────────────────────────────

def init_db():
    with app.app_context():
        db.create_all()
        print("Database tables created successfully!")

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
