import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const UserDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [books, setBooks] = useState([]);
    const [myRecords, setMyRecords] = useState([]);
    const [totalFine, setTotalFine] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const displayName = user?.user?.name || 'User';

    useEffect(() => {
        fetchBooks();
        fetchMyRecords();
    }, []);

    const fetchBooks = async () => {
        const { data } = await api.get('/books');
        setBooks(data);
    };

    const fetchMyRecords = async () => {
        if (user && user.user.id) {
            const { data } = await api.get(`/borrow/user/${user.user.id}`);
            setMyRecords(data);

            try {
                const fineRes = await api.get(`/borrow/fines/${user.user.id}`);
                setTotalFine(fineRes.data.totalPayable ?? fineRes.data.totalFine ?? 0);
            } catch (e) {
                console.error('Error fetching fines', e);
            }
        }
    };

    const handleBorrow = async (bookId) => {
        try {
            await api.post('/borrow/borrow', {
                userId: user.user.id,
                bookId
            });
            alert('Book borrowed successfully!');
            fetchBooks();
            fetchMyRecords();
        } catch (error) {
            alert(error.response?.data?.message || 'Error borrowing book');
        }
    };

    const handleReturn = async (recordId) => {
        try {
            const { data } = await api.post('/borrow/return', { recordId });
            const charges = data?.charges || {};
            alert(
                `Returned successfully.\nBorrow Tax: ₹${charges.borrowTax ?? 0}\nOverdue Fine: ₹${charges.overdueFine ?? 0}\nTotal Payable: ₹${charges.totalPayable ?? 0}`
            );
            fetchBooks();
            fetchMyRecords();
        } catch (error) {
            alert(error.response?.data?.message || 'Error returning book');
        }
    };

    const handlePaymentDone = async () => {
        try {
            await api.post(`/borrow/settle/${user.user.id}`);
            alert('Payment confirmed.');
            fetchMyRecords();
        } catch (error) {
            alert(error.response?.data?.message || 'Error confirming payment');
        }
    };

    const formatDateDDMMYY = (dateValue) => {
        const d = new Date(dateValue);
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yy = String(d.getFullYear()).slice(-2);
        return `${dd}/${mm}/${yy}`;
    };

    const formatDateDDMMYYYY = (dateValue) => {
        const d = new Date(dateValue);
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yyyy = d.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    };

    const getTopicDescription = (book) => {
        if (book.Description && String(book.Description).trim()) return book.Description;

        const category = (book.Category || '').toLowerCase();
        const title = (book.Title || '').toLowerCase();

        if (title.includes('great gatsby') || category.includes('fiction')) {
            return 'A fiction title exploring relationships, society, and ambition through memorable characters.';
        }
        if (title.includes('clean code') || category.includes('technology')) {
            return 'A technology-focused read that helps you understand software quality and better coding practices.';
        }
        if (title === '1984' || category.includes('dystopian')) {
            return 'A dystopian story that examines surveillance, power, and freedom in a controlled society.';
        }
        if (category.includes('history')) {
            return 'A history book that builds context around important events, ideas, and human development.';
        }
        if (category.includes('nature')) {
            return 'A nature-focused book that introduces ecological concepts in a simple, engaging way.';
        }

        return 'A useful introduction to this topic with ideas suitable for general readers.';
    };

    const filteredBooks = books.filter((book) => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return true;
        return (
            (book.Title || '').toLowerCase().includes(q) ||
            (book.Author || '').toLowerCase().includes(q) ||
            (book.Category || '').toLowerCase().includes(q) ||
            getTopicDescription(book).toLowerCase().includes(q)
        );
    });

    return (
        <div
            style={{
                padding: '20px',
                minHeight: '100vh',
                position: 'relative',
                backgroundImage: "url('/user-dashboard-bg.jpg'), url('/login-library-bg.jpg')",
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
            }}
        >
            <button
                onClick={() => navigate('/')}
                style={{ marginBottom: '10px', background: '#1976d2', color: '#fff', border: 'none' }}
            >
                Return to Home
            </button>
            <div style={{ position: 'relative', width: 'fit-content', margin: '0 auto 20px auto', paddingTop: '34px' }}>
                <span style={{ position: 'absolute', top: 0, left: '18%', width: '2px', height: '34px', background: '#4a4a4a' }} />
                <span style={{ position: 'absolute', top: 0, right: '18%', width: '2px', height: '34px', background: '#4a4a4a' }} />
                <h1
                    style={{
                        margin: 0,
                        color: '#000',
                        fontFamily: '"Copperplate Gothic Bold", "Copperplate", serif',
                        fontStyle: 'italic',
                        textDecoration: 'underline',
                        background: 'rgba(255, 245, 225, 0.92)',
                        border: '2px solid #7a5b2f',
                        borderRadius: '10px',
                        padding: '10px 28px',
                        boxShadow: '0 8px 18px rgba(0,0,0,0.2)'
                    }}
                >
                    Welcome {displayName}
                </h1>
            </div>

            <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ flex: 1, background: 'rgba(220, 195, 154, 0.78)', borderRadius: '10px', padding: '14px', color: '#000' }}>
                    <h3>Available Books</h3>
                    <input
                        type="text"
                        placeholder="Search by title, author, category..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '90%',
                            marginBottom: '12px',
                            marginLeft: 'auto',
                            marginRight: 'auto',
                            display: 'block',
                            padding: '8px 10px',
                            borderRadius: '6px',
                            border: '1px solid #999',
                            boxSizing: 'border-box'
                        }}
                    />
                    <div style={{ maxHeight: '72vh', overflowY: 'auto', paddingRight: '6px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
                        {filteredBooks.map((book) => (
                            <div key={book.BookID} style={{ border: '1px solid #ddd', background: 'rgba(248, 241, 228, 0.78)', padding: '10px', borderRadius: '5px' }}>
                                <h4>{book.Title}</h4>
                                <p>Written by: {book.Author}</p>
                                <p>Genre: {book.Category || 'General'}</p>
                                <p style={{ fontSize: '13px', lineHeight: 1.35 }}>
                                    {getTopicDescription(book)}
                                </p>
                                <p>Qty: {book.Quantity}</p>
                                {book.Quantity > 0 ? (
                                    <button onClick={() => handleBorrow(book.BookID)}>Borrow</button>
                                ) : (
                                    <button disabled>Out of Stock</button>
                                )}
                            </div>
                        ))}
                        </div>
                    </div>
                    {filteredBooks.length === 0 && (
                        <p style={{ marginTop: '12px' }}>No books match your search.</p>
                    )}
                </div>

                <div style={{ flex: 1, borderLeft: '1px solid #ccc', background: 'rgba(255, 179, 71, 0.78)', borderRadius: '10px', padding: '14px 14px 14px 20px', color: '#000' }}>
                    <h3>My Borrowed Books</h3>
                    <div style={{ padding: '10px', background: 'rgba(255, 235, 238, 0.8)', borderRadius: '5px', marginBottom: '10px', color: '#000' }}>
                        <strong>Total Payable (Tax + Fine): ₹{Number(totalFine || 0).toFixed(2)}</strong>
                        <button
                            onClick={handlePaymentDone}
                            style={{ marginLeft: '10px', background: '#2e7d32', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px' }}
                        >
                            Done
                        </button>
                    </div>
                    <ul>
                        {myRecords.filter((record) => !record.ReturnDate).map((record) => (
                            <li key={record.RecordID} style={{ marginBottom: '10px', color: '#000' }}>
                                <strong>{record.Title}</strong> <br />
                                Issued: {formatDateDDMMYYYY(record.IssueDate)} <br />
                                Due: {formatDateDDMMYYYY(record.DueDate)} <br />
                                Status: {record.Status} <br />
                                Fine (₹100 per 2 overdue days): ₹{Number(record.FineAmount || 0).toFixed(2)} <br />
                                Total Payable: ₹{Number(record.PayableAmount || 0).toFixed(2)} <br />
                                <button onClick={() => handleReturn(record.RecordID)} style={{ marginTop: '6px' }}>
                                    Return Book
                                </button>
                            </li>
                        ))}
                    </ul>

                    <h4 style={{ marginTop: '16px', color: '#000' }}>Returned Books</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', border: 'none', color: '#000' }}>
                        <thead>
                            <tr>
                                <th style={{ textAlign: 'left', padding: '6px 4px', border: 'none' }}>Title</th>
                                <th style={{ textAlign: 'left', padding: '6px 4px', border: 'none' }}>Issue Date</th>
                                <th style={{ textAlign: 'left', padding: '6px 4px', border: 'none' }}>Return Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {myRecords.filter((record) => record.ReturnDate).map((record) => (
                                <tr key={record.RecordID}>
                                    <td style={{ padding: '6px 4px', border: 'none' }}>{record.Title}</td>
                                    <td style={{ padding: '6px 4px', border: 'none' }}>{formatDateDDMMYY(record.IssueDate)}</td>
                                    <td style={{ padding: '6px 4px', border: 'none' }}>{formatDateDDMMYY(record.ReturnDate)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
