import React from 'react';
import PatientCard from './PatientCard';

const PatientList = ({ patients, onEdit, onDelete }) => {
  if (patients.length === 0) {
    return (
      <div className="alert alert-info text-center">
        No patient records found
      </div>
    );
  }

  return (
    <div className="row">
      {patients.map(patient => (
        <div key={patient.id} className="col-md-6 col-lg-4 mb-4">
          <PatientCard
            patient={patient}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
};

export default PatientList;
