import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [books, setBooks] = useState([]);
    const [newBook, setNewBook] = useState({ title: '', author: '', isbn: '', category: '', quantity: 0, type: 'Physical', price: 0, description: '' });
    const [borrowSummary, setBorrowSummary] = useState([]);
    const [editingBook, setEditingBook] = useState(null);

    useEffect(() => {
        fetchBooks();
        fetchBorrowSummary();
    }, []);

    const fetchBooks = async () => {
        const { data } = await api.get('/books');
        setBooks(data);
    };

    const fetchBorrowSummary = async () => {
        try {
            const { data } = await api.get('/borrow/admin-summary');
            setBorrowSummary(data);
        } catch (error) {
            console.error('Error fetching admin borrow summary:', error);
        }
    };

    const handleAddBook = async (e) => {
        e.preventDefault();
        try {
            if (editingBook) {
                await api.put(`/books/${editingBook.BookID}`, newBook);
                setEditingBook(null);
            } else {
                await api.post('/books', newBook);
            }
            fetchBooks();
            fetchBorrowSummary();
            setNewBook({ title: '', author: '', isbn: '', category: '', quantity: 0, type: 'Physical', price: 0, description: '' });
        } catch (error) {
            alert('Error saving book');
        }
    };

    const handleEdit = (book) => {
        setEditingBook(book);
        setNewBook({
            title: book.Title,
            author: book.Author,
            isbn: book.ISBN,
            category: book.Category,
            quantity: book.Quantity,
            type: book.Type,
            price: book.Price,
            description: book.Description || ''
        });
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            await api.delete(`/books/${id}`);
            fetchBooks();
            fetchBorrowSummary();
        }
    };

    const handleIssueBook = async (bookId) => {
        const userId = prompt("Enter User ID to issue to:");
        if (!userId) return;

        try {
            await api.post('/borrow/borrow', {
                userId,
                bookId
            });
            alert('Book issued successfully!');
            fetchBooks();
            fetchBorrowSummary();
        } catch (error) {
            alert(error.response?.data?.message || 'Error issuing book');
        }
    };

    const formatDate = (value) => {
        if (!value) return '-';
        const d = new Date(value);
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yyyy = d.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    };

    const borrowRows = borrowSummary.flatMap((user) =>
        user.records.map((record) => ({
            userId: user.userId,
            userName: user.name,
            email: user.email,
            title: record.title,
            status: record.status,
            issueDate: record.issueDate,
            dueDate: record.dueDate,
            returnDate: record.returnDate,
            fineAmount: record.fineAmount,
            payableAmount: record.payableAmount,
            paidAmount: record.paidAmount
        }))
    );

    return (
        <div style={{ padding: '20px' }}>
            <button
                onClick={() => navigate('/')}
                style={{ marginBottom: '10px', background: '#1976d2', color: '#fff', border: 'none' }}
            >
                Return to Home
            </button>
            <h1>Admin Dashboard</h1>

            <div style={{ marginBottom: '20px', border: '1px solid #ccc', padding: '10px' }}>
                <h3>Borrow Records</h3>
                {borrowRows.length === 0 ? (
                    <p>No borrow records found yet.</p>
                ) : (
                    <table border="1" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10px' }}>
                        <thead>
                            <tr>
                                <th>User ID</th>
                                <th>User</th>
                                <th>Email</th>
                                <th>Book Title</th>
                                <th>Status</th>
                                <th>Issue Date</th>
                                <th>Due Date</th>
                                <th>Return Date</th>
                                <th>Fine</th>
                                <th>Payable</th>
                                <th>Paid Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {borrowRows.map((row, index) => (
                                <tr key={`${row.email}-${row.title}-${index}`}>
                                    <td>{row.userId}</td>
                                    <td>{row.userName}</td>
                                    <td>{row.email}</td>
                                    <td>{row.title}</td>
                                    <td>{row.status}</td>
                                    <td>{formatDate(row.issueDate)}</td>
                                    <td>{formatDate(row.dueDate)}</td>
                                    <td>{formatDate(row.returnDate)}</td>
                                    <td>{row.fineAmount ?? 0}</td>
                                    <td>{row.payableAmount ?? 0}</td>
                                    <td>{row.paidAmount ?? 0}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div style={{ marginBottom: '20px', border: '1px solid #ccc', padding: '10px' }}>
                <h3>{editingBook ? 'Edit Book' : 'Add New Book'}</h3>
                <form onSubmit={handleAddBook} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <input placeholder="Title" value={newBook.title} onChange={e => setNewBook({ ...newBook, title: e.target.value })} required />
                    <input placeholder="Author" value={newBook.author} onChange={e => setNewBook({ ...newBook, author: e.target.value })} required />
                    <input placeholder="ISBN" value={newBook.isbn} onChange={e => setNewBook({ ...newBook, isbn: e.target.value })} required />
                    <input placeholder="Category" value={newBook.category} onChange={e => setNewBook({ ...newBook, category: e.target.value })} />
                    <input type="number" placeholder="Quantity" value={newBook.quantity} onChange={e => setNewBook({ ...newBook, quantity: e.target.value })} required />
                    <select value={newBook.type} onChange={e => setNewBook({ ...newBook, type: e.target.value })}>
                        <option value="Physical">Physical</option>
                        <option value="EBook">EBook</option>
                    </select>
                    <input type="number" placeholder="Price" value={newBook.price} onChange={e => setNewBook({ ...newBook, price: e.target.value })} required />
                    <textarea
                        placeholder="Short description (helps users understand topics/genres)"
                        value={newBook.description}
                        onChange={e => setNewBook({ ...newBook, description: e.target.value })}
                        style={{ gridColumn: 'span 2', minHeight: '70px' }}
                    />
                    <button type="submit" style={{ gridColumn: 'span 2' }}>{editingBook ? 'Update Book' : 'Add Book'}</button>
                    {editingBook && <button type="button" onClick={() => { setNewBook({ title: '', author: '', isbn: '', category: '', quantity: 0, type: 'Physical', price: 0, description: '' }); setEditingBook(null); }} style={{ gridColumn: 'span 2', background: 'grey' }}>Cancel Edit</button>}
                </form>
            </div>

            <h3>All Books</h3>
            <table border="1" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Author</th>
                        <th>ISBN</th>
                        <th>Quantity</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {books.map(book => (
                        <tr key={book.BookID}>
                            <td>{book.Title}</td>
                            <td>{book.Author}</td>
                            <td>{book.ISBN}</td>
                            <td>{book.Quantity}</td>
                            <td>
                                <button onClick={() => handleEdit(book)} style={{ marginRight: '5px' }}>Edit</button>
                                <button onClick={() => handleDelete(book.BookID)} style={{ background: 'red', color: 'white', marginRight: '5px' }}>Delete</button>
                                <button onClick={() => handleIssueBook(book.BookID)} style={{ background: 'green', color: 'white' }}>Issue</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminDashboard;
