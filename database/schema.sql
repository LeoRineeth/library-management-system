-- Users Table
CREATE TABLE IF NOT EXISTS Users (
    UserID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(255) NOT NULL,
    Email VARCHAR(255) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
    Role ENUM('Admin', 'User') DEFAULT 'User',
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Books Table
CREATE TABLE IF NOT EXISTS Books (
    BookID INT AUTO_INCREMENT PRIMARY KEY,
    Title VARCHAR(255) NOT NULL,
    Author VARCHAR(255) NOT NULL,
    ISBN VARCHAR(13) NOT NULL UNIQUE,
    Category VARCHAR(100),
    Description TEXT,
    Quantity INT DEFAULT 0,
    Type ENUM('Physical', 'EBook') NOT NULL,
    Price DECIMAL(10, 2) NOT NULL
);

-- BorrowRecords Table
CREATE TABLE IF NOT EXISTS BorrowRecords (
    RecordID INT AUTO_INCREMENT PRIMARY KEY,
    UserID INT,
    BookID INT,
    IssueDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    DueDate DATETIME NOT NULL,
    ReturnDate DATETIME,
    Status ENUM('Issued', 'Returned', 'Overdue') DEFAULT 'Issued',
    OverdueDays INT DEFAULT 0,
    FineAmount DECIMAL(10, 2) DEFAULT 0.00,
    FOREIGN KEY (UserID) REFERENCES Users(UserID),
    FOREIGN KEY (BookID) REFERENCES Books(BookID)
);
