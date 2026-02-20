-- Users are not seeded with default credentials.
-- Create users via the Register page or secure admin tooling.

INSERT INTO Books (Title, Author, ISBN, Category, Description, Quantity, Type, Price) VALUES 
('The Great Gatsby', 'F. Scott Fitzgerald', '9780743273565', 'Fiction', 'A classic novel exploring ambition, love, and class in the Jazz Age.', 5, 'Physical', 300.00),
('Clean Code', 'Robert C. Martin', '9780132350884', 'Technology', 'Practical coding principles to write readable and maintainable software.', 3, 'EBook', 2500.00),
('1984', 'George Orwell', '9780451524935', 'Dystopian', 'A powerful story about surveillance, control, and freedom of thought.', 10, 'Physical', 200.00),
('Sapiens: A Brief History of Humankind', 'Yuval Noah Harari', '9780062316097', 'History', 'A clear introduction to human history that explains how cultures and societies evolved.', 6, 'Physical', 699.00),
('The Hidden Life of Trees', 'Peter Wohlleben', '9781771642484', 'Nature', 'A beginner-friendly look at forest ecology and how trees communicate and cooperate.', 4, 'Physical', 499.00);
