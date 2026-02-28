-- Create ratings table for job ratings
CREATE TABLE IF NOT EXISTS job_ratings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  job_id INT NOT NULL,
  seeker_id INT NOT NULL,
  employer_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (seeker_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_seeker_job (seeker_id, job_id)
);

-- Add average_rating column to jobs table if it doesn't exist
ALTER TABLE jobs ADD COLUMN average_rating DECIMAL(3,2) DEFAULT 0.00;
ALTER TABLE jobs ADD COLUMN total_ratings INT DEFAULT 0;
