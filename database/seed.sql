-- Optional sample rows (safe to run more than once).
INSERT INTO students (full_name, email, course)
VALUES
    ('Amina Yusuf', 'amina@example.com', 'Computer Science'),
    ('Liam Chen', 'liam@example.com', 'Business Administration'),
    ('Sofia Rossi', 'sofia@example.com', 'Graphic Design')
ON CONFLICT (email) DO NOTHING;
