import React from 'react';
import { Card, Button } from 'react-bootstrap';

const PatientCard = ({ patient, onEdit, onDelete }) => {

  const getRiskLevelColor = (remarks) => {
    if (!remarks) return 'secondary';

    // Extract Risk Score from remarks
    const scoreMatch = remarks.match(/Risk Score:\s*(\d+)/i);

    if (scoreMatch) {
      const score = parseInt(scoreMatch[1]);

      if (score >= 50) return 'danger';      // High Risk
      if (score >= 25) return 'warning';     // Moderate Risk
      if (score >= 10) return 'info';        // Low Risk
      return 'success';                      // Normal
    }

    return 'secondary';
  };

  const getRiskLabel = (riskLevel) => {
    switch (riskLevel) {
      case 'danger':
        return 'High Risk';
      case 'warning':
        return 'Moderate Risk';
      case 'info':
        return 'Low Risk';
      case 'success':
        return 'Normal';
      default:
        return 'Unknown';
    }
  };

  const riskLevel = getRiskLevelColor(patient.remarks);

  return (
    <Card className="h-100">
      <Card.Header className="d-flex justify-content-between align-items-center">
        <strong>{patient.full_name}</strong>

        <span className={`badge bg-${riskLevel}`}>
          {getRiskLabel(riskLevel)}
        </span>
      </Card.Header>

      <Card.Body>
        <div className="patient-info">
          <p><strong>📧 Email:</strong> {patient.email}</p>
          <p><strong>🎂 DOB:</strong> {patient.date_of_birth}</p>

          <hr />

          <h6>Blood Test Results:</h6>

          <p><strong>🩸 Glucose:</strong> {patient.glucose} mg/dL</p>
          <p><strong>🩸 Haemoglobin:</strong> {patient.haemoglobin} g/dL</p>
          <p><strong>🩸 Cholesterol:</strong> {patient.cholesterol} mg/dL</p>
        </div>

        {patient.remarks && (
          <div className="remarks-box">
            <strong>🤖 AI/ML Health Prediction:</strong>
            <div className="mt-2" style={{ whiteSpace: 'pre-line' }}>
              {patient.remarks}
            </div>
          </div>
        )}
      </Card.Body>

      <Card.Footer className="d-flex justify-content-between align-items-center bg-light">
        <small className="text-muted">
          Updated: {new Date(patient.updated_at).toLocaleDateString()}
        </small>

        <div>
          <Button
            variant="outline-primary"
            size="sm"
            className="me-2"
            onClick={() => onEdit(patient)}
          >
            ✏️ Edit
          </Button>

          <Button
            variant="outline-danger"
            size="sm"
            onClick={() => onDelete(patient.id)}
          >
            🗑️ Delete
          </Button>
        </div>
      </Card.Footer>
    </Card>
  );
};

export default PatientCard;