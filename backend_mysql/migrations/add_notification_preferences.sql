-- Add notification preferences for job seekers
-- This allows job seekers to specify what types of jobs they want to be notified about

-- Create notification preferences table
CREATE TABLE IF NOT EXISTS notification_preferences (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  notify_new_jobs BOOLEAN DEFAULT TRUE,
  notify_application_status BOOLEAN DEFAULT TRUE,
  notify_messages BOOLEAN DEFAULT TRUE,
  
  -- Job matching preferences
  preferred_categories TEXT,  -- JSON array of categories
  preferred_locations TEXT,   -- JSON array of {state, city, village}
  preferred_job_types TEXT,   -- JSON array: ['Full-time', 'Part-time', 'Contract', 'Daily Wage']
  salary_min INT,
  salary_max INT,
  
  -- Notification channels
  email_notifications BOOLEAN DEFAULT TRUE,
  push_notifications BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_preference (user_id),
  INDEX idx_user (user_id)
);

-- Update notifications table to match the controller expectations
ALTER TABLE notifications 
  MODIFY COLUMN userId INT NOT NULL,
  ADD COLUMN IF NOT EXISTS user_id INT AFTER id,
  ADD COLUMN IF NOT EXISTS type VARCHAR(50) AFTER message,
  ADD COLUMN IF NOT EXISTS title VARCHAR(255) AFTER type,
  ADD COLUMN IF NOT EXISTS related_id INT AFTER title,
  ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT FALSE AFTER related_id,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER is_read;

-- Copy data if userId exists and user_id doesn't
UPDATE notifications SET user_id = userId WHERE user_id IS NULL;

-- Update column names for consistency
ALTER TABLE notifications 
  DROP COLUMN IF EXISTS userId,
  DROP COLUMN IF EXISTS isRead,
  DROP COLUMN IF EXISTS createdAt;

-- Insert default preferences for existing job seekers
INSERT INTO notification_preferences (user_id, notify_new_jobs)
SELECT id, TRUE FROM users WHERE role = 'seeker'
ON DUPLICATE KEY UPDATE user_id = user_id;
