-- A patient shares their reports with a doctor by adding them here.
CREATE TABLE doctor_patients (
  doctor_id  INT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  patient_id INT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (doctor_id, patient_id),
  CHECK (doctor_id <> patient_id)
);

CREATE INDEX doctor_patients_patient_id_idx ON doctor_patients (patient_id);
