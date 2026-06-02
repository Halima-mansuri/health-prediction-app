import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import PatientForm from './components/PatientForm';
import PatientList from './components/PatientList';
import patientService from './api/patientService';
import 'bootstrap-icons/font/bootstrap-icons.css';

function App() {
  const [patients, setPatients] = useState([]);
  const [editingPatient, setEditingPatient] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await patientService.getAllPatients();
      if (response.success) {
        setPatients(response.data);
      }
    } catch (error) {
      showAlert('Failed to fetch patients', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: '' }), 5000);
  };

  const handleCreatePatient = async (patientData) => {
    try {
      const response = await patientService.createPatient(patientData);
      if (response.success) {
        showAlert('Patient record created successfully!', 'success');
        fetchPatients();
        setShowForm(false);
        setEditingPatient(null);
      }
    } catch (error) {
      showAlert(error.error || 'Failed to create patient', 'danger');
    }
  };

  const handleUpdatePatient = async (id, patientData) => {
    try {
      const response = await patientService.updatePatient(id, patientData);
      if (response.success) {
        showAlert('Patient record updated successfully!', 'success');
        fetchPatients();
        setShowForm(false);
        setEditingPatient(null);
      }
    } catch (error) {
      showAlert(error.error || 'Failed to update patient', 'danger');
    }
  };

  const handleDeletePatient = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient record?')) {
      try {
        const response = await patientService.deletePatient(id);
        if (response.success) {
          showAlert('Patient record deleted successfully!', 'success');
          fetchPatients();
        }
      } catch (error) {
        showAlert(error.error || 'Failed to delete patient', 'danger');
      }
    }
  };

  const handleEdit = (patient) => {
    setEditingPatient(patient);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingPatient(null);
  };

  return (
    <div className="App">
      <nav className="navbar navbar-dark bg-primary shadow-sm mb-4">
        <div className="container d-flex align-items-center">
          <h1 className="navbar-brand mb-0 d-flex align-items-center gap-2">
            <i className="bi bi-heart-pulse-fill fs-2"></i>
            <span>Health Prediction Application</span>
          </h1>
        </div>
      </nav>

      <div className="container">
        {alert.show && (
          <div className={`alert alert-${alert.type} alert-dismissible fade show`} role="alert">
            {alert.message}
            <button
              type="button"
              className="btn-close"
              onClick={() => setAlert({ show: false, message: '', type: '' })}
            ></button>
          </div>
        )}

        {!showForm ? (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2>Patient Records</h2>
              <button
                className="btn btn-primary"
                onClick={() => setShowForm(true)}
              >
                ➕ Add New Patient
              </button>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : patients.length === 0 ? (
              <div className="alert alert-info text-center py-5">
                <h4>No patient records found</h4>
                <p>Click "Add New Patient" to create your first record</p>
              </div>
            ) : (
              <PatientList
                patients={patients}
                onEdit={handleEdit}
                onDelete={handleDeletePatient}
              />
            )}
          </div>
        ) : (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2>{editingPatient ? 'Edit Patient Record' : 'Add New Patient'}</h2>
              <button className="btn btn-secondary" onClick={handleCancel}>
                ← Back to List
              </button>
            </div>

            <PatientForm
              onSubmit={editingPatient ? handleUpdatePatient : handleCreatePatient}
              onCancel={handleCancel}
              initialData={editingPatient}
            />
          </div>
        )}
      </div>

      <footer className="mt-5 py-4 bg-light text-center">
        <div className="container">
          <p className="text-muted mb-0">
            Health Prediction Application © 2026 | Powered by Halima Mansuri
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
