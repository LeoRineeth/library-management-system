const db = require('../config/db');

async function ensureBookDescriptionColumn() {
    await db.query(
        'ALTER TABLE Books ADD COLUMN IF NOT EXISTS Description TEXT NULL'
    );
}

async function ensureAdditionalBooksSeeded() {
    const curatedBooks = [
        // 5 books: Shakespeare, W. B. Yeats, Ruskin Bond
        ['Hamlet', 'William Shakespeare', '9781000000001', 'Classic Drama', 5, 'Physical', 350.00, 'A tragedy about duty, revenge, and moral conflict in royal life.'],
        ['Macbeth', 'William Shakespeare', '9781000000002', 'Classic Drama', 5, 'Physical', 320.00, 'A dramatic exploration of ambition, guilt, and consequences of power.'],
        ['Julius Caesar', 'William Shakespeare', '9781000000003', 'Classic Drama', 4, 'Physical', 300.00, 'A political tragedy focused on loyalty, betrayal, and leadership.'],
        ['The Tower', 'W. B. Yeats', '9781000000004', 'Poetry', 4, 'Physical', 280.00, 'A notable poetry collection reflecting identity, mythology, and aging.'],
        ['The Room on the Roof', 'Ruskin Bond', '9781000000005', 'Coming-of-Age', 6, 'Physical', 260.00, 'A gentle coming-of-age story set in the hills of India.'],

        // 5 science and space research/facts books
        ['Astrophysics for People in a Hurry', 'Neil deGrasse Tyson', '9781000000006', 'Science & Space', 5, 'EBook', 550.00, 'An accessible introduction to key astrophysics ideas and cosmic facts.'],
        ['Cosmos', 'Carl Sagan', '9781000000007', 'Science & Space', 5, 'Physical', 640.00, 'A classic journey through the universe, scientific thought, and discovery.'],
        ['A Brief History of Time', 'Stephen Hawking', '9781000000008', 'Science & Space', 5, 'Physical', 620.00, 'Explains black holes, time, and the structure of the universe for beginners.'],
        ['The Fabric of the Cosmos', 'Brian Greene', '9781000000009', 'Science & Space', 4, 'EBook', 700.00, 'A readable guide to space, time, and modern physics concepts.'],
        ['Packing for Mars', 'Mary Roach', '9781000000010', 'Science & Space', 4, 'Physical', 520.00, 'A factual and engaging look at human challenges in space travel.'],

        // 5 story books
        ['The Alchemist', 'Paulo Coelho', '9781000000011', 'Story', 7, 'Physical', 300.00, 'An inspirational story about purpose, dreams, and personal growth.'],
        ['The Little Prince', 'Antoine de Saint-Exupery', '9781000000012', 'Story', 7, 'Physical', 280.00, 'A timeless story with simple lessons on friendship and human values.'],
        ['The Kite Runner', 'Khaled Hosseini', '9781000000013', 'Story', 6, 'Physical', 420.00, 'A moving story of friendship, guilt, and redemption across years.'],
        ['Life of Pi', 'Yann Martel', '9781000000014', 'Story', 6, 'Physical', 390.00, 'An imaginative survival story blending adventure and belief.'],
        ['The Book Thief', 'Markus Zusak', '9781000000015', 'Story', 5, 'Physical', 450.00, 'A powerful narrative about books, courage, and humanity during war.'],

        // 10 computer science engineering and AI/ML books
        ['Introduction to Algorithms', 'Thomas H. Cormen', '9781000000016', 'Computer Science', 4, 'EBook', 1800.00, 'A foundational text for algorithm design and analysis used in engineering studies.'],
        ['Operating System Concepts', 'Abraham Silberschatz', '9781000000017', 'Computer Science', 4, 'EBook', 1650.00, 'Covers core operating system design, processes, memory, and concurrency.'],
        ['Computer Networks', 'Andrew S. Tanenbaum', '9781000000018', 'Computer Science', 4, 'EBook', 1550.00, 'Explains networking layers, protocols, routing, and practical communication systems.'],
        ['Database System Concepts', 'Abraham Silberschatz', '9781000000019', 'Computer Science', 4, 'EBook', 1600.00, 'A core DBMS text on data models, SQL, transactions, and indexing.'],
        ['Artificial Intelligence: A Modern Approach', 'Stuart Russell', '9781000000020', 'AI/ML', 4, 'EBook', 2100.00, 'Comprehensive AI concepts including search, reasoning, and intelligent agents.'],
        ['Pattern Recognition and Machine Learning', 'Christopher M. Bishop', '9781000000021', 'AI/ML', 3, 'EBook', 2200.00, 'Mathematical and practical foundations of machine learning models.'],
        ['Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow', 'Aurelien Geron', '9781000000022', 'AI/ML', 5, 'EBook', 1900.00, 'Project-oriented guide to applied machine learning and deep learning workflows.'],
        ['Deep Learning', 'Ian Goodfellow', '9781000000023', 'AI/ML', 3, 'EBook', 2400.00, 'A standard deep learning reference for neural networks and representation learning.'],
        ['Reinforcement Learning: An Introduction', 'Richard S. Sutton', '9781000000024', 'AI/ML', 3, 'EBook', 2000.00, 'Covers RL fundamentals, value methods, and policy learning approaches.'],
        ['Python Machine Learning', 'Sebastian Raschka', '9781000000025', 'AI/ML', 5, 'EBook', 1700.00, 'Practical machine learning techniques and model building using Python.'],

        // Existing additions
        ['Sapiens: A Brief History of Humankind', 'Yuval Noah Harari', '9780062316097', 'History', 6, 'Physical', 699.00, 'A clear introduction to human history that explains how cultures, beliefs, and societies evolved over time.'],
        ['The Hidden Life of Trees', 'Peter Wohlleben', '9781771642484', 'Nature', 4, 'Physical', 499.00, 'A beginner-friendly look at forest ecology, showing how trees communicate and support each other in nature.']
    ];

    for (const book of curatedBooks) {
        await db.query(
            `INSERT INTO Books (Title, Author, ISBN, Category, Quantity, Type, Price, Description)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE Title = Title`,
            book
        );
    }
}

async function ensureCoreBookDescriptions() {
    await db.query(
        `UPDATE Books
         SET Description = CASE
            WHEN ISBN = '9780743273565' THEN ?
            WHEN ISBN = '9780132350884' THEN ?
            WHEN ISBN = '9780451524935' THEN ?
            ELSE Description
         END
         WHERE ISBN IN ('9780743273565', '9780132350884', '9780451524935')
           AND (Description IS NULL OR TRIM(Description) = '')`,
        [
            'A classic novel about dreams, wealth, and love in 1920s America.',
            'A practical guide to writing clean, maintainable, and readable code.',
            'A dystopian novel about surveillance, propaganda, and loss of freedom.'
        ]
    );
}

exports.getAllBooks = async (req, res) => {
    try {
        await ensureBookDescriptionColumn();
        await ensureAdditionalBooksSeeded();
        await ensureCoreBookDescriptions();
        const [books] = await db.query('SELECT * FROM Books');
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.addBook = async (req, res) => {
    try {
        await ensureBookDescriptionColumn();
        const { title, author, isbn, category, quantity, type, price, description } = req.body;
        await db.query(
            'INSERT INTO Books (Title, Author, ISBN, Category, Quantity, Type, Price, Description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [title, author, isbn, category, quantity, type, price, description || null]
        );
        res.status(201).json({ message: 'Book added successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateBook = async (req, res) => {
    try {
        await ensureBookDescriptionColumn();
        const { id } = req.params;
        const { title, author, isbn, category, quantity, type, price, description } = req.body;
        await db.query(
            'UPDATE Books SET Title=?, Author=?, ISBN=?, Category=?, Quantity=?, Type=?, Price=?, Description=? WHERE BookID=?',
            [title, author, isbn, category, quantity, type, price, description || null, id]
        );
        res.json({ message: 'Book updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteBook = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM Books WHERE BookID=?', [id]);
        res.json({ message: 'Book deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
