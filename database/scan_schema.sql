ALTER TABLE scans ADD COLUMN image_data MEDIUMBLOB;
ALTER TABLE scans ADD COLUMN confirmed_at TIMESTAMP NULL;

ALTER TABLE pantry_history ADD COLUMN scan_id INT NULL;
ALTER TABLE pantry_history ADD FOREIGN KEY (scan_id) REFERENCES scans(id);
