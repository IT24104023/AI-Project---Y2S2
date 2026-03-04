-- ============================================================
--  DentAI - MySQL Full Schema
--  Auto-generated from SQLAlchemy models
-- ============================================================

CREATE DATABASE IF NOT EXISTS dentai_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dentai_db;

SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE suppliers (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	name VARCHAR(200) NOT NULL, 
	contact_person VARCHAR(100), 
	email VARCHAR(120), 
	phone VARCHAR(20), 
	address TEXT, 
	website VARCHAR(255), 
	category VARCHAR(50), 
	tax_id VARCHAR(50), 
	payment_terms VARCHAR(100), 
	is_active BOOL, 
	rating FLOAT, 
	notes TEXT, 
	created_at DATETIME, 
	updated_at DATETIME, 
	PRIMARY KEY (id), 
	UNIQUE (email)
);

CREATE TABLE users (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	email VARCHAR(120) NOT NULL, 
	password_hash VARCHAR(256) NOT NULL, 
	first_name VARCHAR(50) NOT NULL, 
	last_name VARCHAR(50) NOT NULL, 
	phone VARCHAR(20), 
	date_of_birth DATE, 
	gender VARCHAR(10), 
	address TEXT, 
	profile_image VARCHAR(255), 
	`role` VARCHAR(20), 
	is_active BOOL, 
	created_at DATETIME, 
	updated_at DATETIME, 
	specialization VARCHAR(100), 
	license_number VARCHAR(50), 
	years_experience INTEGER, 
	consultation_fee FLOAT, 
	available_days VARCHAR(100), 
	PRIMARY KEY (id)
);

CREATE TABLE appointments (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	patient_id INTEGER NOT NULL, 
	doctor_id INTEGER NOT NULL, 
	appointment_date DATE NOT NULL, 
	appointment_time TIME NOT NULL, 
	duration_minutes INTEGER, 
	appointment_type VARCHAR(50), 
	reason TEXT, 
	status VARCHAR(20), 
	notes TEXT, 
	fee FLOAT, 
	payment_status VARCHAR(20), 
	created_at DATETIME, 
	updated_at DATETIME, 
	PRIMARY KEY (id), 
	FOREIGN KEY(patient_id) REFERENCES users (id), 
	FOREIGN KEY(doctor_id) REFERENCES users (id)
);

CREATE TABLE audit_logs (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	user_id INTEGER, 
	action VARCHAR(100) NOT NULL, 
	resource_type VARCHAR(50), 
	resource_id INTEGER, 
	details TEXT, 
	ip_address VARCHAR(45), 
	created_at DATETIME, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id)
);

CREATE TABLE diagnostic_results (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	patient_id INTEGER NOT NULL, 
	image_path VARCHAR(255) NOT NULL, 
	image_type VARCHAR(20), 
	caries_detected BOOL, 
	caries_confidence FLOAT, 
	caries_severity VARCHAR(20), 
	caries_locations TEXT, 
	malocclusion_class VARCHAR(20), 
	malocclusion_confidence FLOAT, 
	malocclusion_details TEXT, 
	wounds_detected BOOL, 
	wound_count INTEGER, 
	wound_confidence FLOAT, 
	wound_locations TEXT, 
	calculus_detected BOOL, 
	calculus_density VARCHAR(20), 
	calculus_confidence FLOAT, 
	calculus_locations TEXT, 
	overall_severity VARCHAR(20), 
	treatment_recommendations TEXT, 
	inference_time_ms FLOAT, 
	heatmap_path VARCHAR(255), 
	report_path VARCHAR(255), 
	created_at DATETIME, 
	PRIMARY KEY (id), 
	FOREIGN KEY(patient_id) REFERENCES users (id)
);

CREATE TABLE doctor_profiles (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	user_id INTEGER NOT NULL, 
	specializations TEXT, 
	sub_specializations TEXT, 
	qualifications TEXT, 
	certifications TEXT, 
	professional_memberships TEXT, 
	clinic_name VARCHAR(200), 
	clinic_address TEXT, 
	clinic_phone VARCHAR(20), 
	clinic_email VARCHAR(120), 
	working_hours TEXT, 
	max_patients_per_day INTEGER, 
	total_patients_treated INTEGER, 
	average_rating FLOAT, 
	total_reviews INTEGER, 
	biography TEXT, 
	languages_spoken TEXT, 
	accepts_new_patients BOOL, 
	telemedicine_available BOOL, 
	created_at DATETIME, 
	updated_at DATETIME, 
	PRIMARY KEY (id), 
	UNIQUE (user_id), 
	FOREIGN KEY(user_id) REFERENCES users (id)
);

CREATE TABLE emergency_contacts (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	user_id INTEGER NOT NULL, 
	name VARCHAR(100) NOT NULL, 
	relationship VARCHAR(50), 
	phone VARCHAR(20) NOT NULL, 
	email VARCHAR(120), 
	address TEXT, 
	is_primary BOOL, 
	created_at DATETIME, 
	updated_at DATETIME, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id)
);

CREATE TABLE medical_records (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	patient_id INTEGER NOT NULL, 
	record_type VARCHAR(50), 
	title VARCHAR(200) NOT NULL, 
	description TEXT, 
	file_path VARCHAR(255), 
	file_type VARCHAR(50), 
	is_archived BOOL, 
	created_by INTEGER, 
	created_at DATETIME, 
	updated_at DATETIME, 
	PRIMARY KEY (id), 
	FOREIGN KEY(patient_id) REFERENCES users (id), 
	FOREIGN KEY(created_by) REFERENCES users (id)
);

CREATE TABLE notifications (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	user_id INTEGER NOT NULL, 
	title VARCHAR(200) NOT NULL, 
	message TEXT NOT NULL, 
	type VARCHAR(30), 
	reference_id INTEGER, 
	reference_type VARCHAR(30), 
	is_read BOOL, 
	created_at DATETIME, 
	PRIMARY KEY (id), 
	FOREIGN KEY(user_id) REFERENCES users (id)
);

CREATE TABLE patient_profiles (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	user_id INTEGER NOT NULL, 
	blood_type VARCHAR(5), 
	allergies TEXT, 
	chronic_conditions TEXT, 
	current_medications TEXT, 
	past_surgeries TEXT, 
	family_history TEXT, 
	last_dental_visit DATE, 
	dental_insurance_provider VARCHAR(100), 
	dental_insurance_number VARCHAR(50), 
	preferred_doctor_id INTEGER, 
	dental_anxiety_level INTEGER, 
	smoking_status VARCHAR(20), 
	alcohol_consumption VARCHAR(20), 
	diet_type VARCHAR(50), 
	emergency_contact_name VARCHAR(100), 
	emergency_contact_phone VARCHAR(20), 
	emergency_contact_relation VARCHAR(50), 
	created_at DATETIME, 
	updated_at DATETIME, 
	PRIMARY KEY (id), 
	UNIQUE (user_id), 
	FOREIGN KEY(user_id) REFERENCES users (id), 
	FOREIGN KEY(preferred_doctor_id) REFERENCES users (id)
);

CREATE TABLE supplier_orders (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	supplier_id INTEGER NOT NULL, 
	ordered_by INTEGER NOT NULL, 
	total_amount FLOAT NOT NULL, 
	status VARCHAR(20), 
	expected_delivery DATE, 
	actual_delivery DATE, 
	invoice_number VARCHAR(50), 
	notes TEXT, 
	created_at DATETIME, 
	updated_at DATETIME, 
	PRIMARY KEY (id), 
	FOREIGN KEY(supplier_id) REFERENCES suppliers (id), 
	FOREIGN KEY(ordered_by) REFERENCES users (id)
);

CREATE TABLE supplier_products (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	supplier_id INTEGER NOT NULL, 
	name VARCHAR(200) NOT NULL, 
	sku VARCHAR(50), 
	category VARCHAR(50), 
	description TEXT, 
	unit VARCHAR(20), 
	unit_price FLOAT NOT NULL, 
	minimum_order_qty INTEGER, 
	stock_quantity INTEGER, 
	reorder_level INTEGER, 
	is_available BOOL, 
	created_at DATETIME, 
	PRIMARY KEY (id), 
	FOREIGN KEY(supplier_id) REFERENCES suppliers (id)
);

CREATE TABLE feedback (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	patient_id INTEGER NOT NULL, 
	doctor_id INTEGER, 
	appointment_id INTEGER, 
	rating INTEGER NOT NULL, 
	review TEXT, 
	category VARCHAR(50), 
	is_anonymous BOOL, 
	created_at DATETIME, 
	updated_at DATETIME, 
	PRIMARY KEY (id), 
	FOREIGN KEY(patient_id) REFERENCES users (id), 
	FOREIGN KEY(doctor_id) REFERENCES users (id), 
	FOREIGN KEY(appointment_id) REFERENCES appointments (id)
);

CREATE TABLE prescriptions (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	patient_id INTEGER NOT NULL, 
	doctor_id INTEGER NOT NULL, 
	appointment_id INTEGER, 
	diagnosis TEXT NOT NULL, 
	notes TEXT, 
	status VARCHAR(20), 
	issued_at DATETIME, 
	valid_until DATE, 
	created_at DATETIME, 
	updated_at DATETIME, 
	PRIMARY KEY (id), 
	FOREIGN KEY(patient_id) REFERENCES users (id), 
	FOREIGN KEY(doctor_id) REFERENCES users (id), 
	FOREIGN KEY(appointment_id) REFERENCES appointments (id)
);

CREATE TABLE supplier_order_items (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	order_id INTEGER NOT NULL, 
	product_id INTEGER, 
	product_name VARCHAR(200) NOT NULL, 
	quantity INTEGER NOT NULL, 
	unit_price FLOAT NOT NULL, 
	total_price FLOAT NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(order_id) REFERENCES supplier_orders (id), 
	FOREIGN KEY(product_id) REFERENCES supplier_products (id)
);

CREATE TABLE medication_orders (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	patient_id INTEGER NOT NULL, 
	prescription_id INTEGER, 
	total_amount FLOAT NOT NULL, 
	status VARCHAR(20), 
	payment_status VARCHAR(20), 
	payment_method VARCHAR(50), 
	stripe_payment_id VARCHAR(100), 
	delivery_address TEXT, 
	notes TEXT, 
	created_at DATETIME, 
	updated_at DATETIME, 
	PRIMARY KEY (id), 
	FOREIGN KEY(patient_id) REFERENCES users (id), 
	FOREIGN KEY(prescription_id) REFERENCES prescriptions (id)
);

CREATE TABLE prescription_medications (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	prescription_id INTEGER NOT NULL, 
	medication_name VARCHAR(100) NOT NULL, 
	dosage VARCHAR(50), 
	frequency VARCHAR(50), 
	duration VARCHAR(50), 
	instructions TEXT, 
	quantity INTEGER, 
	PRIMARY KEY (id), 
	FOREIGN KEY(prescription_id) REFERENCES prescriptions (id)
);

CREATE TABLE order_items (
	id INTEGER NOT NULL AUTO_INCREMENT, 
	order_id INTEGER NOT NULL, 
	medication_name VARCHAR(100) NOT NULL, 
	quantity INTEGER NOT NULL, 
	unit_price FLOAT NOT NULL, 
	total_price FLOAT NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(order_id) REFERENCES medication_orders (id)
);

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
--  Demo Users (run AFTER tables are created)
-- ============================================================
-- Passwords are hashed. Use the seed script to add demo users
-- instead, OR run the app and register via the UI.
