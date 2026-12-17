-- Run once in interntrack_db after backing up the database.
-- These nullable fields keep existing application rows valid.
ALTER TABLE applications
  ADD COLUMN age TINYINT UNSIGNED NULL AFTER full_name,
  ADD COLUMN education VARCHAR(190) NULL AFTER phone;
