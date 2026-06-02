import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Alert } from 'react-bootstrap';

const PatientForm = ({ onSubmit, onCancel, initialData }) => {
  const [formData, setFormData] = useState({
    full_name: '',
    date_of_birth: '',
    email: '',
    glucose: '',
    haemoglobin: '',
    cholesterol: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        full_name: initialData.full_name || '',
        date_of_birth: initialData.date_of_birth || '',
        email: initialData.email || '',
        glucose: initialData.glucose || '',
        haemoglobin: initialData.haemoglobin || '',
        cholesterol: initialData.cholesterol || ''
      });
    }
  }, [initialData]);

  const validateForm = () => {
    const newErrors = {};

    // Full name validation
    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Full name is required';
    } else if (formData.full_name.trim().length < 2) {
      newErrors.full_name = 'Full name must be at least 2 characters';
    }

    // Date of birth validation
    if (!formData.date_of_birth) {
      newErrors.date_of_birth = 'Date of birth is required';
    } else {
      const dob = new Date(formData.date_of_birth);
      const today = new Date();
      if (dob > today) {
        newErrors.date_of_birth = 'Date of birth cannot be in the future';
      }
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Invalid email format';
      }
    }

    // Glucose validation
    if (!formData.glucose) {
      newErrors.glucose = 'Glucose level is required';
    } else {
      const glucose = parseFloat(formData.glucose);
      if (isNaN(glucose) || glucose < 50 || glucose > 500) {
        newErrors.glucose = 'Glucose must be between 50 and 500 mg/dL';
      }
    }

    // Haemoglobin validation
    if (!formData.haemoglobin) {
      newErrors.haemoglobin = 'Haemoglobin level is required';
    } else {
      const haemoglobin = parseFloat(formData.haemoglobin);
      if (isNaN(haemoglobin) || haemoglobin < 5 || haemoglobin > 20) {
        newErrors.haemoglobin = 'Haemoglobin must be between 5 and 20 g/dL';
      }
    }

    // Cholesterol validation
    if (!formData.cholesterol) {
      newErrors.cholesterol = 'Cholesterol level is required';
    } else {
      const cholesterol = parseFloat(formData.cholesterol);
      if (isNaN(cholesterol) || cholesterol < 100 || cholesterol > 400) {
        newErrors.cholesterol = 'Cholesterol must be between 100 and 400 mg/dL';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      const submitData = {
        ...formData,
        glucose: parseFloat(formData.glucose),
        haemoglobin: parseFloat(formData.haemoglobin),
        cholesterol: parseFloat(formData.cholesterol)
      };
      
      if (initialData) {
        onSubmit(initialData.id, submitData);
      } else {
        onSubmit(submitData);
      }
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        {initialData ? 'Edit Patient Information' : 'New Patient Information'}
      </div>
      <div className="card-body">
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Full Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  isInvalid={!!errors.full_name}
                  placeholder="Enter full name"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.full_name}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Date of Birth *</Form.Label>
                <Form.Control
                  type="date"
                  name="date_of_birth"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  isInvalid={!!errors.date_of_birth}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.date_of_birth}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Email Address *</Form.Label>
            <Form.Control
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              isInvalid={!!errors.email}
              placeholder="example@email.com"
            />
            <Form.Control.Feedback type="invalid">
              {errors.email}
            </Form.Control.Feedback>
          </Form.Group>

          <h5 className="mt-4 mb-3">Blood Test Results</h5>

          <Row>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Glucose (mg/dL) *</Form.Label>
                <Form.Control
                  type="number"
                  name="glucose"
                  value={formData.glucose}
                  onChange={handleChange}
                  isInvalid={!!errors.glucose}
                  placeholder="70-140"
                  step="0.1"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.glucose}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  Normal range: 70-140 mg/dL
                </Form.Text>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Haemoglobin (g/dL) *</Form.Label>
                <Form.Control
                  type="number"
                  name="haemoglobin"
                  value={formData.haemoglobin}
                  onChange={handleChange}
                  isInvalid={!!errors.haemoglobin}
                  placeholder="12-16"
                  step="0.1"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.haemoglobin}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  Normal range: 12-16 g/dL
                </Form.Text>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Cholesterol (mg/dL) *</Form.Label>
                <Form.Control
                  type="number"
                  name="cholesterol"
                  value={formData.cholesterol}
                  onChange={handleChange}
                  isInvalid={!!errors.cholesterol}
                  placeholder="150-240"
                  step="0.1"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.cholesterol}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  Normal range: 150-240 mg/dL
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>

          <Alert variant="info" className="mt-3">
            <strong>🤖 AI/ML Prediction:</strong> Health condition remarks will be automatically generated 
            based on the blood test values after submission.
          </Alert>

          <div className="d-flex gap-2 mt-4">
            <Button variant="primary" type="submit">
              {initialData ? '💾 Update Record' : '➕ Create Record'}
            </Button>
            <Button variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default PatientForm;
